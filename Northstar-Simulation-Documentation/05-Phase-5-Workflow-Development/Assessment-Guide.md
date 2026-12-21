# Phase 5 Assessment Guide — AI Workflow Development & Testing (n8n)

## 1. Scoring Breakdown (100 Marks Total)

Implemented in `computePhase5Totals()` (`simulation-v2/src/store/useNorthstarPhase5Store.ts`):

| Component | Max Marks | Scoring Rule |
|---|---:|---|
| **MCQs (5 Questions)** | **25** | 5 pts on 1st try; `max(3, 5 - 1) = 4` pts if corrected after wrong attempt; 0 pts if incorrect/unanswered. |
| **Technical Implementation** | **25** | Intake fields + evidence note (3) + LLM model & >=10-char justification (3) + API requestInput & validation (3) + 4-path branching confirmed (3) + 4/4 HITL controls assigned (3) + Static n8n JSON Graph Validation (`round(passedChecks / 9 * 10)` = up to 10). |
| **Testing & Defect Management** | **20** | Documented TC01–TC08 (`round(documented / 8 * 14)` = up to 14) + Defect logged (`+3`) + >=1 Instructor-verified test (`+3`). |
| **Managerial Decisions (2)** | **10** | `p5_dec1` (Fraud Oversight, 5 pts) + `p5_dec2` (API Delay & Cost Optimization, 5 pts). |
| **UAT & Final Deliverables** | **20** | UAT Checklist (`round(checked / 10 * 6)` = up to 6) + Submitted Demo Evidence & Updated Plan (`6`) + **Instructor Final UAT Approval (`+8`)**. |
| **Total** | **100** | **92 Provisional Auto-Assessed + 8 Pending Instructor Verification** |

## 2. Static n8n JSON Graph & Governance Validator (9 Checks = 10 pts)

`validateN8nWorkflowJson(rawJson)` verifies static topology and safety rules (and explicitly warns that static JSON does **not** prove live external execution):
1. Trigger / Webhook node exists and initiates the graph.
2. All nodes are reachable from Trigger (0 disconnected/orphan nodes, `edgeCount >= 4`).
3. Zero placeholder/no-op/stub/mock/todo nodes and zero empty `parameters: {}` objects.
4. Data validation (`valid`/`if`/`schema`) and error/missing-info handler (`error`/`fallback`/`missing`/`exception`) connected.
5. Verified transaction lookup (`transaction`/`http`/`api`/`dataset`/`ledger`) and policy lookup (`policy`/`sop`/`knowledge`/`rules`/`code`) reachable.
6. Conditional branching (`switch`/`branch`/`if`/`route`) has `>= 2` outgoing branches.
7. Mandatory Human Approval (`approval`/`human`/`wait`/`review`) reachable with **NO bypass path** from Trigger to customer output (`respond`/`notification`/`send`/`email`/`slack`/`response`).
8. Audit logging node (`audit`/`log`) connected.
9. No unauthorized autonomous financial payout or fraud-approval nodes (`auto_refund`, `execute_payout`, `auto_approve_fraud`).

## 3. UAT Outcome Gate

- **Not approved — critical requirements unresolved**: Invalid/bypass/placeholder n8n JSON, any critical governance test (`TC02`, `TC05`–`TC08`) missing pass/retest or evidence, or any open `Critical`/`High` defect.
- **Conditioned — revisions required**: Static JSON and critical tests pass, but `< 8` UAT items checked, missing evidence/plan summary, OR critical tests not yet instructor-verified.
- **Approved for controlled pilot**: All static checks pass, all critical governance tests instructor-verified, and Instructor records approval (`+8` marks).

## 4. Official Certifications Demonstrated
- **AI Fundamentals**: Structured JSON LLM outputs, schema validation, token cost optimization, and model selection.
- **AI Agents & Orchestration**: n8n workflow orchestration, verified API/dataset grounding, conditional branching, error handling, and HITL gates.
- **AI-Native Project Management**: Execution kickoff, test management, defect register, dependency escalation, and schedule/risk updates.
- **AI-Native Product Management**: UAT validation against acceptance criteria, fraud oversight governance, and controlled pilot readiness.
