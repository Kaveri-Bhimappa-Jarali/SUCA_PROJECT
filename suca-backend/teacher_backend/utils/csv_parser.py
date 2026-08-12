# import csv
# import io
# from datetime import datetime


# def parse_csv(contents: bytes, upload_type: str, source="csv"):
#     """
#     Parse CSV content for marks or attendance uploads.

#     Args:
#         contents (bytes): CSV file content
#         upload_type (str): 'marks' or 'attendance'
#         source (str): source of the data ('csv' or 'testgen')

#     Returns:
#         List[Dict]: Clean list of parsed rows
#     """
#     if not contents:
#         return []

#     text = contents.decode("utf-8")
#     reader = csv.DictReader(io.StringIO(text))
#     data = []

#     if upload_type == "marks":
#         # Expected CSV headers: studentId,testId,subject,unitTitle,subtopics,score,questionCount,submittedAt
#         for row in reader:
#             if not row.get("studentId") or not row.get("testId"):
#                 continue
#             try:
#                 subtopics = [s.strip() for s in row.get("subtopics", "").split(";") if s.strip()]
#                 data.append({
#                     "studentId": row["studentId"].strip(),
#                     "testId": row["testId"].strip(),
#                     "subject": row.get("subject", "").strip(),
#                     "unitTitle": row.get("unitTitle", "").strip(),
#                     "subtopics": subtopics,
#                     "score": float(row.get("score", 0)),
#                     "questionCount": int(row.get("questionCount", 0)),
#                     "submittedAt": row.get("submittedAt", datetime.utcnow().isoformat()),
#                     "source": source  # <-- Track origin
#                 })
#             except Exception as e:
#                 print(f"Skipping row due to error: {row}, error: {e}")
#                 continue

#     elif upload_type == "attendance":
#         # CSV headers: studentId,totalClasses,attendedClasses
#         for row in reader:
#             if not row.get("studentId") or not row.get("totalClasses") or not row.get("attendedClasses"):
#                 continue
#             try:
#                 total = int(row["totalClasses"])
#                 attended = int(row["attendedClasses"])
#                 percentage = round(attended / total * 100, 2) if total > 0 else 0
#                 data.append({
#                     "studentId": row["studentId"].strip(),
#                     "totalClasses": total,
#                     "attendedClasses": attended,
#                     "attendancePercentage": percentage,
#                     "recordedAt": datetime.utcnow().isoformat(),
#                     "source": source  # <-- Track origin
#                 })
#             except Exception as e:
#                 print(f"Skipping row due to error: {row}, error: {e}")
#                 continue

#     return data




import csv
import io
from datetime import datetime
 
def parse_csv(contents: bytes, upload_type: str, source="csv"):
    """
    Parse CSV content for marks or attendance uploads.
 
    Args:
        contents (bytes): CSV file content
        upload_type (str): 'marks' or 'attendance'
        source (str): source of the data ('csv' or 'testgen')
 
    Returns:
        List[Dict]: Clean list of parsed rows
    """
    if not contents:
        return []
 
    # Known subjects to help identify and separate them from topics
    KNOWN_SUBJECTS = {
        "Artificial Intelligence & Machine Learning",
        "Java Programming",
        "Database Management System",
        "Javascript",
        "Python",
        "Data Structures",
        "Operating Systems",
        "Computer Networks"
    }
 
    text = contents.decode("utf-8")
    reader = csv.DictReader(io.StringIO(text))
    data = []
 
    if upload_type == "marks":
        # Expected CSV headers: studentId,testId,subject,topics,score,questionCount
        for row in reader:
            if not row.get("studentId") or not row.get("testId"):
                continue
            try:
                # Handle topics field - could be comma or semicolon separated
                topics_str = row.get("topics", "").strip()
                if topics_str and topics_str not in ["N/A", "null", "None"]:
                    # Try semicolon first, then comma
                    if ";" in topics_str:
                        topics_list = [s.strip() for s in topics_str.split(";") if s.strip()]
                    elif "," in topics_str:
                        topics_list = [s.strip() for s in topics_str.split(",") if s.strip()]
                    else:
                        # Single topic without delimiters
                        topics_list = [topics_str]
                else:
                    topics_list = []
               
                # Handle subject field
                subject = row.get("subject", "").strip()
               
                # If subject is empty or N/A, check if first topic is a subject
                if not subject or subject in ["N/A", "null", "None"]:
                    if topics_list and topics_list[0] in KNOWN_SUBJECTS:
                        subject = topics_list[0]
                        topics_list = topics_list[1:]  # Remove subject from topics
                    else:
                        subject = "General"
               
                # Filter out any remaining subject names from topics
                topics_list = [t for t in topics_list if t not in KNOWN_SUBJECTS]
               
                data.append({
                    "studentId": row["studentId"].strip(),
                    "testId": row["testId"].strip(),
                    "subject": subject,
                    "topics": topics_list,  # Clean topics without subject names
                    "score": float(row.get("score", 0)),
                    "questionCount": int(row.get("questionCount", 0)),
                    "submittedAt": row.get("submittedAt", datetime.utcnow().isoformat()),
                    "source": source
                })
            except Exception as e:
                print(f"Skipping row due to error: {row}, error: {e}")
                continue
 
    elif upload_type == "attendance":
        # CSV headers: studentId,totalClasses,attendedClasses
        for row in reader:
            if not row.get("studentId") or not row.get("totalClasses") or not row.get("attendedClasses"):
                continue
            try:
                total = int(row["totalClasses"])
                attended = int(row["attendedClasses"])
                percentage = round(attended / total * 100, 2) if total > 0 else 0
                data.append({
                    "studentId": row["studentId"].strip(),
                    "totalClasses": total,
                    "attendedClasses": attended,
                    "attendancePercentage": percentage,
                    "recordedAt": datetime.utcnow().isoformat(),
                    "source": source
                })
            except Exception as e:
                print(f"Skipping row due to error: {row}, error: {e}")
                continue
 
    return data