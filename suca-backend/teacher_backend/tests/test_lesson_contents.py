from datetime import datetime, timezone
from uuid import uuid4

import pytest
from fastapi import FastAPI
from fastapi.routing import APIRoute
from fastapi.testclient import TestClient

import teacher_backend.db.mongodb as mongodb_module
import teacher_backend.routes.lesson_contents as lesson_module
from teacher_backend.routes.lesson_contents import router as lesson_router


class _Result:
    def __init__(self, inserted_id=None, deleted_count=0):
        self.inserted_id = inserted_id
        self.deleted_count = deleted_count


class _Cursor:
    def __init__(self, docs):
        self._docs = list(docs)

    def sort(self, keys):
        for key, direction in reversed(keys):
            reverse = direction == -1
            self._docs.sort(key=lambda d: d.get(key), reverse=reverse)
        return self

    def skip(self, n):
        self._docs = self._docs[n:]
        return self

    def limit(self, n):
        self._docs = self._docs[:n]
        return self

    def __iter__(self):
        return iter(self._docs)


def _match(doc, query):
    for key, value in (query or {}).items():
        if key == "$or":
            if not any(_match(doc, sub) for sub in value):
                return False
            continue
        if isinstance(value, dict) and "$in" in value:
            needle = value["$in"]
            doc_val = doc.get(key)
            if isinstance(doc_val, list):
                if not any(v in doc_val for v in needle):
                    return False
            else:
                if doc_val not in needle:
                    return False
            continue
        if doc.get(key) != value:
            return False
    return True


def _apply_projection(doc, projection):
    if not projection:
        return dict(doc)
    only_excludes = all(v == 0 for v in projection.values())
    if only_excludes:
        out = dict(doc)
        for k, v in projection.items():
            if v == 0 and k in out:
                out.pop(k, None)
        return out
    out = {}
    for k, v in projection.items():
        if v and k in doc:
            out[k] = doc[k]
    if projection.get("_id", 1) and "_id" in doc:
        out["_id"] = doc["_id"]
    return out


class _FakeCollection:
    def __init__(self):
        self._docs = []

    def insert_one(self, doc):
        new_doc = dict(doc)
        new_doc.setdefault("_id", str(uuid4()))
        self._docs.append(new_doc)
        return _Result(inserted_id=new_doc["_id"])

    def find_one(self, query, projection=None):
        for d in self._docs:
            if _match(d, query):
                return _apply_projection(d, projection)
        return None

    def find(self, query=None):
        return _Cursor([_apply_projection(d, None) for d in self._docs if _match(d, query or {})])

    def update_one(self, query, update, upsert=False):
        for d in self._docs:
            if _match(d, query):
                if "$set" in update:
                    d.update(update["$set"])
                return _Result()
        if upsert:
            new_doc = dict(query)
            if "$set" in update:
                new_doc.update(update["$set"])
            self.insert_one(new_doc)
        return _Result()

    def delete_one(self, query):
        for i, d in enumerate(self._docs):
            if _match(d, query):
                self._docs.pop(i)
                return _Result(deleted_count=1)
        return _Result(deleted_count=0)


class _FakeDB:
    def __init__(self):
        self._collections = {}

    def __getitem__(self, name):
        if name not in self._collections:
            self._collections[name] = _FakeCollection()
        return self._collections[name]


def _app_with_auth(auth):
    app = FastAPI()
    app.include_router(lesson_router)

    def _override():
        return auth

    for route in app.routes:
        if isinstance(route, APIRoute):
            for dep in route.dependant.dependencies:
                app.dependency_overrides[dep.call] = _override
    return app


@pytest.fixture
def fake_db(monkeypatch):
    db = _FakeDB()
    monkeypatch.setattr(lesson_module, "db", db, raising=False)
    monkeypatch.setattr(mongodb_module, "db", db, raising=False)
    return db


def test_teacher_cannot_create_unassigned_class(fake_db):
    fake_db["users"].insert_one(
        {"uid": "t-1", "role": "teacher", "userId": "T001", "assigned_classes": ["10a"]}
    )
    auth = {"uid": "t-1", "role": "teacher", "userId": "T001"}
    client = TestClient(_app_with_auth(auth))

    payload = {
        "class": "10b",
        "subject": "Math",
        "title": "Lesson 1",
        "contentType": "link",
        "links": ["https://example.com"],
        "visibleTo": ["student"],
    }
    resp = client.post("/lesson-contents", json=payload)
    assert resp.status_code == 403


def test_student_list_filters_visibility(fake_db):
    fake_db["users"].insert_one({"uid": "s-1", "role": "student", "userId": "S001"})
    fake_db["student_profiles"].insert_one({"userId": "S001", "class": "10a"})

    now = datetime.now(timezone.utc)
    fake_db["lesson_contents"].insert_one(
        {
            "contentId": "c1",
            "class": "10a",
            "subject": "Math",
            "title": "A",
            "contentType": "link",
            "links": ["https://example.com/a"],
            "visibleTo": ["student"],
            "isPublished": True,
            "lessonStatus": "planned",
            "createdAt": now,
            "updatedAt": now,
        }
    )
    fake_db["lesson_contents"].insert_one(
        {
            "contentId": "c2",
            "class": "10a",
            "subject": "Math",
            "title": "B",
            "contentType": "link",
            "links": ["https://example.com/b"],
            "visibleTo": ["parent"],
            "isPublished": True,
            "lessonStatus": "planned",
            "createdAt": now,
            "updatedAt": now,
        }
    )
    fake_db["lesson_contents"].insert_one(
        {
            "contentId": "c3",
            "class": "10a",
            "subject": "Math",
            "title": "C",
            "contentType": "link",
            "links": ["https://example.com/c"],
            "visibleTo": ["student"],
            "isPublished": False,
            "lessonStatus": "planned",
            "createdAt": now,
            "updatedAt": now,
        }
    )
    fake_db["lesson_contents"].insert_one(
        {
            "contentId": "c4",
            "class": "10b",
            "subject": "Math",
            "title": "D",
            "contentType": "link",
            "links": ["https://example.com/d"],
            "visibleTo": ["student"],
            "isPublished": True,
            "lessonStatus": "planned",
            "createdAt": now,
            "updatedAt": now,
        }
    )

    auth = {"uid": "s-1", "role": "student", "userId": "S001"}
    client = TestClient(_app_with_auth(auth))

    resp = client.get("/lesson-contents")
    assert resp.status_code == 200
    items = resp.json()
    ids = {d["contentId"] for d in items}
    assert ids == {"c1"}


def test_student_cannot_get_other_class_content(fake_db):
    fake_db["users"].insert_one({"uid": "s-1", "role": "student", "userId": "S001"})
    fake_db["student_profiles"].insert_one({"userId": "S001", "class": "10a"})

    now = datetime.now(timezone.utc)
    fake_db["lesson_contents"].insert_one(
        {
            "contentId": "c9",
            "class": "10b",
            "subject": "Math",
            "title": "Other Class",
            "contentType": "link",
            "links": ["https://example.com/other"],
            "visibleTo": ["student"],
            "isPublished": True,
            "lessonStatus": "planned",
            "createdAt": now,
            "updatedAt": now,
        }
    )

    auth = {"uid": "s-1", "role": "student", "userId": "S001"}
    client = TestClient(_app_with_auth(auth))

    resp = client.get("/lesson-contents/c9")
    assert resp.status_code in (403, 404)
