# Task 1: Test Scenarios and Black-Box Testing

**Application Under Test (AUT):** Student Management System (Flask + SQLite Web App)  
**Scope:** 5 Test Scenarios and 12 Black-Box Test Cases covering all 6 required techniques.

---

## 1. Test Scenarios Identified

| Scenario ID | Test Scenario | Target Feature | Justification for Selection |
| :--- | :--- | :--- | :--- |
| **TS-01** | User Registration & Login Authentication | `/register`, `/login`, `/logout` | Entry point of the application; controls session state and role assignment (`admin` for first user, `user` for subsequent users). |
| **TS-02** | Role-Based Access Control (RBAC) | `/add_student`, `/admin/dashboard`, `/api/students` | Core security requirement separating Admin (full CRUD) from Regular User (read-only) and Unauthenticated visitors. |
| **TS-03** | Add Student & Input Validation | `/add_student` | Primary data-entry form enforcing name minimum length (`>= 3` characters) and alphanumeric roll number rules. |
| **TS-04** | Student Search, Edit & Delete (CRUD Lifecycle) | `/students`, `/edit_student/<id>` | Verifies end-to-end management of existing student records (filtering, updating, and deleting). |
| **TS-05** | Duplicate Prevention & Error Handling | `/login`, `/add_student` | Ensures invalid credentials and duplicate roll numbers are handled gracefully with clear feedback to the user. |

---

## 2. Black-Box Techniques, Tables & Diagrams

### 2.1 Equivalence Partitioning (EP)
**Selected Feature:** Add Student — Roll Number & Student Name (`templates/add_student.html`)  
**Justification:** The Roll Number field accepts only alphanumeric characters (`/^[0-9A-Za-z]+$/`) and rejects spaces or special symbols. Partitioning inputs into valid and invalid classes tests both behaviors with minimal test cases.

| Field | Partition | Input Class | Representative Value | Expected Result |
| :--- | :--- | :--- | :--- | :--- |
| **Roll Number** | Valid Partition | Alphanumeric only (`0-9`, `A-Z`, `a-z`) | `21CS01` | Accepted by validation; student saved |
| **Roll Number** | Invalid Partition | Contains hyphens, `@`, or spaces | `21-CS@01` | Rejected (`"Roll number must be alphanumeric."`) |

---

### 2.2 Boundary Value Analysis (BVA)
**Selected Feature:** Add Student — Name Minimum Length (`templates/add_student.html`)  
**Justification:** Both the HTML input (`minlength="3"`) and JavaScript validator (`if (name.length < 3)`) enforce a lower boundary of **3 characters**. Testing `2` (just below minimum) and `3` (exact minimum) directly checks this boundary.

| Boundary Condition | Name Length | Sample Input | Expected Result |
| :--- | :---: | :--- | :--- |
| Below Minimum (`min - 1`) | 2 chars | `"Ab"` | Rejected (`"Name must be at least 3 characters."` / HTML5 validation blocks submit) |
| At Minimum (`min`) | 3 chars | `"Ali"` | Accepted; student added successfully |

---

### 2.3 Decision Table Testing
**Selected Feature:** Role-Based Access Control on `/add_student` (`backend/app.py`)  
**Justification:** Access to admin-only pages and actions depends on two boolean conditions: whether the user is logged in and whether their role is `admin`.

| Conditions / Actions | Rule 1 | Rule 2 | Rule 3 |
| :--- | :---: | :---: | :---: |
| **C1: User Logged In?** | Yes | Yes | No |
| **C2: User Role == `admin`?** | Yes | No (`user`) | N/A |
| **A1: Allow Access to `/add_student`** | **Yes** | No | No |
| **A2: Redirect to `/login`** | No | **Yes** | **Yes** |
| **Mapped Test Case** | **TC-05** | **TC-06** | *(Covered via TC-08)* |

---

### 2.4 State Transition Testing
**Selected Feature:** User Authentication & Session State (`backend/app.py`)  
**Justification:** Protected pages depend on session state transitions between unauthenticated and authenticated states.

```
  [S1: Unauthenticated] ──(Valid Login)──> [S2: Authenticated (Admin/User)]
           ^                                              │
           │                                       (Click Logout /logout)
           │                                              v
           └────(Visit /admin/dashboard)──── [S3: Session Cleared (Logged Out)]
```

| Transition | Current State | Event / Input | Next State | Mapped Test Case |
| :--- | :--- | :--- | :--- | :--- |
| **T1** | S1: Unauthenticated | Login with valid Admin credentials | S2: Authenticated (Admin) | **TC-07** |
| **T2 → T3** | S2: Authenticated | Visit `/logout`, then visit `/admin/dashboard` | S3 → Redirect to `/login` (S1) | **TC-08** |

---

### 2.5 Scenario-Based Testing
**Selected Feature:** Student Search, Edit & Delete Lifecycle (`templates/students.html`, `templates/edit_student.html`)  
**Justification:** Simulates realistic end-to-end admin workflows across multiple screens.
* **TC-09:** Search for an existing student (`"Ali"`), open their Edit page, verify saved Branch/Year values load correctly, and update their name.
* **TC-10:** Delete a student (`"Ali Khan"`) using the Delete confirmation modal and verify removal persists after refresh.

---

### 2.6 Error Guessing
**Selected Feature:** Login Error Display & Duplicate Roll Handling  
**Justification:** Based on common user mistakes and typical web app defects—entering an incorrect password and submitting a duplicate unique identifier (Roll Number).
* **TC-11:** Submit `/login` with a valid username and an incorrect password; verify a visible error alert is shown.
* **TC-12:** Submit `/add_student` with a Roll Number that already exists in the database; verify duplicate rejection message.

---

## 3. Detailed Test Cases (12 Total)

| TC ID | Scenario | Technique | Test Case Title | Preconditions | Input / Test Data | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | TS-03 | Equivalence Partitioning | Add student with valid alphanumeric roll (Valid Partition) | Logged in as Admin on `/add_student` | Name: `Ali Khan`, Roll: `21CS01`, Branch: `Computer`, Year: `SE` | Form submits successfully (`201 Created`) and displays `"Student added successfully!"`. |
| **TC-02** | TS-03 | Equivalence Partitioning | Add student with special characters in roll (Invalid Partition) | Logged in as Admin on `/add_student` | Name: `Sara Ahmed`, Roll: `21-CS@01`, Branch: `IT`, Year: `FE` | Form rejects submission and displays `"Roll number must be alphanumeric."`. |
| **TC-03** | TS-03 | Boundary Value Analysis | Add student with 2-character name (`min - 1`) | Logged in as Admin on `/add_student` | Name: `Ab`, Roll: `21CS02`, Branch: `IT`, Year: `FE` | Submission is blocked (HTML5/JS validation) and student is not created. |
| **TC-04** | TS-03 | Boundary Value Analysis | Add student with 3-character name (`min`) | Logged in as Admin on `/add_student` | Name: `Ali`, Roll: `21CS02`, Branch: `IT`, Year: `FE` | Student is accepted (`201 Created`) and `"Student added successfully!"` is displayed. |
| **TC-05** | TS-02 | Decision Table | Admin accesses Add Student page (Rule 1) | Logged in as Admin (`admin1`) | Navigate to `GET /add_student` | Add Student page loads (`200 OK`) displaying the form. |
| **TC-06** | TS-02 | Decision Table | Regular user attempts to access Add Student page (Rule 2) | Logged in as Regular User (`user1`) | Navigate to `GET /add_student` | Access is denied; user is redirected to `/login`. |
| **TC-07** | TS-01 | State Transition | Login transitions Unauthenticated to Admin Dashboard | Registered Admin account `admin1` exists; currently logged out | Username: `admin1`, Password: `Admin@123` on `/login` | Login succeeds and redirects to `/admin/dashboard`. |
| **TC-08** | TS-01 | State Transition | Logout clears session and blocks protected route | Logged in as Admin (`admin1`) | Click `/logout`, then navigate to `/admin/dashboard` | Session is cleared and accessing `/admin/dashboard` redirects to `/login`. |
| **TC-09** | TS-04 | Scenario-Based | Search and edit existing student record | Logged in as Admin; student `Ali` (`21CS02`, `IT`, `FE`) exists | Search `Ali` on `/students` → click Edit → verify Branch (`IT`) & Year (`FE`) load → change Name to `Ali Raza` → Save | Search filters to `Ali`, Edit form pre-populates `IT` and `FE`, and saving updates the record with `"Student updated successfully!"`. |
| **TC-10** | TS-04 | Scenario-Based | Delete student via confirmation modal | Logged in as Admin; student `Ali Khan` (`21CS01`) exists | On `/students`, click Delete on `Ali Khan` → click Confirm Delete → refresh page | Student is deleted, `"Student deleted successfully"` alert appears, and row stays absent after reload. |
| **TC-11** | TS-05 | Error Guessing | Login with wrong password shows visible error | Admin account `admin1` exists; on `/login` | Username: `admin1`, Password: `WrongPassword` | User stays on `/login` and a **visible** error banner (`"Invalid credentials"`) is shown. |
| **TC-12** | TS-05 | Error Guessing | Add student with duplicate roll number | Logged in as Admin; roll `21CS02` already exists | Name: `Bilal Tariq`, Roll: `21CS02`, Branch: `Civil`, Year: `TE` | Submission is rejected and `"Roll number already exists!"` is displayed. |
