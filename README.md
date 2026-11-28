# SE3002 - Software Quality Engineering (Assignment 3)

Software testing and quality engineering deliverables for the **Student Management System** (Python Flask + SQLite web application).

---

## Repository Structure

```text
SQE_Assignment3/
├── Student-Management-System/      # Application Under Test (Flask + SQLite + HTML/JS)
├── Documentation/                  # Word / Google Docs ready documentation
│   ├── Task1_Test_Scenarios_and_BlackBox_Testing.md
│   ├── Task3_Test_Execution_and_Defect_Report.md
│   └── Task5_Postman_API_Testing.md
├── Postman/                        # Exported Postman collection & execution results
│   ├── Student_Management_System.postman_collection.json
│   └── Postman_Execution_Results.json
├── Screenshots/                    # Browser execution & defect screenshots (Task 3)
├── SQE_Assignment3_Repo_Assessment.md
└── README.md
```

---

## Setup & Local Execution Instructions

### 1. Prerequisites
- **Python 3.9+** (verified with Python 3.12)
- **Postman** (for running the Task 5 API collection)

### 2. Create Virtual Environment & Install Dependencies
From the repository root (`SQE_Assignment3/`):

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install Flask==3.1.2 flask-cors==6.0.1 Werkzeug==3.1.4
```

*(Note: On Linux/Mac use `source .venv/bin/activate`. `gunicorn` in `Student-Management-System/requirements.txt` is only needed for Unix/Render production deployment.)*

### 3. Start the Flask Application
```powershell
.venv\Scripts\python.exe Student-Management-System\backend\app.py
```
Then open in your browser:
- **URL:** `http://127.0.0.1:5000`
- **Pre-configured Test Accounts** (in `Student-Management-System/backend/students.db`):
  - **Admin:** `admin1` / `Admin@123`
  - **Regular User:** `user1` / `User@123`

*(To start from an empty database, delete `Student-Management-System/backend/students.db` and restart `app.py`; the first registered user automatically becomes `admin`.)*

---

## Running Task 5 (Postman API Tests)

1. Ensure the local Flask server is running at `http://127.0.0.1:5000`.
2. Open **Postman** → click **Import** → select `Postman/Student_Management_System.postman_collection.json`.
3. Open **Runner** (or click **Run collection**) on **Student Management System - SQE Task 5** to execute all 6 requests (`POST /login`, `POST /api/students`, `GET /api/students`, `PUT /api/students/{{studentId}}`, `DELETE /api/students/{{studentId}}`, and negative `GET /api/students/99999`) with automated status and JSON field assertions.

---

## Assignment Tasks Summary

| Task | Scope | Key Deliverables |
| :--- | :--- | :--- |
| **Task 1** | Black-Box Testing (EP, BVA, Decision Table, State Transition, Scenario-Based, Error Guessing) | `Documentation/Task1_Test_Scenarios_and_BlackBox_Testing.md` |
| **Task 3** | Test Execution & Defect Reporting (12 test cases: 10 Pass, 2 Fail; 2 defects) | `Documentation/Task3_Test_Execution_and_Defect_Report.md`, `Screenshots/` |
| **Task 5** | API Testing Using Postman (6 requests across POST/GET/PUT/DELETE + negative 404) | `Postman/Student_Management_System.postman_collection.json`, `Postman/Postman_Execution_Results.json`, `Documentation/Task5_Postman_API_Testing.md` |
| **Task 7** | Git & GitHub Collaboration (Repo, feature branch, PR, README) | `https://github.com/mamoon06/SQE_Assignment3.git` |
