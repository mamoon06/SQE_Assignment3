# Task 5: API Testing Using Postman

**Application Under Test:** Student Management System (`http://127.0.0.1:5000`)  
**Exported Collection:** `Postman/Student_Management_System.postman_collection.json`  
**Execution Results File:** `Postman/Postman_Execution_Results.json`  
**Summary:** 6 Requests Executed | **6 Passed** | **12/12 Assertions Passed**

---

## 1. Requests Tested (Covering `POST`, `GET`, `PUT`, `DELETE` + Negative Case)

| # | Request Name | Method & Endpoint | Request Body | Assertions Checked | Observed HTTP Status & Response | Result |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| **1** | Admin Login | `POST /login` | `{"username":"admin1","password":"Admin@123"}` | • Status is `200`<br>• `message === "Login successful"`<br>• `role === "admin"` | `200 OK`<br>`{"message": "Login successful", "role": "admin"}` | **PASS** |
| **2** | Add Student | `POST /api/students` | `{"name":"Zainab Malik","roll":"21CS99","branch":"Computer","year":"SE"}` | • Status is `201`<br>• `message === "Student added successfully"` | `201 Created`<br>`{"message": "Student added successfully"}` | **PASS** |
| **3** | Get All Students | `GET /api/students` | *(None)* | • Status is `200`<br>• Response is an array<br>• Contains `roll === "21CS99"` with `name === "Zainab Malik"`, `branch === "Computer"`, `year === "SE"`<br>• Saves `id` to `{{studentId}}` | `200 OK`<br>Returned array including `{"id": 3, "name": "Zainab Malik", "roll": "21CS99", "branch": "Computer", "year": "SE", "profile_picture": null}` | **PASS** |
| **4** | Update Student | `PUT /api/students/{{studentId}}` | `{"name":"Zainab Tariq","roll":"21CS99","branch":"IT","year":"TE"}` | • Status is `200`<br>• `message === "Student updated successfully"` | `200 OK`<br>`{"message": "Student updated successfully"}` | **PASS** |
| **5** | Delete Student | `DELETE /api/students/{{studentId}}` | *(None)* | • Status is `200`<br>• `message === "Student deleted successfully"` | `200 OK`<br>`{"message": "Student deleted successfully"}` | **PASS** |
| **6** | Get Non-Existent Student **(Negative)** | `GET /api/students/99999` | *(None)* | • Status is `404`<br>• `error === "Student not found"` | `404 Not Found`<br>`{"error": "Student not found"}` | **PASS** |

---

## 2. How to Explain & Re-run in Postman (Presentation Notes)

1. **Session Cookie Handling:**  
   Protected CRUD endpoints (`POST`, `PUT`, `DELETE` on `/api/students`) require an authenticated `admin` Flask session. Running **Request 01 (`POST /login`)** first causes Postman's built-in cookie jar to store the Flask session cookie and automatically attach it to Requests 02–05.
2. **Dynamic Chaining (`{{studentId}}`):**  
   **Request 03 (`GET /api/students`)** finds the newly created student (`roll === "21CS99"`) and stores its `id` in the collection variable `studentId` via `pm.collectionVariables.set("studentId", created.id)`. Requests 04 (`PUT`) and 05 (`DELETE`) then use `{{studentId}}`, leaving the database clean after the run.
3. **Negative Testing:**  
   **Request 06 (`GET /api/students/99999`)** verifies error handling when requesting a non-existent student ID, asserting both the `404 Not Found` status code and the JSON error message `"Student not found"`.
4. **Running in Postman GUI:**  
   1. Start the Flask app locally: `.venv\Scripts\python.exe Student-Management-System\backend\app.py`
   2. Open Postman → **Import** → select `Postman/Student_Management_System.postman_collection.json`.
   3. Click **Run collection** on `Student Management System - SQE Task 5` to execute all 6 requests in order and view the green test assertions.
