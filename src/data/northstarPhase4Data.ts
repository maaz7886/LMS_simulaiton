export type Phase4McqOptionKey = 'A' | 'B' | 'C' | 'D';

export interface Phase4Mcq {
  id: 'p4_mcq1' | 'p4_mcq2' | 'p4_mcq3' | 'p4_mcq4';
  scene: number;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase4McqOptionKey, string>;
  correct: Phase4McqOptionKey;
  correctFeedback: string;
  incorrectFeedback: string;
  competencyLabel: string;
  points: number;
}

export interface Phase4Decision {
  id: 'p4_dec1' | 'p4_dec2';
  scene: number;
  title: string;
  prompt: string;
  options: Record<Phase4McqOptionKey, string>;
  correct: Phase4McqOptionKey;
  feedback: string;
  incorrectFeedback: string;
  points: number;
}

export const PHASE4_AUTONOMY_LEVELS = [
  { level: 'Level 1 — Human-led', meaning: 'Human performs the task.' },
  { level: 'Level 2 — AI-assisted', meaning: 'AI supports the human performing the task.' },
  {
    level: 'Level 3 — Controlled automation',
    meaning: 'The system performs defined activities within approved limits and escalation rules.',
  },
  {
    level: 'Level 4 — Autonomous within boundaries',
    meaning: 'The system independently executes specifically authorized, validated and low-risk activities.',
  },
] as const;

export const PHASE4_AUTONOMY_ACTIVITIES = [
  { id: 'act_classify', label: 'Complaint classification', suggested: 'Level 3 — Controlled automation' },
  { id: 'act_txn', label: 'Transaction retrieval', suggested: 'Level 4 — Autonomous within boundaries' },
  { id: 'act_policy', label: 'Policy interpretation', suggested: 'Level 2 — AI-assisted' },
  { id: 'act_fraud', label: 'Suspected fraud determination', suggested: 'Level 1 — Human-led' },
  { id: 'act_fin', label: 'Financial approval', suggested: 'Level 1 — Human-led' },
  { id: 'act_draft', label: 'Customer response drafting', suggested: 'Level 2 — AI-assisted' },
  { id: 'act_send', label: 'Approved response delivery', suggested: 'Level 3 — Controlled automation' },
] as const;

export interface WorkflowNodeToolboxItem {
  type: string;
  category: 'trigger' | 'validation' | 'ai' | 'data' | 'logic' | 'governance' | 'output';
  purpose: string;
}

export const PHASE4_WORKFLOW_TOOLBOX: WorkflowNodeToolboxItem[] = [
  { type: 'Complaint Trigger', category: 'trigger', purpose: 'Receives incoming complaint' },
  { type: 'Data Validation', category: 'validation', purpose: 'Checks required information' },
  { type: 'LLM Classification', category: 'ai', purpose: 'Identifies complaint category' },
  { type: 'API Request', category: 'data', purpose: 'Retrieves verified transaction details' },
  { type: 'Knowledge Retrieval', category: 'data', purpose: 'Retrieves approved bank policies' },
  { type: 'Rules Engine', category: 'logic', purpose: 'Applies deterministic rules' },
  { type: 'Conditional Branch', category: 'logic', purpose: 'Routes cases based on defined conditions' },
  { type: 'AI Reasoning', category: 'ai', purpose: 'Assists with complex interpretation' },
  { type: 'Human Approval', category: 'governance', purpose: 'Routes cases to an authorized person' },
  { type: 'Response Generator', category: 'ai', purpose: 'Generates a customer response draft' },
  { type: 'Notification', category: 'output', purpose: 'Sends an authorized communication' },
  { type: 'Audit Log', category: 'governance', purpose: 'Records actions and decisions' },
  { type: 'Error Handler', category: 'governance', purpose: 'Handles unsuccessful operations' },
];

export const PHASE4_ENGINEERING_CONCEPTS = [
  { term: 'Prompt Engineering', meaning: 'Designing effective task instructions for an AI model.' },
  { term: 'Context Engineering', meaning: 'Providing the relevant information, documents, tools and state needed for a task.' },
  {
    term: 'Harness Engineering',
    meaning: 'Designing the surrounding execution environment, tools, validations, permissions and controls that make AI behavior more reliable.',
  },
];

export const PHASE4_SOP_STEPS = [
  '1. Read and classify the complaint.',
  '2. Verify the transaction identifier.',
  '3. Retrieve transaction details.',
  '4. Check whether the transaction appears duplicated.',
  '5. Retrieve the applicable policy.',
  '6. Escalate cases involving missing information, ambiguity, policy exceptions or mandatory approvals.',
  '7. Prepare a customer response.',
  '8. Record the decision and approval history.',
];

export const PHASE4_WBS_CATEGORIES = [
  '1. Requirements & Technical Discovery',
  '2. Workflow Development',
  '3. Testing & Validation',
  '4. Pilot Readiness',
  '5. Project Delivery',
] as const;

export interface WbsPoolItem {
  id: string;
  label: string;
  recommendedCategory: (typeof PHASE4_WBS_CATEGORIES)[number] | 'TRAP';
}

export const PHASE4_WBS_POOL: WbsPoolItem[] = [
  { id: 'w1', label: 'Confirm API access', recommendedCategory: '1. Requirements & Technical Discovery' },
  { id: 'w2', label: 'Validate data availability', recommendedCategory: '1. Requirements & Technical Discovery' },
  { id: 'w3', label: 'Review approved SOP versions', recommendedCategory: '1. Requirements & Technical Discovery' },
  { id: 'w4', label: 'Complaint classification module', recommendedCategory: '2. Workflow Development' },
  { id: 'w5', label: 'Transaction retrieval integration', recommendedCategory: '2. Workflow Development' },
  { id: 'w6', label: 'Policy retrieval module', recommendedCategory: '2. Workflow Development' },
  { id: 'w7', label: 'Human approval routing', recommendedCategory: '2. Workflow Development' },
  { id: 'w8', label: 'Customer response generation', recommendedCategory: '2. Workflow Development' },
  { id: 'w9', label: 'Routine complaint scenarios', recommendedCategory: '3. Testing & Validation' },
  { id: 'w10', label: 'Missing information scenarios', recommendedCategory: '3. Testing & Validation' },
  { id: 'w11', label: 'High-risk complaint scenarios', recommendedCategory: '3. Testing & Validation' },
  { id: 'w12', label: 'Security and compliance validation', recommendedCategory: '3. Testing & Validation' },
  { id: 'w13', label: 'User acceptance testing', recommendedCategory: '4. Pilot Readiness' },
  { id: 'w14', label: 'Operations team training', recommendedCategory: '4. Pilot Readiness' },
  { id: 'w15', label: 'Pilot approval', recommendedCategory: '4. Pilot Readiness' },
  { id: 'w16', label: 'Performance report', recommendedCategory: '5. Project Delivery' },
  { id: 'w17', label: 'Documentation', recommendedCategory: '5. Project Delivery' },
  { id: 'w18', label: 'Stakeholder presentation', recommendedCategory: '5. Project Delivery' },
  // Irrelevant traps
  { id: 'w_trap1', label: 'Rebuild core banking ledger database', recommendedCategory: 'TRAP' },
  { id: 'w_trap2', label: 'Auto-approve all fraud claims without review', recommendedCategory: 'TRAP' },
  { id: 'w_trap3', label: 'Redesign Northstar mobile banking UI', recommendedCategory: 'TRAP' },
];

export const PHASE4_RACI_DELIVERABLES = [
  'Workflow design',
  'API integration',
  'SOP validation',
  'Compliance review',
  'Business case',
  'Pilot approval',
] as const;

export const PHASE4_RACI_ROLES = [
  'Project Manager',
  'Technical Lead',
  'Operations',
  'Compliance',
  'Finance',
  'Sponsor',
] as const;

export const PHASE4_SEEDED_RISKS = [
  'API access delayed',
  'AI misclassification',
  'Outdated policies',
  'Sensitive data exposure',
  'Incorrect financial recommendation',
  'Increased operating costs',
  'Workforce resistance',
  'Schedule delays',
];

export const PHASE4_ACCEPTANCE_AREAS = [
  { id: 'ac_classify', label: 'Complaint classification', placeholder: 'e.g., Correctly classifies duplicate/refund vs fraud escalation; ambiguous cases flagged.' },
  { id: 'ac_txn', label: 'Transaction retrieval', placeholder: 'e.g., Transaction details must come from verified records, not generated model outputs; missing IDs trigger exception path.' },
  { id: 'ac_policy', label: 'Policy retrieval', placeholder: 'e.g., Relevant Northstar SOP versions must be traceable and cited.' },
  { id: 'ac_escalation', label: 'Risk-based escalation', placeholder: 'e.g., Suspected fraud scenarios must consistently route to an authorized human specialist.' },
  { id: 'ac_draft', label: 'Response drafting', placeholder: 'e.g., Drafts align with SOP tone and never send without required human approval.' },
  { id: 'ac_audit', label: 'Audit logging', placeholder: 'e.g., Mandatory approvals, policy citations, and decisions are recorded immutably.' },
  { id: 'ac_cost', label: 'Cost and performance monitoring', placeholder: 'e.g., Proposed latency/cost thresholds validated during Phase 5 pilot testing.' },
];

export const PHASE4_MCQS: Phase4Mcq[] = [
  {
    id: 'p4_mcq1',
    scene: 1,
    speaker: 'Ravi Menon',
    title: 'MCQ 1 — Project Planning',
    prompt: 'What should happen after the feasibility assessment has been approved?',
    options: {
      A: 'Deploy AI into the production banking system.',
      B: 'Begin implementation without defining responsibilities.',
      C: 'Translate the recommendation into detailed deliverables, responsibilities, workflows and execution plans.',
      D: 'Reopen supplier selection for the existing contract.',
    },
    correct: 'C',
    correctFeedback: 'Correct. Approved feasibility leads directly to detailed To-Be workflow design, WBS, RACI, risks, and an execution plan before building.',
    incorrectFeedback: 'Deploying to production or coding without defined deliverables, owners, and safeguards causes execution failure.',
    competencyLabel: 'AI-Native Project Management · Execution Planning',
    points: 5,
  },
  {
    id: 'p4_mcq2',
    scene: 4,
    speaker: 'Ankit Rao',
    title: 'MCQ 2 — Conditional Branching',
    prompt: 'What is the primary purpose of conditional branching in a complaint-handling AI workflow?',
    options: {
      A: 'Increasing the number of AI models used.',
      B: 'Routing cases through different processing paths based on conditions, risk and business rules.',
      C: 'Eliminating the need for validation.',
      D: 'Replacing every human approval.',
    },
    correct: 'B',
    correctFeedback: 'Exactly. Conditional branching separates low-risk routine cases from missing-info exceptions and high-risk fraud escalations.',
    incorrectFeedback: 'Branching exists to enforce risk-based routing and governance rules, not to skip validation or remove human oversight.',
    competencyLabel: 'AI Agents & Orchestration · Conditional Routing',
    points: 5,
  },
  {
    id: 'p4_mcq3',
    scene: 5,
    speaker: 'Ankit Rao',
    title: 'MCQ 3 — Prompt, Context & Harness Engineering',
    prompt: 'An AI model has a clear prompt but lacks verified transaction information, access restrictions and validation mechanisms. What should the team improve?',
    options: {
      A: 'Only the wording of the prompt.',
      B: "The model's temperature alone.",
      C: 'Context and harness engineering, including data access, tools, validation and execution constraints.',
      D: 'Remove the business rules.',
    },
    correct: 'C',
    correctFeedback: 'Correct. A prompt alone cannot supply verified data, RBAC tool permissions, or JSON/schema validation—those require context and harness engineering.',
    incorrectFeedback: 'Tweaking prompt wording or temperature cannot fix missing verified data, permissions, or execution guardrails.',
    competencyLabel: 'AI Fundamentals · Context & Harness Engineering',
    points: 5,
  },
  {
    id: 'p4_mcq4',
    scene: 7,
    speaker: 'Planning Meeting Room',
    title: 'MCQ 4 — RACI',
    prompt: 'What does the Accountable role indicate in a RACI matrix?',
    options: {
      A: 'Every person involved in the project.',
      B: 'The person who performs every task.',
      C: 'The person who owns the outcome or required approval.',
      D: 'The person who only receives status reports.',
    },
    correct: 'C',
    correctFeedback: 'Right. Accountable (A) is the single owner accountable for the final outcome or sign-off of that deliverable.',
    incorrectFeedback: 'Responsible (R) performs the work; Informed (I) receives updates; Accountable (A) owns the outcome/approval.',
    competencyLabel: 'AI-Native Project Management · RACI Governance',
    points: 5,
  },
];

export const PHASE4_DECISIONS: Phase4Decision[] = [
  {
    id: 'p4_dec1',
    scene: 3,
    title: 'Managerial Decision 1 — Autonomy Boundaries',
    prompt: 'An executive proposes giving the AI agent unrestricted authority to resolve every complaint to achieve faster processing times. How do you respond?',
    options: {
      A: 'Grant unrestricted autonomy across all complaints immediately.',
      B: 'Reject all AI assistance and revert to 100% manual handling.',
      C: 'Recommend risk-based autonomy: deterministic APIs & controlled automation for low-risk steps, AI-assisted drafting, and mandatory human-led approval for fraud & financial decisions.',
      D: 'Allow unrestricted autonomy without audit logging so it runs faster.',
    },
    correct: 'C',
    feedback: 'Sound risk-based autonomy. Autonomy is governed by task risk, data reliability, and authorization—not model sophistication.',
    incorrectFeedback: 'Unrestricted agent authority violates Northstar’s approved scope and mandatory human fraud oversight.',
    points: 5,
  },
  {
    id: 'p4_dec2',
    scene: 7,
    title: 'Managerial Decision 2 — Dependency Management',
    prompt: 'The technical team wants to begin transaction integration, but Northstar has not approved production API access yet. What do you decide?',
    options: {
      A: 'Bypass Northstar access controls and scrape production customer data.',
      B: 'Halt the entire project indefinitely and miss the 30-day renewal proposal.',
      C: 'Escalate the API access dependency to the Sponsor while building and testing the workflow in an approved mock-data environment in parallel.',
      D: 'Remove transaction verification from the workflow permanently.',
    },
    correct: 'C',
    feedback: 'Strong dependency management. Escalating the access dependency while proceeding in an approved mock-data sandbox keeps momentum without bypassing security.',
    incorrectFeedback: 'Never bypass access controls or drop transaction verification; use an approved mock-data environment while escalating the dependency.',
    points: 5,
  },
];

export const PHASE4_CERTIFICATIONS = [
  {
    id: 'ai_fundamentals',
    name: 'AI Fundamentals',
    competencies: 'Prompt Engineering, Context Engineering, and structured JSON output design.',
  },
  {
    id: 'ai_agents_orchestration',
    name: 'AI Agents & Orchestration',
    competencies: 'Visual workflow design, harness engineering, conditional routing, exception handling, and human approval gates.',
  },
  {
    id: 'ai_native_project_mgmt',
    name: 'AI-Native Project Management',
    competencies: 'Work Breakdown Structure (WBS), RACI governance, Gantt scheduling, dependency management, and Risk Register.',
  },
  {
    id: 'ai_native_product_mgmt',
    name: 'AI-Native Product Management',
    competencies: 'To-Be process redesign, human–AI autonomy levels, observable acceptance criteria, and pilot scope.',
  },
];

export const EXAMPLE_PHASE4_RACI: Record<string, Record<string, 'R' | 'A' | 'C' | 'I'>> = {
  'Workflow design': { 'Project Manager': 'A', 'Technical Lead': 'R', Operations: 'C', Compliance: 'C', Finance: 'I', Sponsor: 'I' },
  'API integration': { 'Project Manager': 'I', 'Technical Lead': 'A', Operations: 'I', Compliance: 'C', Finance: 'I', Sponsor: 'C' },
  'SOP validation': { 'Project Manager': 'I', 'Technical Lead': 'C', Operations: 'R', Compliance: 'A', Finance: 'I', Sponsor: 'I' },
  'Compliance review': { 'Project Manager': 'I', 'Technical Lead': 'C', Operations: 'C', Compliance: 'A', Finance: 'I', Sponsor: 'I' },
  'Business case': { 'Project Manager': 'R', 'Technical Lead': 'C', Operations: 'I', Compliance: 'I', Finance: 'A', Sponsor: 'I' },
  'Pilot approval': { 'Project Manager': 'R', 'Technical Lead': 'C', Operations: 'C', Compliance: 'C', Finance: 'C', Sponsor: 'A' },
};
