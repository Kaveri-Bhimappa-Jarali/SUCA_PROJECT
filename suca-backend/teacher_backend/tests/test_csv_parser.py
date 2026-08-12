import pytest
from fastapi.testclient import TestClient
from io import BytesIO
from main import app  # Import your FastAPI app here

client = TestClient(app)

# Sample CSV content for marks upload
CSV_CONTENT_MARKS = """student_id,subject,marks
123,Java Programming,85.5
456,Database Management System,90
789,InvalidSubject,75
"""

@pytest.fixture
def valid_csv_file():
    return BytesIO(CSV_CONTENT_MARKS.encode('utf-8'))

def test_upload_marks_csv(valid_csv_file):
    files = {
        "file": ("marks.csv", valid_csv_file, "text/csv")
    }
    response = client.post("/upload-csv/marks", files=files)

    assert response.status_code == 200
    json_resp = response.json()
    assert json_resp["status"] == "success"
    assert json_resp["uploaded_count"] == 2  # One row has invalid subject and should be skipped
