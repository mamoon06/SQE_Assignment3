# Task 3: Test Execution and Defect Reporting

**Application Under Test (AUT):** Student Management System (`http://127.0.0.1:5000`)  
**Execution Summary:** 12 Executed | **10 Passed** | **2 Failed**  
**Screenshots Folder:** `Screenshots/`

---

## 1. Test Execution Report

| TC ID | Input / Test Data | Expected Result | Actual Result | Status | Screenshot |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **TC-01** | Name: `Ali Khan`, Roll: `21CS01`, Branch: `Computer`, Year: `SE` | Form submits (`201 Created`) and displays `"Student added successfully!"` | Form submitted cleanly and displayed `"Student added successfully!"` | **PASS** | `Screenshots/TC01_AddStudent_Valid.png` |
| **TC-02** | Name: `Sara Ahmed`, Roll: `21-CS@01`, Branch: `IT`, Year: `FE` | Form rejects input and displays `"Roll number must be alphanumeric."` | Form blocked submission and displayed `"Roll number must be alphanumeric."` | **PASS** | `Screenshots/TC02_AddStudent_InvalidRoll.png` |
| **TC-03** | Name: `Ab` (2 chars), Roll: `21CS02`, Branch: `IT`, Year: `FE` | Submission blocked; student is not created | HTML5 `minlength="3"` blocked submission (`"Please lengthen this text to 3 characters or more (you are currently using 2 characters)."`). | **PASS** | `Screenshots/TC03_BVA_NameLength2.png` |
| **TC-04** | Name: `Ali` (3 chars), Roll: `21CS02`, Branch: `IT`, Year: `FE` | Student accepted (`201 Created`) and `"Student added successfully!"` shown | Form submitted and displayed `"Student added successfully!"` | **PASS** | `Screenshots/TC04_BVA_NameLength3.png` |
| **TC-05** | Logged in as Admin (`admin1`); navigate to `/add_student` | Add Student page loads (`200 OK`) with form visible | `/add_student` loaded with heading `"Add New Student"` and input form. | **PASS** | `Screenshots/TC05_Admin_AddStudent_Access.png` |
| **TC-06** | Logged in as Regular User (`user1`); navigate to `/add_student` | Access denied; redirected to `/login` | Redirected to `http://127.0.0.1:5000/login` without exposing the form. | **PASS** | `Screenshots/TC06_User_Access_Denied_Redirect.png` |
| **TC-07** | Username: `admin1`, Password: `Admin@123` on `/login` | Login succeeds and redirects to `/admin/dashboard` | Redirected to `http://127.0.0.1:5000/admin/dashboard` with stats & charts. | **PASS** | `Screenshots/TC07_Admin_Dashboard_Login.png` |
| **TC-08** | Visit `/logout`, then visit `/admin/dashboard` | Session cleared; `/admin/dashboard` redirects to `/login` | `/logout` redirected to `/login`, and `/admin/dashboard` redirected back to `/login`. | **PASS** | `Screenshots/TC08_Logout_Protected_Redirect.png` |
| **TC-09** | On `/students`, search `Ali` → click Edit on `Ali` (`21CS02`, Branch `IT`, Year `FE`) | Search filters to `Ali`; Edit form pre-populates `IT` and `FE` and saves updates | Search found `Ali`, but on `/edit_student/2`, **Branch and Year dropdowns loaded blank (`""`)** because `IT` and `FE` do not exist in the Edit form options. | **FAIL** | `Screenshots/TC09_Edit_Student_Dropdown_Mismatch.png` |
| **TC-10** | On `/students`, delete `Ali Khan` (`21CS01`) → confirm modal → refresh | Alert `"Student deleted successfully"` shown; row stays absent after reload | JS alert `"Student deleted successfully"` appeared; `Ali Khan` was removed and stayed absent after page reload. | **PASS** | `Screenshots/TC10_Delete_Student_Verified.png` |
| **TC-11** | Username: `admin1`, Password: `WrongPassword` on `/login` | Stay on `/login` and show a **visible** `"Invalid credentials"` error banner | Stayed on `/login`, but **no error message was visible** on screen (`#alert` remained `display: none` despite containing `"Invalid credentials"` in the DOM). | **FAIL** | `Screenshots/TC11_Login_Invalid_Error_Hidden.png` |
| **TC-12** | Name: `Bilal Tariq`, Roll: `21CS02` (existing), Branch: `Civil`, Year: `TE` | Submission rejected with `"Roll number already exists!"` | Rejected submission and displayed `"Roll number already exists!"` | **PASS** | `Screenshots/TC12_Duplicate_Roll.png` |

---

## 2. Defect Reports

### Defect DEF-01: Edit Student Page Fails to Load Branch and Year Added via Add Student
* **Related Test Case:** `TC-09`
* **Severity:** Major | **Priority:** High
* **Environment:** Local Flask (`http://127.0.0.1:5000`), Google Chrome
* **Screenshot:** `Screenshots/TC09_Edit_Student_Dropdown_Mismatch.png`

**Steps to Reproduce:**
1. Log in as an `admin` user (`admin1`).
2. Open `/add_student` and create a student with Name `Ali`, Roll `21CS02`, Branch `IT`, Year `FE`.
3. Navigate to `/students` and click **Edit** on `Ali` (`21CS02`).

**Expected Behavior:**  
The Edit Student form (`/edit_student/2`) should pre-select Branch = `IT` and Year = `FE` from the existing student record.

**Actual Behavior:**  
Both the **Branch** and **Year** dropdowns render completely blank (`""`), requiring the admin to pick incompatible options before saving.

**Root Cause:**  
`templates/add_student.html` uses Branch values `Computer, IT, Mechanical, Civil, ENTC` and Year values `FE, SE, TE, BE`, whereas `templates/edit_student.html` defines different `<option>` values (`CSE, ECE, ME, CE` and `1, 2, 3, 4`).

---

### Defect DEF-02: Invalid Login Error Message Is Hidden from the User
* **Related Test Case:** `TC-11`
* **Severity:** Major | **Priority:** High
* **Environment:** Local Flask (`http://127.0.0.1:5000`), Google Chrome
* **Screenshot:** `Screenshots/TC11_Login_Invalid_Error_Hidden.png`

**Steps to Reproduce:**
1. Open `http://127.0.0.1:5000/login`.
2. Enter valid username `admin1` and an incorrect password `WrongPassword`.
3. Click **Login**.

**Expected Behavior:**  
A visible red error alert stating `"Invalid credentials"` should appear above the form.

**Actual Behavior:**  
The form stays on `/login` with no visible feedback shown to the user. Inspecting the DOM confirms `#alert` holds the text `"Invalid credentials"`, but its computed CSS property remains `display: none`.

**Root Cause:**  
In `templates/login.html` (and similarly in `templates/register.html`), the `.alert` CSS rule sets `display: none;`, while `.alert-error` (and `.alert-success`) do not override it with `display: block;`. When `showAlert()` updates `alert.className`, the element stays hidden.
