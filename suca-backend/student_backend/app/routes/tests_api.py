



# # import re
# # from typing import List, Dict, Any

# # from fastapi import APIRouter, HTTPException, Request
# # from bson import ObjectId

# # # NOTE: Include this router in main.py WITHOUT an extra prefix:
# # # app.include_router(tests_api_router)

# # router = APIRouter(prefix="/api/tests", tags=["Tests"])

# # # ---------- helpers ----------
# # def _tests_coll(request: Request):
# #     coll = getattr(request.app.state, "mongo_tests", None)
# #     if coll is None:
# #         raise RuntimeError("app.state.mongo_tests is not set")
# #     return coll

# # def _profiles_coll(request: Request):
# #     return getattr(request.app.state, "mongo_profiles", None)

# # def _resolve_sid_for_feedback(
# #     request: Request, student_id: str = "", uid: str = "", email: str = ""
# # ) -> str:
# #     """
# #     Prefer studentId like 'S###'. Else, if email maps to a profile.userId, return that.
# #     (uid is accepted for API parity even if we don't remap it here.)
# #     """
# #     s = (student_id or "").strip()
# #     if s and re.fullmatch(r"S\d{1,6}", s):
# #         return s
# #     email = (email or "").strip().lower()
# #     profs = _profiles_coll(request)
# #     if email and profs is not None:
# #         prof = profs.find_one({"email": email}, {"userId": 1})
# #         if prof and prof.get("userId"):
# #             return str(prof["userId"]).strip()
# #     return ""

# # # ---------- /recent ----------
# # @router.get("/recent")
# # def recent_tests(
# #     request: Request,
# #     uid: str | None = None,
# #     email: str | None = None,
# #     student_id: str | None = None,
# #     subject: str | None = None,
# #     limit: int = 6,
# # ):
# #     tests = _tests_coll(request)

# #     sid = _resolve_sid_for_feedback(
# #         request, student_id=student_id or "", uid=uid or "", email=email or ""
# #     )
# #     q: Dict[str, Any] = {"_type": "test_result"}
# #     if sid:
# #         q["studentId"] = sid
# #     elif email:
# #         q["email"] = email
# #     elif uid:
# #         q["uid"] = uid
# #     else:
# #         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

# #     if subject:
# #         q["subject"] = subject

# #     cur = (
# #         tests.find(
# #             q,
# #             {
# #                 "_id": 1,
# #                 "studentId": 1,
# #                 "subject": 1,
# #                 "topic": 1,
# #                 "difficulty": 1,
# #                 "questionCount": 1,
# #                 "correct": 1,
# #                 "score": 1,
# #                 "createdAt": 1,
# #             },
# #         )
# #         .sort("createdAt", -1)
# #         .limit(max(1, min(limit, 25)))
# #     )

# #     out: list[dict] = []
# #     for d in cur:
# #         total = int(d.get("questionCount", 0) or 0)
# #         correct = int(d.get("correct", 0) or 0)
# #         pct = float(d.get("score", 0.0) or 0.0)
# #         risk = "Low"
# #         if pct < 50:
# #             risk = "High"
# #         elif pct < 70:
# #             risk = "Medium"

# #         out.append(
# #             {
# #                 "id": str(d.get("_id")),
# #                 "studentId": d.get("studentId", ""),
# #                 "subject": d.get("subject", ""),
# #                 "topic": d.get("topic", ""),
# #                 "difficulty": d.get("difficulty", ""),
# #                 "total": total,
# #                 "correct": correct,
# #                 "score": pct,
# #                 "risk": risk,
# #                 "createdAt": d.get("createdAt"),
# #             }
# #         )

# #     return {"recent": out}

# # # ---------- /topics ----------
# # @router.get("/by-topic")  
# # def get_test_topics(
# #     request: Request,
# #     uid: str | None = None,
# #     email: str | None = None,
# #     student_id: str | None = None,
# # ):
# #     tests = _tests_coll(request)
# #     sid = _resolve_sid_for_feedback(
# #         request, student_id=student_id or "", uid=uid or "", email=email or ""
# #     )
# #     q: Dict[str, Any] = {"_type": "test_result"}
# #     if sid:
# #         q["studentId"] = sid
# #     elif email:
# #         q["email"] = email
# #     elif uid:
# #         q["uid"] = uid
# #     else:
# #         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

# #     topics = tests.distinct("topic", q)
# #     return topics
# # @router.get("/{test_id}")
# # def get_test_by_id(request: Request, test_id: str):
# #     # Only accept a 24-hex Mongo ObjectId
# #     if not re.fullmatch(r"[a-fA-F0-9]{24}", test_id or ""):
# #         raise HTTPException(status_code=400, detail="Invalid test id")

# #     tests = getattr(request.app.state, "mongo_tests", None)
# #     if tests is None:
# #         raise RuntimeError("app.state.mongo_tests is not set")

# #     # Try ObjectId first; if not found, try raw string (legacy ids)
# #     doc = tests.find_one({"_id": ObjectId(test_id)}) or tests.find_one({"_id": test_id})
# #     if not doc:
# #         raise HTTPException(status_code=404, detail="Test not found")

# #     return {"raw": doc}


# # # ---------- /feedback ----------
# # @router.get("/feedback")
# # def get_test_feedback(
# #     request: Request,
# #     topic: str,
# #     uid: str | None = None,
# #     email: str | None = None,
# #     student_id: str | None = None,
# # ):
# #     tests = _tests_coll(request)
# #     sid = _resolve_sid_for_feedback(
# #         request, student_id=student_id or "", uid=uid or "", email=email or ""
# #     )
# #     q: Dict[str, Any] = {"_type": "test_result", "topic": topic}
# #     if sid:
# #         q["studentId"] = sid
# #     elif email:
# #         q["email"] = email
# #     elif uid:
# #         q["uid"] = uid
# #     else:
# #         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

# #     d = tests.find(q).sort("createdAt", -1).limit(1)
# #     doc = next(iter(d), None)
# #     if not doc:
# #         raise HTTPException(status_code=404, detail="No test found for this topic")

# #     ak = doc.get("answer_key") or {}
# #     ans = doc.get("answers") or {}
# #     qs = doc.get("questions") or []
# #     details: List[Dict[str, Any]] = []
# #     for i, q0 in enumerate(qs, start=1):
# #         qid = f"q{i}"
# #         selected = ans.get(qid)
# #         correct_idx = ak.get(qid)
# #         options = q0.get("options", [])
# #         details.append(
# #             {
# #                 "qid": qid,
# #                 "question": q0.get("question"),
# #                 "options": options,
# #                 "yourIndex": selected,
# #                 "correctIndex": correct_idx,
# #                 "is_correct": (selected == correct_idx),
# #                 "explanation": q0.get("explanation", ""),
# #             }
# #         )

# #     total = int(doc.get("questionCount", len(ak)) or len(ak))
# #     correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
# #     pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

# #     return {
# #         "id": str(doc.get("_id")),
# #         "studentId": doc.get("studentId", ""),
# #         "subject": doc.get("subject", ""),
# #         "topic": doc.get("topic", ""),
# #         "difficulty": doc.get("difficulty", ""),
# #         "createdAt": doc.get("createdAt"),
# #         "total": total,
# #         "correct": correct,
# #         "score": pct,
# #         "details": details,
# #         "suggestions": [
# #             "Review weak topics shown above.",
# #             "Redo similar questions to reinforce learning.",
# #             "Ask your teacher for practice worksheets.",
# #         ],
# #     }

# # # ---------- /latest ----------
# # @router.get("/latest")
# # def latest_test(
# #     request: Request,
# #     uid: str | None = None,
# #     email: str | None = None,
# #     student_id: str | None = None,
# # ):
# #     tests = _tests_coll(request)
# #     sid = _resolve_sid_for_feedback(
# #         request, student_id=student_id or "", uid=uid or "", email=email or ""
# #     )
# #     q: Dict[str, Any] = {"_type": "test_result"}
# #     if sid:
# #         q["studentId"] = sid
# #     elif email:
# #         q["email"] = email
# #     elif uid:
# #         q["uid"] = uid
# #     else:
# #         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

# #     d = tests.find(q).sort("createdAt", -1).limit(1)
# #     doc = next(iter(d), None)
# #     if not doc:
# #         raise HTTPException(status_code=404, detail="No tests found")

# #     ak = doc.get("answer_key") or {}
# #     ans = doc.get("answers") or {}
# #     qs = doc.get("questions") or []
# #     details: List[Dict[str, Any]] = []
# #     for i, q0 in enumerate(qs, start=1):
# #         qid = f"q{i}"
# #         selected = ans.get(qid)
# #         correct_idx = ak.get(qid)
# #         options = q0.get("options", [])
# #         details.append(
# #             {
# #                 "qid": qid,
# #                 "question": q0.get("question"),
# #                 "options": options,
# #                 "yourIndex": selected,
# #                 "correctIndex": correct_idx,
# #                 "is_correct": (selected == correct_idx),
# #                 "explanation": q0.get("explanation", ""),
# #             }
# #         )

# #     total = int(doc.get("questionCount", len(ak)) or len(ak))
# #     correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
# #     pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

# #     return {
# #         "id": str(doc.get("_id")),
# #         "studentId": doc.get("studentId", ""),
# #         "subject": doc.get("subject", ""),
# #         "topic": doc.get("topic", ""),
# #         "difficulty": doc.get("difficulty", ""),
# #         "createdAt": doc.get("createdAt"),
# #         "total": total,
# #         "correct": correct,
# #         "score": pct,
# #         "details": details,
# #         "suggestions": [
# #             "Review weak topics shown above.",
# #             "Redo similar questions to reinforce learning.",
# #             "Ask your teacher for practice worksheets.",
# #         ],
# #     }

# # # ---------- /by-topic (fixed path) ----------
# # @router.get("/topics")
# # def get_test_by_topic(
# #     request: Request,
# #     topic: str,
# #     uid: str | None = None,
# #     email: str | None = None,
# #     student_id: str | None = None,
# # ):
# #     """Get the most recent test for a specific topic"""
# #     tests = _tests_coll(request)
# #     sid = _resolve_sid_for_feedback(
# #         request, student_id=student_id or "", uid=uid or "", email=email or ""
# #     )

# #     q: Dict[str, Any] = {"_type": "test_result", "topic": topic}
# #     if sid:
# #         q["studentId"] = sid
# #     elif email:
# #         q["email"] = email
# #     elif uid:
# #         q["uid"] = uid
# #     else:
# #         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

# #     cur = tests.find(q).sort("createdAt", -1).limit(1)
# #     doc = next(iter(cur), None)
# #     if not doc:
# #         raise HTTPException(status_code=404, detail=f"No test found for topic: {topic}")

# #     ak = doc.get("answer_key") or {}
# #     ans = doc.get("answers") or {}
# #     qs = doc.get("questions") or []
# #     details: List[Dict[str, Any]] = []
# #     for i, q0 in enumerate(qs, start=1):
# #         qid = f"q{i}"
# #         selected = ans.get(qid)
# #         correct_idx = ak.get(qid)
# #         options = q0.get("options", [])
# #         details.append(
# #             {
# #                 "qid": qid,
# #                 "question": q0.get("question"),
# #                 "options": options,
# #                 "yourIndex": selected,
# #                 "correctIndex": correct_idx,
# #                 "is_correct": (selected == correct_idx),
# #                 "explanation": q0.get("explanation", ""),
# #             }
# #         )

# #     total = int(doc.get("questionCount", len(ak)) or len(ak))
# #     correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
# #     pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

# #     return {
# #         "id": str(doc.get("_id")),
# #         "studentId": doc.get("studentId", ""),
# #         "subject": doc.get("subject", ""),
# #         "topic": doc.get("topic", ""),
# #         "difficulty": doc.get("difficulty", ""),
# #         "createdAt": doc.get("createdAt"),
# #         "total": total,
# #         "correct": correct,
# #         "score": pct,
# #         "details": details,
# #         "questions": qs,
# #         "answers": ans,
# #         "answer_key": ak,
# #         "suggestions": [
# #             "Review weak topics shown above.",
# #             "Redo similar questions to reinforce learning.",
# #             "Ask your teacher for practice worksheets.",
# #         ],
# #     }

# # # ---------- dynamic /{test_id} ----------
# # @router.get("/{test_id}")
# # def get_test_by_id(request: Request, test_id: str):
# #     # Only accept a 24-hex Mongo ObjectId
# #     if not re.fullmatch(r"[a-fA-F0-9]{24}", test_id or ""):
# #         raise HTTPException(status_code=400, detail="Invalid test id")

# #     tests = _tests_coll(request)

# #     # Try as real ObjectId first; fall back to raw string id
# #     doc = tests.find_one({"_id": ObjectId(test_id)}) or tests.find_one({"_id": test_id})
# #     if not doc:
# #         raise HTTPException(status_code=404, detail="Test not found")

# #     # Convert _id to string for JSON safety if needed
# #     if isinstance(doc.get("_id"), ObjectId):
# #         doc["_id"] = str(doc["_id"])

# #     return {"raw": doc}


# import re
# from typing import List, Dict, Any

# from fastapi import APIRouter, HTTPException, Request
# from bson import ObjectId

# # Include this router in main.py WITHOUT an extra prefix:
# # app.include_router(tests_api_router)
# router = APIRouter(prefix="/api/tests", tags=["Tests"])


# # ---------- helpers ----------
# def _tests_coll(request: Request):
#     coll = getattr(request.app.state, "mongo_tests", None)
#     if coll is None:
#         raise RuntimeError("app.state.mongo_tests is not set")
#     return coll


# def _profiles_coll(request: Request):
#     return getattr(request.app.state, "mongo_profiles", None)


# def _resolve_sid_for_feedback(
#     request: Request, student_id: str = "", uid: str = "", email: str = ""
# ) -> str:
#     """
#     Prefer studentId like 'S###'. Else, if email maps to a profile.userId, return that.
#     (uid is accepted for API parity even if we don't remap it here.)
#     """
#     s = (student_id or "").strip()
#     if s and re.fullmatch(r"S\d{1,6}", s):
#         return s

#     email = (email or "").strip().lower()
#     profs = _profiles_coll(request)
#     if email and profs is not None:
#         prof = profs.find_one({"email": email}, {"userId": 1})
#         if prof and prof.get("userId"):
#             return str(prof["userId"]).strip()

#     return ""


# # ---------- /recent ----------
# @router.get("/recent")
# def recent_tests(
#     request: Request,
#     uid: str | None = None,
#     email: str | None = None,
#     student_id: str | None = None,
#     subject: str | None = None,
#     limit: int = 6,
#     debug_all: bool = False,  # optional dev flag
# ):
#     tests = _tests_coll(request)

#     sid_resolved = _resolve_sid_for_feedback(
#         request, student_id=student_id or "", uid=uid or "", email=email or ""
#     )

#     ors: list[dict] = []
#     if (student_id or "").strip():
#         ors.append({"studentId": student_id.strip()})
#     if (sid_resolved or "").strip():
#         ors.append({"studentId": sid_resolved.strip()})
#     if (email or "").strip():
#         ors.append({"email": (email or "").strip().lower()})
#     if (uid or "").strip():
#         ors.append({"uid": uid.strip()})

#     if not ors:
#         if not debug_all:
#             raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")
#         q: Dict[str, Any] = {"_type": "test_result"}
#     else:
#         q = {"_type": "test_result", "$or": ors}

#     if subject:
#         q["subject"] = subject

#     cur = (
#         tests.find(
#             q,
#             {
#                 "_id": 1,
#                 "studentId": 1,
#                 "subject": 1,
#                 "topic": 1,
#                 "difficulty": 1,
#                 "questionCount": 1,
#                 "correct": 1,
#                 "score": 1,
#                 "createdAt": 1,
#                 "email": 1,
#                 "uid": 1,
#             },
#         )
#         .sort("createdAt", -1)
#         .limit(max(1, min(limit, 25)))
#     )

#     out: list[dict] = []
#     for d in cur:
#         total = int(d.get("questionCount", 0) or 0)
#         correct = int(d.get("correct", 0) or 0)
#         pct = float(d.get("score", 0.0) or 0.0)
#         risk = "Low" if pct >= 70 else ("Medium" if pct >= 50 else "High")
#         out.append(
#             {
#                 "id": str(d.get("_id")),
#                 "studentId": d.get("studentId", ""),
#                 "subject": d.get("subject", ""),
#                 "topic": d.get("topic", ""),
#                 "difficulty": d.get("difficulty", ""),
#                 "total": total,
#                 "correct": correct,
#                 "score": pct,
#                 "risk": risk,
#                 "createdAt": d.get("createdAt"),
#             }
#         )

#     return {"recent": out}


# # ---------- /by-topic (list distinct topics) ----------
# @router.get("/by-topic")
# def get_test_topics(
#     request: Request,
#     uid: str | None = None,
#     email: str | None = None,
#     student_id: str | None = None,
# ):
#     tests = _tests_coll(request)
#     sid = _resolve_sid_for_feedback(
#         request, student_id=student_id or "", uid=uid or "", email=email or ""
#     )
#     q: Dict[str, Any] = {"_type": "test_result"}
#     if sid:
#         q["studentId"] = sid
#     elif email:
#         q["email"] = email
#     elif uid:
#         q["uid"] = uid
#     else:
#         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

#     topics = tests.distinct("topic", q)
#     return topics


# # ---------- /feedback (latest test for a topic) ----------
# @router.get("/feedback")
# def get_test_feedback(
#     request: Request,
#     topic: str,
#     uid: str | None = None,
#     email: str | None = None,
#     student_id: str | None = None,
# ):
#     if not topic or topic == "undefined":
#         raise HTTPException(status_code=400, detail="Topic is required")

#     tests = _tests_coll(request)
#     sid = _resolve_sid_for_feedback(
#         request, student_id=student_id or "", uid=uid or "", email=email or ""
#     )

#     q: Dict[str, Any] = {"_type": "test_result", "topic": topic}
#     if sid:
#         q["studentId"] = sid
#     elif email:
#         q["email"] = email
#     elif uid:
#         q["uid"] = uid
#     else:
#         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

#     d = tests.find(q).sort("createdAt", -1).limit(1)
#     doc = next(iter(d), None)
#     if not doc:
#         raise HTTPException(status_code=404, detail="No test found for this topic")

#     ak = doc.get("answer_key") or {}
#     ans = doc.get("answers") or {}
#     qs = doc.get("questions") or []
#     details: List[Dict[str, Any]] = []
#     for i, q0 in enumerate(qs, start=1):
#         qid = f"q{i}"
#         selected = ans.get(qid)
#         correct_idx = ak.get(qid)
#         options = q0.get("options", [])
#         details.append(
#             {
#                 "qid": qid,
#                 "question": q0.get("question"),
#                 "options": options,
#                 "yourIndex": selected,
#                 "correctIndex": correct_idx,
#                 "is_correct": (selected == correct_idx),
#                 "explanation": q0.get("explanation", ""),
#             }
#         )

#     total = int(doc.get("questionCount", len(ak)) or len(ak))
#     correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
#     pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

#     return {
#         "id": str(doc.get("_id")),
#         "studentId": doc.get("studentId", ""),
#         "subject": doc.get("subject", ""),
#         "topic": doc.get("topic", ""),
#         "difficulty": doc.get("difficulty", ""),
#         "createdAt": doc.get("createdAt"),
#         "total": total,
#         "correct": correct,
#         "score": pct,
#         "details": details,
#         "suggestions": [
#             "Review weak topics shown above.",
#             "Redo similar questions to reinforce learning.",
#             "Ask your teacher for practice worksheets.",
#         ],
#     }


# # ---------- /latest (latest test overall for the user) ----------
# @router.get("/latest")
# def latest_test(
#     request: Request,
#     uid: str | None = None,
#     email: str | None = None,
#     student_id: str | None = None,
# ):
#     tests = _tests_coll(request)
#     sid = _resolve_sid_for_feedback(
#         request, student_id=student_id or "", uid=uid or "", email=email or ""
#     )
#     q: Dict[str, Any] = {"_type": "test_result"}
#     if sid:
#         q["studentId"] = sid
#     elif email:
#         q["email"] = email
#     elif uid:
#         q["uid"] = uid
#     else:
#         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

#     d = tests.find(q).sort("createdAt", -1).limit(1)
#     doc = next(iter(d), None)
#     if not doc:
#         raise HTTPException(status_code=404, detail="No tests found")

#     ak = doc.get("answer_key") or {}
#     ans = doc.get("answers") or {}
#     qs = doc.get("questions") or []
#     details: List[Dict[str, Any]] = []
#     for i, q0 in enumerate(qs, start=1):
#         qid = f"q{i}"
#         selected = ans.get(qid)
#         correct_idx = ak.get(qid)
#         options = q0.get("options", [])
#         details.append(
#             {
#                 "qid": qid,
#                 "question": q0.get("question"),
#                 "options": options,
#                 "yourIndex": selected,
#                 "correctIndex": correct_idx,
#                 "is_correct": (selected == correct_idx),
#                 "explanation": q0.get("explanation", ""),
#             }
#         )

#     total = int(doc.get("questionCount", len(ak)) or len(ak))
#     correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
#     pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

#     return {
#         "id": str(doc.get("_id")),
#         "studentId": doc.get("studentId", ""),
#         "subject": doc.get("subject", ""),
#         "topic": doc.get("topic", ""),
#         "difficulty": doc.get("difficulty", ""),
#         "createdAt": doc.get("createdAt"),
#         "total": total,
#         "correct": correct,
#         "score": pct,
#         "details": details,
#         "suggestions": [
#             "Review weak topics shown above.",
#             "Redo similar questions to reinforce learning.",
#             "Ask your teacher for practice worksheets.",
#         ],
#     }


# # ---------- /topics (get latest test for a specific topic, normalized) ----------
# @router.get("/topics")
# def get_test_by_topic(
#     request: Request,
#     topic: str,
#     uid: str | None = None,
#     email: str | None = None,
#     student_id: str | None = None,
# ):
#     """Get the most recent test for a specific topic"""
#     if not topic or topic == "undefined":
#         raise HTTPException(status_code=400, detail="Topic is required")

#     tests = _tests_coll(request)
#     sid = _resolve_sid_for_feedback(
#         request, student_id=student_id or "", uid=uid or "", email=email or ""
#     )

#     q: Dict[str, Any] = {"_type": "test_result", "topic": topic}
#     if sid:
#         q["studentId"] = sid
#     elif email:
#         q["email"] = email
#     elif uid:
#         q["uid"] = uid
#     else:
#         raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

#     cur = tests.find(q).sort("createdAt", -1).limit(1)
#     doc = next(iter(cur), None)
#     if not doc:
#         raise HTTPException(status_code=404, detail=f"No test found for topic: {topic}")

#     ak = doc.get("answer_key") or {}
#     ans = doc.get("answers") or {}
#     qs = doc.get("questions") or []
#     details: List[Dict[str, Any]] = []
#     for i, q0 in enumerate(qs, start=1):
#         qid = f"q{i}"
#         selected = ans.get(qid)
#         correct_idx = ak.get(qid)
#         options = q0.get("options", [])
#         details.append(
#             {
#                 "qid": qid,
#                 "question": q0.get("question"),
#                 "options": options,
#                 "yourIndex": selected,
#                 "correctIndex": correct_idx,
#                 "is_correct": (selected == correct_idx),
#                 "explanation": q0.get("explanation", ""),
#             }
#         )

#     total = int(doc.get("questionCount", len(ak)) or len(ak))
#     correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
#     pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

#     return {
#         "id": str(doc.get("_id")),
#         "studentId": doc.get("studentId", ""),
#         "subject": doc.get("subject", ""),
#         "topic": doc.get("topic", ""),
#         "difficulty": doc.get("difficulty", ""),
#         "createdAt": doc.get("createdAt"),
#         "total": total,
#         "correct": correct,
#         "score": pct,
#         "details": details,
#         "questions": qs,
#         "answers": ans,
#         "answer_key": ak,
#         "suggestions": [
#             "Review weak topics shown above.",
#             "Redo similar questions to reinforce learning.",
#             "Ask your teacher for practice worksheets.",
#         ],
#     }


# # ---------- dynamic by id (RENAMED to avoid route shadowing) ----------
# @router.get("/id/{test_id}")
# def get_test_by_id(request: Request, test_id: str):
#     # Only accept a 24-hex Mongo ObjectId
#     if not re.fullmatch(r"[a-fA-F0-9]{24}", test_id or ""):
#         raise HTTPException(status_code=400, detail="Invalid test id")

#     tests = _tests_coll(request)

#     # Try as real ObjectId first; fall back to raw string id
#     doc = tests.find_one({"_id": ObjectId(test_id)}) or tests.find_one({"_id": test_id})
#     if not doc:
#         raise HTTPException(status_code=404, detail="Test not found")

#     # Convert _id to string for JSON safety if needed
#     if isinstance(doc.get("_id"), ObjectId):
#         doc["_id"] = str(doc["_id"])

#     return {"raw": doc}





import re
from typing import List, Dict, Any

from fastapi import APIRouter, HTTPException, Request
from bson import ObjectId

# Mount in main.py WITHOUT an extra prefix, e.g.:
# app.include_router(tests_api_router)
router = APIRouter(prefix="/api/tests", tags=["Tests"])


# ---------- helpers ----------
def _tests_coll(request: Request):
    coll = getattr(request.app.state, "mongo_tests", None)
    if coll is None:
        raise RuntimeError("app.state.mongo_tests is not set")
    return coll


def _profiles_coll(request: Request):
    return getattr(request.app.state, "mongo_profiles", None)


def _resolve_sid_for_feedback(
    request: Request, student_id: str = "", uid: str = "", email: str = ""
) -> str:
    """
    Prefer studentId like 'S###'. Else, if email maps to a profile.userId, return that.
    (uid is accepted for API parity even if we don't remap it here.)
    """
    s = (student_id or "").strip()
    if s and re.fullmatch(r"S\d{1,6}", s):
        return s

    email = (email or "").strip().lower()
    profs = _profiles_coll(request)
    if email and profs is not None:
        prof = profs.find_one({"email": email}, {"userId": 1})
        if prof and prof.get("userId"):
            return str(prof["userId"]).strip()

    return ""

def _q_text(q: dict) -> str:
    # accept many common keys for the question prompt
    for k in ("question", "text", "prompt", "title", "name", "label", "desc", "description"):
        v = q.get(k)
        if v:
            return str(v)
    return ""

def _q_options(q: dict) -> list:
    raw = (
        q.get("options")
        or q.get("choices")
        or q.get("answers")
        or q.get("answerOptions")
        or q.get("opts")
        or []
    )
    if not isinstance(raw, list):
        return []
    out = []
    for o in raw:
        if isinstance(o, str):
            out.append(o)
        elif isinstance(o, dict):
            out.append(o.get("text") or o.get("label") or o.get("value") or str(o))
        else:
            out.append(str(o))
    return out

def _extract_questions(doc: dict) -> list[dict]:
    """
    Return a normalized list of question dicts with keys: question, options, explanation (optional).
    Looks across multiple possible locations in older docs.
    """
    # candidates in likely priority order
    candidates = []
    for path in (
        ("questions",),
        ("paper", "questions"),
        ("quiz", "questions"),
        ("exam", "questions"),
        ("mcqs",),
    ):
        cur = doc
        ok = True
        for p in path:
            if isinstance(cur, dict) and p in cur:
                cur = cur[p]
            else:
                ok = False
                break
        if ok and isinstance(cur, list) and cur:
            candidates = cur
            break

    # normalize each question
    out = []
    for q in candidates:
        if not isinstance(q, dict):
            continue
        out.append(
            {
                "question": _q_text(q),
                "options": _q_options(q),
                "explanation": q.get("explanation", ""),
            }
        )
    return out

# ---------- difficulty helpers ----------
def _norm_diff(val: str | None) -> str:
    if not val:
        return "Medium"
    v = str(val).strip().lower()
    if v in {"e", "easy"}:
        return "Easy"
    if v in {"m", "medium"}:
        return "Medium"
    if v in {"h", "hard", "difficult"}:
        return "Hard"
    return "Medium"


def _derive_diff_from_questions(qs: list[dict]) -> str:
    vals: set[str] = set()
    for q in qs or []:
        v = q.get("difficulty") or q.get("level")
        if v:
            vals.add(_norm_diff(v))
    if not vals:
        return "Medium"
    if len(vals) == 1:
        return list(vals)[0]
    return "Mixed"


# ---------- /recent ----------
@router.get("/recent")
def recent_tests(
    request: Request,
    uid: str | None = None,
    email: str | None = None,
    student_id: str | None = None,
    subject: str | None = None,
    limit: int = 6,
    debug_all: bool = False,  # optional dev flag
):
    tests = _tests_coll(request)

    sid_resolved = _resolve_sid_for_feedback(
        request, student_id=student_id or "", uid=uid or "", email=email or ""
    )

    ors: list[dict] = []
    if (student_id or "").strip():
        ors.append({"studentId": student_id.strip()})
    if (sid_resolved or "").strip():
        ors.append({"studentId": sid_resolved.strip()})
    if (email or "").strip():
        ors.append({"email": (email or "").strip().lower()})
    if (uid or "").strip():
        ors.append({"uid": uid.strip()})

    if not ors:
        if not debug_all:
            raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")
        q: Dict[str, Any] = {"_type": "test_result"}
    else:
        q = {"_type": "test_result", "$or": ors}

    if subject:
        q["subject"] = subject

    cur = (
        tests.find(
            q,
            {
                "_id": 1,
                "studentId": 1,
                "subject": 1,
                "topic": 1,
                "difficulty": 1,
                "questionCount": 1,
                "correct": 1,
                "score": 1,
                "createdAt": 1,
                "email": 1,
                "uid": 1,
            },
        )
        .sort("createdAt", -1)
        .limit(max(1, min(limit, 25)))
    )

    out: list[dict] = []
    for d in cur:
        total = int(d.get("questionCount", 0) or 0)
        correct = int(d.get("correct", 0) or 0)
        pct = float(d.get("score", 0.0) or 0.0)
        risk = "Low" if pct >= 70 else ("Medium" if pct >= 50 else "High")
        out.append(
            {
                "id": str(d.get("_id")),
                "studentId": d.get("studentId", ""),
                "subject": d.get("subject", ""),
                "topic": d.get("topic", ""),
                "difficulty": d.get("difficulty", ""),
                "total": total,
                "correct": correct,
                "score": pct,
                "risk": risk,
                "createdAt": d.get("createdAt"),
            }
        )

    return {"recent": out}


# ---------- /by-topic (list distinct topics) ----------
@router.get("/by-topic")
def get_test_topics(
    request: Request,
    uid: str | None = None,
    email: str | None = None,
    student_id: str | None = None,
):
    tests = _tests_coll(request)
    sid = _resolve_sid_for_feedback(
        request, student_id=student_id or "", uid=uid or "", email=email or ""
    )
    q: Dict[str, Any] = {"_type": "test_result"}
    if sid:
        q["studentId"] = sid
    elif email:
        q["email"] = email
    elif uid:
        q["uid"] = uid
    else:
        raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

    topics = tests.distinct("topic", q)
    return topics


# ---------- /feedback (latest test for a topic) ----------
@router.get("/feedback")
def get_test_feedback(
    request: Request,
    topic: str,
    uid: str | None = None,
    email: str | None = None,
    student_id: str | None = None,
):
    if not topic or topic == "undefined":
        raise HTTPException(status_code=400, detail="Topic is required")

    tests = _tests_coll(request)
    sid = _resolve_sid_for_feedback(
        request, student_id=student_id or "", uid=uid or "", email=email or ""
    )

    q: Dict[str, Any] = {"_type": "test_result", "topic": topic}
    if sid:
        q["studentId"] = sid
    elif email:
        q["email"] = email
    elif uid:
        q["uid"] = uid
    else:
        raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

    d = tests.find(q).sort("createdAt", -1).limit(1)
    doc = next(iter(d), None)
    if not doc:
        raise HTTPException(status_code=404, detail="No test found for this topic")

    ak = doc.get("answer_key") or {}
    ans = doc.get("answers") or {}
    # qs = doc.get("questions") or []
    qs = _extract_questions(doc)  # normalized list with question/options

    details: List[Dict[str, Any]] = []
    for i, q0 in enumerate(qs, start=1):
        qid = f"q{i}"
        selected = ans.get(qid)
        correct_idx = ak.get(qid)
        options = q0.get("options", [])
        details.append(
            {
                "qid": qid,
                "question": q0.get("question"),
                "options": options,
                "yourIndex": selected,
                "correctIndex": correct_idx,
                "is_correct": (selected == correct_idx),
                "explanation": q0.get("explanation", ""),
            }
        )

    total = int(doc.get("questionCount", len(ak)) or len(ak))
    correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
    pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

    difficulty = _norm_diff(doc.get("difficulty") or _derive_diff_from_questions(qs))

    return {
        "id": str(doc.get("_id")),
        "studentId": doc.get("studentId", ""),
        "subject": doc.get("subject", ""),
        "topic": doc.get("topic", ""),
        "difficulty": difficulty,
        "createdAt": doc.get("createdAt"),
        "total": total,
        "correct": correct,
        "score": pct,
        "details": details,
        "suggestions": [
            "Review weak topics shown above.",
            "Redo similar questions to reinforce learning.",
            "Ask your teacher for practice worksheets.",
        ],
    }


# ---------- /latest (latest test overall for the user) ----------
@router.get("/latest")
def latest_test(
    request: Request,
    uid: str | None = None,
    email: str | None = None,
    student_id: str | None = None,
):
    tests = _tests_coll(request)
    sid = _resolve_sid_for_feedback(
        request, student_id=student_id or "", uid=uid or "", email=email or ""
    )
    q: Dict[str, Any] = {"_type": "test_result"}
    if sid:
        q["studentId"] = sid
    elif email:
        q["email"] = email
    elif uid:
        q["uid"] = uid
    else:
        raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

    d = tests.find(q).sort("createdAt", -1).limit(1)
    doc = next(iter(d), None)
    if not doc:
        raise HTTPException(status_code=404, detail="No tests found")

    ak = doc.get("answer_key") or {}
    ans = doc.get("answers") or {}
    qs = doc.get("questions") or []
    details: List[Dict[str, Any]] = []
    for i, q0 in enumerate(qs, start=1):
        qid = f"q{i}"
        selected = ans.get(qid)
        correct_idx = ak.get(qid)
        options = q0.get("options", [])
        details.append(
            {
                "qid": qid,
                "question": q0.get("question"),
                "options": options,
                "yourIndex": selected,
                "correctIndex": correct_idx,
                "is_correct": (selected == correct_idx),
                "explanation": q0.get("explanation", ""),
            }
        )

    total = int(doc.get("questionCount", len(ak)) or len(ak))
    correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
    pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

    difficulty = _norm_diff(doc.get("difficulty") or _derive_diff_from_questions(qs))

    return {
        "id": str(doc.get("_id")),
        "studentId": doc.get("studentId", ""),
        "subject": doc.get("subject", ""),
        "topic": doc.get("topic", ""),
        "difficulty": difficulty,
        "createdAt": doc.get("createdAt"),
        "total": total,
        "correct": correct,
        "score": pct,
        "details": details,
        "suggestions": [
            "Review weak topics shown above.",
            "Redo similar questions to reinforce learning.",
            "Ask your teacher for practice worksheets.",
        ],
    }


# ---------- /topics (latest test for a specific topic, normalized) ----------
@router.get("/topics")
def get_test_by_topic(
    request: Request,
    topic: str,
    uid: str | None = None,
    email: str | None = None,
    student_id: str | None = None,
):
    if not topic or topic == "undefined":
        raise HTTPException(status_code=400, detail="Topic is required")

    tests = _tests_coll(request)
    sid = _resolve_sid_for_feedback(
        request, student_id=student_id or "", uid=uid or "", email=email or ""
    )

    q: Dict[str, Any] = {"_type": "test_result", "topic": topic}
    if sid:
        q["studentId"] = sid
    elif email:
        q["email"] = email
    elif uid:
        q["uid"] = uid
    else:
        raise HTTPException(status_code=400, detail="Provide studentId (S###) or email/uid")

    cur = tests.find(q).sort("createdAt", -1).limit(1)
    doc = next(iter(cur), None)
    if not doc:
        raise HTTPException(status_code=404, detail=f"No test found for topic: {topic}")

    ak = doc.get("answer_key") or {}
    ans = doc.get("answers") or {}
    qs = doc.get("questions") or []
    details: List[Dict[str, Any]] = []
    for i, q0 in enumerate(qs, start=1):
        qid = f"q{i}"
        selected = ans.get(qid)
        correct_idx = ak.get(qid)
        options = q0.get("options", [])
        details.append(
            {
                "qid": qid,
                "question": q0.get("question"),
                "options": options,
                "yourIndex": selected,
                "correctIndex": correct_idx,
                "is_correct": (selected == correct_idx),
                "explanation": q0.get("explanation", ""),
            }
        )

    total = int(doc.get("questionCount", len(ak)) or len(ak))
    correct = int(doc.get("correct", sum(1 for d0 in details if d0["is_correct"])))
    pct = float(doc.get("score", round(correct / total * 100, 2))) if total else 0.0

    difficulty = _norm_diff(doc.get("difficulty") or _derive_diff_from_questions(qs))

    return {
        "id": str(doc.get("_id")),
        "studentId": doc.get("studentId", ""),
        "subject": doc.get("subject", ""),
        "topic": doc.get("topic", ""),
        "difficulty": difficulty,
        "createdAt": doc.get("createdAt"),
        "total": total,
        "correct": correct,
        "score": pct,
        "details": details,
        "questions": qs,
        "answers": ans,
        "answer_key": ak,
        "suggestions": [
            "Review weak topics shown above.",
            "Redo similar questions to reinforce learning.",
            "Ask your teacher for practice worksheets.",
        ],
    }


# ---------- dynamic by id (RENAMED to avoid route shadowing) ----------
@router.get("/id/{test_id}")
def get_test_by_id(request: Request, test_id: str):
    # Only accept a 24-hex Mongo ObjectId
    if not re.fullmatch(r"[a-fA-F0-9]{24}", test_id or ""):
        raise HTTPException(status_code=400, detail="Invalid test id")

    tests = _tests_coll(request)

    # Try as real ObjectId first; fall back to raw string id
    doc = tests.find_one({"_id": ObjectId(test_id)}) or tests.find_one({"_id": test_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Test not found")

    # Convert _id to string for JSON safety if needed
    if isinstance(doc.get("_id"), ObjectId):
        doc["_id"] = str(doc["_id"])

    return {"raw": doc}
