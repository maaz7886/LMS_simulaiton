# Northstar Bank Simulation — Technical Architecture & Engineering Reference

**Platform:** AIValytics Interactive Business Simulation V2 (`simulation-v2/`)  
**Active Project:** Project 01 · Northstar Bank (`northstar`) & Project 02 · Wispr Flow (`wispr`)  
**Dev Server:** `vite --port 5195` (`strictPort: true`)  

---

## 1. Technology Stack

| Layer | Package / Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Framework** | `react`, `react-dom` | `18.3.1` | Component rendering and modal/drawer HUD |
| **Language** | `typescript` | `5.6.3` | Strict static typing across stores, data, and 3D scene |
| **Build Tool** | `vite`, `@vitejs/plugin-react` | `5.4.11` / `4.3.3` | HMR dev server (`:5195`) and production bundling |
| **3D Engine** | `three`, `@react-three/fiber`, `@react-three/drei` | `0.169.0` / `8.17.10` / `9.117.3` | Isometric 3D office diorama, characters, lighting, camera |
| **State Management** | `zustand` (`persist` middleware) | `5.0.1` | Reactive stores persisted to `localStorage` |
| **Styling & Motion** | `tailwindcss`, `@tailwindcss/vite`, `framer-motion`, `lucide-react` | `4.0.0` / `11.11.17` / `0.460.0` | Utility styling, transitions, and iconography |
| **PDF Generation** | `jspdf` | `4.2.1` | Client-side A4 PDF deliverable & capstone portfolio export |

---

## 2. Application Architecture & Directory Structure

```text
simulation-v2/src/
├── App.tsx                         # Root router (?instructor=1 / ?admin=1), R3F Canvas, lighting, overlays
├── main.tsx                        # React entry point
├── audio/
│   └── officeAudio.ts              # Web Audio API UI click/interaction sound effects
├── characters/
│   └── OfficeCharacters.tsx        # 3D animated employee avatars & clickable ! mission badges
├── company-data/
│   ├── northstarLayout.ts          # Northstar Bank office zones & character definitions
│   └── officeLayout.ts             # Walkable grid, A* pathfinding (findWalkablePath), Wispr characters
├── components/
│   ├── GameHud.tsx                 # Top bar, Certification Tracker, Journal, Evidence, Team, Settings, Live MCQ
│   └── NorthstarPhase1..8Overlay.tsx # Phase-specific interactive drawers, labs, rubrics & scorecards
├── data/
│   └── northstarPhase1..8Data.ts   # Static scenario data, MCQs, decisions, rubrics, test cases, datasets
├── dialogue/
│   ├── northstarMissions.ts        # Northstar intro facts, phase metadata, & 3D dialogue nodes
│   └── wisprMissions.ts            # Wispr Flow intro facts, phase metadata, & 6-phase dialogue tree
├── environment/
│   ├── IsometricOffice.tsx         # 3D architectural floor, glass partitions, skyline, PM desk, AI orb
│   ├── IsometricCamera.tsx         # Pan/WASD/Overview(O)/Reset(R) camera controller
│   └── officeTextures.ts           # Procedural canvas textures (wood, skyline, screens, logo boards)
├── furniture/
│   └── OfficeFurniture.tsx         # Desks, chairs, whiteboards, bookshelves, botanical plants
├── screens/
│   ├── CompanyIntroScreen.tsx      # Project selector, avatar customizer, team selector, admin link
│   ├── InstructorScreen.tsx        # Full 8-Phase Instructor/Admin Dashboard & LMS payload inspector
│   └── MentorAdminScreen.tsx       # Cohort live MCQ, feedback broadcast, & phase lock controls
├── store/
│   ├── useSimulationStore.ts       # Core simulation state, metrics, dialogue, navigation
│   ├── useNorthstarPhase1..8Store.ts # Isolated persisted stores for Phases 1–8
│   ├── cohortSync.ts               # Cross-tab BroadcastChannel + localStorage cohort sync
│   └── playerPositionRef.ts        # Mutable ref for 60fps 3D character position without re-renders
└── utils/
    └── northstarPhase1..8Pdf.ts    # jsPDF generators for each phase & full 8-phase capstone portfolio
```

### Routing & Rendering Modes (`App.tsx`)
1. **Instructor / Admin Mode (`?instructor=1` or `?admin=1`)**: Renders `<InstructorScreen />` gated by passcode `AIVALYTICS2026`.
2. **Intro / Project Selection (`screen === 'intro'`)**: Renders `<CompanyIntroScreen />` for selecting `northstar` or `wispr`, customizing the PM avatar, and choosing a cohort team (`Team 1`–`Team 6`).
3. **3D Office Simulation (`screen === 'office'`)**: Mounts a Three.js `<Canvas>` with `ACESFilmicToneMapping`, dynamic time-of-day lighting (`getTimeOfDayLighting(simulatedTime)`), `<Environment>` lightformers, `<IsometricOffice />`, `<OfficeCharacters />`, `<IsometricCamera />`, `<GameHud />`, and `<NorthstarPhase1Overlay />` through `<NorthstarPhase8Overlay />`.
4. **Quality Presets**:
   - `performance`: `dpr=1`, `shadowSize=1024`, `Environment resolution=64`, `ContactShadows` disabled.
   - `balanced` (default): `dpr=[1, 1.5]`, `shadowSize=1536`, `Environment resolution=128`, `ContactShadows` at `256`.
   - `high`: `dpr=[1, 2]`, `shadowSize=2048`, `Environment resolution=128`, `ContactShadows` at `512`.

---

## 3. State Stores & Persistence Layer

All simulation state is persisted locally in `window.localStorage` via Zustand's `persist` middleware, surviving browser refreshes:

| Store | `localStorage` Key | Scope |
| :--- | :--- | :--- |
| `useSimulationStore` | `aivalytics-sim-v2-state` | Active project, screen, HUD metrics, avatar, team, `runMode` (`graded` \| `practice`), dialogue, `decisionLog`, `journal`, `qualityPreset` |
| `useNorthstarPhase1Store` | `northstar-3d-phase1-v1` | Phase 1 scenes (1–7), docs, finance calc, tickets, 4×4 As-Is Process Map, MCQs, decisions |
| `useNorthstarPhase2Store` | `northstar-3d-phase2-v1` | Phase 2 scenes (1–7), ultimatum email, 6 stakeholder interviews, problem statement, 14-field Project Charter & rubric |
| `useNorthstarPhase3Store` | `northstar-3d-phase3-v1` | Phase 3 scenes (1–8), 4×5 Opportunity Matrix, Model A/B/C cost calculator, architecture, 16-field Feasibility Report |
| `useNorthstarPhase4Store` | `northstar-3d-phase4-v1` | Phase 4 scenes (1–9), To-Be stages, Autonomy Matrix, visual workflow graph, SOP-to-AI instructions, WBS, RACI, timeline, risks, 18-field Execution Plan |
| `useNorthstarPhase5Store` | `northstar-3d-phase5-v1` | Phase 5 scenes (1–10), intake, model choice, API ID, branching, HITL, TC01–08 tests, defects, n8n JSON validation, UAT & instructor review |
| `useNorthstarPhase6Store` | `northstar-3d-phase6-v1` | Phase 6 scenes (1–8), deployment strategy, readiness checklist, pilot config, change & training plans, incident report, instructor authorization |
| `useNorthstarPhase7Store` | `northstar-3d-phase7-v1` | Phase 7 scenes (1–9), metric categorization, log investigation, 30-case AI evaluation, ROI economics calculator, backlog RICE, A/B experiment |
| `useNorthstarPhase8Store` | `northstar-3d-phase8-v1` | Phase 8 scenes (1–9), benefits realization, acceptance matrix, handover owners, retrospective, commercial model, exec slides & defense |
| `cohortSync.ts` | `aivalytics-sim-v2-cohort` | Learner records, live MCQ state & responses, mentor feedback, `phaseLockEnabled`, `unlockedPhase`, `decisionSplits` |
| Learner Identity | `aivalytics-sim-v2-learner-id` | Auto-generated unique `learner-<timestamp>-<rand>` ID |
| Instructor Session | `aivalytics-sim-v2-mentor-unlocked` (`sessionStorage`) | Passcode unlock flag for the current browser tab |

Cross-tab cohort synchronization uses `BroadcastChannel('aivalytics-sim-v2-cohort')` paired with `window.addEventListener('storage', ...)` so learner progress and live mentor MCQs update across tabs on the same origin.

---

## 4. Scoring Formulas (800-Point Capstone Model)

Each Northstar Bank phase is scored out of **100 points** (`Math.min(100, ...)`), totaling **800 maximum marks** across Phases 1–8.

### Phase-by-Phase Breakdown

1. **Phase 1 (`computePhase1Totals`) — 100 pts**
   - **MCQs (25 pts):** Full `m.points` on first-try correct; `Math.max(3, m.points - 1)` on retry correct.
   - **Investigation (15 pts):** `min(3, reviewedDocs.length) * 1.5` + `1.5` (finance reviewed) + `min(6, round(ticketSteps / 6 * 6))` + `min(3, notes.length)`.
   - **4×4 As-Is Process Map (40 pts):** `processMapScore` when `processMapSubmitted` is true.
   - **Managerial Decisions (20 pts):** Sum of `d.points` for aligned debrief choices.

2. **Phase 2 (`computePhase2Totals`) — 100 pts**
   - **MCQs (25 pts):** First-try / retry formula.
   - **Stakeholder Investigation (20 pts):** `round((interviewedStakeholders / 6) * 12)` + `min(6, round((totalQAsked / 12) * 6))` + `min(2, notes.length)`.
   - **Managerial Decisions (15 pts):** Sum of `d.points` for aligned choices.
   - **Project Charter Rubric (40 pts):** `charterRubric.total` upon submission.

3. **Phase 3 (`computePhase3Totals`) — 100 pts**
   - **MCQs:** First-try / retry formula.
   - **4×5 Opportunity Matrix:** `evaluateOpportunityMatrix(opportunityMatrix)` (up to 30 pts).
   - **Managerial Decisions:** Sum of `d.points` for aligned choices.
   - **Feasibility Report Rubric (30 pts):** `reportRubric.total` upon submission.
   - **API Cost Calculator (`computePhase3Costs`):**
     $$\text{costPerCall} = \frac{\text{avgInputTokens}}{10^6} \times \text{inputPricePer1M} + \frac{\text{avgOutputTokens}}{10^6} \times \text{outputPricePer1M}$$
     $$\text{costPerComplaint} = \text{costPerCall} \times \text{callsPerComplaint}, \quad \text{monthlyApiCost} = \text{costPerComplaint} \times \text{monthlyVolume}$$

4. **Phase 4 (`computePhase4Totals`) — 100 pts**
   - **MCQs:** First-try / retry formula.
   - **Workflow & Responsibility (30 pts):** `min(30, computeToBeScore + computeAutonomyScore + validateWorkflowGraph.score)`.
   - **Managerial Decisions:** Sum of `d.points`.
   - **WBS & RACI (20 pts):** `min(20, computeWbsScore + computeRaciScore)`.
   - **Execution Plan Rubric (20 pts):** `planRubric.total` (`approved` requires `total >= 16`, `missingFeedback.length === 0`, and `wf.valid === true`).

5. **Phase 5 (`computePhase5Totals`) — 100 pts**
   - **MCQs (25 pts):** First-try / retry formula.
   - **Technical Implementation (25 pts):** Intake validation (3) + Model selection & justification (3) + API identification (3) + Branching config (3) + HITL assignments (3) + n8n JSON validation score (up to 10).
   - **Testing & Defect Management (20 pts):** `min(14, round(documentedTests / 8 * 14))` + `min(6, (defects.length > 0 ? 3 : 0) + (verifiedTests > 0 ? 3 : 0))`.
   - **Managerial Decisions (10 pts):** Sum of `d.points`.
   - **UAT & Deliverables (20 pts):** `min(6, round(uatChecked.length / 10 * 6))` + `6` (demo evidence & updated plan) + `8` (**Instructor-verified** UAT approval). `provisionalTotal` excludes the 8 instructor-verified marks.

6. **Phase 6 (`computePhase6Totals`) — 100 pts**
   - **MCQs (20 pts)** + **Deployment Strategy (20 pts)** + **Readiness & Pilot Planning (20 pts)** + **Change Management & Training (20 pts)** + **Incident Management & Decisions (20 pts)**.

7. **Phase 7 (`computePhase7Totals`) — 100 pts**
   - **MCQs (20 pts)** + **Performance Analysis (20 pts)** (metric categorization 10 + log investigation 10) + **AI Evaluation (20 pts)** (30-case dataset) + **Economics & Business Value (20 pts)** (0 on untouched defaults; 12 for modified inputs + 8 for capacity-vs-cash note) + **Optimization & Decisions (20 pts)**.
   - **ROI Economics (`computePhase7Economics`):** Calculates `monthlySavings`, `annualizedSavings`, `paybackMonths`, `roiPct`, and `breakEvenVolume`.

8. **Phase 8 (`computePhase8Totals`) — 100 pts**
   - **Benefits Realization & Acceptance (20 pts)** + **Operational Handover (20 pts)** + **Retrospective (15 pts)** + **Commercial Reasoning (15 pts)** + **Executive Presentation & Defense (20 pts)** + **Final Project Documentation (10 pts)**.

### Overall Capstone & Certification Competencies (`computeNorthstarFinalAssessment`)
- **Overall Percentage:** `Math.round((totalEarned / 800) * 100)`
- **Bands:** `>= 90%` Distinction · `>= 80%` Advanced · `>= 70%` Proficient · `< 70%` Improvement Required
- **Verified Marks:** Only counts Phase 1 (if MCQs answered), Phases 2–4 (if rubric `approved`), and Phases 5–8 (if `instructorReviewed === true`).
- **4 Certification Competencies (0–100 each, 25 pts per evidence-backed milestone):**
  - `AI Fundamentals`: Phase 3 MCQs + Phase 5 model choice + Phase 7 economics note + Phase 5 instructor review.
  - `AI Agents & Orchestration`: Phase 4 workflow (`>= 6` nodes) + Phase 5 valid n8n architecture + Phase 5 instructor UAT approval + Phase 7 log investigation (`>= 2` logs).
  - `AI-Native Project Management`: Phase 2 Charter approved + Phase 4 Execution Plan approved + Phase 6 Controlled Pilot approved + Phase 8 closure submitted.
  - `AI-Native Product Management`: Phase 1 Process Map submitted + Phase 3 Feasibility approved + Phase 7 `>= 15` eval cases + Phase 8 commercial model recommended.

---

## 5. Workflow Validation Logic

### Phase 4 Visual Workflow Validator (`validateWorkflowGraph`)
- Performs a BFS traversal starting from the `Trigger` node across `workflowNodes` and `workflowEdges`.
- **Mandatory Checks:**
  1. At least 6 connected nodes reachable from `Trigger` (`disconnectedNodes.length === 0`).
  2. Presence of `Data Validation` and `Error Handler` nodes.
  3. Presence of `API Request` (verified transaction lookup) and `Knowledge Retrieval / Rules Engine` (authorized policies).
  4. Presence of `Conditional Branch` routing to `Human Approval` with **zero governance bypass paths** (a `Customer Notification` node must not be reachable from `Trigger` without passing through `Human Approval`).
  5. Presence of `Audit Log`.

### Phase 5 Static n8n JSON Validator (`validateN8nWorkflowJson`)
- Parses uploaded n8n workflow JSON (`nodes[]` and `connections{}`).
- Builds a directed adjacency graph and runs BFS from the `Trigger` / `Webhook` node.
- **Checks Enforced:**
  - Structural presence of validation/schema, transaction/API lookup, policy/SOP lookup, conditional branching (`>= 2` outgoing edges), human approval/wait/review, error/fallback handler, and audit log.
  - **Governance Bypass Detection (`hasBypassRisk`):** BFS from `startNode` avoiding all `approvalNodes` to verify no `outputNodes` (`respond`, `notification`, `send`, `email`, `slack`, `response`) are reachable without human approval.
  - **Placeholder / No-Op Detection (`placeholderNodes`):** Flags any node whose `type` or `name` contains `noop`, `no-op`, `placeholder`, `stub`, `mock`, `todo`, `dummy`, or whose `parameters` object is empty (`{}`).
  - **Unauthorized Financial Execution (`hasUnauthorizedFinancialAction`):** Blocks workflows attempting unapproved financial/refund execution.
  - **Instructor Gate:** `approveInstructorReview` blocks `'Approved for controlled pilot'` if `validStaticArchitecture` is false, `hasBypassRisk` is true, `hasUnauthorizedFinancialAction` is true, `placeholderNodes.length > 0`, or critical governance test cases (`PHASE5_TEST_CASES.filter(t => t.isCriticalGovernance)`) are not instructor-verified with evidence.

---

## 6. PDF Generation (`jsPDF`)

Each phase utility (`src/utils/northstarPhase1Pdf.ts` through `northstarPhase8Pdf.ts`) instantiates `new jsPDF({ unit: 'pt', format: 'a4' })` and renders structured sections with automatic page-break management (`ensureSpace` / `y > 780`).
- **Phase PDFs (1–8):** Export phase-specific scores, rubrics, tables, decisions, and learner notes.
- **Capstone Portfolio PDF (`downloadNorthstarCapstonePortfolioPdf` in `northstarPhase8Pdf.ts`):** Aggregates all 8 phases (`t1`–`t8`), readiness summary, ROI economics, evaluation accuracy, and explicitly marks incomplete or unverified artifacts as `[Incomplete / ...]` without fabricating data.

---

## 7. LMS Result JSON Payload Schema

Generated by `computeNorthstarFinalAssessment(learnerId)` in `src/store/useNorthstarPhase8Store.ts` and exposed in both the Phase 8 Executive Completion Overlay (`Copy LMS Result JSON`) and the Instructor Dashboard (`Phase 8` tab):

```json
{
  "learner_id": "string",
  "project_id": "northstar-bank",
  "phase_scores": {
    "phase1": 0,
    "phase2": 0,
    "phase3": 0,
    "phase4": 0,
    "phase5": 0,
    "phase6": 0,
    "phase7": 0,
    "phase8": 0
  },
  "certification_competencies": {
    "AI Fundamentals": 0,
    "AI Agents & Orchestration": 0,
    "AI-Native Project Management": 0,
    "AI-Native Product Management": 0
  },
  "verified_marks": 0,
  "provisional_marks": 0,
  "maximum_marks": 800,
  "instructor_review_status": "Pending Instructor Review | Verified",
  "project_completion_status": "Project successfully completed | ... | Practice Mode (Not Eligible for Graded Completion)"
}
```

---

## 8. Known Limitations

1. **Client-Side Persistence Only:** All learner progress, phase stores, and cohort sync data are stored in browser `localStorage` and `BroadcastChannel`. There is no remote backend database; clearing browser storage resets progress, and cohort sync operates across tabs/windows on the same browser origin.
2. **Classroom-Level Instructor Gate:** The Instructor Dashboard passcode (`AIVALYTICS2026`) is verified client-side in `InstructorScreen.tsx` and `MentorAdminScreen.tsx` with session state in `sessionStorage`, intended for facilitated classroom use rather than hardened multi-tenant authentication.
3. **Static n8n Workflow Inspection:** Phase 5's n8n validator performs static graph topology, reachability, placeholder, and governance-bypass checks on uploaded JSON; it does not execute live n8n webhooks or external LLM APIs.
4. **WebGL Rendering on Low-GPU / Headless Environments:** The 3D office defaults to `balanced` quality (`dpr=[1, 1.5]`, `shadowSize=1536`, `ContactShadows`). On software-rendered WebGL (e.g., headless SwiftShader) or low-GPU devices, switching **Settings → Quality Preset → Performance** (`dpr=1`, `shadowSize=1024`, no `ContactShadows`) is recommended for smooth frame rates.
