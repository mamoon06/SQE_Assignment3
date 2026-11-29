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
