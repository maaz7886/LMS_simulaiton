# Phase 1 Assessment Guide — Business Discovery

## 1. Scoring Breakdown (100 Points Total)
From `computePhase1Totals` in `simulation-v2/src/store/useNorthstarPhase1Store.ts`:

| Category | Max Points | Scoring Rule |
|---|---:|---|
| **MCQs (5 Questions)** | 25 | 5 pts each on first-try correct; `max(3, 5 - 1) = 4 pts` on retry correct. |
| **Investigation & Notes** | 15 | Docs reviewed: `min(3, count) * 1.5` (max 4.5) + Finance reviewed: `1.5` + Ticket steps: `min(6, round((steps / 6) * 6))` (max 6) + Notes saved: `min(3, notes.length)` (max 3), capped at 15. |
| **4×4 As-Is Process Map** | 40 | `round((correctCells / 16) * 40)` across 4 rows × 4 columns (Exact Task, Required Info, Owner, Bottlenecks). Flagged ambiguous if score `< 30`. |
| **Managerial Decisions (3)** | 20 | Decision 1 = 6 pts, Decision 2 = 7 pts, Decision 3 = 7 pts when aligned with Northstar evidence. |

## 2. Performance Bands
- **85 – 100:** `Distinction · Ready for Phase 2`
- **70 – 84:** `Proficient · Strong Current-State Discovery`
- **50 – 69:** `Developing · Review Policy & Bottleneck Evidence`
- **0 – 49:** `Needs Further Investigation`

## 3. Certification Competency Mapping
1. **AI-Native Project Management:** Procurement, staff augmentation, hourly economics, and as-is process mapping (Scenes 02–05).
2. **AI-Native Product Management:** Commercial pressure, analyst shadowing, and waiting-time bottleneck diagnosis (Scenes 03–06).
3. **AI Agents & Orchestration:** Mapping human-in-the-loop judgment boundaries and fraud escalation paths (Scenes 04–06).
4. **AI Foundation:** Identifying structured, repeatable read/lookup steps suitable for future automation (Scene 06).
*(Badge status: `Demonstrated` when `total >= 60`, otherwise `Developing`.)*

## 4. Behavioral Penalty Rule
- **Skipped Complaint Shadowing:** Submitting the 4×4 Process Map with `< 3` ticket steps inspected triggers a confirmation warning; confirming submission applies **-5 timeline days** and **-10% client trust**.
