# # # teacher_backend/utils/test_utils.py
# # def normalize_test_payload(doc: dict) -> dict:
# #     """
# #     Ensures that each test result saved has a studentId and grade.
# #     """
# #     student_id = doc.get("studentId") or doc.get("userId")
# #     if not student_id:
# #         raise ValueError("Missing studentId in test result")

# #     score = float(doc.get("score", 0))
# # def get_grade(score: float) -> str:
# #     if score >= 90:
# #         return "A"
# #     if score >= 80:
# #         return "B"
# #     if score >= 70:
# #         return "C"
# #     if score >= 60:
# #         return "D"
# #     return "F"


# #     # def get_grade(score: float) -> str:
# #     #     if score >= 90: return "A"
# #     #     if score >= 80: return "B"
# #     #     if score >= 70: return "C"
# #     #     if score >= 60: return "D"
# #     #     return "F"
    

# #     doc["studentId"] = student_id
# #     doc["grade"] = get_grade(score)
# #     return doc


# # from __future__ import annotations


# # def normalize_test_payload(doc: dict, student_id: str = "", score: float = 0.0) -> dict:
# #     """
# #     Normalize a raw test result document before saving/returning.
# #     Ensures studentId and grade are always present.
# #     """
# #     if not student_id:
# #         raise ValueError("Missing studentId in test result")

# #     doc = dict(doc)  # make a copy
# #     doc["studentId"] = student_id
# #     doc["grade"] = get_grade(score) if "grade" not in doc else doc["grade"]

# #     return doc

# def normalize_test_payload(doc: dict) -> dict:
#     """
#     Normalizes a test result for insertion in DB.
#     Ensures studentId, grade, and properly separates subject from topics.
#     """
#     student_id = doc.get("studentId") or doc.get("userId")
#     if not student_id:
#         raise ValueError("Missing studentId in test result")
 
#     # Convert score safely
#     try:
#         score = float(doc.get("score", 0))
#     except (TypeError, ValueError):
#         score = 0.0
 
#     def get_grade(score: float) -> str:
#         if score >= 90: return "A"
#         if score >= 80: return "B"
#         if score >= 70: return "C"
#         if score >= 60: return "D"
#         return "F"
 
#     # Handle topics field - ensure it's always a list
#     topics_raw = doc.get("topics", [])
#     if isinstance(topics_raw, str):
#         if topics_raw.strip() in ["", "N/A", "null", "None"]:
#             topics_list = []
#         elif ";" in topics_raw:
#             topics_list = [s.strip() for s in topics_raw.split(";") if s.strip()]
#         elif "," in topics_raw:
#             topics_list = [s.strip() for s in topics_raw.split(",") if s.strip()]
#         else:
#             topics_list = [topics_raw.strip()] if topics_raw.strip() else []
#     elif isinstance(topics_raw, list):
#         topics_list = [str(t).strip() for t in topics_raw if t and str(t).strip() not in ["", "N/A", "null", "None"]]
#     else:
#         topics_list = []
 
#     # Handle subject field
#     subject = doc.get("subject", "").strip() if doc.get("subject") else ""
   
#     # If subject is empty or N/A, use first topic as subject if available
#     if not subject or subject in ["N/A", "null", "None"]:
#         if topics_list:
#             subject = topics_list[0]
#             topics_list = topics_list[1:]  # Remove first item from topics
#         else:
#             subject = "General"
 
#     # Normalize payload
#     normalized = {
#         "studentId": student_id,
#         "testId": doc.get("testId"),
#         "subject": subject,
#         "topics": topics_list,  # Store as clean array in DB
#         "score": score,
#         "questionCount": int(doc.get("questionCount", 0)),
#         "submittedAt": doc.get("submittedAt"),
#         "grade": get_grade(score),
#         "source": doc.get("source", "csv"),
#     }
 
#     return normalized
# # def get_grade(score: float) -> str:
# #     if score >= 90:
# #         return "A"
# #     if score >= 80:
# #         return "B"
# #     if score >= 70:
# #         return "C"
# #     if score >= 60:
# #         return "D"
# #     return "F"




# # def attach_student_and_grade(doc: dict, *, student_id: str) -> dict:
# #     """
# #     Return a shallow copy of `doc` with canonical fields attached.
# #     Expects `doc["score"]` to be numeric (0-100).
# #     """
# #     out = dict(doc or {})
# #     out["studentId"] = student_id
# #     score = float(out.get("score", 0) or 0)
# #     out["grade"] = get_grade(score)
# #     return out



def normalize_test_payload(doc: dict) -> dict:
    """
    Normalizes a test result for insertion in DB.
    Ensures studentId, grade, and properly separates subject from topics.
    """
    student_id = doc.get("studentId") or doc.get("userId")
    if not student_id:
        raise ValueError("Missing studentId in test result")
 
    # Convert score safely
    try:
        score = float(doc.get("score", 0))
    except (TypeError, ValueError):
        score = 0.0
 
    # Updated grading function
    def get_grade(score: float) -> str:
        if score >= 90:
            return "A+"
        elif score >= 85:
            return "A"
        elif score >= 80:
            return "B+"
        elif score >= 70:
            return "B"
        elif score >= 60:
            return "C"
        elif score >= 50:
            return "D"
        else:
            return "F"
 
    # Handle topics field - ensure it's always a list
    topics_raw = doc.get("topics", [])
    if isinstance(topics_raw, str):
        if topics_raw.strip() in ["", "N/A", "null", "None"]:
            topics_list = []
        elif ";" in topics_raw:
            topics_list = [s.strip() for s in topics_raw.split(";") if s.strip()]
        elif "," in topics_raw:
            topics_list = [s.strip() for s in topics_raw.split(",") if s.strip()]
        else:
            topics_list = [topics_raw.strip()] if topics_raw.strip() else []
    elif isinstance(topics_raw, list):
        topics_list = [str(t).strip() for t in topics_raw if t and str(t).strip() not in ["", "N/A", "null", "None"]]
    else:
        topics_list = []
 
    # Handle subject field
    subject = doc.get("subject", "").strip() if doc.get("subject") else ""
   
    # If subject is empty or N/A, use first topic as subject if available
    if not subject or subject in ["N/A", "null", "None"]:
        if topics_list:
            subject = topics_list[0]
            topics_list = topics_list[1:]  # Remove first item from topics
        else:
            subject = "General"
 
    # Normalize payload
    normalized = {
        "studentId": student_id,
        "testId": doc.get("testId"),
        "subject": subject,
        "topics": topics_list,  # Store as clean array in DB
        "score": score,
        "questionCount": int(doc.get("questionCount", 0)),
        "submittedAt": doc.get("submittedAt"),
        "grade": get_grade(score),  # new grading system applied
        "source": doc.get("source", "csv"),
    }
 
    return normalized