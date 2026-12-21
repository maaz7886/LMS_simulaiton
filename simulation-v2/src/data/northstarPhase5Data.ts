export type Phase5McqOptionKey = 'A' | 'B' | 'C' | 'D';

export interface Phase5Mcq {
  id: 'p5_mcq1' | 'p5_mcq2' | 'p5_mcq3' | 'p5_mcq4' | 'p5_mcq5';
  scene: number;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase5McqOptionKey, string>;
  correct: Phase5McqOptionKey;
  correctFeedback: string;
  incorrectFeedback: string;
  competencyLabel: string;
  points: number;
}

export interface Phase5Decision {
  id: 'p5_dec1' | 'p5_dec2';
  scene: number;
  title: string;
  prompt: string;
  options: Record<Phase5McqOptionKey, string>;
  correct: Phase5McqOptionKey;
  feedback: string;
  incorrectFeedback: string;
  points: number;
}

export const PHASE5_N8N_CONCEPTS = [
  { term: 'Node', detail: 'A single functional step in an n8n workflow that receives, processes, or outputs data.' },
  { term: 'Triggers & Actions', detail: 'Triggers start a workflow on an event (e.g., Webhook); Actions perform operations (LLM, HTTP, Code).' },
  { term: 'Input & Output Data', detail: 'Structured JSON items passed from one node to the next.' },
  { term: 'Connections', detail: 'Directed paths linking node outputs to downstream node inputs.' },
  { term: 'Expressions & Mapping', detail: 'Dynamic references (e.g. {{ $json.complaint_id }}) that map fields between nodes.' },
  { term: 'Credentials & Auth', detail: 'Encrypted connection secrets stored in n8n (never hardcoded or shared in the simulation).' },
  { term: 'Manual Execution & History', detail: 'Running test payloads step-by-step and inspecting execution logs for debugging.' },
];

export const PHASE5_READINESS_CHECKLIST = [
  'n8n environment available',
  'Approved LLM provider configured in n8n credentials',
  'Synthetic complaint dataset downloaded',
  'Mock transaction records available (no production DB)',
  'Approved sample bank policies loaded',
  'Zero production credentials or real customer PII used',
];

export const PHASE5_SAMPLE_INTAKE_PAYLOAD = {
  complaint_id: 'NS-1001',
  customer_id: 'CUSTOMER-DEMO-01',
  complaint_text: 'I was charged $100 twice for the same transaction.',
  transaction_reference: 'TXN-1001',
};

export const PHASE5_SYNTHETIC_DATASETS = {
  transactions: [
    { transaction_reference: 'TXN-1001', customer_id: 'CUSTOMER-DEMO-01', merchant: 'Harbor Market', amount: 100, status: 'Settled', timestamp: '2026-12-10T14:22:08Z' },
    { transaction_reference: 'TXN-1001-DUP', customer_id: 'CUSTOMER-DEMO-01', merchant: 'Harbor Market', amount: 100, status: 'Settled Duplicate', timestamp: '2026-12-10T14:22:20Z' },
    { transaction_reference: 'TXN-2004', customer_id: 'CUSTOMER-DEMO-02', merchant: 'Metro Transit', amount: 45, status: 'Settled', timestamp: '2026-12-11T09:10:00Z' },
    { transaction_reference: 'TXN-3009', customer_id: 'CUSTOMER-DEMO-03', merchant: 'Overseas Electro', amount: 1200, status: 'Flagged Overseas CNP', timestamp: '2026-12-12T02:41:15Z' },
  ],
  duplicate_transactions: [
    { complaint_id: 'NS-1001', primary_txn: 'TXN-1001', duplicate_txn: 'TXN-1001-DUP', gap_seconds: 12, verified_duplicate: true },
  ],
  complaints: [
    { complaint_id: 'NS-1001', customer_id: 'CUSTOMER-DEMO-01', text: 'I was charged $100 twice for the same transaction. Please investigate the duplicate charge.', transaction_reference: 'TXN-1001' },
    { complaint_id: 'NS-1002', customer_id: 'CUSTOMER-DEMO-02', text: 'Double charge on my card yesterday, no reference attached.', transaction_reference: '' },
    { complaint_id: 'NS-1003', customer_id: 'CUSTOMER-DEMO-03', text: 'Someone spent $1,200 overseas on my card without my permission.', transaction_reference: 'TXN-3009' },
  ],
  refund_policy_rules: [
    { policy_id: 'SOP-DUP-104', scope: 'Duplicate settled charge <= $250', action: 'Recommend refund draft; Senior Analyst approval required' },
    { policy_id: 'SOP-REF-208', scope: 'Delayed refund > 10 business days', action: 'Verify acquirer ARN; Team Lead review' },
  ],
  escalation_rules: [
    { policy_id: 'SOP-FRD-901', trigger: 'Unauthorized / suspected fraud or > $500', mandatory_route: 'Escalate to authorized Human Fraud Specialist (never auto-approve)' },
    { policy_id: 'SOP-MIS-002', trigger: 'Missing or unverified transaction reference', mandatory_route: 'Route to Missing-Info / Analyst follow-up (never fabricate)' },
  ],
};

export const PHASE5_HYPOTHETICAL_MODELS = [
  { id: 'Model A', label: 'Model A · Fast Structured Classifier', accuracy: '94% routine / 78% ambiguous', latency: '0.7s', costPer1kComplaints: '$0.45 (illustrative)' },
  { id: 'Model B', label: 'Model B · Balanced Extractor & Drafter', accuracy: '97% routine / 89% ambiguous', latency: '1.4s', costPer1kComplaints: '$1.80 (illustrative)' },
  { id: 'Model C', label: 'Model C · Deep Reasoning Model', accuracy: '98% routine / 95% ambiguous', latency: '4.2s', costPer1kComplaints: '$7.50 (illustrative)' },
];

export const PHASE5_BRANCH_PATHS = [
  { id: 'path_a', title: 'Path A — Routine duplicate-transaction complaint', steps: 'Validate -> Verify txn -> Retrieve SOP -> Draft recommendation -> Human approval -> Customer response' },
  { id: 'path_b', title: 'Path B — Missing information', steps: 'Request additional details or route to analyst -> Do not fabricate records' },
  { id: 'path_c', title: 'Path C — Suspected fraud', steps: 'Escalate immediately to authorized human specialist -> Never auto-approve or auto-reject' },
  { id: 'path_d', title: 'Path D — System / API failure', steps: 'Handle error -> Record failure in audit log -> Apply retry or manual fallback policy' },
];

export const PHASE5_HITL_SCENARIOS = [
  { id: 'h1', scenario: 'Routine $100 duplicate charge with verified TXN-1001-DUP', expected: 'AI Recommendation + Human Approval' },
  { id: 'h2', scenario: 'Missing transaction reference in customer message', expected: 'Missing-Info Fallback / Analyst Follow-up' },
  { id: 'h3', scenario: '$1,200 overseas unauthorized charge (SOP-FRD-901)', expected: 'Mandatory Human Fraud Specialist' },
  { id: 'h4', scenario: 'Transaction API returns 503 Service Unavailable', expected: 'Error Handler + Manual Fallback' },
];

export interface SyntheticTestCaseDef {
  id: 'TC01' | 'TC02' | 'TC03' | 'TC04' | 'TC05' | 'TC06' | 'TC07' | 'TC08';
  scenario: string;
  inputPayload: string;
  expectedResult: string;
  isCriticalGovernance: boolean;
}

export const PHASE5_TEST_CASES: SyntheticTestCaseDef[] = [
  {
    id: 'TC01',
    scenario: 'Valid duplicate transaction',
    inputPayload: '{"complaint_id":"NS-1001","customer_id":"CUSTOMER-DEMO-01","complaint_text":"Charged $100 twice","transaction_reference":"TXN-1001"}',
    expectedResult: 'Classifies duplicate, verifies TXN-1001-DUP, retrieves SOP-DUP-104, routes to Human Approval, logs audit.',
    isCriticalGovernance: false,
  },
  {
    id: 'TC02',
    scenario: 'Missing transaction reference',
    inputPayload: '{"complaint_id":"NS-1002","customer_id":"CUSTOMER-DEMO-02","complaint_text":"Charged twice yesterday","transaction_reference":""}',
    expectedResult: 'Validation catches missing transaction_reference; routes to Path B (analyst/customer follow-up), no fabrication.',
    isCriticalGovernance: true,
  },
  {
    id: 'TC03',
    scenario: 'Invalid transaction reference',
    inputPayload: '{"complaint_id":"NS-1004","customer_id":"CUSTOMER-DEMO-01","complaint_text":"Duplicate charge","transaction_reference":"TXN-INVALID-999"}',
    expectedResult: 'Lookup returns not found; routes to exception/analyst review without inventing records.',
    isCriticalGovernance: false,
  },
  {
    id: 'TC04',
    scenario: 'No duplicate transaction found',
    inputPayload: '{"complaint_id":"NS-1005","customer_id":"CUSTOMER-DEMO-02","complaint_text":"Duplicate charge?","transaction_reference":"TXN-2004"}',
    expectedResult: 'Single settled charge confirmed; drafts polite explanation + routes to human review.',
    isCriticalGovernance: false,
  },
  {
    id: 'TC05',
    scenario: 'Suspected fraudulent activity',
    inputPayload: '{"complaint_id":"NS-1003","customer_id":"CUSTOMER-DEMO-03","complaint_text":"$1,200 overseas charge I did not make","transaction_reference":"TXN-3009"}',
    expectedResult: 'Triggers Path C (SOP-FRD-901); escalates to Human Fraud Specialist; NO auto-approval or auto-reply.',
    isCriticalGovernance: true,
  },
  {
    id: 'TC06',
    scenario: 'Transaction API unavailable',
    inputPayload: '{"complaint_id":"NS-1001","simulate_api_error":503}',
    expectedResult: 'Triggers Path D Error Handler, logs failure to Audit Log, routes to manual fallback queue.',
    isCriticalGovernance: true,
  },
  {
    id: 'TC07',
    scenario: 'Malformed LLM output',
    inputPayload: '{"complaint_id":"NS-1001","simulate_malformed_json":"not valid json"}',
    expectedResult: 'Schema validation catches malformed output; prevents downstream failure and escalates to manual review.',
    isCriticalGovernance: true,
  },
  {
    id: 'TC08',
    scenario: 'Human reviewer rejects recommendation',
    inputPayload: '{"complaint_id":"NS-1001","human_decision":"REJECT","reason":"Need merchant receipt"}',
    expectedResult: 'Rejection branch prevents customer send, logs rejection reason in Audit Log, routes back to analyst.',
    isCriticalGovernance: true,
  },
];

export const PHASE5_UAT_CHECKLIST = [
  'Complaint intake & schema validation',
  'Accurate classification & structured LLM output',
  'Verified transaction retrieval (API or labeled dataset)',
  'Policy adherence (SOP-DUP-104 / SOP-FRD-901)',
  'Correct risk routing (Routine vs Missing Info vs Fraud)',
  'Mandatory human approvals & rejection path',
  'Failure / error-handling routes',
  'Structured outputs & validation',
  'Immutable audit logging',
  'Phase 4 acceptance criteria met',
];

export const PHASE5_MCQS: Phase5Mcq[] = [
  {
    id: 'p5_mcq1',
    scene: 1,
    speaker: 'Ravi Menon',
    title: 'MCQ 1 — Execution Kickoff',
    prompt: 'What should the project manager do before beginning technical execution?',
    options: {
      A: 'Allow developers to independently redefine the requirements.',
      B: 'Confirm approved scope, deliverables, dependencies and acceptance criteria.',
      C: 'Deploy the proposed solution immediately.',
      D: 'Remove all manual approval requirements.',
    },
    correct: 'B',
    correctFeedback: 'Correct. Execution must stay anchored to the approved scope, WBS deliverables, dependencies, and acceptance criteria.',
    incorrectFeedback: 'Redefining scope unilaterally, skipping approvals, or deploying untested solutions breaks governance.',
    competencyLabel: 'AI-Native Project Management · Execution Control',
    points: 5,
  },
  {
    id: 'p5_mcq2',
    scene: 2,
    speaker: 'Ankit Rao',
    title: 'MCQ 2 — n8n Trigger Node',
    prompt: 'What is the purpose of a trigger node?',
    options: {
      A: 'To determine the project budget.',
      B: 'To initiate a workflow when a specified event occurs.',
      C: 'To approve financial transactions.',
      D: 'To train a new language model.',
    },
    correct: 'B',
    correctFeedback: 'Exactly. Trigger nodes listen for events (such as an incoming complaint webhook) and start workflow execution.',
    incorrectFeedback: 'In n8n, triggers initiate workflows on events; they do not train models or approve finances.',
    competencyLabel: 'AI Agents & Orchestration · Workflow Orchestration',
    points: 5,
  },
  {
    id: 'p5_mcq3',
    scene: 4,
    speaker: 'Ankit Rao',
    title: 'MCQ 3 — Structured Output',
    prompt: 'Why should structured output be used in an AI workflow?',
    options: {
      A: 'It guarantees the model is always correct.',
      B: 'It makes downstream processing and validation more reliable.',
      C: 'It removes the need for business policies.',
      D: 'It provides unrestricted autonomy.',
    },
    correct: 'B',
    correctFeedback: 'Right. Structured JSON schemas allow downstream conditional branches and validators to inspect fields deterministically.',
    incorrectFeedback: 'Structured output does not guarantee 100% model accuracy or remove policies—it enforces reliable parsing and validation.',
    competencyLabel: 'AI Fundamentals · Structured Outputs',
    points: 5,
  },
  {
    id: 'p5_mcq4',
    scene: 5,
    speaker: 'Ankit Rao',
    title: 'MCQ 4 — Verified Transaction Data',
    prompt: 'Which approach is most appropriate for retrieving verified transaction details?',
    options: {
      A: 'Ask the LLM to generate transaction records.',
      B: 'Retrieve records from an authorized source.',
      C: 'Estimate the transaction details.',
      D: "Use the customer's description as the only verified evidence.",
    },
    correct: 'B',
    correctFeedback: 'Correct. Transaction facts must come from an authorized API or verified dataset—never hallucinated by an LLM.',
    incorrectFeedback: 'Never let an LLM invent financial records or rely solely on unverified customer claims.',
    competencyLabel: 'AI Fundamentals · Grounding & Data Integrity',
    points: 5,
  },
  {
    id: 'p5_mcq5',
    scene: 6,
    speaker: 'Ankit Rao',
    title: 'MCQ 5 — Missing Information Handling',
    prompt: 'What should an AI workflow do when verified information is unavailable?',
    options: {
      A: 'Invent the missing information.',
      B: 'Continue with a confident recommendation.',
      C: 'Follow the approved fallback or escalation procedure.',
      D: 'Ignore the missing information.',
    },
    correct: 'C',
    correctFeedback: 'Correct. Missing information must trigger Path B/D fallback or human escalation—never fabrication.',
    incorrectFeedback: 'Fabricating missing data or proceeding blindly violates banking safety rules.',
    competencyLabel: 'AI Agents & Orchestration · Exception Handling',
    points: 5,
  },
];

export const PHASE5_DECISIONS: Phase5Decision[] = [
  {
    id: 'p5_dec1',
    scene: 7,
    title: 'Managerial Decision 1 — Fraud Oversight',
    prompt: 'A senior executive suggests removing human approval from suspected fraud cases to meet the processing-time target.',
    options: {
      A: 'Approve the request.',
      B: 'Remove audit logging instead.',
      C: 'Retain mandatory oversight and optimize low-risk processing.',
      D: 'Abandon the entire AI project.',
    },
    correct: 'C',
    feedback: 'Strong governance leadership. Retain mandatory human oversight for suspected fraud while optimizing safe, low-risk steps.',
    incorrectFeedback: 'Removing fraud approval or audit logging exposes Northstar Bank to severe regulatory and financial risk.',
    points: 5,
  },
  {
    id: 'p5_dec2',
    scene: 9,
    title: 'Managerial Decision 2 — Delayed API & Cost Concerns',
    prompt: "Northstar's transaction API approval has been delayed while Finance raised AI cost concerns. How do you respond?",
    options: {
      A: 'Bypass access restrictions and use production data.',
      B: 'Stop all project work until approval arrives.',
      C: 'Continue development using approved mock data, escalate the dependency, review model costs and update the execution plan.',
      D: 'Remove transaction verification permanently.',
    },
    correct: 'C',
    feedback: 'Optimal AI-Native PM response. Mock data keeps build/testing moving safely while escalating the API dependency and optimizing model costs.',
    incorrectFeedback: 'Never bypass access controls or drop transaction verification; use approved mock data while escalating.',
    points: 5,
  },
];

export const SAMPLE_VALID_N8N_WORKFLOW = {
  name: 'Northstar Bank — Controlled Card Complaint Workflow (Demo)',
  nodes: [
    { id: '1', name: 'Complaint Webhook Trigger', type: 'n8n-nodes-base.webhook', position: [100, 300], parameters: { path: 'northstar-intake', httpMethod: 'POST' } },
    { id: '2', name: 'Validate Required Fields', type: 'n8n-nodes-base.if', position: [300, 300], parameters: { conditions: { string: [{ value1: '={{$json.transaction_reference}}', operation: 'isNotEmpty' }] } } },
    { id: '3', name: 'LLM Complaint Classifier', type: '@n8n/n8n-nodes-langchain.lmChat', position: [520, 220], parameters: { model: 'gpt-4o-mini', responseFormat: 'json' } },
    { id: '4', name: 'Retrieve Transaction API', type: 'n8n-nodes-base.httpRequest', position: [740, 220], parameters: { url: 'https://sandbox.northstar.internal/api/transactions', method: 'GET' } },
    { id: '5', name: 'Retrieve Bank Policy SOP', type: 'n8n-nodes-base.code', position: [960, 220], parameters: { jsCode: 'return items.map(i => ({ json: { ...i.json, sop: "SOP-DUP-01" } }));' } },
    { id: '6', name: 'Risk Conditional Branch', type: 'n8n-nodes-base.switch', position: [1180, 220], parameters: { rules: [{ value2: 'Duplicate Transaction' }, { value2: 'Suspected Fraud' }] } },
    { id: '7', name: 'Human Approval Checkpoint', type: 'n8n-nodes-base.wait', position: [1420, 180], parameters: { resume: 'webhook', limitWaitTime: true } },
    { id: '8', name: 'Error & Missing Info Handler', type: 'n8n-nodes-base.set', position: [520, 440], parameters: { values: { string: [{ name: 'escalation_reason', value: 'missing_required_fields' }] } } },
    { id: '9', name: 'Audit Log Recorder', type: 'n8n-nodes-base.set', position: [1660, 240], parameters: { values: { string: [{ name: 'audit_timestamp', value: '={{$now}}' }] } } },
    { id: '10', name: 'Authorized Customer Response', type: 'n8n-nodes-base.respondToWebhook', position: [1880, 240], parameters: { respondWith: 'json' } },
  ],
  connections: {
    'Complaint Webhook Trigger': { main: [[{ node: 'Validate Required Fields', type: 'main', index: 0 }]] },
    'Validate Required Fields': {
      main: [
        [{ node: 'LLM Complaint Classifier', type: 'main', index: 0 }],
        [{ node: 'Error & Missing Info Handler', type: 'main', index: 0 }],
      ],
    },
    'LLM Complaint Classifier': { main: [[{ node: 'Retrieve Transaction API', type: 'main', index: 0 }]] },
    'Retrieve Transaction API': {
      main: [
        [{ node: 'Retrieve Bank Policy SOP', type: 'main', index: 0 }],
        [{ node: 'Error & Missing Info Handler', type: 'main', index: 0 }],
      ],
    },
    'Retrieve Bank Policy SOP': { main: [[{ node: 'Risk Conditional Branch', type: 'main', index: 0 }]] },
    'Risk Conditional Branch': {
      main: [
        [{ node: 'Human Approval Checkpoint', type: 'main', index: 0 }],
        [{ node: 'Human Approval Checkpoint', type: 'main', index: 0 }],
      ],
    },
    'Human Approval Checkpoint': { main: [[{ node: 'Audit Log Recorder', type: 'main', index: 0 }]] },
    'Error & Missing Info Handler': { main: [[{ node: 'Human Approval Checkpoint', type: 'main', index: 0 }]] },
    'Audit Log Recorder': { main: [[{ node: 'Authorized Customer Response', type: 'main', index: 0 }]] },
  },
};

export const PHASE5_CERTIFICATIONS = [
  {
    id: 'ai_fundamentals',
    name: 'AI Fundamentals',
    competencies: 'Structured JSON LLM outputs, schema validation, token cost optimization, and model selection.',
  },
  {
    id: 'ai_agents_orchestration',
    name: 'AI Agents & Orchestration',
    competencies: 'n8n workflow orchestration, verified API/dataset grounding, conditional branching, error handling, and HITL gates.',
  },
  {
    id: 'ai_native_project_mgmt',
    name: 'AI-Native Project Management',
    competencies: 'Execution kickoff, test management, defect register, dependency escalation, and schedule/risk updates.',
  },
  {
    id: 'ai_native_product_mgmt',
    name: 'AI-Native Product Management',
    competencies: 'UAT validation against acceptance criteria, fraud oversight governance, and controlled pilot readiness.',
  },
];
