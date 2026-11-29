# Task 2 – Basic White-Box Testing

## 1. Selected function
`update_grade(grade_id)` – `PUT /api/grades/<int:grade_id>` in `backend/app.py`.
It has an authorisation check, a 5-condition if/elif chain (marks → letter grade) and a try/except around the DB update, so it gives a meaningful CFG.

```python
@app.route("/api/grades/<int:grade_id>", methods=["PUT"])
def update_grade(grade_id):
    if not is_admin():                                   # node 1
        return jsonify({"error": "Admin access only"}), 403   # node 2

    data = request.json                                  # node 3
    marks = float(data.get("marks", 0))                  # node 3

    if marks >= 90:      grade = "A+"                    # nodes 4, 5
    elif marks >= 80:    grade = "A"                     # nodes 6, 7
    elif marks >= 70:    grade = "B"                     # nodes 8, 9
    elif marks >= 60:    grade = "C"                     # nodes 10, 11
    elif marks >= 50:    grade = "D"                     # nodes 12, 13
    else:                grade = "F"                     # node 14

    try:                                                 # node 15
        ... UPDATE grades SET marks=?, grade=? ...; commit; log_audit(...)
        return jsonify({...}), 200                       # node 16
    except Exception as e:
        return jsonify({"error": str(e)}), 500           # node 17
```

## 2. Control Flow Graph

```mermaid
flowchart TD
    S([Start]) --> N1{"1: not is_admin()?"}
    N1 -- True --> N2["2: return 403"]
    N1 -- False --> N3["3: data = request.json<br/>marks = float(...)"]
    N3 --> N4{"4: marks >= 90?"}
    N4 -- True --> N5["5: grade = A+"]
    N4 -- False --> N6{"6: marks >= 80?"}
    N6 -- True --> N7["7: grade = A"]
    N6 -- False --> N8{"8: marks >= 70?"}
    N8 -- True --> N9["9: grade = B"]
    N8 -- False --> N10{"10: marks >= 60?"}
    N10 -- True --> N11["11: grade = C"]
    N10 -- False --> N12{"12: marks >= 50?"}
    N12 -- True --> N13["13: grade = D"]
    N12 -- False --> N14["14: grade = F"]
    N5 --> N15
    N7 --> N15
    N9 --> N15
    N11 --> N15
    N13 --> N15
    N14 --> N15
    N15{"15: try: UPDATE + commit + audit"}
    N15 -- success --> N16["16: return 200 + grade"]
    N15 -- exception --> N17["17: return 500"]
    N2 --> X([End])
    N16 --> X
    N17 --> X
```

## 3. Cyclomatic complexity

Nodes N = 18 (17 numbered + End; Start is not counted), Edges E = 24, connected components P = 1.

* **V(G) = E − N + 2P = 24 − 18 + 2 = 8**
* **V(G) = predicate nodes + 1 = 7 + 1 = 8** (predicates: nodes 1, 4, 6, 8, 10, 12, 15)

Both methods agree → **8 linearly independent paths** → at least 8 test cases.
Complexity 8 falls in the "moderate risk, well structured" range (1–10).

## 4. Independent paths

| Path | Node sequence | Meaning |
|---|---|---|
| P1 | 1-2-End | Non-admin → 403 |
| P2 | 1-3-4-5-15-16-End | marks ≥ 90 → A+ |
| P3 | 1-3-4-6-7-15-16-End | 80–89 → A |
| P4 | 1-3-4-6-8-9-15-16-End | 70–79 → B |
| P5 | 1-3-4-6-8-10-11-15-16-End | 60–69 → C |
| P6 | 1-3-4-6-8-10-12-13-15-16-End | 50–59 → D |
| P7 | 1-3-4-6-8-10-12-14-15-16-End | < 50 → F |
| P8 | 1-3-4-5-15-17-End | DB error → 500 |

## 5. Test cases for path coverage

| TC ID | Path | Input / precondition | Expected result |
|---|---|---|---|
| WB-01 | P1 | No admin session; body `{"marks": 75}` | 403, `Admin access only` |
| WB-02 | P2 | Admin; `{"marks": 95}` | 200, grade `A+` |
| WB-03 | P3 | Admin; `{"marks": 85}` | 200, grade `A` |
| WB-04 | P4 | Admin; `{"marks": 75}` | 200, grade `B` |
| WB-05 | P5 | Admin; `{"marks": 65}` | 200, grade `C` |
| WB-06 | P6 | Admin; `{"marks": 55}` | 200, grade `D` |
| WB-07 | P7 | Admin; `{"marks": 30}` | 200, grade `F` |
| WB-08 | P8 | Admin; `{"marks": 95}`; `sqlite3.connect` forced to raise | 500, JSON `error` field |

Extra boundary / robustness cases (condition coverage):

| TC ID | Input | Expected | Notes |
|---|---|---|---|
| WB-09 | marks = 90 / 89.99 | A+ / A | Boundary of node 4 |
| WB-10 | marks = 50 / 49.99 | D / F | Boundary of node 12 |
| WB-11 | marks = `"abc"` | 400 (invalid input) | **Fails**: `float()` is outside the `try`, so Flask returns an HTML 500 |
| WB-12 | No JSON body | 400 | **Fails**: `data` is `None` → `AttributeError` → HTML 500 |
| WB-13 | marks = 150 / −10 | 400 (out of range) | **Fails**: no range validation, grade A+ / F is stored |
| WB-14 | grade_id = 99999 (does not exist) | 404 | **Fails**: returns 200 "updated" although no row changed |

Runnable version: `tests/test_update_grade_whitebox.py` (`pytest -v`).
WB-11 to WB-14 are potential defects you can also report in Task 3.
