"""White-box tests for update_grade() – Task 2.
Run from the project root:  pytest -v tests/
"""
import sqlite3
import pytest
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "Student-Management-System", "backend"))
import app as appmod


@pytest.fixture
def client(tmp_path, monkeypatch):
    db = str(tmp_path / "test.db")
    monkeypatch.setattr(appmod, "DB_PATH", db)
    appmod.init_db()
    conn = sqlite3.connect(db)
    conn.execute("INSERT INTO users (username,email,password_hash,role) VALUES ('admin','a@a.com','x','admin')")
    conn.execute("INSERT INTO students (name,roll,branch,year) VALUES ('S','R1','CS','1')")
    conn.execute("INSERT INTO grades (student_id,subject,marks,semester) VALUES (1,'Math',0,'1')")
    conn.commit(); conn.close()
    appmod.app.config["TESTING"] = True
    appmod.app.config["PROPAGATE_EXCEPTIONS"] = False   # see real 500 responses
    return appmod.app.test_client()


def as_admin(client):
    with client.session_transaction() as s:
        s["user_id"], s["username"], s["role"] = 1, "admin", "admin"


def put(client, body, gid=1):
    return client.put(f"/api/grades/{gid}", json=body)


# P1
def test_wb01_non_admin_forbidden(client):
    r = put(client, {"marks": 75})
    assert r.status_code == 403


# P2–P7 (+ boundaries WB-09 / WB-10)
@pytest.mark.parametrize("marks,expected", [
    (95, "A+"), (85, "A"), (75, "B"), (65, "C"), (55, "D"), (30, "F"),   # WB-02..07
    (90, "A+"), (89.99, "A"), (50, "D"), (49.99, "F"),                   # boundaries
])
def test_grade_paths(client, marks, expected):
    as_admin(client)
    r = put(client, {"marks": marks})
    assert r.status_code == 200
    assert r.get_json()["grade"] == expected


# P8
def test_wb08_db_failure_returns_500(client, monkeypatch):
    as_admin(client)
    def boom(*a, **k): raise sqlite3.OperationalError("db down")
    monkeypatch.setattr(appmod.sqlite3, "connect", boom)
    r = put(client, {"marks": 95})
    assert r.status_code == 500
    assert "error" in r.get_json()


# ---- Robustness checks: expected to expose defects (xfail until fixed) ----
@pytest.mark.xfail(reason="DEFECT: float() outside try -> HTML 500", strict=False)
def test_wb11_non_numeric_marks(client):
    as_admin(client)
    assert put(client, {"marks": "abc"}).status_code == 400

@pytest.mark.xfail(reason="DEFECT: missing JSON body -> AttributeError", strict=False)
def test_wb12_missing_body(client):
    as_admin(client)
    assert client.put("/api/grades/1").status_code == 400

@pytest.mark.xfail(reason="DEFECT: no range validation (0-100)", strict=False)
@pytest.mark.parametrize("marks", [150, -10])
def test_wb13_out_of_range(client, marks):
    as_admin(client)
    assert put(client, {"marks": marks}).status_code == 400

@pytest.mark.xfail(reason="DEFECT: nonexistent grade id returns 200", strict=False)
def test_wb14_nonexistent_grade(client):
    as_admin(client)
    assert put(client, {"marks": 70}, gid=99999).status_code == 404
