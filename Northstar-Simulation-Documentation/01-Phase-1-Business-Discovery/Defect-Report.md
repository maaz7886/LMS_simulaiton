# Phase 1 Defect & Observation Report

- **Environment:** `http://localhost:5195/` (Isolated Playwright Chromium, `1920x1080`)
- **Total Actions Executed:** 35 (35 PASS, 0 FAIL)
- **Browser Console Errors:** 0
- **Uncaught Page Errors:** 0

## 1. Failed Test Cases
None — all 35 executed positive and negative test cases passed.

## 2. Console & Runtime Observations
No console errors or uncaught page exceptions were observed during Phase 1 execution.

## 3. Non-Blocking UX & Scoring Observations (Verified in Code & E2E)
1. **Retry Scoring Behaviour (`submitMcq`):** Retrying a wrong MCQ awards `max(3, points - 1) = 4/5 pts`, so the learner who triggers negative-test retries achieves `20/25` on MCQs (`95/100` total) rather than `100/100`. This is intentional per `useNorthstarPhase1Store.ts` L103.
2. **4×4 Process Map Empty Submission Guard:** The `Submit Process Map` button remains disabled until all 16 dropdown cells are selected (`allFilled` check), preventing accidental empty submissions.
3. **3D WebGL Load Latency in Headless Software Rendering:** Initial 3D office mount compiles Three.js shaders on the main thread; headless automated suites should use generous selector/screenshot timeouts or hardware ANGLE.
