# from fastapi.testclient import TestClient
# from main import app

# client = TestClient(app)

# def test_submit_test_invalid_data():
#     data = {
#         "student_id": "S001",
#         "answers": ["A", "B"],
#         "topics": ["Math", "Science"]
#     }
#     response = client.post("/api/submit-test", json=data)
#     assert response.status_code in [200, 422]
