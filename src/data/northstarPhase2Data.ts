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

export type Phase2Part = 'initiation' | 'stakeholder';

export interface Phase2Mcq {
  id: string;
  number: number;
  part: Phase2Part;
  scene: 1 | 2 | 3;
  stakeholderGroup?: 'sponsor_delivery_finance' | 'ops_tech_compliance';
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase2McqOptionKey, string>;
  correct: Phase2McqOptionKey;
  correctFeedback: string;
  optionExplanations: Record<Phase2McqOptionKey, string>;
  competencyLabel: string;
  points: number;
}

export interface Phase2Decision {
  id: string;
  number: number;
  scene: 4 | 5;
  title: string;
  prompt: string;
  options: Record<Phase2McqOptionKey, string>;
  correct: Phase2McqOptionKey;
  feedback: string;
  optionExplanations: Record<Phase2McqOptionKey, string>;
  competencyLabel: string;
  points: number;
}

export interface Phase2CharterBlock {
  id: 'p2_q28' | 'p2_q29' | 'p2_q30';
  number: number;
  key: 'q28' | 'q29' | 'q30';
  title: string;
  prompt: string;
  bulletPrompts: string[];
  maxPoints: number;
  exampleStrongResponse: string; // Trainer-only reference (InstructorScreen)
  trainerRubric: { label: string; points: number }[]; // Trainer-only rubric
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
  // Part 1 — Initiation judgment (Q1–Q5, 5 × 5 = 25 marks)
  {
    id: 'p2_q1',
    number: 1,
    part: 'initiation',
    scene: 1,
    speaker: 'Ravi Menon',
    title: 'Q1 — Respond to the Renewal Ultimatum',
    prompt:
      'Northstar expects a credible AI transformation proposal in 30 days. Ravi asks for a commitment today; the Phase 1 investigation shows significant waiting rather than just active work. What should you commit to?',
    options: {
      A: 'A fixed automation percentage based on the observed wait time, leaving the design to the technical team.',
      B: 'A dated initiation and feasibility plan leading to a risk-bounded proposal, with scope and targets validated before commitment.',
      C: 'A full pilot release in 30 days, assuming existing system access is available.',
      D: 'A cost-reduction proposal assuming all active work can be removed without affecting the approval process.',
    },
    correct: 'B',
    correctFeedback:
      'This addresses renewal urgency while avoiding a delivery promise unsupported by scope, data or controls.',
    optionExplanations: {
      A: 'Waiting time is not automatically automatable; the percentage is not yet a validated target.',
      B: 'This addresses renewal urgency while avoiding a delivery promise unsupported by scope, data or controls.',
      C: 'A transformation proposal is the stated deadline, not a confirmed release; integration access is unverified.',
      D: 'Active work includes judgment and evidence checks; removing all of it is an unsupported assumption.',
    },
    competencyLabel: 'AI-Native Project Management · Project Initiation',
    points: 5,
  },
  {
    id: 'p2_q2',
    number: 2,
    part: 'initiation',
    scene: 1,
    speaker: 'Northstar Leadership',
    title: 'Q2 — Identify the Compelling Business Problem',
    prompt:
      'The client asks for AI, delivery wants to retain the contract, and operations reports 165 minutes waiting versus 17 active minutes in a routine example. Which framing should go into initiation?',
    options: {
      A: 'Reduce analyst utilization by deploying automation in all activities that currently require time.',
      B: 'Reduce complaint turnaround and operational cost while maintaining accuracy and mandatory review; verify case-level baselines before selecting the approach.',
      C: 'Improve lead time primarily by increasing existing intake capacity.',
      D: 'Replace manual decision-making with AI in order to make the vendor competitive.',
    },
    correct: 'B',
    correctFeedback:
      'It links evidence, business outcomes and guardrails without locking in a solution or overgeneralizing one example.',
    optionExplanations: {
      A: 'Utilization and time alone do not distinguish value-added work from mandatory controls.',
      B: 'It links evidence, business outcomes and guardrails without locking in a solution or overgeneralizing one example.',
      C: 'Capacity at intake may increase the downstream approval backlog; the dominant cause needs investigation.',
      D: 'Manual decision-making includes protected judgment and cannot be treated as the entire problem.',
    },
    competencyLabel: 'AI-Native Product Management · Problem Framing',
    points: 5,
  },
  {
    id: 'p2_q3',
    number: 3,
    part: 'initiation',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'Q3 — Define the Purpose of Charter Approval',
    prompt:
      'Ravi says the charter is approved if everyone agrees the project should explore AI. What should the PM require before moving into Phase 3?',
    options: {
      A: 'A technical architecture approval with a chosen model, provider and production deployment plan.',
      B: 'A charter that has cost and turnaround targets but delegates scope exclusions and compliance decisions to the implementation team.',
      C: 'A charter with clear business justification, objectives, boundaries, stakeholders, success criteria, risks and authorization to evaluate feasibility.',
      D: 'A signed renewal contract that already commits Northstar to the proposed delivery model.',
    },
    correct: 'C',
    correctFeedback:
      'A charter authorizes a defined initiative and establishes what feasibility must test; it does not settle all technical unknowns.',
    optionExplanations: {
      A: 'Architecture and model evaluation come after initiation and feasibility checks.',
      B: 'Leaving decision boundaries until implementation undermines governance and agreement.',
      C: 'A charter authorizes a defined initiative and establishes what feasibility must test; it does not settle all technical unknowns.',
      D: 'Contract renewal depends on a credible proposal rather than bypassing initiation governance.',
    },
    competencyLabel: 'AI-Native Project Management · Project Charter',
    points: 5,
  },
  {
    id: 'p2_q4',
    number: 4,
    part: 'initiation',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'Q4 — Separate Goal from Proposed Solution',
    prompt:
      'An executive proposes a chatbot for all complaint categories. A technical lead suggests starting with retrieval support, while compliance insists on human approvals. How should the PM record these positions?',
    options: {
      A: 'Record reduced turnaround, cost and maintained quality as outcomes; retain chatbot and retrieval as hypotheses; document mandatory approvals as constraints.',
      B: 'Set chatbot launch as the project goal and list retrieval as the fallback architecture.',
      C: 'Select retrieval support as the final solution because it is less complex than a chatbot.',
      D: 'Make human approval a separate future project so the transformation can focus on speed.',
    },
    correct: 'A',
    correctFeedback:
      'It separates desired outcomes, candidate solutions and non-negotiable boundaries; feasibility can compare the options.',
    optionExplanations: {
      A: 'It separates desired outcomes, candidate solutions and non-negotiable boundaries; feasibility can compare the options.',
      B: 'A launch is an output, not proof that the business goal is met.',
      C: 'Retrieval is plausible but cannot be declared feasible without evidence and access checks.',
      D: 'Required approvals must shape the project from initiation, not be deferred.',
    },
    competencyLabel: 'AI-Native Product Management · Outcomes vs Solutions',
    points: 5,
  },
  {
    id: 'p2_q5',
    number: 5,
    part: 'initiation',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'Q5 — Resolve Disagreement on Readiness',
    prompt:
      'The delivery team wants to proceed because the sponsor supports AI. Finance has not agreed commercial success measures, and compliance has not confirmed permitted data access. What constitutes a defensible initiation decision?',
    options: {
      A: 'Proceed to production design using an assumption of read access and settle finance at deployment.',
      B: 'Delay all work until commercial renegotiation and every API detail are complete.',
      C: 'Approve a narrowly scoped feasibility investigation only after the charter explicitly records financial and access unknowns, owners and decision gates.',
      D: 'Assign both unknowns to technical feasibility without documenting stakeholder ownership or approval requirements.',
    },
    correct: 'C',
    correctFeedback:
      'The charter makes assumptions, ownership and conditions explicit so feasibility can proceed responsibly.',
    optionExplanations: {
      A: 'Unvalidated access and economics should not be assumed for production.',
      B: 'Initiation need not solve all feasibility or commercial questions; defined unknowns can be investigated.',
      C: 'The charter makes assumptions, ownership and conditions explicit so feasibility can proceed responsibly.',
      D: 'Delegating unknowns without a decision owner risks later disputes and unauthorized commitments.',
    },
    competencyLabel: 'AI-Native Project Management · Stage Gates',
    points: 5,
  },

  // Part 2 — Stakeholder discovery and alignment (Q6–Q15, 10 × 2 = 20 marks)
  {
    id: 'p2_q6',
    number: 6,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'sponsor_delivery_finance',
    speaker: 'Anjali Mehta (Sponsor)',
    title: 'Q6 — Translate Client Needs into Success Criteria',
    prompt:
      'Anjali Mehta wants faster routine complaint updates, lower cost and no sacrifice in accuracy, security or compliance. Which set of outcomes should you take back for agreement?',
    options: {
      A: 'Improved end-to-end turnaround and cost per resolved complaint, with accuracy, compliance and response quality compared to agreed baselines.',
      B: 'Higher number of AI-generated responses and lower headcount per shift.',
      C: 'Reduced analyst active minutes and a higher share of cases completed by automation.',
      D: 'Same-day resolution for every case, with exceptions documented after implementation.',
    },
    correct: 'A',
    correctFeedback:
      "The set reflects the client's outcomes and guardrails; targets are agreed after baselines are validated.",
    optionExplanations: {
      A: "The set reflects the client's outcomes and guardrails; targets are agreed after baselines are validated.",
      B: 'Output volume and staffing are proxies and may not improve customer experience.',
      C: 'Active time misses queues; automation rate alone omits quality and mandatory review.',
      D: 'A universal same-day promise ignores differences in risk and dependencies.',
    },
    competencyLabel: 'AI-Native Product Management · Stakeholder Alignment',
    points: 2,
  },
  {
    id: 'p2_q7',
    number: 7,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'sponsor_delivery_finance',
    speaker: 'Anjali Mehta (Sponsor)',
    title: 'Q7 — Determine What Renewal Pressure Changes',
    prompt:
      'Anjali says Northstar will consider alternative partners if Sahyadri cannot demonstrate credible AI-enabled delivery. Which evidence is the best basis for an executive renewal discussion?',
    options: {
      A: 'A complete tool demonstration on generic synthetic complaints, with no baseline or risk assessment.',
      B: 'A business case grounded in observed process friction, bounded pilot hypotheses, milestones and validated or explicitly open assumptions.',
      C: 'An aggressive reduction in billed hours and a new proposed price before finance has evaluated delivery costs.',
      D: 'A promise that technical feasibility will be settled after the renewal is signed.',
    },
    correct: 'B',
    correctFeedback:
      'It combines business evidence, realistic sequencing and a credible evaluation plan without inventing results.',
    optionExplanations: {
      A: "A generic demonstration speaks to capability but not Northstar's complaint outcomes or risk.",
      B: 'It combines business evidence, realistic sequencing and a credible evaluation plan without inventing results.',
      C: 'Commercial commitments require analysis of cost and revenue impact; apparent savings may undermine the vendor.',
      D: 'Postponing feasibility does not give the sponsor a credible transformation proposal.',
    },
    competencyLabel: 'AI-Native Project Management · Renewal Strategy',
    points: 2,
  },
  {
    id: 'p2_q8',
    number: 8,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'sponsor_delivery_finance',
    speaker: 'Ravi Menon (Delivery Head)',
    title: 'Q8 — Handle Workforce Transition Concerns',
    prompt:
      'Ravi wants to protect the engagement. An analyst team worries the project will eliminate their jobs. What can the PM credibly say at initiation?',
    options: {
      A: 'The 59-person team will remain unchanged regardless of any validated productivity findings.',
      B: 'The 30-day proposal requires a fixed headcount target to demonstrate commitment.',
      C: 'No staffing decision will be promised before workload, approvals and economics are assessed; involve experienced analysts in defining review and transition needs.',
      D: 'Only discuss workforce after selecting technology so interviews do not influence solution choices.',
    },
    correct: 'C',
    correctFeedback:
      'This acknowledges the concern and uses operational expertise while preserving the possibility of evidence-based transition.',
    optionExplanations: {
      A: 'A permanent staffing guarantee is also premature before evidence and stakeholder agreement.',
      B: 'The renewal deadline requires a credible proposal, not unsupported workforce reduction.',
      C: 'This acknowledges the concern and uses operational expertise while preserving the possibility of evidence-based transition.',
      D: 'Ignoring affected analysts weakens requirements and risks resistance and loss of knowledge.',
    },
    competencyLabel: 'AI-Native Project Management · Change Management',
    points: 2,
  },
  {
    id: 'p2_q9',
    number: 9,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'sponsor_delivery_finance',
    speaker: 'Ravi Menon (Delivery Head)',
    title: 'Q9 — Protect Delivery Credibility',
    prompt:
      'Ravi asks for firm model selection in the charter to show technical confidence. What is the best response?',
    options: {
      A: 'List a preferred model as an approved architecture while qualifying that data access remains unknown.',
      B: 'Remove all technical requirements from the charter and let the technical lead decide them.',
      C: 'Commit to use the cheapest model that meets the budget, then test performance.',
      D: 'Define capabilities, accuracy and oversight requirements, record model selection as an open Phase 3 decision with a validation owner.',
    },
    correct: 'D',
    correctFeedback:
      'This provides technical direction without pretending a model or data route is already validated.',
    optionExplanations: {
      A: 'A preferred model is not an approved architecture until relevant constraints are tested.',
      B: 'The charter needs high-level requirements to guide feasibility.',
      C: 'Cost is a factor but not proof of accuracy, security or suitability.',
      D: 'This provides technical direction without pretending a model or data route is already validated.',
    },
    competencyLabel: 'AI Fundamentals · Technical Sequencing',
    points: 2,
  },
  {
    id: 'p2_q10',
    number: 10,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'sponsor_delivery_finance',
    speaker: 'Vikram Shah (Finance)',
    title: 'Q10 — Reconcile Vendor Revenue and Client Efficiency',
    prompt:
      'Vikram warns that pure time-and-materials billing loses revenue when billable hours fall. The client wants lower cost for the same complaint volume. What should initiation require?',
    options: {
      A: 'Maximize client cost savings and leave supplier margin out of the project charter.',
      B: 'Evaluate cost per resolved complaint, service margin, implementation and governance costs, and potential hybrid or outcome-based pricing with finance and the sponsor.',
      C: 'Guarantee current billed hours while reducing actual manual effort.',
      D: 'Switch the vendor to a per-complaint contract immediately based on expected productivity.',
    },
    correct: 'B',
    correctFeedback:
      'This acknowledges both sides and evaluates commercial options without prematurely changing the contract.',
    optionExplanations: {
      A: 'The vendor needs sustainable delivery economics as well as client value.',
      B: 'This acknowledges both sides and evaluates commercial options without prematurely changing the contract.',
      C: 'Billing unused effort undermines value and trust; agreement on terms is needed.',
      D: 'A model change requires a validated business case and agreement, not an initiation assumption.',
    },
    competencyLabel: 'AI-Native Project Management · Commercial Viability',
    points: 2,
  },
  {
    id: 'p2_q11',
    number: 11,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'ops_tech_compliance',
    speaker: 'Meera Iyer (Operations)',
    title: 'Q11 — Use Operational Evidence Responsibly',
    prompt:
      'Meera reports 165 minutes waiting and 17 active minutes in a routine duplicate example. Finance wants to use a 182-minute average for every complaint category. How should you proceed?',
    options: {
      A: 'Use the example as the overall baseline because Meera is the senior analyst.',
      B: 'Exclude the example until a statistically representative dataset is available, and use no baseline for initiation.',
      C: 'Record it as case-specific evidence; validate timing distributions and risk categories during discovery/feasibility before setting targets.',
      D: "Use 17 minutes as the turnaround baseline because waiting is outside the analyst's control.",
    },
    correct: 'C',
    correctFeedback:
      'This preserves the observed evidence while recording the validation gap and risk segmentation.',
    optionExplanations: {
      A: 'A single example does not establish the entire portfolio average.',
      B: 'The example is useful qualitative and case-level evidence even if it cannot set the final baseline.',
      C: 'This preserves the observed evidence while recording the validation gap and risk segmentation.',
      D: 'The customer experiences waiting too; active time alone omits the main operational pain.',
    },
    competencyLabel: 'AI-Native Product Management · Baseline Rigor',
    points: 2,
  },
  {
    id: 'p2_q12',
    number: 12,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'ops_tech_compliance',
    speaker: 'Meera Iyer (Operations)',
    title: 'Q12 — Translate Human Judgment into Requirements',
    prompt:
      'Meera says ambiguous disputes, suspected fraud and high-value refunds need human judgment. Which proposed requirement should the PM record?',
    options: {
      A: 'A confidence threshold after which the model can independently approve high-risk cases.',
      B: 'Route only cases with incomplete records to a reviewer; complete records permit automation.',
      C: 'Human review on a random sample of cases to catch any high-risk errors.',
      D: 'Case-risk-based routing to the authorized reviewer; preparation and evidence summaries may be assisted, but financial determinations require the applicable approval.',
    },
    correct: 'D',
    correctFeedback:
      'The requirement preserves decision authority while enabling assistance with repeatable work.',
    optionExplanations: {
      A: 'Confidence does not confer authority to bypass a mandated review.',
      B: 'Complete evidence aids review but does not remove the documented approval requirement.',
      C: 'Random sampling cannot substitute for approval on each required case.',
      D: 'The requirement preserves decision authority while enabling assistance with repeatable work.',
    },
    competencyLabel: 'AI Agents & Orchestration · Oversight Design',
    points: 2,
  },
  {
    id: 'p2_q13',
    number: 13,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'ops_tech_compliance',
    speaker: 'Ankit Rao (Tech Lead)',
    title: 'Q13 — Manage Unverified Integration Assumptions',
    prompt:
      'Ankit says transaction retrieval depends on permissions, APIs and latency. The sponsor asks whether approved data access is confirmed. What should you say?',
    options: {
      A: 'No; record read access as a required assumption to validate, identify the owner and define a no-access fallback for feasibility.',
      B: 'Yes, because current complaint analysts already have access to the bank systems.',
      C: 'Yes, provided the project only plans read operations rather than writes.',
      D: 'Not relevant to initiation; record data access only after selecting the model.',
    },
    correct: 'A',
    correctFeedback:
      'The project does not inherit human analyst permissions automatically; validation and contingency are needed.',
    optionExplanations: {
      A: 'The project does not inherit human analyst permissions automatically; validation and contingency are needed.',
      B: 'Existing individual access does not imply authorized workflow access.',
      C: 'Read-only intent does not itself authorize credentials, scopes or data sharing.',
      D: 'Scope and feasibility depend on access; it is a high-level requirement now.',
    },
    competencyLabel: 'AI Agents & Orchestration · Access Assumptions',
    points: 2,
  },
  {
    id: 'p2_q14',
    number: 14,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'ops_tech_compliance',
    speaker: 'Sneha Joshi (Compliance & Risk)',
    title: 'Q14 — Translate Privacy Expectations into a Boundary',
    prompt:
      'Sneha requires no unauthorized external PII exposure and auditable classification, policy checks and financial approvals. Which high-level requirement best captures this?',
    options: {
      A: "Send complaint text to a hosted AI tool after masking the customer's name, regardless of other identifiers.",
      B: 'Permit the workflow to use any available data if the technical lead promises to delete it later.',
      C: 'Use authorized data and role-based access; validate permitted processing environments and maintain auditable decision and approval records.',
      D: 'Log only final responses; intermediate classifications and decisions need not be logged.',
    },
    correct: 'C',
    correctFeedback:
      'This records the required data boundary and traceability without assuming a provider is approved.',
    optionExplanations: {
      A: 'Removing names alone does not establish permitted processing or adequate protection.',
      B: 'Deletion promises do not create authorization; access and processing must be controlled first.',
      C: 'This records the required data boundary and traceability without assuming a provider is approved.',
      D: 'Auditability covers decision steps and approvals, not only final messages.',
    },
    competencyLabel: 'AI Agents & Orchestration · Privacy & Audit',
    points: 2,
  },
  {
    id: 'p2_q15',
    number: 15,
    part: 'stakeholder',
    scene: 3,
    stakeholderGroup: 'ops_tech_compliance',
    speaker: 'All Six Stakeholders',
    title: 'Q15 — Reconcile the Six Stakeholder Priorities',
    prompt:
      'The sponsor wants faster outcomes, delivery wants renewal, finance wants sustainable margins, operations wants less lookup friction, technology needs approved access, and compliance requires mandatory human review. What should go into the charter?',
    options: {
      A: "Prioritize the sponsor's speed target, noting other stakeholder positions in an appendix.",
      B: 'Create separate technical and commercial objectives with no single project outcome.',
      C: 'Let the technical lead set scope based on easy integration; revisit other objectives after building.',
      D: 'Agree shared outcome measures with each owner, preserve mandatory risk boundaries, document commercial and access dependencies and name decision owners for unresolved trade-offs.',
    },
    correct: 'D',
    correctFeedback:
      'This is stakeholder alignment: shared outcomes, explicit non-negotiables, accountable dependencies and named decision rights.',
    optionExplanations: {
      A: 'A speed target alone hides commercial and control issues that affect feasibility.',
      B: 'Separate objectives without a shared outcome can result in contradictory decisions.',
      C: 'Easy integration may not address the principal problem or comply with requirements.',
      D: 'This is stakeholder alignment: shared outcomes, explicit non-negotiables, accountable dependencies and named decision rights.',
    },
    competencyLabel: 'AI-Native Project Management · Stakeholder Governance',
    points: 2,
  },
];

// Part 3 — Managerial decisions (Q16–Q27, 15 marks total: Q16=2, Q20=2, Q26=2, others=1)
export const PHASE2_DECISIONS: Phase2Decision[] = [
  {
    id: 'p2_q16',
    number: 16,
    scene: 4,
    title: 'Q16 — Select an Evidence-Based Problem Statement',
    prompt:
      'The sponsor requests AI, but Phase 1 shows that policy verification and queues dominate a routine example. Which problem statement is ready for the charter?',
    options: {
      A: 'Northstar needs a scalable AI chatbot so that every complaint can be resolved without analysts.',
      B: 'Manual handling and waiting create operational cost and delay; identify efficiency opportunities while maintaining accuracy, compliance and appropriate human oversight.',
      C: 'Human approvals take too long, so the project needs to reduce the number of mandatory sign-offs.',
      D: "Northstar's claim processing is inefficient because its core banking system is outdated.",
    },
    correct: 'B',
    feedback:
      'It states the current issue, desired improvement and safeguards without claiming an unproven cause.',
    optionExplanations: {
      A: 'A chatbot and analyst replacement are predetermined solutions, not verified problems.',
      B: 'It states the current issue, desired improvement and safeguards without claiming an unproven cause.',
      C: 'Delay in a sign-off queue is not evidence that the control itself should be removed.',
      D: 'The guide does not establish an outdated core system as the root cause.',
    },
    competencyLabel: 'AI-Native Product Management · Problem Framing',
    points: 2,
  },
  {
    id: 'p2_q17',
    number: 17,
    scene: 4,
    title: 'Q17 — Set Objectives Before Selecting Tools',
    prompt: 'The team proposes several goal sets. Which best reflects a responsible transformation?',
    options: {
      A: 'Reduce repetitive work and turnaround while improving operational efficiency, maintaining accuracy and preserving required judgment.',
      B: 'Reduce manual headcount and maximize the automation rate even if complex cases need temporary workarounds.',
      C: 'Reduce response time and improve accuracy, then decide whether to include human oversight in the pilot.',
      D: 'Maximize number of automated responses, use complaint volume as the primary target and leave unit cost unmeasured.',
    },
    correct: 'A',
    feedback:
      'It reflects the documented five recommended goals and retains controls as part of success.',
    optionExplanations: {
      A: 'It reflects the documented five recommended goals and retains controls as part of success.',
      B: 'Headcount and automation are premature means; temporary control workarounds are not necessarily permissible.',
      C: 'Human oversight is already a constraint; it cannot be decided after the fact.',
      D: "Volume counts omit the client's cost, accuracy and control needs.",
    },
    competencyLabel: 'AI-Native Product Management · Objectives',
    points: 1,
  },
  {
    id: 'p2_q18',
    number: 18,
    scene: 4,
    title: 'Q18 — Handle Requests for Scope Expansion',
    prompt:
      'A sponsor asks to extend the proposal to loan applications because the same AI might support them. Which decision is sound?',
    options: {
      A: 'Include loan applications in the scope because sharing a model reduces duplication.',
      B: 'Include a provisional loan rollout contingent on achieving complaint accuracy targets.',
      C: 'Log the request as a future opportunity and keep the authorized initiative bounded to complaint handling unless separately assessed and approved.',
      D: 'Expand the charter to any Northstar workflow with repetitive activity, but limit the technical pilot to complaints.',
    },
    correct: 'C',
    feedback:
      'This protects the project boundary while acknowledging a legitimate separate opportunity.',
    optionExplanations: {
      A: 'A common model does not establish common risk, evidence or workflow requirements.',
      B: 'Even a contingent rollout commits scope beyond the evidence and mandate.',
      C: 'This protects the project boundary while acknowledging a legitimate separate opportunity.',
      D: 'A broad charter creates ambiguity and scope creep despite a narrow pilot.',
    },
    competencyLabel: 'AI-Native Project Management · Scope Control',
    points: 1,
  },
  {
    id: 'p2_q19',
    number: 19,
    scene: 4,
    title: 'Q19 — Define the Permissible Automation Scope',
    prompt:
      'Which scope statement both enables meaningful AI assistance and conforms to case constraints?',
    options: {
      A: 'Classification, retrieval, policy checks and response sending; allow automated financial approval when below a risk threshold.',
      B: 'Read-only retrieval and policy reference only; exclude any human approval workflow from design.',
      C: 'Build a comprehensive banking operations platform but restrict the first release to complaints.',
      D: 'Classification, verified transaction retrieval, policy support, AI-assisted drafts and human approval workflows; exclude core rebuilding and autonomous fraud approval.',
    },
    correct: 'D',
    feedback: 'This captures all documented in-scope capabilities and essential exclusions.',
    optionExplanations: {
      A: 'The fictional policy requires applicable approvals; a threshold alone is not authorization.',
      B: 'Human approval workflows are explicitly part of the proposed design.',
      C: 'A bank-wide platform exceeds the mandate and introduces scope creep.',
      D: 'This captures all documented in-scope capabilities and essential exclusions.',
    },
    competencyLabel: 'AI Agents & Orchestration · Scope Boundaries',
    points: 1,
  },
  {
    id: 'p2_q20',
    number: 20,
    scene: 4,
    title: 'Q20 — Protect the Approval Boundary Under Pressure',
    prompt:
      'A stakeholder suggests skipping specialist fraud approval so the pilot can hit faster resolution targets. What should the PM do?',
    options: {
      A: "Keep mandatory approval explicitly out of automation's decision authority; investigate routing, evidence preparation and queue improvements instead.",
      B: 'Pilot automatic approval on a limited sample, then compare errors to human decisions.',
      C: 'Accept autonomous review whenever the model score exceeds the agreed accuracy threshold.',
      D: 'Track unauthorized automatic decisions as exceptions and reverse any mistakes after the pilot.',
    },
    correct: 'A',
    feedback: 'It addresses the underlying wait without compromising the mandated control.',
    optionExplanations: {
      A: "Keep mandatory approval explicitly out of automation's decision authority; investigate routing, evidence preparation and queue improvements instead.",
      B: 'A small sample does not waive the required specialist approval.',
      C: 'Model accuracy is not authorization, even if high.',
      D: 'Reversal after the fact cannot justify unauthorized financial determinations.',
    },
    competencyLabel: 'AI Agents & Orchestration · Approval Boundaries',
    points: 2,
  },
  {
    id: 'p2_q21',
    number: 21,
    scene: 4,
    title: 'Q21 — Choose Measurable Turnaround Objectives',
    prompt:
      'Northstar asks the PM to write a target of 60% faster complaints. Only one detailed timing example is currently available. How should the objective be recorded?',
    options: {
      A: 'Adopt 60% as the committed minimum and ask technology to meet it.',
      B: 'Set a provisional improvement objective, document the need for baseline data by complaint type and agree a final target with the sponsor after validation.',
      C: 'Convert 165 minutes waiting into a uniform target by assuming the full queue can disappear.',
      D: 'Avoid measuring turnaround until deployment because baseline collection could delay renewal.',
    },
    correct: 'B',
    feedback:
      'This creates a measurable objective while distinguishing a hypothesis from an approved target.',
    optionExplanations: {
      A: 'A fixed commitment lacks a representative baseline and feasibility evidence.',
      B: 'This creates a measurable objective while distinguishing a hypothesis from an approved target.',
      C: 'Wait includes controlled approvals and dependencies, not wholly removable time.',
      D: 'A baseline is necessary to prove impact and distinguish case mix.',
    },
    competencyLabel: 'AI-Native Product Management · Target Setting',
    points: 1,
  },
  {
    id: 'p2_q22',
    number: 22,
    scene: 5,
    title: 'Q22 — Find the Right Cost Outcome',
    prompt:
      'Automation reduces billed analyst hours in a small trial, but tooling and oversight expenses increase. Which outcome should the charter require feasibility to measure?',
    options: {
      A: 'Gross billable hours per analyst and automation percentage.',
      B: 'The hourly difference between billing rate and analyst wage.',
      C: 'Operational cost per resolved complaint including relevant incremental costs, alongside service margin and quality.',
      D: 'Only technology subscription expense, because labor costs are already contractual.',
    },
    correct: 'C',
    feedback:
      'This captures the customer-facing cost outcome and vendor sustainability while preserving quality.',
    optionExplanations: {
      A: 'These activity measures do not establish total unit economics.',
      B: 'The hourly spread misses volume changes, implementation and governance costs.',
      C: 'This captures the customer-facing cost outcome and vendor sustainability while preserving quality.',
      D: 'Subscriptions are just one element of delivery cost.',
    },
    competencyLabel: 'AI-Native Project Management · Unit Economics',
    points: 1,
  },
  {
    id: 'p2_q23',
    number: 23,
    scene: 5,
    title: 'Q23 — Evaluate the Human Intervention Rate',
    prompt:
      'A proposed success metric is a 50% drop in human review across every complaint type. Which revision makes it appropriate?',
    options: {
      A: 'Use average review time rather than intervention rate and omit risk segmentation.',
      B: 'Retain the 50% target but exclude cases where the AI predicts low confidence.',
      C: 'Measure review rate by complaint risk and reason; reduce avoidable review/rework only where policy permits, and track mandatory review adherence.',
      D: 'Remove human review completely as a metric so the team can focus on throughput.',
    },
    correct: 'C',
    feedback: 'It distinguishes avoidable workload from controls that must continue.',
    optionExplanations: {
      A: 'Review time may help but does not reveal inappropriate removal of safeguards.',
      B: 'Confidence is not a substitute for policy-based classification and approvals.',
      C: 'It distinguishes avoidable workload from controls that must continue.',
      D: 'Without review and compliance measures, throughput gains can conceal governance failure.',
    },
    competencyLabel: 'AI Agents & Orchestration · Oversight Metrics',
    points: 1,
  },
  {
    id: 'p2_q24',
    number: 24,
    scene: 5,
    title: 'Q24 — Design the Complete Success Scorecard',
    prompt:
      'The client wants to know whether an AI-enabled pilot genuinely improves complaint operations. Which scorecard is most decision-useful?',
    options: {
      A: 'Active analyst minutes, number of AI executions and model usage cost.',
      B: 'End-to-end turnaround, cost per resolved complaint, accuracy, risk-segmented human intervention, compliance adherence and customer response quality compared with baseline.',
      C: 'Total volume and average response time; review failures as separate incidents after the pilot.',
      D: 'Gross vendor revenue and number of analysts allocated, measured monthly.',
    },
    correct: 'B',
    feedback:
      'It balances customer, operational, commercial and governance outcomes and supports a valid comparison.',
    optionExplanations: {
      A: 'These component inputs miss actual complaint outcomes and approval compliance.',
      B: 'It balances customer, operational, commercial and governance outcomes and supports a valid comparison.',
      C: 'Average speed can mask risk classes and omit accuracy; approvals must be measured together with outcomes.',
      D: 'Supplier economics matter but cannot establish customer value or safety.',
    },
    competencyLabel: 'AI-Native Product Management · Success Scorecard',
    points: 1,
  },
  {
    id: 'p2_q25',
    number: 25,
    scene: 5,
    title: 'Q25 — Identify the Most Actionable Risk Treatment',
    prompt:
      'The renewal deadline is tight, integration permissions are unknown and the business case depends on access to bank records. What should the PM put in the risk and assumption register?',
    options: {
      A: 'Record the deadline as a risk and assume access will be available based on analyst permissions.',
      B: 'Defer risk analysis until the architecture is selected so the risk list is more concrete.',
      C: 'Treat synthetic-data performance as proof real system access and compliance requirements will be satisfied.',
      D: 'Name the access owner and validation milestone; document read-only and privacy constraints, an approved-data fallback, and the effect on the renewal proposal if access is unavailable.',
    },
    correct: 'D',
    feedback:
      'This converts uncertainty into an owned action, mitigation and explicit decision consequence.',
    optionExplanations: {
      A: 'Analyst access is not automatically reusable; the critical dependency needs active ownership.',
      B: 'Unresolved access affects scope and feasibility and must be visible at initiation.',
      C: 'Synthetic tests can demonstrate behavior, not authorization or production integration.',
      D: 'This converts uncertainty into an owned action, mitigation and explicit decision consequence.',
    },
    competencyLabel: 'AI-Native Project Management · Risk Register',
    points: 1,
  },
  {
    id: 'p2_q26',
    number: 26,
    scene: 5,
    title: 'Q26 — Set a Defensible Milestone Plan',
    prompt:
      'Ravi wants a 30-day plan for contract renewal. Which sequence aligns with the documented initiation and feasibility gates?',
    options: {
      A: 'Week 1: approved charter; Week 2: technical feasibility and model evaluation; Weeks 3–4: bounded pilot scope proposal with validated assumptions and commercial/governance implications.',
      B: 'Week 1: choose model; Week 2: build production agent; Week 3: approve charter; Week 4: collect business metrics.',
      C: 'Week 1: agree deployment scope; Weeks 2–3: roll out all complaint categories; Week 4: confirm data permissions.',
      D: 'Week 1: sign outcome pricing; Week 2: choose staffing reductions; Weeks 3–4: evaluate whether AI works.',
    },
    correct: 'A',
    feedback:
      'This prioritizes authorization and feasibility, and treats the renewal deadline as a proposal milestone, not guaranteed production delivery.',
    optionExplanations: {
      A: 'This prioritizes authorization and feasibility, and treats the renewal deadline as a proposal milestone, not guaranteed production delivery.',
      B: 'Building before authorization reverses the initiation sequence.',
      C: 'Rolling out before data permissions and risk checks is not justified.',
      D: 'Commercial and workforce commitments require validated operational and technical evidence.',
    },
    competencyLabel: 'AI-Native Project Management · Milestone Sequencing',
    points: 2,
  },
  {
    id: 'p2_q27',
    number: 27,
    scene: 5,
    title: 'Q27 — Decide Whether to Approve the Charter',
    prompt:
      'A draft specifies goals, in-scope assistance and success metrics. It lacks an explicit fraud-approval boundary, data-access assumption and named sponsor/PM. What should Ravi decide?',
    options: {
      A: 'Approve because the missing items can be captured after technical feasibility.',
      B: "Approve the whole charter if its text meets the current simulation's minimum character counts.",
      C: 'Return it for targeted revision to name authorization, enforce human approval and document access constraints before approving feasibility.',
      D: 'Reject the transformation entirely because technical feasibility has not been proven in initiation.',
    },
    correct: 'C',
    feedback:
      'It resolves material gaps and allows the charter to authorize a bounded next phase.',
    optionExplanations: {
      A: 'The missing items establish essential control and accountability at initiation.',
      B: 'Text length cannot establish substantive content or authorization readiness.',
      C: 'It resolves material gaps and allows the charter to authorize a bounded next phase.',
      D: 'Feasibility is the next phase; its absence is not by itself a reason to abandon a properly scoped initiative.',
    },
    competencyLabel: 'AI-Native Project Management · Charter Gate',
    points: 1,
  },
];

// Part 4 — Project Charter (Q28–Q30, 3 structured responses = 40 marks)
export const PHASE2_CHARTER_BLOCKS: Phase2CharterBlock[] = [
  {
    id: 'p2_q28',
    number: 28,
    key: 'q28',
    title: 'Q28 — Project Mandate and Objectives',
    prompt:
      'Draft the first block of the charter in four concise bullets: project name; business justification; evidence-based problem statement; and objectives. Link the renewal deadline to the business need; do not prescribe an unvalidated tool.',
    bulletPrompts: [
      'Project name (client & initiative)',
      'Business justification (outcomes, 30-day renewal, commercial context — do not guarantee renewal)',
      'Evidence-based problem statement (Phase 1 example distinct from solution)',
      'Objectives (efficiency, accuracy, compliance, human judgment)',
    ],
    maxPoints: 14,
    exampleStrongResponse:
      'Project: Northstar Bank — AI-Native Complaint Operations Transformation. Justification: Northstar requires lower cost and faster resolution before its 30-day renewal; Sahyadri needs a viable transformation proposal to protect the fictional $4.96M engagement. Problem: manual effort, evidence lookup and waiting create delay/cost; a routine Phase 1 example shows 165 minutes wait and 17 active, not a portfolio-wide average. Objectives: reduce turnaround and repetitive work, improve operational efficiency, maintain accuracy/compliance and preserve necessary human judgment.',
    trainerRubric: [
      { label: 'Clearly named client and initiative', points: 2 },
      { label: 'Justification connects outcomes, renewal & commercial context without guaranteeing renewal', points: 4 },
      { label: 'Problem identifies evidence and distinguishes current issue from solution', points: 4 },
      { label: 'Objectives balance efficiency, accuracy, compliance and human judgment', points: 4 },
    ],
  },
  {
    id: 'p2_q29',
    number: 29,
    key: 'q29',
    title: 'Q29 — Scope, Measures and Requirements',
    prompt:
      'Draft four bullets: in-scope capabilities; explicit exclusions; measurable outcomes and guardrails; and high-level requirements. Include authorization boundaries and how the outcome will be measured without inventing baseline targets.',
    bulletPrompts: [
      'In-scope capabilities (bounded assistance & workflows)',
      'Explicit exclusions (core rebuild, autonomous fraud approval, regulatory changes, workforce replacement)',
      'Measurable outcomes & guardrails (with baseline validation noted)',
      'High-level requirements (authorized read-only access, privacy, audit logs, human approval gates)',
    ],
    maxPoints: 14,
    exampleStrongResponse:
      'In scope: complaint classification, verified read-only retrieval, SOP support, AI-assisted response drafts and human approval workflows. Out of scope: workforce replacement, core banking rebuild, autonomous fraud decisions, changing regulations and unrelated operations. Metrics: turnaround by case type, cost per resolved complaint, accuracy, human intervention by risk, compliance and response quality with agreed baselines. Requirements: authorized role-based read access, data protection, auditable classification/policy/approval records and mandatory human gates for fraud and financial decisions.',
    trainerRubric: [
      { label: 'Explicit, bounded in-scope capabilities', points: 3 },
      { label: 'Explicit exclusions preserve core banking remit and fraud/regulatory control', points: 3 },
      { label: 'Outcome and guardrail metrics are measurable; targets require validation/agreement', points: 4 },
      { label: 'Requirements specify authorized access, privacy, audit and review gates', points: 4 },
    ],
  },
  {
    id: 'p2_q30',
    number: 30,
    key: 'q30',
    title: 'Q30 — Stakeholders, Risks and Approval Plan',
    prompt:
      'Draft five concise bullets: key stakeholders and their decision interests; high-level risks; assumptions and constraints; renewal milestones; sponsor and PM authorization. Identify owners/validation actions for major open dependencies.',
    bulletPrompts: [
      'Key stakeholders & decision interests (Anjali, Ravi, Vikram, Meera, Ankit, Sneha)',
      'High-level risks & mitigation/next action',
      'Assumptions (to validate) vs. fixed constraints',
      '30-day renewal proposal milestones (Week 1–4)',
      'Sponsor & PM authorization plus named owners for open dependencies',
    ],
    maxPoints: 12,
    exampleStrongResponse:
      'Stakeholders: Anjali (client outcomes), Ravi (delivery/renewal), Vikram (economics), Meera (operations), Ankit (access and integration), Sneha (compliance/risk). Risks: renewal pressure, T&M revenue compression, PII/misclassification and workforce resistance. Constraints: initiation only, approved data access to validate, no core rebuild or autonomous fraud approval, fixed SOPs and regulations. Timeline: Week 1 charter approval; Week 2 feasibility/model evaluation; Weeks 3–4 bounded pilot proposal. Sponsor: Northstar leadership with Ravi representing Sahyadri delivery; PM: learner. Assign finance validation to Vikram, access and feasibility to Ankit with bank permissions, governance to Sneha, and operational baselines to Meera.',
    trainerRubric: [
      { label: 'All six stakeholder interests and role/decision ownership are clear', points: 3 },
      { label: 'Material risks identified with a credible mitigation or next action', points: 3 },
      { label: 'Assumptions and fixed constraints are distinguished', points: 2 },
      { label: 'Milestones align to the 30-day proposal, not a guaranteed deployment', points: 2 },
      { label: 'Sponsor/delivery authorization and PM accountability are explicit', points: 2 },
    ],
  },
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
    'Northstar requires lower cost and faster resolution before its 30-day renewal; Sahyadri needs a viable transformation proposal to protect the fictional $4.96M engagement.',
  problemStatement:
    'Manual effort, evidence lookup and waiting create delay/cost; a routine Phase 1 example shows 165 minutes wait and 17 active, not a portfolio-wide average.',
  objectives:
    'Reduce turnaround and repetitive work, improve operational efficiency, maintain accuracy/compliance and preserve necessary human judgment.',
  inScope:
    'Complaint classification, verified read-only retrieval, SOP support, AI-assisted response drafts and human approval workflows.',
  outOfScope:
    'Workforce replacement, core banking rebuild, autonomous fraud decisions, changing regulations and unrelated operations.',
  successMetrics:
    'Turnaround by case type, cost per resolved complaint, accuracy, human intervention by risk, compliance and response quality with agreed baselines.',
  keyStakeholders:
    'Anjali (client outcomes), Ravi (delivery/renewal), Vikram (economics), Meera (operations), Ankit (access and integration), Sneha (compliance/risk).',
  highLevelRequirements:
    'Authorized role-based read access, data protection, auditable classification/policy/approval records and mandatory human gates for fraud and financial decisions.',
  highLevelRisks:
    'Renewal pressure, T&M revenue compression, PII/misclassification and workforce resistance.',
  assumptionsConstraints:
    'Initiation only, approved data access to validate, no core rebuild or autonomous fraud approval, fixed SOPs and regulations.',
  timelineMilestones:
    'Week 1 charter approval; Week 2 feasibility/model evaluation; Weeks 3–4 bounded pilot proposal.',
  sponsorAndPm:
    'Sponsor: Northstar leadership with Ravi representing Sahyadri delivery; PM: learner. Owners: Vikram (finance), Ankit (access/feasibility), Sneha (governance), Meera (baselines).',
};
