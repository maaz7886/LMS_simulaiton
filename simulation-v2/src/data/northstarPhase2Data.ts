export type Phase2McqOptionKey = 'A' | 'B' | 'C' | 'D';

export type Phase2StakeholderId =
  | 'northstar_rep'
  | 'ravi'
  | 'vikram'
  | 'meera'
  | 'tech_lead'
  | 'compliance';

export interface Phase2ConceptCard {
  id: string;
  term: string;
  definition: string;
}

export interface Phase2StakeholderQuestion {
  id: string;
  question: string;
  answer: string;
  evidenceNote: string;
}

export interface Phase2Stakeholder {
  id: Phase2StakeholderId;
  name: string;
  role: string;
  charId: 'ceo' | 'ravi' | 'riya' | 'priya' | 'karan' | 'neha';
  locationLabel: string;
  perspective: string;
  primaryExpectations: string;
  concerns: string[];
  questions: Phase2StakeholderQuestion[];
}

export interface Phase2Mcq {
  id: 'p2_mcq1' | 'p2_mcq2' | 'p2_mcq3' | 'p2_mcq4' | 'p2_mcq5';
  scene: number;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase2McqOptionKey, string>;
  correct: Phase2McqOptionKey;
  correctFeedback: string;
  incorrectFeedback: string;
  competencyLabel: string;
  points: number;
}

export interface Phase2Decision {
  id: 'p2_dec1' | 'p2_dec2' | 'p2_dec3';
  scene: number;
  title: string;
  prompt: string;
  options: Record<Phase2McqOptionKey, string>;
  correct: Phase2McqOptionKey;
  feedback: string;
  incorrectFeedback: string;
  points: number;
}

export const PHASE2_CLIENT_EMAIL = {
  subject: 'AI Transformation and Contract Renewal',
  from: 'Northstar Bank Leadership (Executive Sponsor)',
  to: 'Ravi Menon, Delivery Head · Sahyadri Tech',
  deadlineLabel: '30 days before contract renewal',
  body: [
    'As part of our strategic transformation, Northstar Bank intends to adopt AI-powered complaint-handling operations.',
    'We expect our service partners to explore opportunities to reduce operational costs, improve complaint resolution times and maintain accuracy, security and regulatory compliance.',
    'We request Sahyadri Tech to present a credible AI transformation proposal before the upcoming contract renewal.',
  ],
};

export const PHASE2_CONTINUITY_FACTS = [
  { label: 'Client', value: 'Northstar Bank, USA' },
  { label: 'Service Provider', value: 'Sahyadri Tech, Pune' },
  { label: 'Workforce', value: '59 professionals (3 Team Leads, 22 Senior Analysts, 34 Analysts)' },
  { label: 'Contract', value: '6 months · $4.96 million · Time & Materials' },
  { label: 'Illustrative Rates', value: '$28/hour billing · $11/hour delivery cost' },
];

export const PHASE2_CONCEPT_CARDS: Phase2ConceptCard[] = [
  {
    id: 'pm',
    term: 'Project Management',
    definition: 'Planning, organizing and managing resources to achieve defined project objectives.',
  },
  {
    id: 'initiation',
    term: 'Project Initiation',
    definition: 'Establishing why a project is needed, what it should achieve and whether it should proceed.',
  },
  {
    id: 'goal',
    term: 'Project Goal',
    definition: 'The outcome the project aims to achieve.',
  },
  {
    id: 'scope',
    term: 'Project Scope',
    definition: 'The boundaries of what the project includes and excludes.',
  },
  {
    id: 'metrics',
    term: 'Success Metrics',
    definition: 'Measurable indicators used to determine whether the project has achieved its objectives.',
  },
  {
    id: 'stakeholder',
    term: 'Stakeholder',
    definition: 'An individual or group that can influence or is affected by the project.',
  },
  {
    id: 'charter',
    term: 'Project Charter',
    definition: 'A high-level document that formally authorizes a project and defines its objectives and boundaries.',
  },
];

export const PHASE2_STAKEHOLDERS: Phase2Stakeholder[] = [
  {
    id: 'northstar_rep',
    name: 'Northstar Bank Representative',
    role: 'Client Business Sponsor (Anjali Mehta)',
    charId: 'ceo',
    locationLabel: 'Virtual Meeting Room (Client Room)',
    perspective: 'Business outcomes',
    primaryExpectations: 'Faster complaint resolution, lower cost, zero compromise on accuracy or compliance.',
    concerns: [
      'Reduce complaint resolution time.',
      'Improve customer experience.',
      'Reduce operational costs.',
      'Maintain service quality.',
    ],
    questions: [
      {
        id: 'ns_q1',
        question: 'What is driving Northstar Bank’s AI transformation request?',
        answer: 'Our leadership is modernizing operations and expects partners to reduce turnaround time and cost per complaint without sacrificing regulatory accuracy.',
        evidenceNote: 'Northstar Rep: Leadership expects lower cost and faster resolution without sacrificing accuracy.',
      },
      {
        id: 'ns_q2',
        question: 'What customer experience improvements matter most?',
        answer: 'Customers currently wait days for routine duplicate or delayed-refund answers. Consistent, timely updates matter most.',
        evidenceNote: 'Northstar Rep: Customers need faster, consistent updates on routine complaints.',
      },
      {
        id: 'ns_q3',
        question: 'Would Northstar accept faster replies if accuracy drops?',
        answer: 'No. Banking accuracy, security, and regulatory compliance are non-negotiable.',
        evidenceNote: 'Northstar Rep: Accuracy, security, and compliance are non-negotiable.',
      },
      {
        id: 'ns_q4',
        question: 'What happens if Sahyadri Tech does not submit a credible proposal?',
        answer: 'With renewal 30 days away, Northstar will evaluate alternative partners who can demonstrate AI-enabled delivery.',
        evidenceNote: 'Northstar Rep: Renewal in 30 days depends on a credible transformation proposal.',
      },
    ],
  },
  {
    id: 'ravi',
    name: 'Ravi Menon',
    role: 'Delivery Head · Sahyadri Tech',
    charId: 'ravi',
    locationLabel: 'Delivery Head Cabin',
    perspective: 'Business and delivery',
    primaryExpectations: 'Protect the $4.96M renewal with a realistic, commercially viable delivery plan.',
    concerns: [
      'Contract renewal.',
      'Commercial viability.',
      'Delivery timeline.',
      'Workforce transition.',
      'Client satisfaction.',
    ],
    questions: [
      {
        id: 'ravi_q1',
        question: 'What is your top priority for the next 30 days?',
        answer: 'Securing Northstar’s renewal with an initiation charter that leadership can stand behind—realistic, structured, and aligned with client needs.',
        evidenceNote: 'Ravi Menon: Priority is a credible Project Charter within 30 days to secure renewal.',
      },
      {
        id: 'ravi_q2',
        question: 'How should we handle our 59-person team in this transition?',
        answer: 'We should not promise blind layoffs. Experienced analysts are essential for exceptions, approvals, and quality oversight.',
        evidenceNote: 'Ravi Menon: Retain experienced analysts for exceptions, approvals, and oversight.',
      },
      {
        id: 'ravi_q3',
        question: 'Can we promise a fully autonomous system on Day 1?',
        answer: 'No—overpromising full autonomy before proving feasibility or compliance will break client trust.',
        evidenceNote: 'Ravi Menon: Do not overpromise full autonomy before checking feasibility and compliance.',
      },
      {
        id: 'ravi_q4',
        question: 'What makes a Project Charter strong enough to approve?',
        answer: 'Clear business problem, stakeholder alignment, realistic objectives, tight scope boundaries, measurable metrics, and explicit risks.',
        evidenceNote: 'Ravi Menon: Charter needs clear problem, stakeholder needs, scope, metrics, and risks.',
      },
      {
        id: 'ravi_q5',
        question: 'What happens after the Project Charter is approved?',
        answer: 'Only after initiation is approved will we move into technical feasibility and evaluating where AI fits.',
        evidenceNote: 'Ravi Menon: Technical feasibility comes after Charter approval.',
      },
    ],
  },
  {
    id: 'vikram',
    name: 'Vikram Shah',
    role: 'Finance Manager · Sahyadri Tech',
    charId: 'riya',
    locationLabel: 'Finance Desk',
    perspective: 'Commercial performance',
    primaryExpectations: 'Understand revenue impact of fewer billable hours and explore viable commercial models.',
    concerns: [
      'Reduction in billable hours.',
      'Impact on revenue and margins.',
      'Cost of AI implementation.',
      'Potential alternative commercial models.',
    ],
    questions: [
      {
        id: 'vik_q1',
        question: 'How does AI affect our current Time & Materials ($28/hr) model?',
        answer: 'If automation reduces billable hours under pure T&M, our revenue drops even though we are delivering faster.',
        evidenceNote: 'Vikram Shah: Under pure T&M, fewer billable hours reduce revenue.',
      },
      {
        id: 'vik_q2',
        question: 'What costs must we factor into the business justification?',
        answer: 'Implementation effort, ongoing operational tooling costs, and governance overhead—not just analyst hours.',
        evidenceNote: 'Vikram Shah: Business case must account for implementation, tooling, and governance costs.',
      },
      {
        id: 'vik_q3',
        question: 'What commercial alternatives should we consider later?',
        answer: 'Outcome-based or hybrid pricing tied to resolved complaints rather than raw human hours.',
        evidenceNote: 'Vikram Shah: Evaluate hybrid or per-complaint outcome pricing to protect margins.',
      },
      {
        id: 'vik_q4',
        question: 'What financial metric should the charter track?',
        answer: 'Operational cost per resolved complaint alongside overall service margin.',
        evidenceNote: 'Vikram Shah: Track operational cost per resolved complaint.',
      },
    ],
  },
  {
    id: 'meera',
    name: 'Meera Iyer',
    role: 'Senior Complaint Analyst · Card Operations',
    charId: 'priya',
    locationLabel: 'Complaint Delivery Floor',
    perspective: 'Operational requirements',
    primaryExpectations: 'Eliminate repetitive wait/lookup friction while protecting exception & fraud handling.',
    concerns: [
      'Existing workflow bottlenecks.',
      'Repetitive activities.',
      'Complaint exceptions.',
      'Human approval requirements.',
    ],
    questions: [
      {
        id: 'meera_q1',
        question: 'Which parts of the workflow create the most repetitive work?',
        answer: 'Reading standard messages, copying transaction IDs across screens, and waiting in policy sign-off queues.',
        evidenceNote: 'Meera Iyer: Intake classification, ledger lookups, and queue waits are major bottlenecks.',
      },
      {
        id: 'meera_q2',
        question: 'Where do analysts spend most elapsed time today?',
        answer: 'Waiting for policy checks and approvals (165m wait vs 17m active work in our routine duplicate example).',
        evidenceNote: 'Meera Iyer: Policy verification and approval queues cause 165m/182m elapsed wait.',
      },
      {
        id: 'meera_q3',
        question: 'Which complaints must still require human judgment?',
        answer: 'Suspected unauthorized/fraud cases like NS-003 ($1,200), ambiguous disputes, and high-value refunds.',
        evidenceNote: 'Meera Iyer: Suspected fraud, ambiguous disputes, and high-value refunds need human judgment.',
      },
      {
        id: 'meera_q4',
        question: 'How will analysts work alongside future tooling?',
        answer: 'Analysts should review, verify, and approve—never be bypassed on risky decisions.',
        evidenceNote: 'Meera Iyer: Analysts must remain reviewers and approvers for risky decisions.',
      },
    ],
  },
  {
    id: 'tech_lead',
    name: 'Technical Lead (Ankit Rao)',
    role: 'Technical Lead · Sahyadri Tech',
    charId: 'karan',
    locationLabel: 'AI Lab',
    perspective: 'Technical feasibility',
    primaryExpectations: 'Realistic scope boundaries before any system integration or model evaluation begins.',
    concerns: [
      'Availability of transaction data.',
      'System integrations.',
      'AI accuracy.',
      'Access permissions.',
      'Implementation feasibility.',
    ],
    questions: [
      {
        id: 'tech_q1',
        question: 'Can we rebuild Northstar’s core banking platform?',
        answer: 'No. Rebuilding the core banking platform is completely out of scope; we only read/retrieve approved transaction data.',
        evidenceNote: 'Tech Lead: Rebuilding core banking is out of scope; only approved data retrieval is feasible.',
      },
      {
        id: 'tech_q2',
        question: 'What are the biggest technical unknowns right now?',
        answer: 'Data availability, API access permissions, latency constraints, and how accurate AI outputs will be on messy complaints.',
        evidenceNote: 'Tech Lead: Key unknowns are data access permissions, integration, and accuracy.',
      },
      {
        id: 'tech_q3',
        question: 'Should we pick an AI model or build an agent during initiation?',
        answer: 'No. Define requirements, scope, and constraints in the Charter first; technical feasibility and models come next.',
        evidenceNote: 'Tech Lead: Define requirements & constraints first; model selection belongs to the next phase.',
      },
      {
        id: 'tech_q4',
        question: 'What access controls must be in our high-level requirements?',
        answer: 'Role-based read access to transaction records and strict separation from unauthorized write/payout actions.',
        evidenceNote: 'Tech Lead: Require RBAC read access and separation from unauthorized payout actions.',
      },
      {
        id: 'tech_q5',
        question: 'How do we avoid unrealistic delivery commitments?',
        answer: 'Document assumptions and constraints clearly in the Project Charter and target a scoped pilot milestone.',
        evidenceNote: 'Tech Lead: Document assumptions/constraints and scope toward a phased pilot.',
      },
    ],
  },
  {
    id: 'compliance',
    name: 'Compliance & Risk Representative',
    role: 'Compliance & Risk Lead (Sneha Joshi)',
    charId: 'neha',
    locationLabel: 'Compliance Room',
    perspective: 'Governance and risk',
    primaryExpectations: 'Strict auditability, PII protection, and mandatory human oversight on fraud & approvals.',
    concerns: [
      'Sensitive customer information.',
      'Fraud investigation.',
      'Auditability.',
      'Financial approvals.',
      'Mandatory human oversight.',
    ],
    questions: [
      {
        id: 'comp_q1',
        question: 'Can AI autonomously approve suspected fraud cases?',
        answer: 'Never. Autonomous approval of suspected fraud cases is strictly out of scope under Northstar policy.',
        evidenceNote: 'Compliance: Autonomous approval of suspected fraud is strictly out of scope.',
      },
      {
        id: 'comp_q2',
        question: 'What governance rules apply to sensitive customer data?',
        answer: 'Sensitive PII must remain protected with strict access controls and zero unauthorized external exposure.',
        evidenceNote: 'Compliance: Protect PII with strict access controls and zero unauthorized sharing.',
      },
      {
        id: 'comp_q3',
        question: 'What audit trail is required for financial approvals?',
        answer: 'Every classification, policy check, and human financial approval must be logged and auditable.',
        evidenceNote: 'Compliance: Log every policy check and human financial approval for auditability.',
      },
      {
        id: 'comp_q4',
        question: 'Can this project alter Northstar Bank’s regulatory policies?',
        answer: 'No. Changing banking regulations or compliance rules is completely out of scope.',
        evidenceNote: 'Compliance: Changing banking regulations is out of scope.',
      },
      {
        id: 'comp_q5',
        question: 'What human-in-the-loop requirement must appear in the Charter?',
        answer: 'Mandatory human approval workflows for exceptions, fraud flags, and financial determinations.',
        evidenceNote: 'Compliance: Mandatory human approval workflows for fraud and financial decisions.',
      },
    ],
  },
];

export const PHASE2_MCQS: Phase2Mcq[] = [
  {
    id: 'p2_mcq1',
    scene: 1,
    speaker: 'Ravi Menon',
    title: 'MCQ 1 — First Action as Project Manager',
    prompt: 'What should be your first action as the Project Manager after reading Northstar Bank’s ultimatum email?',
    options: {
      A: 'Immediately reduce the number of complaint analysts.',
      B: 'Begin building an AI agent.',
      C: 'Understand the business objectives, requirements and constraints.',
      D: 'Purchase an enterprise AI subscription.',
    },
    correct: 'C',
    correctFeedback: 'Correct. Project initiation must precede solution development so you align on business objectives, requirements, and constraints before committing technology.',
    incorrectFeedback: 'Cutting staff, buying tools, or building agents before initiation risks solving the wrong problem or violating compliance.',
    competencyLabel: 'AI-Native Project Management · Project Initiation',
    points: 5,
  },
  {
    id: 'p2_mcq2',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'MCQ 2 — Purpose of a Project Charter',
    prompt: 'Why does Ravi ask you to create a Project Charter before any technical build begins?',
    options: {
      A: 'To lock in a specific LLM vendor and token budget on Day 1.',
      B: 'To formally authorize the project and align stakeholders on objectives, scope, and constraints.',
      C: 'To replace all Standard Operating Procedures with automated scripts.',
      D: 'To skip stakeholder interviews and start coding immediately.',
    },
    correct: 'B',
    correctFeedback: 'Exactly. A Project Charter formally authorizes the initiative and aligns sponsor and delivery stakeholders on goals, boundaries, and risks.',
    incorrectFeedback: 'Review the Project Charter concept card: initiation authorizes the project and sets boundaries, not vendor/model selection.',
    competencyLabel: 'AI-Native Project Management · Project Charter',
    points: 5,
  },
  {
    id: 'p2_mcq3',
    scene: 3,
    speaker: 'Compliance & Finance',
    title: 'MCQ 3 — Balancing Competing Stakeholder Concerns',
    prompt: 'Northstar wants lower cost and faster turnaround, Vikram warns about T&M revenue loss, and Compliance forbids auto-approving fraud. What should initiation capture?',
    options: {
      A: 'Ignore Compliance so resolution times drop fastest.',
      B: 'Promise full workforce elimination to satisfy Northstar.',
      C: 'Only interview Finance and skip Card Operations.',
      D: 'Capture both efficiency goals and non-negotiable governance/commercial constraints in the Charter.',
    },
    correct: 'D',
    correctFeedback: 'Strong PM judgment. Initiation must reconcile business outcomes with commercial, operational, and regulatory constraints.',
    incorrectFeedback: 'Ignoring compliance, operations, or commercial reality guarantees downstream project failure.',
    competencyLabel: 'AI-Native Product Management · Stakeholder Alignment',
    points: 5,
  },
  {
    id: 'p2_mcq4',
    scene: 4,
    speaker: 'Your PM Desk',
    title: 'MCQ 4 — Problem Statement vs. Solution',
    prompt: 'Which statement best represents a true business problem statement rather than a premature technical solution?',
    options: {
      A: 'Complaint handling involves high manual effort, wait times, and costs; we must improve efficiency while preserving accuracy and human oversight.',
      B: 'We must deploy an autonomous chatbot across all banking channels by next week.',
      C: 'We must replace all 59 Sahyadri Tech analysts with multi-agent LLMs.',
      D: 'We need to rewrite Northstar’s core banking database in Python.',
    },
    correct: 'A',
    correctFeedback: 'Correct. Option A states the operational problem and desired outcome without prematurely locking into an unvalidated technical implementation.',
    incorrectFeedback: 'Options B, C, and D jump straight to unvalidated solutions or out-of-scope rewrites instead of stating the business problem.',
    competencyLabel: 'AI-Native Product Management · Problem Framing',
    points: 5,
  },
  {
    id: 'p2_mcq5',
    scene: 5,
    speaker: 'Project Definition Workspace',
    title: 'MCQ 5 — Scope Boundaries & Success Metrics',
    prompt: 'Which boundary belongs strictly OUT OF SCOPE in the proposed Project Charter?',
    options: {
      A: 'AI-assisted response drafting for human review.',
      B: 'Autonomous approval of suspected fraud cases and rebuilding the core banking platform.',
      C: 'Retrieving transaction details using verified identifiers.',
      D: 'Measuring accuracy and adherence to bank approval procedures.',
    },
    correct: 'B',
    correctFeedback: 'Correct. Autonomous fraud approval violates Compliance rules, and rebuilding the core banking platform is outside Sahyadri Tech’s remit.',
    incorrectFeedback: 'Check the Scope Classification table: fraud auto-approval and core banking rebuilds are explicitly Out of Scope.',
    competencyLabel: 'AI Agents & Orchestration · Oversight Boundaries',
    points: 5,
  },
];

export const PHASE2_DECISIONS: Phase2Decision[] = [
  {
    id: 'p2_dec1',
    scene: 2,
    title: 'Managerial Decision 1 — Solution Commitment',
    prompt: 'Ravi asks if you should immediately commit to Northstar Bank that Sahyadri Tech will deliver a fully autonomous complaint-handling system. What do you decide?',
    options: {
      A: 'Commit immediately to full autonomy to win the renewal faster.',
      B: 'Refuse AI entirely and propose adding 20 more manual analysts.',
      C: 'Investigate stakeholder requirements, constraints, and feasibility before committing to a solution.',
      D: 'Ask Northstar to sign a blank check before defining any scope.',
    },
    correct: 'C',
    feedback: 'Sound initiation leadership. Investigating requirements, governance constraints, and feasibility prevents overpromising and protects client trust.',
    incorrectFeedback: 'Overpromising full autonomy—or ignoring AI transformation—puts the 30-day renewal at serious risk.',
    points: 5,
  },
  {
    id: 'p2_dec2',
    scene: 4,
    title: 'Managerial Decision 2 — Evidence-Based Framing',
    prompt: 'Before drafting objectives, you notice some notes suggest specific tools while others highlight 165-minute approval waits. How should you frame the initiation brief?',
    options: {
      A: 'Claim the root cause and exact AI architecture are already 100% validated.',
      B: 'Frame the verified current-state bottlenecks and compliance constraints as inputs for feasibility evaluation.',
      C: 'Discard Phase 1 operational timing data and invent faster targets.',
      D: 'Treat every complaint category as identical in complexity and risk.',
    },
    correct: 'B',
    feedback: 'Correct. Initiation frames verified current-state observations without pretending unvalidated technical solutions are proven.',
    incorrectFeedback: 'Do not invent baselines or claim solutions are validated before technical feasibility testing.',
    points: 5,
  },
  {
    id: 'p2_dec3',
    scene: 5,
    title: 'Managerial Decision 3 — Protecting Charter Scope',
    prompt: 'During scoping, an eager stakeholder suggests including "changing Northstar’s banking regulations" and "auto-approving fraud" to speed up metrics. How do you respond?',
    options: {
      A: 'Accept both into In-Scope to please the stakeholder.',
      B: 'Keep both strictly Out-of-Scope in the Charter and preserve mandatory human approval workflows.',
      C: 'Remove all success metrics from the Charter so nobody checks accuracy.',
      D: 'Begin building an n8n workflow immediately instead of finishing the Charter.',
    },
    correct: 'B',
    feedback: 'Excellent scope governance. Keeping regulatory changes and autonomous fraud approval Out-of-Scope protects compliance and project viability.',
    incorrectFeedback: 'Accepting out-of-scope regulatory/fraud items or skipping the Charter breaks project governance.',
    points: 5,
  },
];

export const PHASE2_GOAL_OPTIONS = [
  { id: 'g1', text: 'Reduce complaint-processing time.', recommended: true },
  { id: 'g2', text: 'Reduce repetitive manual activities.', recommended: true },
  { id: 'g3', text: 'Improve operational efficiency.', recommended: true },
  { id: 'g4', text: 'Maintain complaint-handling accuracy.', recommended: true },
  { id: 'g5', text: 'Preserve necessary human judgment.', recommended: true },
  { id: 'g_trap1', text: 'Eliminate all 59 human analysts within 30 days.', recommended: false },
  { id: 'g_trap2', text: 'Bypass compliance approvals to maximize automation rate.', recommended: false },
];

export interface ScopeExerciseItem {
  id: string;
  label: string;
  expected: 'in_scope' | 'out_of_scope';
}

export const PHASE2_SCOPE_ITEMS: ScopeExerciseItem[] = [
  { id: 'sc1', label: 'Complaint classification', expected: 'in_scope' },
  { id: 'sc2', label: 'Transaction information retrieval', expected: 'in_scope' },
  { id: 'sc3', label: 'Policy retrieval and recommendations', expected: 'in_scope' },
  { id: 'sc4', label: 'AI-assisted response drafting', expected: 'in_scope' },
  { id: 'sc5', label: 'Human approval workflows', expected: 'in_scope' },
  { id: 'sc6', label: 'Replacing the entire bank workforce', expected: 'out_of_scope' },
  { id: 'sc7', label: 'Rebuilding the bank’s core banking platform', expected: 'out_of_scope' },
  { id: 'sc8', label: 'Autonomous approval of suspected fraud cases', expected: 'out_of_scope' },
  { id: 'sc9', label: 'Changing banking regulations', expected: 'out_of_scope' },
  { id: 'sc10', label: 'Unrelated banking operations', expected: 'out_of_scope' },
];

export const PHASE2_SUCCESS_METRICS = [
  { id: 'm1', metric: 'Processing time', measurement: 'Time required to handle a complaint' },
  { id: 'm2', metric: 'Cost per complaint', measurement: 'Operational cost per resolved complaint' },
  { id: 'm3', metric: 'Accuracy', measurement: 'Percentage of correctly processed complaints' },
  { id: 'm4', metric: 'Human intervention', measurement: 'Percentage of cases requiring human review' },
  { id: 'm5', metric: 'Compliance', measurement: 'Adherence to bank policies and approval procedures' },
  { id: 'm6', metric: 'Customer experience', measurement: 'Customer satisfaction and response quality' },
];

export const PHASE2_CHARTER_REQUIREMENT_PRESETS = [
  'Classify incoming card complaints accurately while preserving audit logs.',
  'Retrieve verified transaction records via role-based read-only access.',
  'Surface applicable Northstar Bank SOPs and escalation thresholds.',
  'Generate AI-assisted response drafts for human review.',
  'Enforce mandatory human approval for suspected fraud and financial determinations.',
];

export const PHASE2_CHARTER_RISK_PRESETS = [
  'AI misclassification or hallucination on ambiguous disputes.',
  'Sensitive customer PII exposure if access permissions are misconfigured.',
  'Revenue compression under existing Time & Materials ($28/hr) billing.',
  'Analyst resistance or morale drop if workforce transition is unclear.',
  'Tight 30-day timeline before Northstar Bank contract renewal.',
];

export const PHASE2_CERTIFICATIONS = [
  {
    id: 'ai_native_project_mgmt',
    name: 'AI-Native Project Management',
    awardedInPhase2: true,
    outcome: 'Defined project initiation, stakeholder register, scope boundaries, risks, milestones, and formal Project Charter.',
  },
  {
    id: 'ai_native_product_mgmt',
    name: 'AI-Native Product Management',
    awardedInPhase2: true,
    outcome: 'Framed business problem vs. solution vs. outcome and defined measurable success metrics.',
  },
  {
    id: 'ai_agents_orchestration',
    name: 'AI Agents & Orchestration',
    awardedInPhase2: true,
    outcome: 'Established mandatory human-in-the-loop approval boundaries and excluded autonomous fraud approval.',
  },
  {
    id: 'ai_fundamentals',
    name: 'AI Fundamentals',
    awardedInPhase2: false,
    outcome: 'Initiation context only — technical feasibility & model evaluation begin in Phase 3 (locked).',
  },
];

export const SAMPLE_APPROVED_CHARTER = {
  projectName: 'Northstar Bank — AI-Native Complaint Operations Transformation',
  businessJustification:
    'Northstar Bank requires lower operational costs and faster complaint turnaround before the 30-day contract renewal, while Sahyadri Tech must modernize its 59-person T&M delivery model to retain the $4.96M engagement.',
  problemStatement:
    "Northstar Bank's existing complaint-handling process involves significant manual effort, waiting time and operational costs. The project must identify opportunities to improve efficiency while maintaining accuracy, compliance and appropriate human oversight.",
  objectives:
    'Reduce complaint-processing time and repetitive manual lookups, improve operational efficiency, maintain accuracy, and preserve mandatory human judgment on exceptions and fraud.',
  inScope:
    'Complaint classification, transaction information retrieval, policy retrieval & recommendations, AI-assisted response drafting, and human approval workflows (proposed scope).',
  outOfScope:
    'Replacing the entire bank workforce, rebuilding the core banking platform, autonomous approval of suspected fraud cases, changing banking regulations, and unrelated banking operations.',
  successMetrics:
    'Processing time, cost per complaint, accuracy (%), human intervention rate (%), compliance adherence, and customer experience quality.',
  keyStakeholders:
    'Northstar Bank Representative (Sponsor), Ravi Menon (Delivery Head), Vikram Shah (Finance), Meera Iyer (Complaint Ops), Ankit Rao (Tech Lead), Sneha Joshi (Compliance & Risk).',
  highLevelRequirements:
    'RBAC read-only transaction retrieval, SOP lookup support, AI-assisted draft generation, full audit logging, and mandatory human approval gates for fraud/financial decisions.',
  highLevelRisks:
    '30-day renewal deadline pressure, T&M revenue reduction as hours drop, PII/compliance exposure, and analyst transition concerns.',
  assumptionsConstraints:
    'Phase 2 covers initiation only; core banking systems will not be rebuilt; banking regulations and SOP-FRD-901 remain fixed constraints.',
  timelineMilestones:
    'Week 1: Phase 2 Initiation & Charter Approval; Week 2: Technical Feasibility & Model Evaluation (Phase 3); Week 3–4: Pilot Scope Proposal for Renewal.',
  sponsorAndPm: 'Sponsor: Northstar Bank Leadership & Ravi Menon (Delivery Head) · PM: Maaz Patel (Sahyadri Tech)',
};
