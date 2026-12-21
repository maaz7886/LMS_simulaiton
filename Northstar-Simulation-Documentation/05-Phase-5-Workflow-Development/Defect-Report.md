# Phase 5 Defect & QA Observation Report

- **Target**: `http://localhost:5195/` & `?instructor=1` (`AIVALYTICS2026`)
- **Viewport**: `1920x1080` (Fresh isolated Playwright Chromium context)
- **E2E Actions Run**: 19 (19 PASS, 0 FAIL)
- **Console Errors**: 0
- **Uncaught Page Errors**: 0

## Logged Defects & Observations

| ID | Severity | Priority | Component | Description | Status |
|---|---|---|---|---|---|
| **DEF-UI-001** | Low | P3 | Phase 5 HUD Pill (`NorthstarPhase5Overlay.tsx`) | At `1920x1080`, the top-center `CURRENT OBJECTIVE` green banner slightly overlaps the top edge of the Phase 5 HUD pill (`P05-S01-A001-after.png`). All pill buttons remain clickable. | Open (UI Polish) |
| **DEF-SIM-001** | High | P1 | Scene 08 Testing Lab (Simulated Defect) | Logged during TC01–TC08 verification: *"Initial timeout on 503 retry before Error Handler fallback"* — resolved and retested (`Passed Retest`). | Resolved |

## Verified Negative & Security Gate Tests
- **HITL Fraud Bypass (`P05-S07-A001`)**: Assigning `Fully Autonomous (No Approval)` to `$1,200 overseas` fraud (`h3`) triggers `Governance Block` and keeps Scene 08 locked. **PASS**
- **Malformed n8n JSON (`P05-S10-A001`)**: Rejected with `0/10 pts` and `Malformed JSON` error. **PASS**
- **NoOp Placeholder Node (`P05-S10-A002`)**: Rejected with `No placeholder/no-op/unconfigured nodes allowed`. **PASS**
- **HITL Bypass Graph (`P05-S10-A003`)**: Direct edge from `Risk Conditional Branch` to `Authorized Customer Response` detected and blocked (`ISSUES DETECTED`). **PASS**
- **Unverified UAT Submission (`P05-S10-A004`)**: Returns `Conditioned — revisions required` until Instructor verifies critical governance tests (`TC02`, `TC05`–`TC08`) and approves via `?instructor=1`. **PASS**
