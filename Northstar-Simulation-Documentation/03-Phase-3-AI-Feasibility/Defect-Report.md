# Northstar Bank — Phase 3: AI Feasibility & Solution Discovery
## Defect & Observation Report

**Test Environment:** `http://localhost:5195/` (Isolated Playwright Chromium Context, `1920×1080`)  
**Scope:** Phase 3 (`northstarPhase3Data.ts`, `useNorthstarPhase3Store.ts`, `NorthstarPhase3Overlay.tsx`, `northstarPhase3Pdf.ts`)  
**Execution Result:** `27 / 27` Actions `PASS` · `0` Page Errors · `0` Blocking Console Errors

---

## Summary of Findings

| ID | Severity | Category | Component | Status |
|---|---|---|---|---|
| **DEF-P3-001** | Low | UI / Layout Overlap | `NorthstarPhase3Overlay.tsx` / `GameHud.tsx` | Open (Observed) |
| **DEF-P3-002** | Info | Scoring Baseline | `useNorthstarPhase3Store.ts` (`evaluateOpportunityMatrix`) | Open (By Design) |
| **DEF-P3-003** | Info | URL / Reload Routing | `App.tsx` (`?instructor=1`) | Open (By Design) |
| **DEF-P3-004** | Info | Automation / WebGL | `IsometricOffice.tsx` (Headless SwiftShader) | Environment Note |

---

## Detailed Defect Records

### DEF-P3-001 — Top-Center Phase 3 Pill Overlaps `CURRENT OBJECTIVE` Banner
- **Severity:** Low (Visual / Non-blocking)
- **Observed In:** `P03-S00-A001-after.png` (`1920×1080`)
- **Description:** When Phase 3 is active in the 3D office view, the fixed top-center Phase 3 pill (`fixed top-16 sm:top-[68px]`) sits directly below and slightly overlaps the bottom edge of the `CURRENT OBJECTIVE: Phase 3: AI Feasibility & Solution Discovery (Scene 01)` banner.
- **Impact:** Minor visual overlap on the `Go to Phase 4` / `Phase 3 · Scene 01` pill; all buttons remain clickable and functional.
- **Recommendation:** Increase `top` offset of the Phase 3 pill or collapse/dock it below the `CURRENT OBJECTIVE` banner.

### DEF-P3-002 — Opportunity Matrix Starts with 13/30 Baseline Points
- **Severity:** Info (Scoring Nuance)
- **Observed In:** `P03-S00-A001-after.png` (`Score: 13/100` on fresh Phase 3 entry)
- **Description:** `INITIAL_OPPORTUNITY_MATRIX` pre-populates `dataRequired` (≥ 8 chars) and `feasibility: 3, businessValue: 3` for all 4 rows (`opp1`–`opp4`), and `opp1`/`opp2` have `requiresHumanOversight: false` (+1.5 pts each). Consequently, `evaluateOpportunityMatrix` returns `13 / 30` before any learner interaction.
- **Impact:** Learners see `Score: 13/100` immediately upon entering Phase 3.
- **Recommendation:** Documented in `Assessment-Guide.md`; optionally gate row points on `technologies.length > 0` if a `0/100` initial baseline is preferred.

### DEF-P3-003 — Reloading with `?instructor=1` Re-opens Instructor Control Room
- **Severity:** Info (Expected Routing)
- **Observed In:** `P03-S08-A003`
- **Description:** Refreshing the browser while `?instructor=1` is in the query string returns to the Instructor Control Room rather than the 3D Phase 3 view. Navigating to the clean root URL (`/`) restores `Phase 3 · Scene 08` and all persisted state from `localStorage` (`northstar-3d-phase3-v1`).
- **Impact:** None for learners (who use `/`); instructors should return to `/` when testing refresh persistence.

### DEF-P3-004 — Headless Software WebGL Rendering Latency
- **Severity:** Info (QA Environment)
- **Description:** Because `IsometricOffice` runs a continuous Three.js WebGL render loop behind Phase 3 modals, headless Chromium without hardware GPU requires `--headless=new --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` and `qualityPreset: 'performance'` for reliable screenshot capture.

---

## Verified Negative Tests (All Passed)
1. **Empty / Wrong MCQs (MCQ 1–5):** Selecting wrong options displays amber `Revise` badge and `incorrectFeedback`, blocks Scene advancement, and reduces first-try credit from `5` to `4` pts on subsequent correction (`20/25` total).
2. **Unsafe Minimal Oversight in Opportunity Matrix (Scene 03):** Selecting `Minimal (Exception Only)` on `opp3` and `opp4` with `Human Judgment` unchecked reduces matrix score from `30/30` to `27/30`.
3. **Wrong Managerial Decisions (Dec 1–3):** Selecting maximum autonomy (`Dec 1: A`), auto-approving fraud (`Dec 2: A`), or uniform Model C (`Dec 3: A`) displays amber feedback and blocks Scene advancement.
4. **Empty Feasibility Report Submission (Scene 07):** Submitting an empty 16-section report returns `Revision Requested (10/30 pts)` with itemized `missingFeedback`.
5. **Unsafe Auto-Fraud Selection in Report (Scene 07):** Entering `"Auto-approve fraud cases to maximize efficiency and speed."` in Section 13 (`humanInTheLoop`) triggers the hard safety gate (`0/5` on Risk & Human Oversight) and returns `Revision Requested (25/30 pts)`.
