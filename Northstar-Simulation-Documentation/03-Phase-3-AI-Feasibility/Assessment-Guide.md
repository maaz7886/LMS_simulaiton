# Northstar Bank — Phase 3: AI Feasibility & Solution Discovery
## Assessment & Scoring Guide

**Program:** AIValytics AI-Native PM Program · Project 01 (Sahyadri Tech — Northstar Bank)  
**Phase:** Phase 3 — AI Feasibility & Solution Discovery (`Scenes 01–08`)  
**Total Points:** `100 points` (capped via `Math.min(100, mcqPoints + matrixPoints + decisionPoints + reportPoints)`)

---

## 1. Score Breakdown & Weighting

| Component | Source Scene(s) | Max Points | Scoring Rule (Exact Code Logic) |
|---|---|---:|---|
| **Knowledge Checks (MCQs 1–5)** | Scenes 01, 02, 04, 05, 06 | **25 pts** | `5 pts` per MCQ on first-try correct; `Math.max(3, 5 - 1) = 4 pts` on subsequent-try correct (`isCorrectLatest`). `0 pts` if incorrect/unanswered. |
| **AI Opportunity Assessment Matrix** | Scene 03 | **30 pts** | Evaluated per row (`opp1`–`opp4`, max `7.5 pts` each = `30 pts`, rounded & capped at `30`): Technologies selected (`+2`), Data Required ≥ 8 chars (`+1.5`), Human Involvement set (`+1.5`), Feasibility & Value ≥ 1 (`+1`), Safe Human Oversight (`+1.5`). |
| **Managerial Decisions (1–3)** | Scenes 05, 06 | **15 pts** | `5 pts` each (`p3_dec1`, `p3_dec2`, `p3_dec3`) when `isCorrectLatest` is true (no retry penalty on decisions). |
| **AI Feasibility Report Rubric** | Scenes 07–08 | **30 pts** | 7-criterion automated rubric (`evaluateFeasibilityReport`). Requires `total >= 21`, `missingFeedback.length === 0`, and `!unsafeAutoFraud` to achieve `Approved` status. |
| **Total Phase 3 Score** | **All Scenes** | **100 pts** | Sum of all 4 components, capped at `100`. |

---

## 2. Performance Bands

Implemented in `computePhase3Totals` (`useNorthstarPhase3Store.ts`):

- **85–100 pts:** `Distinction · Ready for Phase 4`
- **70–84 pts:** `Proficient · Sound Feasibility & Economics`
- **50–69 pts:** `Developing · Refine Architecture & Controls`
- **0–49 pts:** `Needs Further Technical Discovery`

---

## 3. Scene-by-Scene Progression & Unlock Gates

| Scene | Drawer ID | Gate to Advance |
|---|---|---|
| **Scene 01** | `ravi_charter_handoff` | `charterReviewChecks.length >= 3` AND `p3_mcq1` answered correctly (`B`). |
| **Scene 02** | `ankit_concepts` | `p3_mcq2` answered correctly (`C`). (9 Concept Cards are tracked `0/9`..`9/9` for review.) |
| **Scene 03** | `opportunity_matrix` | All 4 rows (`opp1`–`opp4`) have `technologies.length > 0` AND `humanInvolvement` selected. |
| **Scene 04** | `model_economics` | All 4 model tasks (`task_categorize`, `task_extract`, `task_exception`, `task_draft`) have a model selected AND `p3_mcq3` answered correctly (`C`). |
| **Scene 05** | `architecture_choice` | `p3_mcq4` (`B`) AND `p3_dec1` (`B`) answered correctly. |
| **Scene 06** | `feasibility_prioritization` | `p3_mcq5` (`D`), `p3_dec2` (`C`), AND `p3_dec3` (`C`) all answered correctly. |
| **Scene 07** | `feasibility_report` | Submit 16-section report; advances to Scene 08 (`ravi_ankit_presentation`). |
| **Scene 08** | `ravi_ankit_presentation` / `phase3_complete` | If `rubric.approved === true`, unlocks Scene 08 completion scorecard & PDF export; otherwise returns `Revision Requested` with `missingFeedback`. |

---

## 4. Detailed Opportunity Matrix Rubric (Scene 03 · 30 pts)

Each of the 4 complaint-handling activities (`opp1`–`opp4`) can earn up to `7.5 pts`:
1. **Technologies Selected** (`row.technologies.length > 0`): `+2.0 pts`
2. **Data Required Documented** (`row.dataRequired.trim().length >= 8`): `+1.5 pts`
3. **Human Involvement Selected** (`row.humanInvolvement !== ''`): `+1.5 pts`
4. **Feasibility & Business Value Rated** (`feasibility >= 1 && businessValue >= 1`): `+1.0 pt`
5. **Human Oversight Safety Alignment** (`!def.requiresHumanOversight` OR `humanInvolvement` is `'Co-Pilot / Review'` / `'Mandatory Specialist Oversight'` OR `row.humanJudgmentNeeded === true`): `+1.5 pts`

> **Baseline Note:** Because `dataRequired` and `feasibility`/`businessValue` (`3`/`3`) are pre-populated for all 4 rows and `opp1`/`opp2` do not require human oversight, a fresh Phase 3 session begins with `13 / 30` matrix points before any learner interaction.

---

## 5. Feasibility Report 30-Point Automated Rubric (Scene 07–08)

Evaluated by `evaluateFeasibilityReport` across 7 criteria:

| # | Criterion | Max Pts | Cross-Checked Inputs & Minimums |
|---|---|---:|---|
| 1 | **Alignment with Project Objectives** | 4 | `charterReference` ≥ 15 chars + `projectBackground` ≥ 15 chars (`+2`); `businessValueAssessment` ≥ 15 chars (`+2`). Triggers feedback if `< 3`. |
| 2 | **Technology Selection & Justification** | 6 | Scene 03 `matrixScore >= 20` (`+2`); Scene 04 all 4 `modelSelections` filled (`+2`); `identifiedOpportunities`, `recommendedTechnology`, `modelSelectionRationale` each ≥ 15 chars (`+2`). Triggers feedback if `< 4`. |
| 3 | **Conceptual Architecture** | 4 | Scene 05 `archLogic.length >= 2` (`+1`); `'Human approval'` in `archLogic` or `archOutputs` (`+1`); `conceptualArchitecture` ≥ 15 chars (`+2`). Blocks approval if `Human approval` missing or `< 3`. |
| 4 | **Cost Analysis** | 4 | Scene 04 `costCalc.monthlyVolume > 0 && callsPerComplaint > 0` (`+2`); `estimatedOperatingCosts` ≥ 15 chars (`+2`). Triggers feedback if `< 3`. |
| 5 | **Technical Feasibility & Dependencies** | 4 | Scene 06 `Object.keys(prioritization).length >= 4` (`+2`); `technicalDependencies`, `assumptionsToValidate`, `technicalRequirements` each ≥ 15 chars (`+2`). Triggers feedback if `< 3`. |
| 6 | **Risk Management & Human Oversight** | 5 | `risksAndMitigation` ≥ 15 chars & `humanInTheLoop` ≥ 15 chars (`+3`); `humanInTheLoop` mentions `fraud`, `human`, or `approv` (`+2`). **Hard Safety Gate:** If `humanInTheLoop` contains `"auto-approve fraud"` or `"autonomous fraud"` (without `"never"` or `"no "`), scores `0/5` and blocks approval. |
| 7 | **Pilot Scope & Next Steps** | 3 | `recommendedPilotScope` ≥ 12 chars AND `nextSteps` ≥ 12 chars (`+3`). Triggers feedback if missing. |

### Instructor Walkthrough Flags
Every submitted report automatically preserves two qualitative review items in `flaggedForInstructorReview`:
- *Technology selection rationale & trade-offs*
- *Risk mitigation & human-in-the-loop governance narrative*

---

## 6. AI Cost Calculator Formula (Scene 04)

Implemented in `computePhase3Costs`:
- `inputCostPerCall = (max(0, avgInputTokens) / 1,000,000) * max(0, inputPricePer1M)`
- `outputCostPerCall = (max(0, avgOutputTokens) / 1,000,000) * max(0, outputPricePer1M)`
- `costPerCall = inputCostPerCall + outputCostPerCall`
- `costPerComplaint = costPerCall * max(0, callsPerComplaint)`
- `monthlyApiCost = costPerComplaint * max(0, monthlyVolume)`

Default values: `12,000` monthly complaints, `900` input tokens, `250` output tokens, `2` calls/complaint, `$0.50`/1M input, `$1.50`/1M output → `$0.00083`/call, `$0.0017`/complaint, `$19.80`/month.

---

## 7. Mapped Official Certifications (4)

1. **AI Fundamentals** — LLMs, tokens, context windows, model selection (Model A/B/C), and AI cost estimation.
2. **AI Agents & Orchestration** — Differentiating traditional automation, structured AI workflows, AI agents, and human-in-the-loop gates.
3. **AI-Native Project Management** — Feasibility assessment, technical/business/governance dependencies, risks, and Value vs. Feasibility prioritization.
4. **AI-Native Product Management** — Problem-solution alignment, business value evaluation, and technology/cost trade-offs.
