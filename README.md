# 🧠 suca-core

Core backend for **SUCA** — a full-stack academic platform integrating **FastAPI**, **Firebase**, **MongoDB**, and **React + Tailwind**.  
This project powers **student dashboards**, **teacher uploads**, and **admin management**.  
All modules are structured for modular development and easy scaling.

---

## 📘 SUCA Backend

Backend service for the **SUCA Core Project**, built with:

- ⚡ **FastAPI** for backend APIs
- 🔥 **Firebase Authentication** for secure login
- 🍃 **MongoDB** for data persistence

---

## 🚦 Base URLs

| Environment           | URL                     |
| --------------------- | ----------------------- |
| **Local Development** | `http://127.0.0.1:8000` |

---

## 📁 Folder Structure

```bash
suca-core/
│
├── suca-admin-dashboard/              # Frontend application (React + Tailwind)
│   ├── .env                           # Environment configuration for frontend
│   ├── .gitignore
│   ├── package.json                   # NPM dependencies
│   ├── package-lock.json
│   ├── postcss.config.js              # PostCSS configuration
│   ├── tailwind.config.js             # Tailwind CSS configuration
│   ├── node_modules/                  # Installed frontend dependencies
│   ├── public/                        # Static assets (index.html, logos, etc.)
│   └── src/                           # Source code for the admin dashboard (React)
│
├── suca-backend/                      # Backend root folder
│   ├── __pycache__/                   # Python cache files
│   ├── .pytest_cache/                 # Pytest cache
│   │
│   ├── student_backend/               # Backend services for student users
│   │   ├── __pycache__/
│   │   ├── .pytest_cache/
│   │   └── app/
│   │       └── core/
│   │           └── routes/
│   │               ├── auth.py
│   │               ├── generate_test.py
│   │               ├── performance.py
│   │               ├── recommendations_api.py    # Endpoints for recommendations
│   │               ├── subjects.py
│   │               ├── tests_api.py
│   │               ├── tests_latest.py
│   │               ├── tests_recent.py
│   │               └── tests.py                  # Total number of tests in Take Test page
│   │
│   └── teacher_backend/               # Teacher backend module
│       ├── auth/                      # Authentication & Authorization
│       │   ├── auth_bearer.py         # Bearer token authentication (FastAPI dependency)
│       │   ├── auth_handler.py        # JWT creation and verification
│       │
│       │
│       ├── db/                        # Database layer
│       │   └── mongodb.py             # MongoDB connection and CRUD helpers
│       │
│       ├── routes/                    # FastAPI routes for teacher module
│       │   └── teacher.py             # Endpoints for teacher operations
│       │
│       ├── tests/                     # Unit tests
│       │   └── test_csv_parser.py     # CSV parsing test cases
│       │
│       ├── utils/                     # Utility scripts
│       │   ├── authfb.py              # Firebase auth helper
│       │   ├── csv_parser.py          # CSV parsing utilities
│       │   ├── firebase_init.py       # Firebase initialization
│       │   ├── firebase-adminsdk.json # Firebase service account key
│       │   ├── jwt_handler.py         # JWT encode/decode
│       │   ├── pdf_parser.py          # PDF file parser
│       │   ├── syllabus_utils.py      # Helpers for syllabus processing
│       │   └── test_utils.py          # Utility functions for testing
│



|── tests/                            #test cases for admin student and teacher
    |── test_basic.py
    |── test_performance.py
    |── test_teacher.py

│── main.py                    # FastAPI entry point for backend
│
├── .env                               # Environment variables
├── README.md                          # Project documentation
├── pyproject.toml                     # Python project metadata
├── package-lock.json                  # Node dependencies lock file (frontend)
└── requirements.txt                   # Python backend dependencies
```

---

## 🔑 Authentication Flow

1. Users log in with **email + password** (`student`, `teacher`, or `admin`).
2. Frontend calls **Firebase** to validate credentials.
3. Backend endpoint `/api/login`:
   - Verifies Firebase ID token.
   - Resolves the real role from Firestore.
   - Compares against requested dashboard (`clientRole`).
   - Returns `403 ROLE_MISMATCH` if invalid.
   - ✅ Admins are allowed to access teacher and student dashboards.

### 🧩 Role Guard Dependency

Implemented in `main.py`:

```python
role_guard(["student"])          # Protects student routes
role_guard(["teacher", "admin"]) # Protects teacher routes
role_guard(["admin"])            # Protects admin routes
```

Ensures strict route protection for all dashboards.

---

## 📂 CSV Upload Schema

Teachers and admins can upload test results using CSV files.

| Column      | Example            | Notes                    |
| ----------- | ------------------ | ------------------------ |
| `studentId` | `S123`             | Unique student ID        |
| `subject`   | `Math`             | Subject name             |
| `score`     | `78`               | Numeric score            |
| `status`    | `completed`        | Upload status            |
| `filename`  | `math_results.csv` | File name stored in logs |

---

## 🗄 MongoDB Models + Indexes

### `test_results`

Indexed by:

- `userId + submittedAt`
- `uid + submittedAt`
- `test + submittedAt`
- `subject + submittedAt`
- `createdAt (desc)`

### `upload_logs`

Indexed by:

- `uid + createdAt`
- `user + createdAt`
- `status + createdAt`
- `filename + createdAt`
- `createdAt (desc)`

✅ Indexes verified and deduplicated automatically.

---

## 🧪 Example cURL Command

### Login API

```bash
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret","clientRole":"student"}'
```

---

## ⚙️ Development Notes

### ✅ Role Guard Added

- Implemented `role_guard` in `main.py`
- Applied to all routes (student, teacher, admin)

### ✅ Mongo Models Wired

- Added `test_results` and `upload_logs`
- Created indexes (duplicates skipped automatically)

### ✅ Linting with Ruff

```bash
ruff check . --fix
```

- Fixed all issues: `E701`, `F401`, `F811`, `B008`, `B904`

### ✅ Pytest Added

Created `tests/test_basic.py`  
Includes 8 essential tests:

- Root route exists
- Teacher route requires authentication
- Role guard rejects student token
- Admin access check
- Mongo index verification
- Login error handling

---

## 🧰 Run Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Run app
python main.py

# Run linter
ruff check .

# Run tests
python -m pytest -v
```

---

## 💻 Frontend Commands

```bash
cd suca-admin-dashboard
npm install
npm run dev
```

cd suca-backend
python main.py

---

## ✨ Highlights

- 🔐 Firebase + JWT-based authentication
- 🧩 Role-based access control
- 🧾 CSV + PDF parsing
- 🧠 MongoDB indexing
- 🧪 Testing with Pytest
- 🧹 Linting with Ruff
- 💻 React + Tailwind admin dashboard

---
