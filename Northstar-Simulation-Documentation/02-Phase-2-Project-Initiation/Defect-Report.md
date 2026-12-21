# Phase 2 Defect & Verification Report — Project Initiation

**Application:** Simulation V2 (`http://localhost:5195/`)  
**Test Environment:** Chromium 1920×1080 (fresh isolated browser context via Playwright)  
**Test Execution Summary:** `34 / 34` Actions Passed (`0` Failed), `0` Page Errors, `1` HTTP 404 Console Error (non-blocking missing static asset).  
**Observed E2E Score:** `95 / 100` (`Distinction · Ready for Phase 3`) — 20/25 MCQs (all 5 intentionally tested with a wrong attempt first before retrying for +4 pts each), 20/20 Stakeholders, 15/15 Decisions, 40/40 Project Charter.

---

## Observed Defects & Design Notes

| ID | Severity | Area | Description & Evidence | Recommended Action |
| :--- | :---: | :--- | :--- | :--- |
| **DEF-P2-001** | Low | Console / Static Asset | Browser console logged 1 `Failed to load resource: the server responded with a status of 404 (Not Found)` during initial load (e.g., `/favicon.ico`). Zero React, Zustand, or Three.js runtime exceptions (`page_errors = 0`). | Add `/favicon.ico` or suppress missing icon 404 in `index.html`. |
| **DEF-P2-002** | Low | Scoring Consistency (`useNorthstarPhase2Store.ts:227-253`) | MCQs deduct 1 point on retry (`Math.max(3, m.points - 1)` = 4 pts vs. 5 pts first-try), whereas Managerial Decisions (`p2_dec1`–`p2_dec3`) award full 5 pts on retry even if an incorrect option was selected first. | Align retry scoring policy between MCQs and Managerial Decisions if first-try accuracy is intended for both. |
| **DEF-P2-003** | Low | Charter Rubric (`useNorthstarPhase2Store.ts:72-164`) | `evaluateProjectCharter()` validates completeness by character length (`>= 25` chars, `>= 20` chars, etc.) rather than semantic keywords. Any text meeting the length thresholds passes with 40/40. | Acceptable for interactive workshop flow; optionally add keyword checks (e.g., "fraud", "human", "accuracy") or keep instructor qualitative review. |
| **DEF-P2-004** | Info | Phase 3 Transition Gate (`NorthstarPhase2Overlay.tsx:215-225, 1328-1338`) | Scene 07 completion text states *"Phase 3 remains locked until your instructor introduces the next assignment"*, yet both the top-center pill (`Go to Phase 3`) and Scene 07 (`Start Phase 3 — AI Feasibility & Discovery`) call `enterPhase3()` directly without checking `phase3Locked` or Charter approval. | Intentional facilitator/self-paced convenience bypass; gate behind `phase3Locked` if strict instructor-paced lock is desired. |

---

## Verified Negative Tests (All Passed)
- **P02-S01-A003:** Wrong MCQ 1 (`A`) displays `Revise` badge, incorrect feedback, and keeps `Visit Ravi Menon’s Cabin (Scene 02)` disabled.
- **P02-S02-A002:** Wrong MCQ 2 (`A`) + Wrong Decision 1 (`A`) keep `Begin Stakeholder Discovery (Scene 03)` disabled.
- **P02-S03-A003:** Wrong MCQ 3 (`A`) keeps `Define Problem Statement (Scene 04)` disabled.
- **P02-S04-A001 & A003:** Premature-solution Problem Statement (`A`) shows amber warning; wrong MCQ 4 (`B`) + Decision 2 (`A`) keep Scene 05 disabled.
- **P02-S05-A001 & A004:** Trap Goal (`g_trap1`) highlights in rose with `Trap` badge; wrong MCQ 5 (`A`) + Decision 3 (`A`) keep Scene 06 disabled.
- **P02-S06-A001:** Submitting an incomplete Project Charter returns `Revision Requested` (`5/40 pts`) with explicit `missingFeedback` bullets and `Return to Project Charter Builder` button.
