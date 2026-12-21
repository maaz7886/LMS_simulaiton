# Phase 4 — Defect & Behavior Report

**Environment**: `http://localhost:5195/` (`simulation-v2`), fresh isolated Chromium context at `1920×1080`
**Test Run**: 15 E2E & negative actions (`P04-S01-A001` through `P04-S09-A015`)
**Execution Summary**: **13 PASS**, **2 FAIL** (test-script expectation mismatch vs. actual UI score `98/100`), **1 Console Error** (`404 Not Found`), **1 Confirmed Code Defect**.

---

## Defect 1 — Governance Bypass Check Mismatch (`Notification` vs `Customer Notification`)
- **Severity**: **High** (Functional / Governance Validation)
- **Location**:
  - `simulation-v2/src/data/northstarPhase4Data.ts` (Line 69): Toolbox defines `{ type: 'Notification', category: 'output', purpose: 'Sends an authorized communication' }`
  - `simulation-v2/src/store/useNorthstarPhase4Store.ts` (Line 216): `validateWorkflowGraph` filters for `n.type === 'Customer Notification'`
- **Observed Behavior (Verified in `P04-S04-A007`)**:
  When a learner places `Complaint Trigger` and `Notification` from the 13-node toolbox and connects `Complaint Trigger -> Notification` directly (bypassing `Human Approval`), `outputIds` in `validateWorkflowGraph` is empty because no node has `type === 'Customer Notification'`. As a result, `hasBypassRisk` remains `false` and the expected warning `"Governance bypass detected: Customer Notification reachable without Human Approval"` is **never triggered**.
- **Evidence**: `Screenshots/P04-S04-A007-after.png` and `Annotated-Screenshots/P04-S04-A007-after.png`
- **Recommended Fix**: Update `useNorthstarPhase4Store.ts` line 216 to check `n.type === 'Notification'` (or both `'Notification'` and `'Customer Notification'`).

---

## Observation 2 — Console 404 Resource Error on Initial Load
- **Severity**: **Low**
- **Observed Behavior**: 1 browser console error was recorded during the isolated session:
  `Failed to load resource: the server responded with a status of 404 (Not Found)`
- **Impact**: Did not block Phase 4 rendering or interactions.

---

## Observation 3 — Test Script Assertion Mismatch (`98/100` vs `99/100`) in `A014` & `A015`
- **Status**: Test Script Expectation Issue (Not an App Defect)
- **Details**: In `P04-S02-A005`, creating 4 complete To-Be stages (with both Routine and High-Risk paths) legitimately awards `7 / 8 pts` (`round((4/5)*6) + 2 = 7`). Combined with `19/20` MCQs (1 pt retry deduction on `p4_mcq1`), `8/8` Autonomy, `14/14` Workflow, `10/10` Decisions, `20/20` WBS & RACI, and `20/20` Execution Plan, the actual Phase 4 total is **`98 / 100`** (`Distinction · Ready for Phase 5 Build`), which also persisted accurately across page reload (`localStorage` key `northstar-3d-phase4-v1`). Actions `A014` and `A015` failed only because the Playwright script asserted `99 / 100`.
- **Evidence**: `Screenshots/P04-S09-A014-after.png` clearly shows `98 / 100` and downloaded `Northstar_Bank_Phase4_Execution_Plan_Maaz_Patel.pdf`.

---

## Verified Negative & Edge-Case Behaviors (Working as Designed)
1. **Wrong MCQ Attempt (`P04-S01-A002`)**: Selecting Option A on `p4_mcq1` displays `Revise` badge, keeps Scene 02 locked, and deducts 1 pt on subsequent correct retry (`+4 pts` instead of `+5 pts`).
2. **Empty To-Be Process Map (`P04-S02-A004`)**: Earns `0 / 8 pts` and keeps Scene 03 locked.
3. **Unsafe Autonomy Decision (`P04-S03-A006`)**: Selecting unrestricted autonomy on `p4_dec1` is rejected with governance feedback and keeps Scene 04 locked.
4. **Disconnected Workflow Node (`P04-S04-A007`)**: Leaving `Audit Log` disconnected from `Complaint Trigger` is flagged (`disconnected: Audit Log`) and prevents `VALIDATED` status.
5. **WBS Out-of-Scope Trap (`P04-S06-A010`)**: Adding `Rebuild core banking ledger database` is flagged `(Out of Scope Trap!)` with `-2` pt penalty until removed.
6. **Gantt >30-Day Constraint (`P04-S07-A011`)**: Scheduling a task past Day 30 triggers the amber bar and renewal-window notice.
7. **Empty Execution Plan Submission (`P04-S08-A012`)**: Returned for revision in Scene 09 with itemized missing feedback.
8. **Refresh Persistence (`P04-S09-A015`)**: State, notes, and score persist across full page reload.
