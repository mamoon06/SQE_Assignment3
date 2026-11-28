# Task 7: Collaboration Using Git and GitHub

**Course:** SE3002 – Software Quality Engineering  
**Assignment:** 3  
**Task:** 7 — Collaboration Using Git and GitHub (5 Marks)

---

## 1. Overview

This document records the Git branching strategy, commit history, and collaboration workflow used to manage and deliver all SQE Assignment 3 testing deliverables via GitHub.

---

## 2. Repository Information

| Item | Details |
|------|---------|
| **GitHub Repository** | https://github.com/mamoon06/SQE_Assignment3 |
| **Main Branch** | `main` |
| **Feature Branch** | `feature/testing-deliverables` |
| **Platform** | GitHub |

---

## 3. Branching Strategy

We used a **feature-branch workflow**:

1. `main` — Stable baseline branch. Contains the cloned Student Management System source code, project README, and `.gitignore`.
2. `feature/testing-deliverables` — Work branch. All testing deliverables (documentation, Postman collection, screenshots) were committed here before being merged into `main` via a Pull Request.

This mirrors industry practice where new work is never committed directly to `main`; instead it goes through a review process (Pull Request) before merging.

---

## 4. Commit History

| Commit Hash | Branch | Author | Message | Contents |
|-------------|--------|--------|---------|----------|
| `c389ab8` | `main` | Mamoon Siraj | `chore: initial setup of Student Management System and README` | Cloned app source code, root `README.md`, `.gitignore` |
| `68244b1` | `feature/testing-deliverables` | Mamoon Siraj | `test: add Task 1 black-box docs, Task 3 execution/defects, and Task 5 Postman tests` | `Documentation/` (3 files), `Postman/` (2 files), `Screenshots/` (12 PNGs) |

---

## 5. Pull Request

A Pull Request was opened on GitHub to merge `feature/testing-deliverables` into `main`.

| Field | Details |
|-------|---------|
| **PR Title** | `test: add SQE Task 1, 3, and 5 testing deliverables` |
| **Base Branch** | `main` |
| **Compare Branch** | `feature/testing-deliverables` |
| **PR URL** | https://github.com/mamoon06/SQE_Assignment3/pull/1 *(update if number differs)* |

### PR Description

> ## Summary
> This pull request adds all testing deliverables for SQE Assignment 3 (Tasks 1, 3, and 5).
>
> ### Changes included
> - **Documentation/Task1_Test_Scenarios_and_BlackBox_Testing.md** – 5 test scenarios and 12 black-box test cases (EP, BVA, Decision Table, State Transition, Scenario-Based, Error Guessing)
> - **Documentation/Task3_Test_Execution_and_Defect_Report.md** – Execution report (10 Pass, 2 Fail) with 2 defect reports (DEF-01, DEF-02) and screenshots
> - **Documentation/Task5_Postman_API_Testing.md** – Postman API test documentation covering POST, GET, PUT, DELETE, and negative testing
> - **Postman/** – Exported collection and execution results (6/6 PASS)
> - **Screenshots/** – 12 browser test screenshots from Task 3 execution

---

## 6. File Structure on GitHub

After both commits, the repository on GitHub contains:

```
SQE_Assignment3/
├── Student-Management-System/        # Cloned application source
│   ├── backend/
│   │   ├── app.py                    # Flask application (939 lines)
│   │   ├── students.db               # SQLite database
│   │   └── templates/                # HTML templates
│   └── ...
├── Documentation/                    # All assignment documentation
│   ├── Task1_Test_Scenarios_and_BlackBox_Testing.md
│   ├── Task3_Test_Execution_and_Defect_Report.md
│   ├── Task5_Postman_API_Testing.md
│   └── Task7_Git_GitHub_Collaboration.md   ← this file
├── Postman/
│   ├── Student_Management_System.postman_collection.json
│   └── Postman_Execution_Results.json
├── Screenshots/
│   ├── TC01_register_success.png
│   ├── TC02_duplicate_registration.png
│   ├── TC03_login_admin.png
│   ├── TC04_login_user.png
│   ├── TC05_add_student.png
│   ├── TC06_view_students.png
│   ├── TC07_edit_student.png
│   ├── TC08_delete_student.png
│   ├── TC09_edit_dropdown_defect.png
│   ├── TC10_delete_then_view.png
│   ├── TC11_login_error_hidden.png
│   └── TC12_register_validation.png
├── README.md
└── .gitignore
```

---

## 7. Git Commands Used

The following Git commands were executed during this task:

```bash
# Initialize repository
git init
git config user.name "Mamoon Siraj"
git config user.email "mamoonsiraj2006@gmail.com"

# First commit — baseline on main
git add .
git commit -m "chore: initial setup of Student Management System and README"
git branch -M main
git remote add origin https://github.com/mamoon06/SQE_Assignment3.git
git push -u origin main

# Create and switch to feature branch
git checkout -b feature/testing-deliverables

# Second commit — all testing deliverables
git add Documentation/ Postman/ Screenshots/
git commit -m "test: add Task 1 black-box docs, Task 3 execution/defects, and Task 5 Postman tests"
git push -u origin feature/testing-deliverables

# Pull Request created on GitHub (browser)
# Base: main  ←  Compare: feature/testing-deliverables
```

---

## 8. Collaboration Notes

- **Conventional Commits** were used for commit messages (`chore:`, `test:`) to make the history readable.
- The **feature branch** isolates testing work from the stable main branch — if a reviewer finds an issue, they can request changes on the PR without breaking `main`.
- Each task's documentation is in a **separate, clearly named file** so group members can independently update their own task documents.
- Group members can clone the repo and push their own branches:

```bash
git clone https://github.com/mamoon06/SQE_Assignment3.git
git checkout -b feature/<your-name>-task<number>
# ... make changes ...
git push origin feature/<your-name>-task<number>
# Then open a PR from GitHub UI
```

---

## 9. Screenshots Reference

All 12 test execution screenshots captured during Task 3 are stored in the `Screenshots/` folder and referenced in `Task3_Test_Execution_and_Defect_Report.md`. They are also visible directly on GitHub at:

https://github.com/mamoon06/SQE_Assignment3/tree/feature/testing-deliverables/Screenshots

---

*Document prepared for SQE Assignment 3, Task 7.*
