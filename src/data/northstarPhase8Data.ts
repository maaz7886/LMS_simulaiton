export type Phase8McqOptionKey = 'A' | 'B' | 'C' | 'D';

export type Phase8Part =
  | 'benefits_acceptance'
  | 'handover_sla'
  | 'retrospective'
  | 'commercial'
  | 'exec_defense'
  | 'documentation_verification';

export interface Phase8McqQuestion {
  id: string;
  number: number;
  part: Phase8Part;
  scene: 2 | 3 | 4 | 5 | 6 | 7 | 8;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase8McqOptionKey, string>;
  correct: Phase8McqOptionKey;
  points: number;
  correctFeedback: string;
  optionExplanations: Record<Phase8McqOptionKey, string>;
  certification:
    | 'AI-Native Product Management'
    | 'AI-Native Project Management'
    | 'AI Fundamentals'
    | 'AI Agents & Orchestration';
}

export interface Phase8PracticalDef {
  id: 'p8_q25' | 'p8_q26' | 'p8_q27';
  number: number;
  title: string;
  prompt: string;
  maxPoints: number;
  exampleStrongResponse: string; // Trainer-only reference (InstructorScreen)
  trainerRubric: { label: string; points: number }[]; // Trainer-only rubric
}

export const PHASE8_BENEFITS_OBJECTIVES = [
  {
    id: 'obj_tat',
    objective: 'Reduce safe complaint resolution time from 72 hours to <= 4 hours',
    baseline: '72 hours manual handling',
    pilotOrValidated: '5.8 hours in initial controlled pilot (3.6h projected in Version C experiment)',
  },
  {
    id: 'obj_cost',
    objective: 'Reduce cost per complaint from $35 (or $12 client price) to target threshold',
    baseline: '$35/complaint manual cost ($4.96M / 6-mo T&M contract)',
    pilotOrValidated: '$14/complaint in initial pilot ($10.90/complaint projected in Version C)',
  },
  {
    id: 'obj_fraud',
    objective: 'Maintain 0 wrong fraud decisions & 100% human approval compliance',
    baseline: '100% manual review',
    pilotOrValidated: '100% HITL compliance maintained; 0 unauthorized fraud payouts',
  },
  {
    id: 'obj_quality',
    objective: 'Maintain >= 96% resolution accuracy & >= 85% CSAT',
    baseline: '96% accuracy, 78% CSAT',
    pilotOrValidated: '94% accuracy, 84% CSAT in initial pilot — quality optimization queued before full scale',
  },
] as const;

export const PHASE8_ACCEPTANCE_ITEMS = [
  { id: 'acc_charter', deliverable: 'Approved Project Charter (Phase 2)', criteria: 'Scope, objectives, KPIs, and constraints signed off', owner: 'Ravi Menon & Anjali Mehta', mandatory: true },
  { id: 'acc_feasibility', deliverable: 'AI Feasibility & Solution Report (Phase 3)', criteria: 'Hybrid workflow + HITL recommended over autonomous agents', owner: 'Ankit Rao', mandatory: true },
  { id: 'acc_execplan', deliverable: 'Execution Plan, WBS, RACI & To-Be Map (Phase 4)', criteria: 'Connected architecture, SOP instructions, and risk register', owner: 'PM & Kavita Desai', mandatory: true },
  { id: 'acc_workflow', deliverable: 'Tested n8n Workflow & UAT Evidence (Phase 5)', criteria: 'Valid architecture, zero bypass, critical governance tests verified', owner: 'Ankit Rao & Sneha Joshi', mandatory: true },
  { id: 'acc_deploy', deliverable: 'Deployment, Readiness & Change Plan (Phase 6)', criteria: 'Operational readiness verified, analysts trained, rollback tested', owner: 'Meera Iyer', mandatory: true },
  { id: 'acc_perf', deliverable: 'Performance, Eval & Economics Report (Phase 7)', criteria: '30-case evaluation, unit economics, and safety backlog prioritized', owner: 'Vikram Shah', mandatory: true },
] as const;

export const PHASE8_HANDOVER_ITEMS = [
  { id: 'ho_docs', area: 'Workflow Documentation', sla: 'Updated on every n8n version release' },
  { id: 'ho_arch', area: 'Architecture & Data Flow', sla: 'Reviewed quarterly by Tech Lead' },
  { id: 'ho_sops', area: 'Operational SOPs', sla: 'Policy version check weekly' },
  { id: 'ho_config', area: 'Configuration & Prompts', sla: 'Change-controlled via staging' },
  { id: 'ho_integ', area: 'Approved Integrations', sla: '99.5% API availability monitoring' },
  { id: 'ho_creds', area: 'Credential Ownership (No Secrets Exposed)', sla: '90-day key rotation in vault' },
  { id: 'ho_mon', area: 'Monitoring & Drift Dashboards', sla: '15-min alert SLA on accuracy/latency' },
  { id: 'ho_inc', area: 'Incident Management Playbook', sla: 'P1 containment < 30 mins' },
  { id: 'ho_esc', area: 'Escalation Matrix (L1/L2/Fraud)', sla: 'Immediate Fraud Desk routing' },
  { id: 'ho_supp', area: 'Support Arrangements', sla: 'Business-hours L1 + on-call L2' },
  { id: 'ho_maint', area: 'Maintenance Responsibilities', sla: 'Monthly prompt & rulebook audit' },
  { id: 'ho_backlog', area: 'Future Optimization Backlog', sla: 'Bi-weekly sprint triage' },
] as const;

export const PHASE8_COMMERCIAL_MODELS = [
  {
    id: 'tm',
    name: '1. Time & Materials (Traditional)',
    clientValue: 'Low incentive for speed; client pays for hours regardless of AI efficiency.',
    vendorRevenue: '$4.96M / 6 mo (shrinks if hours drop without repricing)',
    operatingCost: 'High human labor share',
    margin: '~22% (compresses under client rate cuts)',
    risk: 'Low delivery risk for vendor, high renewal loss risk',
    alignment: 'Misaligned with AI productivity',
  },
  {
    id: 'fixed',
    name: '2. Fixed-Price Delivery',
    clientValue: 'Predictable spend for defined scope; clear SLA commitments.',
    vendorRevenue: 'Fixed milestone/monthly fee',
    operatingCost: 'Drops as AI automation matures',
    margin: 'Expands if accuracy holds; erodes if rework spikes',
    risk: 'Scope creep & exception volume risk sits with vendor',
    alignment: 'Moderate — requires strict change control',
  },
  {
    id: 'outcome',
    name: '3. Outcome-Based Pricing',
    clientValue: 'Pays per verified, compliant complaint resolved within SLA.',
    vendorRevenue: 'Scales with verified resolution volume',
    operatingCost: 'Low AI token + focused human review',
    margin: 'High upside when automation accuracy >= 96%',
    risk: 'High vendor risk if policy drift or low-quality inputs spike',
    alignment: 'Strongest outcome alignment if guardrails are clear',
  },
  {
    id: 'hybrid',
    name: '4. Hybrid Commercial Model (Base Platform + Per-Resolution)',
    clientValue: 'Guaranteed governance base + illustrative lower unit price ($5–$10).',
    vendorRevenue: 'Predictable base retainer + per-resolution fee',
    operatingCost: 'Covered by base; variable upside on volume',
    margin: 'Illustrative 26–32% sustainable range (not guaranteed)',
    risk: 'Shared risk with clear exception/fraud carve-outs',
    alignment: 'Balanced alignment for regulated banking transitions',
  },
] as const;

export const PHASE8_EXEC_SLIDES = [
  '1. Business Problem',
  '2. Original Operating Model',
  '3. Project Objectives',
  '4. Proposed AI Solution',
  '5. Workflow Architecture',
  '6. Implementation Journey',
  '7. Testing & Governance',
  '8. Business Impact',
  '9. Outstanding Risks',
  '10. Future Roadmap',
] as const;

export const PHASE8_DEFENSE_QUESTIONS = [
  { id: 'def_why_ai', label: 'Why was AI selected for intake/classification instead of pure rules or full headcount?' },
  { id: 'def_human', label: 'Why did fraud, high-value approvals (>$500), and final responses remain human-led?' },
  { id: 'def_reliability', label: 'How was reliability validated across synthetic tests, UAT, and the 30-case evaluation?' },
  { id: 'def_value', label: 'How was business value calculated (separating capacity released from realized cash savings)?' },
  { id: 'def_next', label: 'What should happen next before scaling from 10 pilot analysts to all 59?' },
] as const;

export const PHASE8_CERTIFICATION_AREAS = [
  {
    id: 'ai_fundamentals',
    name: 'AI Fundamentals',
    skills: ['LLMs', 'Tokens & Context', 'Prompt Engineering', 'Context Engineering', 'Harness Engineering', 'Model Selection', 'AI Economics'],
  },
  {
    id: 'ai_agents',
    name: 'AI Agents & Orchestration',
    skills: ['Workflow Architecture', 'n8n Development', 'APIs & Integrations', 'Structured Output', 'Conditional Branching', 'Human-in-the-Loop', 'Testing', 'Error Handling'],
  },
  {
    id: 'ai_project_mgmt',
    name: 'AI-Native Project Management',
    skills: ['Project Initiation', 'Project Charter', 'Stakeholder Management', 'WBS', 'RACI', 'Risk Management', 'Execution Planning', 'Change Management', 'Deployment', 'Project Closure'],
  },
  {
    id: 'ai_product_mgmt',
    name: 'AI-Native Product Management',
    skills: ['Problem Discovery', 'Process Mapping', 'Solution Feasibility', 'Business Value', 'Product Requirements', 'Success Metrics', 'Prioritization', 'Evaluation', 'Continuous Improvement'],
  },
] as const;

// Master Simulation Guide — 24 MCQs (44 marks) + 3 Practicals (56 marks) = 100 marks
export const PHASE8_MCQS: Phase8McqQuestion[] = [
  // Part 1 — Benefits realization and acceptance (Q1–Q4, 8 marks)
  {
    id: 'p8_q1', number: 1, part: 'benefits_acceptance', scene: 2, speaker: 'Anjali Mehta',
    title: 'Q1 — Benefits Status',
    prompt: 'The initial pilot resolution drops from 72h to 5.8h; C projects 3.6h; target is <=4h. How should the closure dashboard mark this objective?',
    options: {
      A: 'Achieved based on C projections.',
      B: 'Partially achieved: observed improvement, target not yet met; show C as projected/experimental.',
      C: 'Not achieved with no evidence of improvement.',
      D: 'Achieved because percentage improvement is large.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'This records both meaningful improvement and the unresolved target gap.',
    optionExplanations: {
      A: 'Projected values do not establish realized targets.',
      B: 'This records both meaningful improvement and the unresolved target gap.',
      C: 'The pilot demonstrates a substantial improvement.',
      D: 'Relative change does not satisfy the absolute threshold.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p8_q2', number: 2, part: 'benefits_acceptance', scene: 2, speaker: 'Anjali Mehta',
    title: 'Q2 — Quality and CSAT',
    prompt: 'Pilot accuracy is 94% and CSAT 84%, versus targets >=96% and >=85%. C projects 97.8% accuracy but no new CSAT value. What is the defensible closure claim?',
    options: {
      A: 'Accuracy and CSAT both achieved because C exceeds accuracy target.',
      B: 'Report observed gaps separately; C accuracy is promising simulated evidence, CSAT remains below target until measured.',
      C: 'Report accuracy as 97.8% actual.',
      D: 'Treat CSAT as achieved because it is close.',
    },
    correct: 'B', points: 2,
    correctFeedback: "The report preserves each metric's actual status and evidence.",
    optionExplanations: {
      A: 'C does not verify live accuracy or new CSAT.',
      B: "The report preserves each metric's actual status and evidence.",
      C: 'Projected/experimental values are not confirmed actuals.',
      D: 'Near target is not achieved.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p8_q3', number: 3, part: 'benefits_acceptance', scene: 3, speaker: 'Sneha Joshi',
    title: 'Q3 — Mandatory Acceptance Gates',
    prompt: 'The charter, feasibility, planning, readiness and optimization artifacts are available, but the critical Phase 5 UAT tests lack instructor verification. How should closure be handled?',
    options: {
      A: 'Accept all deliverables because five gates are complete.',
      B: 'Mark final approval complete and request evidence later.',
      C: 'Record Phase 5 gate unresolved/conditional or rejected as appropriate, name owner and corrective action; do not claim full verified closure.',
      D: 'Replace missing UAT with a sample report.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'This preserves acceptance integrity and creates a clear remediation path.',
    optionExplanations: {
      A: 'Mandatory evidence is not waivable by majority.',
      B: 'Verification must precede verified acceptance.',
      C: 'This preserves acceptance integrity and creates a clear remediation path.',
      D: "A sample is not the learner's actual evidence.",
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q4', number: 4, part: 'benefits_acceptance', scene: 3, speaker: 'Anjali Mehta',
    title: 'Q4 — Conditional Acceptance',
    prompt: 'Northstar accepts the planning and pilot documentation but requires further accuracy validation before expansion. What closure decision is defensible?',
    options: {
      A: 'Declare unconditional completion and scale.',
      B: 'Reject every completed artifact.',
      C: 'Treat future validation as invisible since project deadlines ended.',
      D: 'Document conditional acceptance, named owners/evidence/dates for outstanding work and clear no-scale boundary until required approval.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'Conditional closure distinguishes accepted work from blocked outcomes.',
    optionExplanations: {
      A: "Unconditional claims contradict the sponsor's condition.",
      B: 'Completed deliverables can be accepted individually.',
      C: 'Unresolved obligations must be handed over.',
      D: 'Conditional closure distinguishes accepted work from blocked outcomes.',
    },
    certification: 'AI-Native Project Management',
  },

  // Part 2 — Operational handover and service levels (Q5–Q8, 8 marks)
  {
    id: 'p8_q5', number: 5, part: 'handover_sla', scene: 4, speaker: 'Meera Iyer',
    title: 'Q5 — Handover Ownership',
    prompt: 'The PM leaves after the boardroom review. New workflow releases, SOP changes and support incidents must remain owned. What handover is sufficient?',
    options: {
      A: 'A link to the final deck only.',
      B: 'An owner, backup, current artifact/version, review cadence/SLA, escalation and acceptance evidence for each operational area.',
      C: 'A shared folder with no accountable owner.',
      D: 'A list of tool names and model costs.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'Explicit ownership and service expectations make continuity actionable.',
    optionExplanations: {
      A: 'A deck does not transfer operational responsibility.',
      B: 'Explicit ownership and service expectations make continuity actionable.',
      C: 'Unowned documents do not ensure maintenance.',
      D: 'Tool inventory omits operational controls and accountability.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q6', number: 6, part: 'handover_sla', scene: 4, speaker: 'Sneha Joshi',
    title: 'Q6 — Credential Ownership',
    prompt: 'Ankit proposes including an API secret in the portfolio so the client can reproduce integration. What should the PM do?',
    options: {
      A: 'Include the key in a password-protected PDF.',
      B: 'Share it in the executive presentation.',
      C: 'Document vault/credential owner, authorized access, rotation and recovery procedure without revealing the secret.',
      D: 'Hardcode the key into the workflow JSON.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'Ownership and secure access transfer without disclosure preserve continuity.',
    optionExplanations: {
      A: 'A portfolio should not contain credentials even if protected.',
      B: 'Executive audiences do not need secrets.',
      C: 'Ownership and secure access transfer without disclosure preserve continuity.',
      D: 'Hardcoding risks leakage and rotation failure.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p8_q7', number: 7, part: 'handover_sla', scene: 4, speaker: 'Kavita Desai',
    title: 'Q7 — Policy Maintenance',
    prompt: 'A new SOP becomes effective after handover. Which maintenance procedure best protects the live path?',
    options: {
      A: 'Operations/Compliance review current versions weekly as proposed, validate authorized update in staging, test related approval/routing and record release before promotion.',
      B: 'Replace policy text directly in production without tests.',
      C: 'Ask the model whether the old policy is outdated.',
      D: 'Only update during the annual review.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'Version-controlled governance and regression reduce stale policy risk.',
    optionExplanations: {
      A: 'Version-controlled governance and regression reduce stale policy risk.',
      B: 'Untested changes can introduce errors.',
      C: 'The model is not the authoritative version registry.',
      D: 'An infrequent review can leave obsolete rules active.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p8_q8', number: 8, part: 'handover_sla', scene: 4, speaker: 'Imran Shaikh',
    title: 'Q8 — Support and Incident SLA',
    prompt: 'A drift alert suggests incorrect classification and the case could be high-risk. What handover arrangement is required?',
    options: {
      A: 'A monthly email report.',
      B: 'An unowned dashboard that technical staff may inspect.',
      C: 'Notify the model provider and wait for advice.',
      D: 'Named L1/L2 and immediate fraud routing, 15-minute monitoring alert expectation, P1 containment under 30 minutes as proposed, manual fallback and incident owner.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'Clear alert, containment and escalation ownership makes support operational.',
    optionExplanations: {
      A: 'A monthly report is too slow for critical failures.',
      B: 'Unowned signals do not trigger action.',
      C: 'The bank’s response cannot wait for an external provider.',
      D: 'Clear alert, containment and escalation ownership makes support operational.',
    },
    certification: 'AI-Native Project Management',
  },

  // Part 3 — Retrospective (Q9–Q12, 8 marks)
  {
    id: 'p8_q9', number: 9, part: 'retrospective', scene: 5, speaker: 'Meera Iyer',
    title: 'Q9 — Learning from Near Miss',
    prompt: 'The outdated policy recommendation was caught by human review before action. How should the retrospective record it?',
    options: {
      A: 'A success with no failure because no transaction occurred.',
      B: 'A failure signal and successful safeguard: stale retrieval root cause, containment, fix/regression and a reusable policy version control.',
      C: 'An analyst mistake only.',
      D: 'Omit it to keep the report positive.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'Both the failed component and effective review produce actionable learning.',
    optionExplanations: {
      A: 'A near miss exposes real risk despite containment.',
      B: 'Both the failed component and effective review produce actionable learning.',
      C: 'Evidence points to retrieval, not simply analyst error.',
      D: 'Omission undermines future prevention.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q10', number: 10, part: 'retrospective', scene: 5, speaker: 'Ankit Rao',
    title: 'Q10 — Assumption vs Outcome',
    prompt: 'The team assumed approved production transaction access, but only mock execution was demonstrated. What should the retrospective say?',
    options: {
      A: 'Integration succeeded in production.',
      B: 'The assumption is validated by schema similarity.',
      C: 'The assumption remains unvalidated; record dependency, what mock evidence established and what authorized integration test remains.',
      D: 'Replace the assumption with a guarantee.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'This records the exact evidence boundary and next validation.',
    optionExplanations: {
      A: 'Mock execution is not production proof.',
      B: 'Matching structure does not prove authorization or availability.',
      C: 'This records the exact evidence boundary and next validation.',
      D: 'A guarantee is unsupported.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q11', number: 11, part: 'retrospective', scene: 5, speaker: 'Vikram Shah',
    title: 'Q11 — Realized Risk and Improvement',
    prompt: 'Finance raised T&M revenue compression risk when effort fell. The team has not agreed new terms. What should the retrospective capture?',
    options: {
      A: 'Document risk signal, actual observed evidence, outstanding commercial decision/owner and how earlier scenario analysis could improve a future project.',
      B: 'Claim revenue loss already realized without financial evidence.',
      C: 'Avoid discussing it because technology works.',
      D: 'Mark risk closed because client cost is lower.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'It separates risk from verified realization and identifies reusable improvement.',
    optionExplanations: {
      A: 'It separates risk from verified realization and identifies reusable improvement.',
      B: 'Unverified loss cannot be claimed as fact.',
      C: 'Commercial sustainability matters.',
      D: 'Client savings do not establish vendor sustainability.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q12', number: 12, part: 'retrospective', scene: 5, speaker: 'Ankit Rao',
    title: 'Q12 — Reusable Assets',
    prompt: 'Which output is most valuable for the next AI-native project?',
    options: {
      A: "Copy Northstar customer records and policy into another client's system.",
      B: 'Reuse the same model and prompt regardless of context.',
      C: 'Reuse versioned generic patterns for schema validation, test harnesses, safe routing and RACI, stripping client data/secrets and revalidating against the next charter.',
      D: 'Reuse the final slide deck as the sole delivery method.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'Reusable control patterns can accelerate work while preserving client-specific validation.',
    optionExplanations: {
      A: 'Client records and policies must not be transferred without authorization.',
      B: 'Task and data vary across contexts.',
      C: 'Reusable control patterns can accelerate work while preserving client-specific validation.',
      D: 'A deck cannot replace implementation evidence.',
    },
    certification: 'AI Agents & Orchestration',
  },

  // Part 4 — Commercial review (Q13–Q16, 8 marks)
  {
    id: 'p8_q13', number: 13, part: 'commercial', scene: 6, speaker: 'Vikram Shah',
    title: 'Q13 — T&M Incentives',
    prompt: 'The fictional contract pays for human hours. AI reduces manual time and the client asks for a lower bill. Why is a commercial review necessary?',
    options: {
      A: 'Reduced manual hours automatically raise vendor revenue.',
      B: 'Existing rates can remain unchanged and vendor margin is guaranteed.',
      C: 'The client must pay for time no longer used.',
      D: 'T&M revenue may shrink as billed hours fall; validate cost, realized capacity, service margin and agreed pricing so both parties benefit.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'The change alters the economic incentive and requires negotiated evidence.',
    optionExplanations: {
      A: 'Hourly volume drives T&M revenue.',
      B: 'Margin depends on cost and contract terms.',
      C: 'Terms must align with actual delivery and client value.',
      D: 'The change alters the economic incentive and requires negotiated evidence.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q14', number: 14, part: 'commercial', scene: 6, speaker: 'Vikram Shah',
    title: 'Q14 — Fixed Price Trade-Off',
    prompt: 'A fixed monthly fee is proposed for routine complaint delivery. What is the material risk?',
    options: {
      A: 'The vendor takes scope/exception/rework risk if workload exceeds assumptions; require defined scope, SLA, variation and quality safeguards.',
      B: 'Fixed price guarantees profitability.',
      C: 'It transfers all delivery risk to the client.',
      D: 'It removes the need for approval controls.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'Defined scope and change control are essential when delivery costs vary.',
    optionExplanations: {
      A: 'Defined scope and change control are essential when delivery costs vary.',
      B: 'Costs and rework can erode margin.',
      C: 'Fixed price can concentrate delivery risk with the vendor.',
      D: 'Pricing does not alter oversight obligations.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p8_q15', number: 15, part: 'commercial', scene: 6, speaker: 'Anjali Mehta',
    title: 'Q15 — Outcome Pricing Definition',
    prompt: 'Northstar wants to pay per resolved complaint. Which contract metric prevents an incentive to close cases incorrectly?',
    options: {
      A: 'Number of all tickets marked complete.',
      B: 'Number of messages generated.',
      C: 'Verified compliant resolution within agreed SLA and case eligibility, with quality/approval checks, rework and exception carve-outs.',
      D: 'Number of AI-generated classifications regardless of outcome.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'Verified quality and eligibility protect outcome alignment.',
    optionExplanations: {
      A: 'Completion status alone can be gamed.',
      B: 'Messages are outputs, not resolution.',
      C: 'Verified quality and eligibility protect outcome alignment.',
      D: 'Classification is not the final verified business outcome.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p8_q16', number: 16, part: 'commercial', scene: 6, speaker: 'Ravi Menon',
    title: 'Q16 — Hybrid Recommendation',
    prompt: 'Northstar needs a governance base and variable productivity benefit; Sahyadri needs predictable fixed-cost coverage and risk-sharing. Which model is the best proposal to evaluate?',
    options: {
      A: 'Pure hourly pricing unchanged.',
      B: 'Hybrid base retainer plus per-verified-compliant resolution, agreed eligibility and exception/fraud carve-outs, validated cost and risk sensitivity.',
      C: 'Per-AI-call pricing without quality measures.',
      D: 'Guaranteed margin 32% using only illustrative projections.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'Hybrid balances base governance cost and outcome incentives, subject to negotiation.',
    optionExplanations: {
      A: 'Unchanged T&M may be misaligned with productivity.',
      B: 'Hybrid balances base governance cost and outcome incentives, subject to negotiation.',
      C: 'Token calls do not establish customer value.',
      D: 'The illustrative 26–32% margin range is not a guaranteed financial outcome.',
    },
    certification: 'AI-Native Project Management',
  },

  // Part 5 — Executive presentation and defense (Q17–Q20, 8 marks)
  {
    id: 'p8_q17', number: 17, part: 'exec_defense', scene: 7, speaker: 'Boardroom',
    title: 'Q17 — Defend Technology Selection',
    prompt: 'An executive asks why the team did not use rules alone or full agent autonomy. Which defense is strongest?',
    options: {
      A: 'AI is fashionable.',
      B: 'Rules cannot perform any complaint task.',
      C: 'Use deterministic retrieval and rules for exact, predictable operations; models assist unstructured language and nuanced recommendations; human authority remains at regulated decisions; justify using evidence and cost.',
      D: 'Agents always outperform fixed workflows.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'This links technology to task, risk and measured feasibility.',
    optionExplanations: {
      A: 'Popularity does not establish problem–solution fit.',
      B: 'Rules and APIs are valuable for deterministic tasks.',
      C: 'This links technology to task, risk and measured feasibility.',
      D: 'Autonomy is not universally superior.',
    },
    certification: 'AI Fundamentals',
  },
  {
    id: 'p8_q18', number: 18, part: 'exec_defense', scene: 7, speaker: 'Boardroom',
    title: 'Q18 — Defend Human Ownership',
    prompt: 'An executive asks why fraud and high-value approvals remain human-led when Model C is accurate. How should you respond?',
    options: {
      A: 'Because authorized specialist/financial decisions are mandatory under case policy; model accuracy assists preparation but cannot grant authority.',
      B: 'Because AI is never useful for any fraud-related activity.',
      C: "Because the model's cost is high.",
      D: 'Promise to remove oversight after the next model version.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'This distinguishes capability from decision authority.',
    optionExplanations: {
      A: 'This distinguishes capability from decision authority.',
      B: 'Approved evidence preparation can assist specialists.',
      C: 'Cost is not the core authorization issue.',
      D: 'A future model does not waive policy.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p8_q19', number: 19, part: 'exec_defense', scene: 7, speaker: 'Boardroom',
    title: 'Q19 — Defend Reliability',
    prompt: 'The board asks whether the solution is reliable because static JSON validates and 30-case evaluation was run. Which answer is accurate?',
    options: {
      A: 'Static graph proves end-to-end runtime safety.',
      B: 'Thirty scenarios prove universal reliability.',
      C: 'Human review means testing is unnecessary.',
      D: 'Show actual synthetic execution/retests/UAT and eval findings, independent critical verification, limitations and monitored pilot approval; do not claim validation beyond evidence.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'Reliability is supported by layered, scoped evidence.',
    optionExplanations: {
      A: 'Topology checks are necessary but insufficient.',
      B: 'Test coverage is bounded.',
      C: 'Human review is one control requiring testing itself.',
      D: 'Reliability is supported by layered, scoped evidence.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q20', number: 20, part: 'exec_defense', scene: 7, speaker: 'Boardroom',
    title: 'Q20 — Defend Scale Decision',
    prompt: 'The board wants to expand from 10 analysts to all 59. Which recommendation should the learner make?',
    options: {
      A: 'Scale immediately because costs fell.',
      B: 'Require corrected quality/safety issues, verified follow-up evaluation, operational readiness, revised economics, training and formal authorization; propose staged expansion if approved.',
      C: "Scale based on C's simulated results alone.",
      D: 'Retain pilot forever without defining next steps.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'This gives a concrete evidence-based path to scale.',
    optionExplanations: {
      A: 'Costs cannot override quality and acceptance gaps.',
      B: 'This gives a concrete evidence-based path to scale.',
      C: 'Simulated experiment is not verified live readiness.',
      D: 'A plan should specify the conditions for progression.',
    },
    certification: 'AI-Native Product Management',
  },

  // Part 6 — Final documentation and verification (Q21–Q24, 4 marks)
  {
    id: 'p8_q21', number: 21, part: 'documentation_verification', scene: 8, speaker: 'Ravi Menon',
    title: 'Q21 — Portfolio Completeness',
    prompt: "A Phase 3 report and Phase 5 execution evidence are missing from the learner's actual records. What should the capstone portfolio show?",
    options: {
      A: 'Use trainer samples to fill both.',
      B: 'Label both incomplete/unverified, link actual available work and specify remediation before verified completion.',
      C: 'Omit both phases silently.',
      D: 'Mark all phases complete because later phases were accessed.',
    },
    correct: 'B', points: 1,
    correctFeedback: 'The portfolio must accurately reflect missing artifacts.',
    optionExplanations: {
      A: 'Sample outputs cannot become learner evidence.',
      B: 'The portfolio must accurately reflect missing artifacts.',
      C: 'Silent omission misrepresents completion.',
      D: 'Access is not verified completion.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q22', number: 22, part: 'documentation_verification', scene: 8, speaker: 'Ravi Menon',
    title: 'Q22 — Provisional vs Verified Marks',
    prompt: 'The LMS preview shows a high provisional score, but instructor approval for Phase 5–8 is pending. What should be exported?',
    options: {
      A: 'The full provisional total as verified.',
      B: 'A manually altered JSON with approval marked true.',
      C: 'Separate provisional and verified marks, review status and practice/graded status; transfer only verified credited results under the actual LMS policy.',
      D: 'Only the highest phase score.',
    },
    correct: 'C', points: 1,
    correctFeedback: 'The master guide explicitly distinguishes statuses and marks.',
    optionExplanations: {
      A: 'Provisional score is not verified credit.',
      B: 'Changing review flags falsifies records.',
      C: 'The master guide explicitly distinguishes statuses and marks.',
      D: 'A phase maximum is not the capstone total.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p8_q23', number: 23, part: 'documentation_verification', scene: 8, speaker: 'Ravi Menon',
    title: 'Q23 — Competency Evidence',
    prompt: 'A learner answers definition MCQs correctly but cannot produce a valid workflow or UAT evidence. What conclusion is appropriate?',
    options: {
      A: 'Full certification competence because definitions are correct.',
      B: 'Full competence if the overall total is high.',
      C: 'Assume competence because the learner attended sessions.',
      D: 'Credit demonstrated knowledge, but mark missing workflow/UAT milestones as not yet demonstrated and require practical evidence.',
    },
    correct: 'D', points: 1,
    correctFeedback: 'The competency model requires actual demonstrated artifacts.',
    optionExplanations: {
      A: 'Recall does not demonstrate execution.',
      B: 'Overall score cannot substitute for evidence-backed milestones.',
      C: 'Attendance is not proof of competency.',
      D: 'The competency model requires actual demonstrated artifacts.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p8_q24', number: 24, part: 'documentation_verification', scene: 8, speaker: 'Ravi Menon',
    title: 'Q24 — Closure Sign-Off',
    prompt: 'The executive deck is persuasive, but a mandatory handover owner is unnamed and approval is still pending. What should the PM do?',
    options: {
      A: 'Return for targeted correction and named acceptance, preserve conditional status, obtain instructor verification and then export accurate completion record.',
      B: 'Close because presentation quality is strong.',
      C: 'Delete the unresolved item.',
      D: 'Automatically mark instructor review completed.',
    },
    correct: 'A', points: 1,
    correctFeedback: 'Closure is a governed decision based on acceptance and ownership.',
    optionExplanations: {
      A: 'Closure is a governed decision based on acceptance and ownership.',
      B: 'Presentation cannot waive missing accountability.',
      C: 'Deleting the gap hides risk.',
      D: 'Instructor review must actually occur.',
    },
    certification: 'AI-Native Project Management',
  },
];

export const PHASE8_PRACTICALS: Phase8PracticalDef[] = [
  {
    id: 'p8_q25',
    number: 25,
    title: 'Q25 — Benefits Realization, Acceptance Matrix & 12-Area Handover (24 Marks)',
    prompt:
      'Complete the evidence-linked benefits dashboard (pilot vs projected C vs targets), 6 mandatory acceptance gates, and all 12 handover areas with accountable owners, artifacts, SLAs, and zero exposed secrets.',
    maxPoints: 24,
    exampleStrongResponse:
      'Benefits separate actual pilot (5.8h, $14, 94%, 84% CSAT, 100% HITL) from Version C projections. Six gates reference actual prior evidence & owners. Twelve handover areas assign named owners/SLAs (weekly SOP check, vault/90d creds, 15m drift alert, <30m P1 containment, immediate Fraud Desk escalation).',
    trainerRubric: [
      { label: 'Benefit status and actual/projected evidence separation', points: 6 },
      { label: 'All six acceptance gates, evidence, owner/date and remediation', points: 6 },
      { label: 'All 12 handover areas with accountable owners, artifacts and proposed SLAs', points: 8 },
      { label: 'Credentials protected, incident/rollback and escalation confirmed', points: 4 },
    ],
  },
  {
    id: 'p8_q26',
    number: 26,
    title: 'Q26 — Retrospective & Commercial Recommendation (14 Marks)',
    prompt:
      'Complete all 7 reflective fields using actual project evidence and compare T&M, fixed-price, outcome-based, and hybrid commercial models (distinguishing capacity from cash savings).',
    maxPoints: 14,
    exampleStrongResponse:
      'Retrospective covers successes, failures (false positives, stale SOP, schema fail), improvements, unvalidated assumptions, realized risks vs near misses, what to change, and sanitized reusable patterns. Commercial recommends evaluating hybrid base + verified compliant resolution with carve-outs; illustrative $5–$10 and 26–32% are NOT agreed or proven.',
    trainerRubric: [
      { label: 'Seven substantive reflective fields with specific evidence & honest assumptions', points: 7 },
      { label: 'Four-model comparison, incentive/risk trade-offs & capacity vs cash distinction', points: 7 },
    ],
  },
  {
    id: 'p8_q27',
    number: 27,
    title: 'Q27 — Executive Presentation, Defense & Capstone Portfolio (18 Marks)',
    prompt:
      'Complete the 10-section boardroom presentation and 5 stakeholder defenses referencing actual prior artifacts. Export closure/portfolio records with honest missing items and verified vs provisional / practice vs graded status.',
    maxPoints: 18,
    exampleStrongResponse:
      '10-section narrative covering problem, model, objectives, solution, architecture, journey, governance, impact, risks, and roadmap. Five defenses justify rules vs AI, human-owned fraud/financials, layered testing evidence, capacity vs cash, and staged scale criteria. Portfolio lists 8 phases/800 max, honest incomplete tags, zero PII/secrets, and LMS JSON separates verified vs provisional and practice vs graded.',
    trainerRubric: [
      { label: 'Ten-section presentation gives clear evidence-backed narrative & outstanding risks', points: 6 },
      { label: 'Five defenses demonstrate judgment across tech, control, verification, value & scale', points: 6 },
      { label: 'Complete actual capstone portfolio, honest missing evidence & conditional status', points: 4 },
      { label: 'Correct competency/marks verification, instructor approval & privacy-safe LMS handoff', points: 2 },
    ],
  },
];
