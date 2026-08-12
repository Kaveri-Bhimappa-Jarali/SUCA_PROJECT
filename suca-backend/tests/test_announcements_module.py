import os
import sys

import pytest
from fastapi.testclient import TestClient

sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from main import app  # noqa: E402

import teacher_backend.routes.announcements as ann_mod  # noqa: E402
import teacher_backend.routes.announcement_reads as reads_mod  # noqa: E402


class _UpdateResult:
    def __init__(self, upserted_id=None):
        self.upserted_id = upserted_id


class _FakeCursor:
    def __init__(self, docs):
        self._docs = list(docs)

    def sort(self, *_args, **_kwargs):
        return self

    def skip(self, *_args, **_kwargs):
        return self

    def limit(self, *_args, **_kwargs):
        return self

    def __iter__(self):
        return iter(self._docs)


class _FakeCollection:
    def __init__(self, docs=None):
        self.docs = list(docs or [])

    def _match(self, doc, query):
        for k, v in (query or {}).items():
            if isinstance(v, dict) and "$in" in v:
                if doc.get(k) not in v["$in"]:
                    return False
            else:
                if doc.get(k) != v:
                    return False
        return True

    def find_one(self, query, projection=None):
        for d in self.docs:
            if self._match(d, query):
                if projection:
                    out = {}
                    for k, on in projection.items():
                        if on and k in d:
                            out[k] = d[k]
                    return out
                return d
        return None

    def find(self, query):
        return _FakeCursor([d for d in self.docs if self._match(d, query)])

    def insert_one(self, doc):
        if "_id" not in doc:
            doc["_id"] = f"id_{len(self.docs)+1}"
        self.docs.append(doc)

        class _Res:
            inserted_id = doc["_id"]

        return _Res()

    def update_one(self, filt, update, upsert=False):
        for d in self.docs:
            if self._match(d, filt):
                for k, v in update.get("$set", {}).items():
                    d[k] = v
                return _UpdateResult()

        if upsert:
            new_doc = dict(update.get("$setOnInsert", {}))
            for k, v in update.get("$set", {}).items():
                new_doc[k] = v
            self.docs.append(new_doc)
            return _UpdateResult(upserted_id=new_doc.get("_id"))

        return _UpdateResult()

    def delete_one(self, query):
        for i, d in enumerate(self.docs):
            if self._match(d, query):
                self.docs.pop(i)
                return type("Res", (), {"deleted_count": 1})()
        return type("Res", (), {"deleted_count": 0})()

    def delete_many(self, query):
        before = len(self.docs)
        self.docs = [d for d in self.docs if not self._match(d, query)]
        return type("Res", (), {"deleted_count": before - len(self.docs)})()


class _FakeDB:
    def __init__(self, users=None, announcements=None, reads=None, student_profiles=None):
        self._collections = {
            "users": _FakeCollection(users),
            "announcements": _FakeCollection(announcements),
            "announcement_reads": _FakeCollection(reads),
            "student_profiles": _FakeCollection(student_profiles),
        }

    def __getitem__(self, name):
        return self._collections[name]


class _FakeFS:
    def collection(self, _name):
        return self

    def document(self, _uid):
        return self

    def get(self):
        return self

    def to_dict(self):
        return {}


@pytest.fixture
def client():
    return TestClient(app)


def _auth_headers():
    return {"Authorization": "Bearer faketoken"}


def _setup_auth(monkeypatch, role, user_doc):
    def fake_decode(_token: str):
        return {"uid": "u1"}

    monkeypatch.setattr("firebase_admin.auth.verify_id_token", fake_decode, raising=True)
    app.state.mongo_users = _FakeCollection([{"uid": "u1", "role": role}])
    app.state.fs = _FakeFS()
    app.state.mongo_users.find_one({"uid": "u1"})
    return user_doc


def test_teacher_cannot_create_school_wide(monkeypatch, client):
    user_doc = {
        "uid": "u1",
        "userId": "T001",
        "assigned_classes": ["class-a"],
    }
    fake_db = _FakeDB(users=[user_doc])
    monkeypatch.setattr(ann_mod, "db", fake_db, raising=True)
    _setup_auth(monkeypatch, "teacher", user_doc)

    res = client.post(
        "/api/announcements",
        headers=_auth_headers(),
        json={
            "title": "Notice",
            "message": "Hello",
            "targetType": "school",
        },
    )
    assert res.status_code == 403


def test_mark_read_rejects_wrong_class(monkeypatch, client):
    user_doc = {
        "uid": "u1",
        "userId": "S001",
        "class": "class-b",
    }
    announcement = {
        "announcementId": "a-1",
        "targetType": "class",
        "targetClass": "class-a",
        "isPublished": True,
        "visibleTo": ["student"],
    }
    fake_db = _FakeDB(users=[user_doc], announcements=[announcement])
    monkeypatch.setattr(reads_mod, "db", fake_db, raising=True)
    _setup_auth(monkeypatch, "student", user_doc)

    res = client.post(
        "/api/announcement-reads/a-1/read",
        headers=_auth_headers(),
        json={},
    )
    assert res.status_code == 403


def test_teacher_cannot_list_reads_for_school_announcement(monkeypatch, client):
    user_doc = {
        "uid": "u1",
        "userId": "T001",
        "assigned_classes": ["class-a"],
    }
    announcement = {"announcementId": "a-2", "targetType": "school"}
    fake_db = _FakeDB(users=[user_doc], announcements=[announcement])
    monkeypatch.setattr(reads_mod, "db", fake_db, raising=True)
    _setup_auth(monkeypatch, "teacher", user_doc)

    res = client.get(
        "/api/announcement-reads",
        headers=_auth_headers(),
        params={"announcementId": "a-2"},
    )
    assert res.status_code == 403


def test_teacher_can_mark_read_for_assigned_class(monkeypatch, client):
    user_doc = {
        "uid": "u1",
        "userId": "T001",
        "assigned_classes": ["class-a"],
    }
    announcement = {
        "announcementId": "a-3",
        "targetType": "class",
        "targetClass": "class-a",
        "isPublished": True,
        "visibleTo": ["teacher"],
    }
    fake_db = _FakeDB(users=[user_doc], announcements=[announcement], reads=[])
    monkeypatch.setattr(reads_mod, "db", fake_db, raising=True)
    _setup_auth(monkeypatch, "teacher", user_doc)

    res = client.post(
        "/api/announcement-reads/a-3/read",
        headers=_auth_headers(),
        json={},
    )
    assert res.status_code == 200
    body = res.json()
    assert body.get("ok") is True

    docs = fake_db["announcement_reads"].docs
    assert any(d.get("announcementId") == "a-3" and d.get("userId") == "T001" for d in docs)
