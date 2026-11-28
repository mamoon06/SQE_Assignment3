# SE3002 (SQE) Assignment 3 — Repository Compatibility & Caveats Report

**Target Repository:** `https://github.com/sarthak-hello/Student-Management-System.git`  
**Tech Stack:** Python (Flask), SQLite, HTML/CSS/JavaScript  
**Overall Verdict:** **Yes — fully suitable.** The repository satisfies all requirements of SQE Assignment 3, including the recommended Python Flask + REST API architecture, UI workflows for Selenium (JS), all four HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) for Postman, source functions with branching logic for white-box testing, and lightweight endpoints for JMeter load testing.

---

## 1. Task-by-Task Compatibility

### Application Selection
* **Requirement:** Small web-based application with at least three functional features (e.g., login, registration, search, form submission, CRUD). Python Flask with accessible source code and REST APIs is recommended.
* **Compatibility:** **Full Match.**
* **Available Features in `backend/app.py` & `templates/`:**
  1. User Registration & Login (`/register`, `/login`, `/logout`) with role-based access (`admin` / `user`)
  2. Student CRUD (`/students`, `/add_student`, `/edit_student/<id>`, `/api/students`, `/api/students/<id>`)
  3. Student Search / Filtering (client-side search in `templates/students.html`)
  4. Attendance Management (`/admin/attendance`, `/api/attendance`, `/api/attendance/student/<id>`)
  5. Grade Viewing, Updating & Deletion (`/api/grades/student/<id>`, `/api/grades/<id>`)
  6. User Role Management & Audit Logs (`/admin/users`, `/admin/audit-logs`, `/api/users`, `/api/audit-logs`)
  7. Student Profile & Profile Picture Upload/Delete (`/student/<id>`, `/api/students/<id>/profile-picture`)
  8. Analytics (`/api/students/analytics`)

---

### Task 1: Test Scenarios and Black-Box Testing (35 Marks)
* **Requirement:** At least 5 test scenarios and at least 12 test cases collectively covering all 6 techniques.
* **Compatibility:** **Full Match.**
  * **Equivalence Partitioning (EP):**
    * Student `name` length (`>= 3` characters vs `< 3`) and alphanumeric `roll` validation (`/^[0-9A-Za-z]+$/`) in `templates/add_student.html`.
    * Grade `marks` brackets (`>=90` → `A+`, `80–89` → `A`, `70–79` → `B`, `60–69` → `C`, `50–59` → `D`, `<50` → `F`) in `update_grade()`.
    * Profile picture file extensions (`png`, `jpg`, `jpeg`, `gif` vs disallowed extensions) in `upload_profile_picture()`.
  * **Boundary Value Analysis (BVA):**
    * Student name length boundaries (`2`, `3`, `4` characters).
    * Marks boundaries (`-1`, `0`, `49`, `50`, `59`, `60`, `69`, `70`, `79`, `80`, `89`, `90`, `100`, `101`).
  * **Decision Table Testing:**
    * Role-Based Access Control matrix (`Admin` vs `User` vs `Unauthenticated`) across actions (View Students, Add/Edit/Delete Student, Change User Role, View Audit Logs).
    * Registration / Login condition combinations (valid inputs, missing fields, password mismatch, duplicate username/email).
  * **State Transition Testing:**
    * Authentication & session lifecycle (`Unauthenticated → Logged In (User/Admin) → Logged Out → Redirected to /login`).
    * Registration role transition (`0 users → First user becomes admin → Subsequent users become user`).
    * Student record lifecycle (`Created → Updated → Picture Uploaded/Deleted → Deleted`).
  * **Scenario-Based Testing:**
    * End-to-end workflows (e.g., Register → Login as Admin → Add Student → Search Student → Edit Student → Mark Attendance → Delete Student → Logout).
  * **Error Guessing:**
    * Duplicate roll number submission, special characters in roll number, empty/whitespace inputs, accessing admin routes as a `user` (`403`), or attempting to change your own role (`400` in `change_user_role()`).

---

### Task 2: Basic White-Box Testing (10 Marks)
* **Requirement:** Select 1 function containing conditions or loops, draw its Control Flow Graph (CFG), calculate cyclomatic complexity, identify independent paths, and design test cases.
* **Compatibility:** **Full Match.** Strong candidate functions in `backend/app.py`:
  * `update_grade(grade_id)` (lines 760–794): Contains admin check, `if/elif/else` chain for grade calculation (`A+`, `A`, `B`, `C`, `D`, `F`), and `try/except`.
  * `upload_profile_picture(student_id)` (lines 822–874): Multiple sequential `if` guards (`is_admin()`, missing file, empty filename, `allowed_file()`, student existence check) and `try/except`.
  * `login()` (lines 155–191) or `change_user_role(user_id)` (lines 479–512).

---

### Task 3: Test Execution and Defect Reporting (10 Marks)
* **Requirement:** Execute the 12 test cases, record expected vs actual results, Pass/Fail status, and document defects with reproduction steps and screenshots.
* **Compatibility:** **Full Match.** The app runs locally via Flask and already contains several real defects (listed in Section 2) that can be discovered, reproduced, and documented in defect reports.

---

### Task 4: Selenium Web Automation (15 Marks)
* **Requirement:** Automate at least 3 test cases from Task 1 using **Selenium WebDriver with JavaScript** (navigation, element interaction, positive/negative testing, waits, logging/screenshots).
* **Compatibility:** **Full Match.**
  * Templates use straightforward DOM IDs (`#username`, `#password`, `#confirm`, `#name`, `#roll`, `#branch`, `#year`, `#searchBox`, `#loginForm`, `#registerForm`, `#add-student-form`, `#editForm`).
  * *Tip for negative UI assertions:* Because of the hidden-alert bug on `login.html` / `register.html` (see Section 2), negative tests on `add_student.html` (where `#message` is visible) or URL/redirect assertions on `/login` work more reliably unless you report the hidden alert as a defect.

---

### Task 5: API Testing Using Postman (10 Marks)
* **Requirement:** Test at least 4 API requests across different HTTP methods (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`), including ≥1 negative case, HTTP status assertions, and response field validation.
* **Compatibility:** **Full Match.** Supported endpoints in `backend/app.py`:
  * **`GET`:** `/api/students` (`200`), `/api/students/<id>` (`200` / `404`), `/api/students/analytics` (`200`), `/api/users` (`200` / `403`), `/api/audit-logs` (`200` / `403`), `/api/attendance` (`200` / `403`), `/api/attendance/student/<id>` (`200` / `401`), `/api/grades/student/<id>` (`200` / `401`).
  * **`POST`:** `/login` (`200` / `400` / `401`), `/register` (`200` / `400`), `/api/students` (`201` / `400` / `403`), `/api/attendance` (`201` / `403`), `/api/students/<id>/profile-picture` (`200` / `400` / `403` / `404`).
  * **`PUT`:** `/api/students/<id>` (`200` / `400` / `403` / `404`), `/api/users/<id>/role` (`200` / `400` / `403` / `404`), `/api/grades/<id>` (`200` / `403`).
  * **`DELETE`:** `/api/students/<id>` (`200` / `403` / `404`), `/api/attendance/<id>` (`200` / `403`), `/api/grades/<id>` (`200` / `403`), `/api/students/<id>/profile-picture` (`200` / `403` / `404`).

---

### Task 6: Performance Testing Using JMeter (10 Marks)
* **Requirement:** Load test 1 endpoint with 5 and 20 concurrent virtual users; compare average response time, throughput, and error rate.
* **Compatibility:** **Full Match.**
  * Endpoints like `GET /api/students`, `GET /api/students/analytics`, or `GET /login` work directly without session cookies.

---

### Task 7: Collaboration Using Git and GitHub (5 Marks)
* **Requirement:** Create a GitHub repository, make meaningful contributions from all group members, use ≥1 feature branch and pull request, and maintain a `README.md` with setup/execution instructions.
* **Compatibility:** **Requires Own Repo.**
  * Since `sarthak-hello/Student-Management-System` belongs to a third party, you cannot merge pull requests there. Create a **new GitHub repository** (or fork) for your group to store the app + testing artifacts (Selenium JS scripts, Postman collection, JMeter `.jmx`, report, and updated `README.md`) and use feature branches + PRs there.

---

### Task 8: Final Testing Summary (5 Marks)
* **Requirement:** Concise summary of techniques applied, outcomes, defects, Selenium/Postman/JMeter findings, and overall quality assessment.
* **Compatibility:** **Full Match.**

---

## 2. Notable Caveats & Built-in Defects Found

### Setup & Testing Caveats
1. **Pre-populated Database (`backend/students.db`):**
   * The repository ships with an existing SQLite database containing 3 users (`Harshal Barhate` as `admin`, plus `hardik` and `sarthak chandra` as `user`) and 6 student records.
   * Because `register()` in `backend/app.py` only assigns the `admin` role when the `users` table is empty (`user_count == 0`), **any new account you register will only get the read-only `user` role**.
   * **Fix:** Delete `backend/students.db` before running `backend/app.py` (as noted in `SETUP.md`), then register your first user to obtain `admin` access.
2. **Session-Cookie Authentication in Postman:**
   * Protected endpoints (`POST`/`PUT`/`DELETE` on students, users, attendance, grades) check Flask session cookies (`session["role"] == "admin"`).
   * In Postman, execute `POST /login` with valid admin credentials first—Postman's cookie jar will automatically send the session cookie on subsequent requests to `localhost:5000`.
3. **Python & Node.js Environment Setup:**
   * `flask` is not installed globally on this machine (`ModuleNotFoundError: No module named 'flask'`), so create a Python virtual environment (`python -m venv venv`) and install dependencies.
   * `requirements.txt` contains duplicate lines (`Flask`, `Flask-Cors`, `Werkzeug`) and lists `gunicorn` (a Linux/Unix server not needed on Windows; run `python backend/app.py` or `flask run` locally).
   * `node` is not currently on `PATH` (`Python 3.12.10` is installed, `node` is missing/not in `PATH`). Node.js must be installed and available on `PATH` to run **Task 4 (Selenium with JavaScript)**.

---

### Built-in Application Defects (Useful for Task 3 Defect Reports)

1. **Missing Grade Creation & Page Routes (`404` Errors)**
   * **Where:** `templates/grades.html` (lines 160, 187), `templates/student_profile.html` (line 713), `backend/app.py`.
   * **Issue:** `grades.html` and `student_profile.html` send requests to `GET /api/grades` and `POST /api/grades`, and `grades.html` links to `/admin/grades`. None of these routes exist in `backend/app.py` (only `/api/grades/student/<int:student_id>` `GET`, `/api/grades/<int:grade_id>` `PUT`, and `/api/grades/<int:grade_id>` `DELETE` are implemented).
   * **Impact:** Admins cannot add new grades through the UI or API.

2. **Hidden Error & Success Alerts on Login and Register Pages**
   * **Where:** `templates/login.html` (lines 23–24, 101–105) and `templates/register.html` (lines 23–25, 120–124).
   * **Issue:** `.alert` sets `display: none;`, and `showAlert(message, type)` changes `alert.className` to `alert alert-error` or `alert alert-success`, neither of which sets `display: block;` (unlike `templates/edit_student.html`, which includes `display: block;`).
   * **Impact:** Validation and authentication error messages (e.g., `"Invalid credentials"`, `"Passwords do not match"`) are populated in the DOM but remain invisible to the user.

3. **Branch & Year Dropdown Value Mismatch Between Add and Edit Pages**
   * **Where:** `templates/add_student.html` (lines 113–129) vs. `templates/edit_student.html` (lines 105–122) & `templates/students.html` (lines 412–420).
   * **Issue:** `add_student.html` saves Branch as `Computer`, `IT`, `Mechanical`, `Civil`, or `ENTC` and Year as `FE`, `SE`, `TE`, or `BE`. Meanwhile, `edit_student.html` only provides `CSE`, `ECE`, `ME`, `CE` and `1`, `2`, `3`, `4`. Additionally, `getBranchClass()` in `students.html` only styles `CSE`, `ECE`, `ME`, `CE`.
   * **Impact:** Editing a student created via the Add Student page fails to pre-select their existing Branch and Year in the Edit form.

4. **Missing Authentication & Input Validation on Student API Endpoints**
   * **Where:** `backend/app.py` (`get_students`, `get_student`, `analytics`, `add_student`, `update_student`).
   * **Issue:**
     * `GET /api/students`, `GET /api/students/<int:student_id>`, and `GET /api/students/analytics` do not check `is_logged_in()`, exposing student records and counts without authentication.
     * `add_student()` and `update_student()` directly index `data["name"]`, `data["roll"]`, `data["branch"]`, and `data["year"]` without checking for missing keys or `None` JSON bodies, causing an unhandled `KeyError` / `TypeError` (`500 Internal Server Error`) instead of a `400 Bad Request`.
