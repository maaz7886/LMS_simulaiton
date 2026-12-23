export type Phase6McqOptionKey = 'A' | 'B' | 'C' | 'D';

export type Phase6Part =
  | 'deploy_judgment'
  | 'deploy_strategy'
  | 'readiness_rollout'
  | 'change_training'
  | 'incident_decisions';

export interface Phase6McqQuestion {
  id: string;
  number: number;
  part: Phase6Part;
  scene: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase6McqOptionKey, string>;
  correct: Phase6McqOptionKey;
  points: number;
  correctFeedback: string;
  optionExplanations: Record<Phase6McqOptionKey, string>;
  certification:
    | 'AI-Native Project Management'
    | 'AI-Native Product Management'
    | 'AI Agents & Orchestration'
    | 'AI Fundamentals';
}

export interface Phase6DecisionQuestion {
  id: string;
  scene: number;
  speaker: string;
  prompt: string;
  options: Record<Phase6McqOptionKey, string>;
  correct: Phase6McqOptionKey;
  points: number;
  correctFeedback: string;
  incorrectFeedback: string;
}

export interface Phase6PracticalDef {
  id: 'p6_q25' | 'p6_q26' | 'p6_q27';
  number: number;
  title: string;
  prompt: string;
  maxPoints: number;
  exampleStrongResponse: string; // Trainer-only reference (InstructorScreen)
  trainerRubric: { label: string; points: number }[]; // Trainer-only rubric
}

export const PHASE6_ENVIRONMENTS = [
  {
    term: 'Development Environment',
    detail: 'Isolated n8n workspace where Ankit and the PM build and unit-test workflow nodes against synthetic data.',
  },
  {
    term: 'Testing / Staging Environment',
    detail: 'Controlled pre-pilot sandbox mirroring production rules where TC01–TC08 and UAT are executed safely.',
  },
  {
    term: 'Production Environment',
    detail: 'Live Northstar Bank × Sahyadri Tech operations serving real cardholders—never touched without readiness sign-off.',
  },
  {
    term: 'Deployment',
    detail: 'Controlled promotion of a validated, versioned workflow artifact from staging into a live operational scope.',
  },
  {
    term: 'Release Management',
    detail: 'Coordinating approvals, SOP updates, training, monitoring, and communication before exposing users to changes.',
  },
  {
    term: 'Rollback',
    detail: 'Immediate reversion to the manual SOP / prior stable version when stop conditions or safety triggers fire.',
  },
  {
    term: 'Pilot Rollout',
    detail: 'Bounded live trial (10 authorized analysts, 500 routine duplicate complaints) with parallel human validation.',
  },
] as const;

export const PHASE6_DEPLOYMENT_OPTIONS = [
  {
    id: 'big_bang',
    label: '1. Big-Bang Deployment',
    summary: 'Cut over all 59 analysts and all complaint types on Day 1.',
    risk: 'High operational & compliance risk; any edge-case bug impacts 100% of Northstar volume immediately.',
    recommended: false,
  },
  {
    id: 'phased',
    label: '2. Phased Rollout',
    summary: 'Roll out by region or shift without parallel human baseline comparison.',
    risk: 'Moderate risk; harder to isolate AI accuracy vs baseline without parallel validation.',
    recommended: false,
  },
  {
    id: 'parallel',
    label: '3. Parallel Operation (Shadow Only)',
    summary: 'Run AI silently beside manual process with no analyst interaction.',
    risk: 'Tests model output, but does not validate analyst review UX or SOP adoption.',
    recommended: false,
  },
  {
    id: 'controlled_pilot',
    label: '4. Controlled Pilot with Parallel Human Validation',
    summary: '10 authorized analysts handle 500 eligible routine duplicate-transaction complaints over 2 weeks with mandatory human approval & baseline comparison.',
    risk: 'Lowest risk; proves accuracy, speed, cost, and adoption before scaling.',
    recommended: true,
  },
] as const;

export const PHASE6_READINESS_ITEMS = [
  { id: 'tech_ready', label: 'Technical readiness (n8n workflow versioned & error-handled)', critical: true },
  { id: 'verified_integrations', label: 'Verified integrations (Transaction API & Policy lookup tested)', critical: true },
  { id: 'data_permissions', label: 'Data permissions (masked synthetic/scoped access, least privilege)', critical: true },
  { id: 'security_approval', label: 'Security approval (Sneha Joshi / Compliance sign-off)', critical: true },
  { id: 'operational_sops', label: 'Operational SOPs updated for AI-assisted review', critical: true },
  { id: 'human_escalation', label: 'Human escalation processes (Fraud & Exception routing verified)', critical: true },
  { id: 'monitoring', label: 'Monitoring & audit trail dashboards active', critical: true },
  { id: 'support_resp', label: 'Support responsibilities (L1/L2 escalation owners assigned)', critical: false },
  { id: 'incident_response', label: 'Incident response playbook documented', critical: true },
  { id: 'rollback_proc', label: 'Rollback procedures tested (instant revert to manual SOP)', critical: true },
  { id: 'user_training', label: 'User training completed for all pilot analysts', critical: true },
  { id: 'uat_approval', label: 'UAT approval recorded in Phase 5', critical: true },
] as const;

export const PHASE6_PERSONAS = [
  {
    id: 'early_adopter',
    name: 'Aarav · Enthusiastic Early Adopter',
    role: 'Complaint Analyst (2 yrs)',
    concern: 'Eager to drop repetitive copy-paste work, but may over-trust AI drafts without checking transaction IDs.',
    neededAction: 'Reinforce mandatory evidence verification checklist so speed never bypasses accuracy.',
  },
  {
    id: 'skeptic',
    name: 'Kavya · Experienced Skeptical Analyst',
    role: 'Senior Complaint Analyst (7 yrs)',
    concern: 'Distrusts black-box AI after seeing generic chatbots fail on banking nuances.',
    neededAction: 'Involve her in reviewing edge-case outputs and logging AI errors directly into the feedback loop.',
  },
  {
    id: 'job_security',
    name: 'Rohan · Job Security Concerned Employee',
    role: 'Complaint Analyst (3 yrs)',
    concern: 'Fears Sahyadri Tech will cut headcount once AI handles routine duplicate complaints.',
    neededAction: 'Communicate clearly that analysts transition to higher-judgment reviewers, exception handlers, and rulebook owners—no automatic layoffs.',
  },
  {
    id: 'team_lead',
    name: 'Meera Iyer · Team Leader (Accountability)',
    role: 'Operations Team Lead (10 yrs)',
    concern: 'Worried team leads will be blamed if an AI draft misleads a customer or breaches compliance.',
    neededAction: 'Define explicit RACI accountability: AI assists, authorized human approves, and rollback authority rests with Operations.',
  },
] as const;

export const PHASE6_ASIS_VS_TOBE_ROLES = [
  {
    dimension: 'Complaint Intake & Reading',
    asis: 'Reads every complaint email/ticket manually from scratch.',
    tobe: 'Reviews AI-generated classification and extracted fields against source text.',
  },
  {
    dimension: 'Transaction & Policy Lookup',
    asis: 'Logs into core ledger & PDFs manually to copy transaction details and SOP rules.',
    tobe: 'Verifies AI-retrieved transaction evidence and policy citation side-by-side.',
  },
  {
    dimension: 'Decision & Response',
    asis: 'Interprets policies and drafts every customer response manually.',
    tobe: 'Approves AI recommendations within authorized limits; handles exceptions & fraud personally.',
  },
  {
    dimension: 'Quality & Governance',
    asis: 'Ad-hoc escalation when unsure.',
    tobe: 'Reports AI errors via defect log, enforces human oversight, and maintains full accountability.',
  },
] as const;

export const PHASE6_TRAINING_SCENARIO = {
  prompt:
    'During pilot training, an analyst notices the AI classified a complaint as "Duplicate Transaction" with 92% confidence, but the attached transaction ledger shows two different merchant names and timestamps 9 days apart. What should the AI-native analyst do?',
  options: {
    A: 'Approve immediately because model confidence is above 90%.',
    B: 'Delete the ticket so it does not hurt pilot SLA metrics.',
    C: 'Reject the AI classification, handle it as a non-duplicate/exception, log the AI error, and escalate per SOP.',
    D: 'Ask the customer to re-submit the complaint.',
  } as Record<Phase6McqOptionKey, string>,
  correct: 'C' as Phase6McqOptionKey,
};

// Master Simulation Guide — 24 MCQs (62 marks) + 3 Practicals (38 marks) = 100 marks
export const PHASE6_MCQS: Phase6McqQuestion[] = [
  // Part 1 — Deployment judgment (Q1–Q5, 20 marks)
  {
    id: 'p6_q1', number: 1, part: 'deploy_judgment', scene: 1, speaker: 'Ravi Menon',
    title: 'Q1 — UAT vs Operational Readiness',
    prompt: 'Phase 5 UAT is approved. Ravi asks to move all 59 analysts to the AI workflow tomorrow. What is the right next action?',
    options: {
      A: 'Promote immediately because UAT passed.',
      B: 'Prepare readiness, training, versioned release, controlled pilot and rollback approvals before exposing any users.',
      C: 'Require another model benchmark only.',
      D: 'Run the production workflow using staging credentials.',
    },
    correct: 'B', points: 4,
    correctFeedback: 'This translates accepted technical behavior into a controlled operational release.',
    optionExplanations: {
      A: 'UAT establishes test acceptance, not operating readiness.',
      B: 'This translates accepted technical behavior into a controlled operational release.',
      C: 'A benchmark alone omits people, permissions and support.',
      D: 'Environments and credentials must remain separated.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_q2', number: 2, part: 'deploy_judgment', scene: 1, speaker: 'Ankit Rao',
    title: 'Q2 — Environment Boundary',
    prompt: 'Ankit discovers a staging integration points to a real customer database. What should happen?',
    options: {
      A: 'Allow it for realistic UAT.',
      B: 'Mask results only after retrieval.',
      C: 'Disconnect and investigate; use authorized sandbox/synthetic data, verify credentials, and assess exposure under the incident procedure.',
      D: 'Leave it if no customer response is sent.',
    },
    correct: 'C', points: 4,
    correctFeedback: 'This contains the environment violation and restores a permitted test boundary.',
    optionExplanations: {
      A: 'Staging does not confer production data authorization.',
      B: 'Post-retrieval masking does not prevent unauthorized access.',
      C: 'This contains the environment violation and restores a permitted test boundary.',
      D: 'Data exposure can occur without sending replies.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p6_q3', number: 3, part: 'deploy_judgment', scene: 1, speaker: 'Ankit Rao',
    title: 'Q3 — Release Artifact',
    prompt: 'The workflow passed UAT last week, but a developer changed prompts today. Which release should be eligible?',
    options: {
      A: 'Promote only a versioned artifact with its corresponding passed tests, change approval and rollback version; revalidate material changes.',
      B: 'Use the newest prompt because it is more current.',
      C: 'Deploy both versions and let analysts choose without tracking.',
      D: 'Use the old UAT results to approve the new version automatically.',
    },
    correct: 'A', points: 4,
    correctFeedback: 'Version-to-evidence traceability prevents unverified releases.',
    optionExplanations: {
      A: 'Version-to-evidence traceability prevents unverified releases.',
      B: 'Newness is not evidence of readiness.',
      C: 'Untracked versions make incidents and outcomes difficult to attribute.',
      D: 'Changes can alter behavior; prior testing is not automatically transferable.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_q4', number: 4, part: 'deploy_judgment', scene: 1, speaker: 'Meera Iyer',
    title: 'Q4 — Operational Responsibility',
    prompt: 'A customer-facing draft is approved by an authorized reviewer. A model provider claims it is responsible for all decisions. Who actually owns the operational decision?',
    options: {
      A: 'The provider alone.',
      B: 'The developer who created the node.',
      C: 'No named person when automation is involved.',
      D: 'Authorized human reviewer and operational leadership, with technology supporting evidence and audit.',
    },
    correct: 'D', points: 4,
    correctFeedback: 'This preserves the designated human decision and operational responsibility.',
    optionExplanations: {
      A: 'The provider is not the case approval authority.',
      B: 'Technical ownership differs from operational decision accountability.',
      C: 'Automation does not erase accountability.',
      D: 'This preserves the designated human decision and operational responsibility.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p6_q5', number: 5, part: 'deploy_judgment', scene: 1, speaker: 'Ravi Menon',
    title: 'Q5 — Pilot Outcome vs Rollout',
    prompt: 'A controlled pilot appears successful for the first 30 routine tickets. What should the PM infer?',
    options: {
      A: 'Authorize all complaint categories.',
      B: 'Continue within the approved bounds, collect representative evidence and compare to targets/guardrails before requesting scale approval.',
      C: 'Replace the operations SOP immediately.',
      D: 'Declare customer satisfaction and profitability proven.',
    },
    correct: 'B', points: 4,
    correctFeedback: 'The pilot is designed to establish adequate evidence before scaling.',
    optionExplanations: {
      A: 'Early routine evidence cannot authorize broader risk/scope.',
      B: 'The pilot is designed to establish adequate evidence before scaling.',
      C: 'SOP changes require review and training.',
      D: 'A small sample does not prove all outcomes.',
    },
    certification: 'AI-Native Product Management',
  },

  // Part 2 — Deployment strategy (Q6–Q10, 10 marks)
  {
    id: 'p6_q6', number: 6, part: 'deploy_strategy', scene: 2, speaker: 'Ankit Rao',
    title: 'Q6 — Choose Rollout Strategy',
    prompt: 'Northstar wants evidence of accuracy, analyst adoption and savings while limiting exposure. Which option fits?',
    options: {
      A: 'Big bang across 59 analysts.',
      B: 'Phased region rollout without parallel comparison.',
      C: 'Controlled pilot with 10 authorized analysts, 500 eligible routine duplicates in two weeks, parallel manual validation and rollback.',
      D: 'Shadow-only, then declare live adoption tested.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'The pilot tests both value and adoption with limited risk.',
    optionExplanations: {
      A: 'It exposes the entire service immediately.',
      B: 'It lacks the requested baseline comparison and bounded validation.',
      C: 'The pilot tests both value and adoption with limited risk.',
      D: "Shadow mode doesn't show real analyst review adoption.",
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p6_q7', number: 7, part: 'deploy_strategy', scene: 2, speaker: 'Meera Iyer',
    title: 'Q7 — Shadow vs Parallel Validation',
    prompt: 'Shadow outputs look accurate, but analysts have never interacted with them. What remains untested?',
    options: {
      A: 'Analyst review workflow, feedback, SOP adoption and operational responsibility; include human validation in a bounded pilot.',
      B: 'Whether the model can run at all.',
      C: 'Whether historic training data exists.',
      D: 'Nothing if offline classification accuracy is high.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'Operational usability and controls need human interaction.',
    optionExplanations: {
      A: 'Operational usability and controls need human interaction.',
      B: 'Shadow outputs demonstrate some execution.',
      C: 'Training-data existence is not the missing adoption evidence.',
      D: 'Accuracy alone cannot establish safe human–AI collaboration.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p6_q8', number: 8, part: 'deploy_strategy', scene: 2, speaker: 'Anjali Mehta',
    title: 'Q8 — Bound Scope',
    prompt: 'A sponsor asks to double pilot volume and include fraud because progress looks good. What is the control response?',
    options: {
      A: 'Expand all volume immediately.',
      B: 'Extend scope if the model predicts high confidence.',
      C: 'Increase volume without updating monitoring or review capacity.',
      D: 'Keep approved limits; document change request, risk, evidence, reviewer capacity and obtain new authorization before expanding.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'Scope change must be assessed and approved.',
    optionExplanations: {
      A: 'Preliminary performance is not expansion approval.',
      B: 'Confidence does not authorize fraud handling.',
      C: 'More volume changes exposure and resource needs.',
      D: 'Scope change must be assessed and approved.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_q9', number: 9, part: 'deploy_strategy', scene: 2, speaker: 'Ankit Rao',
    title: 'Q9 — Rollback Preparation',
    prompt: 'Which release design gives Operations the best chance of containing a defect quickly?',
    options: {
      A: 'One irreversible cutover to the AI workflow.',
      B: 'Versioned release, tested return to manual SOP/prior stable version, named stop authority and case reconciliation plan.',
      C: 'A promise to rebuild the old workflow if a defect appears.',
      D: 'A rollback switch that skips logging and leaves in-flight cases untracked.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'Tested fallback, authority and reconciliation make rollback actionable.',
    optionExplanations: {
      A: 'Irreversible deployment raises containment risk.',
      B: 'Tested fallback, authority and reconciliation make rollback actionable.',
      C: 'An improvised rebuild may be slow and unsafe.',
      D: 'In-flight cases and audit records must survive containment.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p6_q10', number: 10, part: 'deploy_strategy', scene: 2, speaker: 'Vikram Shah',
    title: 'Q10 — Compare Baseline Fairly',
    prompt: "The pilot's 500 tickets are routine duplicates, while the historical baseline combines routine and fraud cases. Which comparison is defensible?",
    options: {
      A: 'Compare against a matched routine-duplicate baseline or parallel human validation; report exclusions and case mix.',
      B: 'Compare overall historic mean and claim universal improvement.',
      C: 'Exclude slow pilot cases to make the averages comparable.',
      D: 'Compare pilot model latency with historical end-to-end complaint time.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'Comparable cohorts and outcome measures support interpretation.',
    optionExplanations: {
      A: 'Comparable cohorts and outcome measures support interpretation.',
      B: 'Different complexity confounds the comparison.',
      C: 'Excluding unfavorable cases biases evidence.',
      D: 'Node latency and total resolution time are different measures.',
    },
    certification: 'AI-Native Product Management',
  },

  // Part 3 — Operational readiness and rollout (Q11–Q15, 10 marks)
  {
    id: 'p6_q11', number: 11, part: 'readiness_rollout', scene: 3, speaker: 'Sneha Joshi',
    title: 'Q11 — Critical Readiness Gap',
    prompt: 'All readiness items except security approval are checked. The pilot sponsor says 11 of 12 is enough. What should the PM do?',
    options: {
      A: 'Approve because the percentage is high.',
      B: 'Run only five cases without security approval.',
      C: 'Block pilot authorization until critical sign-off is evidenced; record owner, due date and remediation.',
      D: 'Make security an optional checkbox.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'Critical checks are hard gates with owners and evidence.',
    optionExplanations: {
      A: 'Completion percentage cannot waive a mandatory control.',
      B: 'Small volume does not authorize insecure processing.',
      C: 'Critical checks are hard gates with owners and evidence.',
      D: 'Removing a requirement is not approval.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_q12', number: 12, part: 'readiness_rollout', scene: 3, speaker: 'Sneha Joshi',
    title: 'Q12 — Readiness Evidence',
    prompt: "A readiness item says 'rollback ready' but no rollback test was run. Which status is appropriate?",
    options: {
      A: 'Ready because the description is present.',
      B: 'Not ready; attach a tested rollback/reconciliation result with the responsible owner before closing.',
      C: 'Ready if Ankit verbally confirms.',
      D: 'Ready if the AI version is stable.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'A test demonstrates the actual operational ability to revert.',
    optionExplanations: {
      A: 'A written statement is not behavioral evidence.',
      B: 'A test demonstrates the actual operational ability to revert.',
      C: 'Verbal confidence does not replace testing.',
      D: 'Stable behavior does not prove recovery.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_q13', number: 13, part: 'readiness_rollout', scene: 6, speaker: 'Ankit Rao',
    title: 'Q13 — Support and Escalation',
    prompt: 'An analyst sees an unexpected error while a customer case is pending. What operational design supports prompt recovery?',
    options: {
      A: 'A named L1 operations owner, L2 technical escalation, Fraud Desk route, response expectations and logged case ownership.',
      B: 'Every analyst independently resolves errors without escalation.',
      C: 'A generic inbox with no named owner.',
      D: 'Direct escalation to a model provider for every business decision.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'Clear roles preserve response time and decision authority.',
    optionExplanations: {
      A: 'Clear roles preserve response time and decision authority.',
      B: 'Independent workarounds create inconsistency.',
      C: 'Unowned issues can remain unresolved.',
      D: 'Providers do not own Northstar case decisions.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p6_q14', number: 14, part: 'readiness_rollout', scene: 6, speaker: 'Vikram Shah',
    title: 'Q14 — Pilot KPI Set',
    prompt: 'Which KPI set best supports a scale decision after the controlled pilot?',
    options: {
      A: 'Number of AI runs and prompts.',
      B: 'Speed and cost only.',
      C: 'End-to-end resolution time, cost per resolved complaint, accuracy, analyst adoption/rework, CSAT and 100% mandatory approval compliance; report compared cohorts.',
      D: 'Model output length and uptime only.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'The set measures business, user, quality and safety outcomes.',
    optionExplanations: {
      A: 'Execution counts do not establish outcomes.',
      B: 'Quality and governance are omitted.',
      C: 'The set measures business, user, quality and safety outcomes.',
      D: 'Operational technical metrics alone are insufficient.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p6_q15', number: 15, part: 'readiness_rollout', scene: 6, speaker: 'Imran Shaikh',
    title: 'Q15 — Stop Condition',
    prompt: 'Pilot volume remains below the limit, but an unauthorized approval path is detected. What should the pilot planner require?',
    options: {
      A: 'Continue until 500 cases are reached.',
      B: 'Pause only if aggregate accuracy drops.',
      C: 'Wait for a customer complaint.',
      D: 'Immediately stop/contain the affected route, use manual fallback, escalate and investigate before approval to resume.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'Stop criteria must trigger prompt containment.',
    optionExplanations: {
      A: 'A volume limit does not waive safety.',
      B: 'A breach is critical even with high aggregate accuracy.',
      C: 'Waiting risks avoidable harm.',
      D: 'Stop criteria must trigger prompt containment.',
    },
    certification: 'AI-Native Project Management',
  },

  // Part 4 — Change management and training (Q16–Q20, 10 marks)
  {
    id: 'p6_q16', number: 16, part: 'change_training', scene: 4, speaker: 'Meera Iyer',
    title: 'Q16 — Early Adopter Over-Trust',
    prompt: 'Aarav approves drafts quickly because model confidence appears high. What is the best coaching intervention?',
    options: {
      A: 'Require evidence verification checklist, examples of misleading confidence and observed practice before independent pilot work.',
      B: 'Praise throughput and remove friction.',
      C: 'Require another prompt-writing lecture only.',
      D: 'Disable the approval record to speed up work.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'Behavioral training targets the actual over-trust risk.',
    optionExplanations: {
      A: 'Behavioral training targets the actual over-trust risk.',
      B: 'Speed without verification threatens accuracy.',
      C: 'Prompt theory alone does not change review behavior.',
      D: 'Audit evidence is mandatory.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p6_q17', number: 17, part: 'change_training', scene: 4, speaker: 'Meera Iyer',
    title: 'Q17 — Skeptical Senior Analyst',
    prompt: 'Kavya distrusts AI after poor chatbot experiences. How should Meera enlist her constructively?',
    options: {
      A: 'Mandate adoption without discussion.',
      B: 'Exclude her from the pilot.',
      C: 'Invite her to evaluate edge cases, document findings and refine review SOPs; show traceable evidence and feedback response.',
      D: 'Promise zero AI errors.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'Participatory validation develops trust and improves design.',
    optionExplanations: {
      A: 'Coercion can create silent resistance.',
      B: 'Her expertise is valuable for exceptions.',
      C: 'Participatory validation develops trust and improves design.',
      D: 'Zero model errors cannot be guaranteed.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p6_q18', number: 18, part: 'change_training', scene: 4, speaker: 'Meera Iyer',
    title: 'Q18 — Workforce Concern',
    prompt: 'Rohan fears that AI means automatic layoffs. What communication is credible?',
    options: {
      A: 'Guarantee jobs forever regardless of future decisions.',
      B: 'Explain no automatic layoffs are part of this scope; describe intended reviewer/exception-owner roles, training and feedback; avoid unverified staffing promises.',
      C: 'Say nothing until the pilot ends.',
      D: 'Promise a staffing reduction as proof of business value.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'Transparency and skills development directly address uncertainty.',
    optionExplanations: {
      A: 'Long-term employment outcomes are not established by the pilot.',
      B: 'Transparency and skills development directly address uncertainty.',
      C: 'Silence can fuel rumors.',
      D: 'Headcount reduction is not yet a validated objective.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_q19', number: 19, part: 'change_training', scene: 5, speaker: 'Meera Iyer',
    title: 'Q19 — Role Transformation',
    prompt: 'Which To-Be analyst responsibility best replaces copying transaction data manually?',
    options: {
      A: 'Trust any retrieved record and focus on throughput.',
      B: 'Approve only high-confidence outputs without reviewing.',
      C: 'Move all decision responsibilities to the technical team.',
      D: 'Verify retrieved transaction and policy evidence against the source, handle exceptions, approve within authority and report defects.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'The role shifts toward judgment, verification and governance.',
    optionExplanations: {
      A: 'Retrieved data still needs authorized validation as applicable.',
      B: 'Confidence does not substitute for evidence.',
      C: 'Technology supports rather than owns operational decisions.',
      D: 'The role shifts toward judgment, verification and governance.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p6_q20', number: 20, part: 'change_training', scene: 5, speaker: 'Meera Iyer',
    title: 'Q20 — Training Scenario',
    prompt: 'The AI labels a case duplicate at 92% confidence, but ledger records show different merchants and timestamps nine days apart. What should a trained analyst do?',
    options: {
      A: 'Reject the classification, treat as non-duplicate/exception, log the error and escalate as required by SOP.',
      B: 'Approve because confidence exceeds 90%.',
      C: 'Delete the ticket to protect metrics.',
      D: 'Ask the customer to resubmit instead of investigating the evidence.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'Verified evidence overrides model confidence and the defect should feed learning.',
    optionExplanations: {
      A: 'Verified evidence overrides model confidence and the defect should feed learning.',
      B: 'Confidence is not factual proof.',
      C: 'Deleting evidence contaminates outcomes.',
      D: 'The analyst already has relevant contradictory evidence.',
    },
    certification: 'AI Fundamentals',
  },

  // Part 5 — Incident response and decisions (Q21–Q24, 12 marks)
  {
    id: 'p6_q21', number: 21, part: 'incident_decisions', scene: 7, speaker: 'Imran Shaikh',
    title: 'Q21 — Near Miss',
    prompt: 'A reviewer catches an outdated policy recommendation before any financial action. The team calls it harmless. What is the correct incident response?',
    options: {
      A: 'Ignore it because no payment occurred.',
      B: 'Contain the affected path, preserve evidence, assess impact, notify owners, correct the policy source and retest before resuming.',
      C: "Remove review so the system's true accuracy can be measured.",
      D: 'Continue rollout while logging it as low priority.',
    },
    correct: 'B', points: 3,
    correctFeedback: 'Containment and remediation prevent future unsafe exposure.',
    optionExplanations: {
      A: 'A near miss signals a control defect that could recur.',
      B: 'Containment and remediation prevent future unsafe exposure.',
      C: 'Human review was the successful safeguard.',
      D: 'Known stale policy should not remain active.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_q22', number: 22, part: 'incident_decisions', scene: 7, speaker: 'Sneha Joshi',
    title: 'Q22 — Targeted Rollback',
    prompt: 'The policy-dependent path is defective but a separate verified intake path is unaffected. What operational posture is appropriate?',
    options: {
      A: 'Keep both active to hit volume.',
      B: 'Turn off audit logs during repairs.',
      C: 'Pause/rollback affected path to manual SOP, keep only verified unaffected paths monitored if authorized, reconcile pending cases.',
      D: 'Expand pilot so more analysts can detect issues.',
    },
    correct: 'C', points: 3,
    correctFeedback: 'Targeted containment limits disruption while protecting customers.',
    optionExplanations: {
      A: 'Known defective behavior should be contained.',
      B: 'Suppressing logs undermines incident investigation.',
      C: 'Targeted containment limits disruption while protecting customers.',
      D: 'Expansion increases exposure.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p6_q23', number: 23, part: 'incident_decisions', scene: 7, speaker: 'Sneha Joshi',
    title: 'Q23 — Incident Evidence and Ownership',
    prompt: 'Ankit fixes a policy version filter. Who should authorize resumption?',
    options: {
      A: 'Ankit alone based on one successful run.',
      B: 'An analyst who has not reviewed the change.',
      C: 'The model vendor.',
      D: 'Designated operations/compliance/release owners after root cause, relevant regression tests, approval and monitored restart evidence.',
    },
    correct: 'D', points: 3,
    correctFeedback: 'Resumption is a governed operational decision.',
    optionExplanations: {
      A: 'Technical fix is necessary but not sufficient for governance approval.',
      B: 'The reviewer needs evidence and authority.',
      C: 'Vendor is not the operational release authority.',
      D: 'Resumption is a governed operational decision.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_q24', number: 24, part: 'incident_decisions', scene: 7, speaker: 'Meera Iyer',
    title: 'Q24 — Training Feedback as Control',
    prompt: 'Several reviewers work around the new SOP because the approval UI is frustrating. What should Meera do?',
    options: {
      A: 'Treat this as adoption and safety risk: capture evidence, investigate UX/process constraints, reinforce mandatory controls, prioritize a tested change.',
      B: 'Ignore until the end of rollout.',
      C: 'Remove the approval requirement to increase adoption.',
      D: 'Punish all analysts without examining the cause.',
    },
    correct: 'A', points: 3,
    correctFeedback: 'The feedback loop protects control effectiveness and resolves usability barriers.',
    optionExplanations: {
      A: 'The feedback loop protects control effectiveness and resolves usability barriers.',
      B: 'Workarounds can become immediate risk.',
      C: 'A mandatory approval cannot be removed for convenience.',
      D: 'Blame alone does not resolve systemic friction.',
    },
    certification: 'AI-Native Product Management',
  },
];

export const PHASE6_DECISIONS: Phase6DecisionQuestion[] = [];

export const PHASE6_PRACTICALS: Phase6PracticalDef[] = [
  {
    id: 'p6_q25',
    number: 25,
    title: 'Q25 — Deployment, Readiness & Controlled Pilot Planner (20 Marks)',
    prompt:
      'Configure the controlled pilot strategy, environments, 12-item readiness table (status, evidence, owner), bounded cohort (10 analysts, 500 routine duplicates, 2 weeks), KPIs/stop conditions, manual fallback, and authorization.',
    maxPoints: 20,
    exampleStrongResponse:
      'Controlled pilot with parallel human validation (10 analysts, 500 routine duplicate cases, 2 weeks); versioned artifact; isolated dev/staging/prod; all critical readiness checks evidenced & owned; stop conditions trigger immediate rollback to manual SOP with case reconciliation.',
    trainerRubric: [
      { label: 'Deployment strategy/environment and versioned rollback', points: 10 },
      { label: 'Operational readiness evidence, responsible owners and bounded pilot KPIs/stop conditions', points: 10 },
    ],
  },
  {
    id: 'p6_q26',
    number: 26,
    title: 'Q26 — Change, Training & SOP Transformation (10 Marks)',
    prompt:
      'Create a concise change/training plan covering all four personas (Aarav, Kavya, Rohan, Meera) and the updated As-Is -> To-Be analyst SOP, including synthetic verification exercises and feedback channels.',
    maxPoints: 10,
    exampleStrongResponse:
      'Aarav: verify identifiers/approval; Kavya: edge-case review; Rohan: honest role evolution & training; Meera: explicit accountability & rollback authority. Train pilot users on evidence checks, fraud escalation, rejection, audit, and error logging with synthetic exercises.',
    trainerRubric: [
      { label: 'Persona-specific communication and resistance handling', points: 4 },
      { label: 'Updated roles/SOP and accountable review boundaries', points: 3 },
      { label: 'Observed training verification, feedback, support and adoption measures', points: 3 },
    ],
  },
  {
    id: 'p6_q27',
    number: 27,
    title: 'Q27 — Incident & Controlled Pilot Authorization Package (8 Marks)',
    prompt:
      'Document the outdated-policy near-miss: detection, severity, affected path, containment/rollback, escalation/owner, root cause, fix, regression evidence, and restart approval.',
    maxPoints: 8,
    exampleStrongResponse:
      'Contain affected path immediately; preserve logs and identify impacted cases; notify ops/compliance/tech owner; revert to manual SOP. Fix versioned source; regression test stale, missing, conflicting, and current policies; reconcile in-flight cases; restart only after designated approval.',
    trainerRubric: [
      { label: 'Incident containment, audit and root-cause response', points: 3 },
      { label: 'Corrective action, regression, accountable restart authorization', points: 3 },
      { label: 'Complete cross-artifact approval package and explicit fallback/safety gate', points: 2 },
    ],
  },
];
