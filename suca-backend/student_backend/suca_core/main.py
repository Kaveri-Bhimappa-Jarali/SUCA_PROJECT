# main.py

from data import subjects_data
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Optional: Enable CORS if using frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Subjects API"}

@app.get("/subjects")
def get_all_subjects():
    return subjects_data

@app.get("/subjects/{subject_name}")
def get_subject_by_name(subject_name: str):
    for subject in subjects_data["subjects"]:
        if subject["name"].lower() == subject_name.lower():
            return subject
    return {"error": "Subject not found"}
