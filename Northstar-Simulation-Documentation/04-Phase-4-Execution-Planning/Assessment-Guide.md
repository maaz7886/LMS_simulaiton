# Phase 4 — Workflow Design & Execution Planning: Assessment Guide

## 1. Scoring Overview (100 Points Total)

Phase 4 is evaluated out of **100 points** across five weighted categories, computed by `computePhase4Totals` in `simulation-v2/src/store/useNorthstarPhase4Store.ts`:

| Category | Max Points | Source / Rule |
|---|---:|---|
| **MCQs (`p4_mcq1`–`p4_mcq4`)** | 20 | 4 MCQs × 5 pts each. First-try correct = **5 pts**; retry correct = **4 pts** (`Math.max(3, points - 1)`). |
| **Workflow & AI Responsibility** | 30 | `To-Be Process Map` (0–8 pts) + `Autonomy Matrix` (0–8 pts) + `Visual AI Workflow` (0–14 pts), capped at 30. |
| **Managerial Decisions (`p4_dec1`, `p4_dec2`)** | 10 | 2 Decisions × 5 pts each. Full 5 pts when `isCorrectLatest` is true. |
| **WBS & RACI Governance** | 20 | `WBS Builder` (0–10 pts) + `RACI Matrix` (0–10 pts), capped at 20. |
| **Execution Plan Rubric** | 20 | `evaluateExecutionPlan` (0–20 pts) across 4 rubric groups upon submission in Scene 08/09. |
| **Total** | **100** | Capped at 100 pts. |

### Performance Bands
- **85–100 pts**: `Distinction · Ready for Phase 5 Build`
- **70–84 pts**: `Proficient · Solid Execution Plan`
- **50–69 pts**: `Developing · Refine Safeguards & Schedule`
- **0–49 pts**: `In Progress`

---

## 2. Detailed Rubric Breakdown

### A. To-Be Process Map (`computeToBeScore`, 0–8 pts)
- **Empty or incomplete stages = 0 pts** (explicitly verified in `P04-S02-A004`).
- Each stage counts as complete only when: `input >= 3`, `activity >= 5`, `responsible >= 3`, `output >= 3`, `exceptionHandling >= 5`, and `humanApproval >= 3` characters.
- Base score: `min(6, round((completeStages / 5) * 6))`.
- Path coverage bonus: `+1` if a `Routine` (or `Both`) stage exists; `+1` if a `High-Risk / Exception` (or `Both`) stage exists.
- Scene 03 unlock gate: `>= 3` stages and `toBeScore >= 4`.

### B. Human–AI Responsibility Matrix (`computeAutonomyScore`, 0–8 pts)
- 7 activities (`act_classify`, `act_txn`, `act_policy`, `act_fraud`, `act_fin`, `act_draft`, `act_send`).
- Base: `round((answered / 7) * 5)` pts.
- Governance bonus: `+1.5` for `act_fraud === 'Level 1 — Human-led'`, `+1.5` for `act_fin === 'Level 1 — Human-led'`.
- Scene 04 unlock gate: All 7 activities selected + `p4_dec1` correct.

### C. Visual AI Workflow Builder (`validateWorkflowGraph`, 0–14 pts)
7 mandatory rules:
1. `Complaint Trigger` node exists.
2. All 6+ nodes are connected on a reachable execution path from `Complaint Trigger` (no disconnected nodes).
3. `Data Validation` and `Error Handler` are both reachable.
4. `API Request` is reachable.
5. `Knowledge Retrieval` or `Rules Engine` is reachable.
6. `Conditional Branch` routes to `Human Approval` with no governance bypass path.
7. `Audit Log` is reachable.
- **Penalty**: If `disconnectedNodes.length > 0` or `hasBypassRisk` is true, score is capped at `min(8, ...)` and `valid = false`.
- Scene 05 unlock gate: `wfValidation.valid === true` and `p4_mcq2` correct.

### D. Work Breakdown Structure (`computeWbsScore`, 0–10 pts)
- Valid items (non-trap): `min(6, round((validItems / 10) * 6))`.
- Category coverage: `min(3, round((categoriesCovered / 5) * 3))`.
- Testing & Validation coverage: `+1` if at least 1 item is in `3. Testing & Validation`.
- **Trap Penalty**: `-2` pts per out-of-scope trap (`w_trap1`, `w_trap2`, `w_trap3`), floored at 0.
- Scene 07 unlock gate: `wbsItems.length >= 5` and `wbsScore >= 5`.

### E. RACI Matrix (`computeRaciScore`, 0–10 pts)
- 6 deliverables × 6 roles.
- Per deliverable: `1 'A'` and `>= 1 'R'` = `1.67` pts; `1 'A'` only = `1` pt; `>= 2` entries = `0.5` pt.
- Scene 08 unlock gate: Every deliverable has `'A'`, `timelineTasks.length >= 2`, `p4_mcq4` correct, and `p4_dec2` correct.

### F. Execution Plan Rubric (`evaluateExecutionPlan`, 0–20 pts)
- **AI Instructions & Safeguards (4 pts)**: `role >= 5`, `instructions >= 15`, `constraints >= 10`, `missingInfoFallback >= 10`.
- **Risk Register & Acceptance Criteria (4 pts)**: `>= 4` risks with probability, impact, and mitigation (`>= 8` chars) = `2` pts; `>= 4` acceptance criteria (`>= 10` chars) = `2` pts.
- **Cross-Phase Alignment & Governance (6 pts)**: Charter & Feasibility refs (`2` pts); To-Be, Workflow, WBS, RACI summaries (`2` pts); Risk, Acceptance, Testing, Pilot Scope (`2` pts).
- **Consistency with Phase 4 Artifacts (6 pts)**: `wf.valid` (`2` pts); `wbsScore >= 6 && raciScore >= 6` (`2` pts); `timelineTasks.length >= 3` + `projectTimeline` + `communicationPlan` (`2` pts).
- **Approval Gate**: `total >= 16 && missingFeedback.length === 0 && wf.valid`.

### G. Instructor Qualitative Review Flags
Even when auto-approved, the following are flagged for manual facilitator review:
- *To-Be Process redesign & exception handling quality*
- *AI Instruction safeguards & Stakeholder communication plan*

---

## 3. MCQ & Decision Answer Key (Facilitator Reference)

| ID | Scene | Topic | Correct | Points |
|---|---|---|:---:|---:|
| `p4_mcq1` | Scene 01 | Project Planning after Feasibility | **C** | 5 (4 on retry) |
| `p4_dec1` | Scene 03 | Autonomy Boundaries | **C** | 5 |
| `p4_mcq2` | Scene 04 | Conditional Branching | **B** | 5 (4 on retry) |
| `p4_mcq3` | Scene 05 | Prompt, Context & Harness Engineering | **C** | 5 (4 on retry) |
| `p4_dec2` | Scene 07 | Dependency Management | **C** | 5 |
| `p4_mcq4` | Scene 07 | RACI Accountable Role | **C** | 5 (4 on retry) |
