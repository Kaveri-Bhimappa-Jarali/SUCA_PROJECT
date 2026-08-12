# # # import os

# # # from pymongo import MongoClient

# # # # Ideally load from environment variables for security
# # # MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://admin:admin123@suca-backend.8zlay7c.mongodb.net/suca?retryWrites=true&w=majority&appName=SUCA-BACKEND")
# # # MONGO_DB = os.getenv("MONGO_DB", "suca_db")

# # # client = MongoClient(MONGO_URI)

# # # db = client[MONGO_DB]


# # from pymongo import MongoClient
# # import os
# # from pymongo import ASCENDING, DESCENDING

# # from pymongo.errors import OperationFailure


# # # Ideally load from environment variables for security
# # MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://admin:admin123@suca-backend.8zlay7c.mongodb.net/suca?retryWrites=true&w=majority&appName=SUCA-BACKEND")
# # MONGO_DB = os.getenv("MONGO_DB", "suca")

# # client = MongoClient(MONGO_URI)

# # db = client[MONGO_DB]

# # # Add this function that your teacher.py is trying to import
# # def ensure_collections_and_indexes(db):
# #     # Collections are auto-created on first insert in MongoDB,
# #     # but indexes should be created at startup.

# #     announcements = db["announcements"]
# #     reads = db["announcement_reads"]

# #     # announcements indexes
# #     announcements.create_index(
# #         [("targetType", ASCENDING), ("targetClass", ASCENDING), ("isPublished", ASCENDING), ("publishedAt", DESCENDING)]
# #     )
# #     announcements.create_index(
# #         [("createdByUserId", ASCENDING), ("createdAt", DESCENDING)]
# #     )

# #     # announcement_reads indexes
# #     reads.create_index(
# #         [("announcementId", ASCENDING), ("userId", ASCENDING)],
# #         unique=True
# #     )
# #     reads.create_index(
# #         [("userId", ASCENDING), ("readAt", DESCENDING)]
# #     )
# # ensure_collections_and_indexes(db)


# # def init_lms_announcement_indexes():
# #     # announcements collection
# #     announcements = db["announcements"]
# #     announcements.create_index(
# #         [("targetType", ASCENDING), ("targetClass", ASCENDING), ("isPublished", ASCENDING), ("publishedAt", ASCENDING)],
# #         name="ann_target_publish"
# #     )
# #     announcements.create_index(
# #         [("createdByUserId", ASCENDING), ("createdAt", ASCENDING)],
# #         name="ann_creator_createdAt"
# #     )

# #     # announcement_reads collection
# #     reads = db["announcement_reads"]

# #     # UNIQUE: announcementId + userId
# #     try:
# #         reads.create_index(
# #             [("announcementId", ASCENDING), ("userId", ASCENDING)],
# #             unique=True,
# #             name="uniq_announcement_user"
# #         )
# #     except OperationFailure as e:
# #         # ignore "already exists but different options"
# #         if e.code != 85:
# #             raise

# #     reads.create_index(
# #         [("userId", ASCENDING), ("readAt", ASCENDING)],
# #         name="reads_user_readAt"
# #     )

    
# # def get_db():
# #     """Return the database instance"""
# #     return db

# # # Optional: Add other utility functions
# # def get_client():
# #     """Return the MongoDB client instance"""
# #     return client

# # def get_collection(collection_name):
# #     """Get a specific collection from the database"""
# #     return db[collection_name]

# # teacher_backend/db/mongodb.py
# from dotenv import load_dotenv
# load_dotenv()
# import os

# from pymongo import MongoClient, ASCENDING, DESCENDING
# from pymongo.errors import OperationFailure

# MONGO_URI = os.getenv("MONGO_URI")
# MONGO_DB = os.getenv("MONGO_DB", "suca")

# if not MONGO_URI:
#     raise RuntimeError("MONGO_URI missing in env/.env")

# client = MongoClient(MONGO_URI)
# db = client[MONGO_DB]

# def _index_keys_tuple(ix):
#     return tuple(ix["key"].items())

# def create_index_if_missing(coll, keys: list[tuple], name: str, **opts):
#     desired = tuple(keys)
#     for ix in coll.list_indexes():
#         if _index_keys_tuple(ix) == desired:
#             # same key pattern exists already
#             return ix["name"]
#     try:
#         return coll.create_index(keys, name=name, **opts)
#     except OperationFailure as e:
#         # avoid breaking startup if index already exists with diff name/options
#         return None

# def init_lms_announcement_indexes():
#     """
#     Create MongoDB indexes for announcements + announcement_reads.
#     Safe to run multiple times (Mongo will skip if already exists).
#     """
#     # announcements
#     db["announcements"].create_index(
#         [("announcementId", 1)],
#         unique=True,
#        name="uniq_announcement_id"

#     )
#     db["announcements"].create_index(
#         [("targetType", 1), ("targetClass", 1), ("isPublished", 1), ("publishedAt", -1), ("createdAt", -1)],
#         name="ann_list_idx"
#     )

#     # announcement_reads
#     db["announcement_reads"].create_index(
#         [("announcementId", 1), ("userId", 1)],
#         unique=True,
#         name="uniq_read_announcement_user"
#     )
#     db["announcement_reads"].create_index(
#         [("userId", 1), ("readAt", -1)],
#         name="read_user_idx"
#     )
#     db["announcement_reads"].create_index(
#         [("announcementId", 1), ("readAt", -1)],
#         name="read_announcement_idx"
#     )


# def get_db():
#     return db

# def get_client():
#     return client

# def get_collection(collection_name):
#     return db[collection_name]


from __future__ import annotations

import os
from dotenv import load_dotenv

from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import OperationFailure

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
MONGO_DB = os.getenv("MONGO_DB", "suca")

if not MONGO_URI:
    raise RuntimeError("MONGO_URI missing in env/.env")

client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db = client[MONGO_DB]


def _index_keys_tuple(ix) -> tuple:
    """
    Normalize pymongo index key format to a comparable tuple:
    e.g. {'announcementId': 1} -> (('announcementId', 1),)
    """
    return tuple(ix["key"].items())


def ensure_index(coll, keys: list[tuple], *, unique: bool = False, name: str | None = None):
    """
    Create index if an index with the SAME key pattern doesn't already exist.
    If Mongo complains (IndexOptionsConflict), we skip instead of crashing startup.
    Returns the existing or created index name (or None if skipped on conflict).
    """
    desired = tuple(keys)

    # 1) If same key pattern already exists, don't create another.
    try:
        for ix in coll.list_indexes():
            if _index_keys_tuple(ix) == desired:
                return ix.get("name")
    except Exception:
        # If list_indexes fails for any reason, fallback to create attempt.
        pass

    # 2) Try to create it
    try:
        return coll.create_index(keys, unique=unique, name=name)
    except OperationFailure as e:
        msg = str(e)
        # Code 85 or message indicates same key pattern already exists with different name/options
        if "IndexOptionsConflict" in msg or "already exists with a different name" in msg:
            print(f"⚠️  Index exists already for {coll.name}: {keys} (skipping)")
            return None
        # Anything else is real failure
        raise


def init_lms_announcement_indexes():
    """
    Create MongoDB indexes for announcements + announcement_reads.
    Safe to run multiple times. Won’t crash if indexes already exist under other names.
    """

    # ============ announcements ============
    ensure_index(
        db["announcements"],
        [("announcementId", ASCENDING)],
        unique=True,
        name="uniq_announcementId",
    )

    # feed/list queries
    ensure_index(
        db["announcements"],
        [
            ("targetType", ASCENDING),
            ("targetClass", ASCENDING),
            ("isPublished", ASCENDING),
            ("publishedAt", DESCENDING),
            ("createdAt", DESCENDING),
        ],
        unique=False,
        name="ann_list_idx",
    )

    # optional: useful for "createdByUserId" lookups
    ensure_index(
        db["announcements"],
        [("createdByUserId", ASCENDING), ("createdAt", DESCENDING)],
        unique=False,
        name="ann_creator_createdAt",
    )

    # ============ announcement_reads ============
    # Ensure read receipt is idempotent: one per (announcementId, userId)
    ensure_index(
        db["announcement_reads"],
        [("announcementId", ASCENDING), ("userId", ASCENDING)],
        unique=True,
        name="uniq_read_announcement_user",
    )

    ensure_index(
        db["announcement_reads"],
        [("userId", ASCENDING), ("readAt", DESCENDING)],
        unique=False,
        name="read_user_idx",
    )

    ensure_index(
        db["announcement_reads"],
        [("announcementId", ASCENDING), ("readAt", DESCENDING)],
        unique=False,
        name="read_announcement_idx",
    )


def init_lms_diary_indexes():
    """
    Create MongoDB indexes for student_diary_messages.
    """
    ensure_index(
        db["student_diary_messages"],
        [("messageId", ASCENDING)],
        unique=True,
        name="uniq_diary_messageId",
    )
    ensure_index(
        db["student_diary_messages"],
        [("studentUid", ASCENDING), ("createdAt", DESCENDING)],
        unique=False,
        name="diary_student_createdAt",
    )
    ensure_index(
        db["student_diary_messages"],
        [("teacherUid", ASCENDING), ("createdAt", DESCENDING)],
        unique=False,
        name="diary_teacher_createdAt",
    )
    ensure_index(
        db["student_diary_messages"],
        [("classId", ASCENDING), ("createdAt", DESCENDING)],
        unique=False,
        name="diary_class_createdAt",
    )


def init_lms_lesson_content_indexes():
    """
    Create MongoDB indexes for lesson_contents.
    Safe to run multiple times. Won't crash if indexes already exist under other names.
    """
    ensure_index(
        db["lesson_contents"],
        [("contentId", ASCENDING)],
        unique=True,
        name="uniq_lesson_contentId",
    )

    ensure_index(
        db["lesson_contents"],
        [
            ("class", ASCENDING),
            ("subject", ASCENDING),
            ("isPublished", ASCENDING),
            ("lessonStatus", ASCENDING),
            ("createdAt", DESCENDING),
        ],
        unique=False,
        name="lesson_list_idx",
    )


def get_db():
    return db


def get_client():
    return client


def get_collection(collection_name: str):
    return db[collection_name]
