# Phase 2 Assessment Guide — Project Initiation (Northstar Bank)

## 1. Assessment Overview
Phase 2 (**Project Initiation**) evaluates the learner's ability to frame a business problem, engage 6 cross-functional stakeholders, separate problem from premature technical solution, define realistic goals/scope/metrics, and author an executive-ready **Project Charter** for Ravi Menon (Delivery Head) within Northstar Bank's 30-day contract renewal window.

- **Total Score:** `100 points` (deterministic client-side evaluation in `useNorthstarPhase2Store.ts`)
- **Scenes:** 7 (`Scene 01` – `Scene 07`)
- **Persistence:** `localStorage` key `northstar-3d-phase2-v1`

---

## 2. Scoring Breakdown (100 Points)

| Category | Max Points | Scoring Formula / Rules |
| :--- | :---: | :--- |
| **Knowledge Check MCQs (`p2_mcq1`–`p2_mcq5`)** | **25** | 5 MCQs × 5 pts each. **1st-try correct:** 5 pts. **Retry correct:** `Math.max(3, 5 - 1)` = **4 pts**. |
| **Stakeholder Investigation (6 Stakeholders)** | **20** | • **Breadth (12 pts):** `Math.round((interviewedStakeholders / 6) * 12)` (2 pts per stakeholder with ≥1 question asked).<br>• **Depth (6 pts):** `Math.min(6, Math.round((totalQAsked / 12) * 6))` (full 6 pts at ≥12 questions total across all stakeholders).<br>• **Evidence Notes (2 pts):** `Math.min(2, notes.length)` (full 2 pts with ≥2 saved notes). |
| **Managerial Decisions (`p2_dec1`–`p2_dec3`)** | **15** | 3 Decisions × 5 pts each. Full 5 pts awarded when `isCorrectLatest === true`. |
| **Project Charter Rubric (13 Fields)** | **40** | Evaluated deterministically by `evaluateProjectCharter()` across 7 weighted criteria (see Section 4). |
| **Total** | **100** | Capped at 100 (`Math.min(100, ...)`). |

---

## 3. Performance Bands

| Score Range | Band Label | Progression Meaning |
| :---: | :--- | :--- |
| **85 – 100** | `Distinction · Ready for Phase 3` | Full mastery of initiation, stakeholder alignment, scope governance, and charter authoring. |
| **70 – 84** | `Proficient · Strong Project Initiation` | Solid initiation fundamentals; minor gaps in first-try accuracy or stakeholder depth. |
| **50 – 69** | `Developing · Refine Charter & Scope` | Needs deeper stakeholder discovery or stronger charter detail. |
| **0 – 49** | `Needs Further Discovery` | Incomplete discovery or charter returned for revision. |

---

## 4. Project Charter Approval Rubric (40 Points)

Approval requires **both**: `total >= 28` **AND** `missingFeedback.length === 0`.

| Criterion | Max Pts | Full-Mark Threshold | Partial-Mark Threshold | Feedback Trigger |
| :--- | :---: | :--- | :--- | :--- |
| **Business Justification & Problem Statement** | **8** | Justification ≥ 25 chars (+4) AND Problem ≥ 25 chars (+4) | > 0 chars (+2 each) | `< 6` pts |
| **Project Objectives** | **6** | ≥ 25 chars (6 pts) | > 0 chars (3 pts) | `< 4` pts |
| **Scope Boundaries (In-Scope & Out-of-Scope)** | **6** | In-Scope ≥ 20 chars (+3) AND Out-of-Scope ≥ 20 chars (+3) | > 0 chars (+1 each) | `< 4` pts |
| **Success Metrics** | **6** | ≥ 20 chars (6 pts) | > 0 chars (3 pts) | `< 4` pts |
| **Key Stakeholders** | **4** | ≥ 20 chars (4 pts) | > 0 chars (2 pts) | `< 3` pts |
| **High-Level Risks & Assumptions/Constraints** | **5** | Risks ≥ 20 chars (+3) AND Assumptions/Constraints ≥ 15 chars (+2) | > 0 chars (+1 each) | `< 3` pts |
| **High-Level Requirements, Timeline & Auth** | **5** | Requirements ≥ 20 chars (+2), Timeline ≥ 15 chars (+2), Sponsor/PM ≥ 10 chars (+1) | > 0 chars (+1 for Reqs/Timeline) | `< 3` pts |

---

## 5. Scene Progression Gates

1. **Scene 01 → Scene 02:** `p2_mcq1` answered correctly (`C`).
2. **Scene 02 → Scene 03:** `p2_mcq2` (`B`) AND `p2_dec1` (`C`) answered correctly.
3. **Scene 03 → Scene 04:** All 6 stakeholders interviewed (≥1 question each) AND `p2_mcq3` (`D`) answered correctly.
4. **Scene 04 → Scene 05:** Problem Statement Option `C` selected AND `p2_mcq4` (`A`) AND `p2_dec2` (`B`) answered correctly.
5. **Scene 05 → Scene 06:** ≥2 Goals selected, all 10 Scope items classified, ≥3 Success Metrics selected, AND `p2_mcq5` (`B`) AND `p2_dec3` (`B`) answered correctly.
6. **Scene 06 → Scene 07:** Project Charter submitted and `rubric.approved === true` (`total >= 28` and 0 missing feedback items).

---

## 6. Certification Alignment

| Certification | Phase 2 Status | Demonstrated Competency |
| :--- | :---: | :--- |
| **AI-Native Project Management** | **Demonstrated** | Project initiation, stakeholder register, scope boundaries, risks, milestones, formal Project Charter. |
| **AI-Native Product Management** | **Demonstrated** | Framed business problem vs. solution vs. outcome and defined measurable success metrics. |
| **AI Agents & Orchestration** | **Demonstrated** | Established mandatory human-in-the-loop approval boundaries and excluded autonomous fraud approval. |
| **AI Fundamentals** | **Phase 3 Locked** | Initiation context only — technical feasibility & model evaluation begin in Phase 3. |
