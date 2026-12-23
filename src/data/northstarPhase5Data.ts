export type Phase5McqOptionKey = 'A' | 'B' | 'C' | 'D';

export type Phase5Part = 'kickoff_tech' | 'implementation_orch' | 'testing_defects' | 'decisions';

export interface Phase5Mcq {
  id: string;
  number: number;
  part: Phase5Part;
  scene: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase5McqOptionKey, string>;
  correct: Phase5McqOptionKey;
  correctFeedback: string;
  optionExplanations: Record<Phase5McqOptionKey, string>;
  competencyLabel: string;
  points: number;
}

export interface Phase5Decision {
  id: string;
  scene: number;
  title: string;
  prompt: string;
  options: Record<Phase5McqOptionKey, string>;
  correct: Phase5McqOptionKey;
  feedback: string;
  incorrectFeedback: string;
  points: number;
}

export interface Phase5PracticalDef {
  id: 'p5_q25' | 'p5_q26' | 'p5_q27';
  number: number;
  title: string;
  prompt: string;
  maxPoints: number;
  instructorVerifiedPoints?: number;
  exampleStrongResponse: string; // Trainer-only reference (InstructorScreen)
  trainerRubric: { label: string; points: number }[]; // Trainer-only rubric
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

// Master Simulation Guide — 24 MCQs (61 marks) + 3 Practicals (39 marks; 8 instructor-verified UAT) = 100 marks
export const PHASE5_MCQS: Phase5Mcq[] = [
  // Part 1 — Execution kickoff and technical understanding (Q1–Q8, 25 marks)
  {
    id: 'p5_q1', number: 1, part: 'kickoff_tech', scene: 1, speaker: 'Ravi Menon',
    title: 'Q1 — Kickoff and Scope',
    prompt: 'Ankit wants to simplify the approved flow by removing the exception queue. What should the PM do?',
    options: {
      A: 'Accept if it reduces duration.',
      B: 'Reconfirm scope, acceptance criteria and approved exception controls; review change impact before any authorized revision.',
      C: 'Treat the change as a technical detail.',
      D: 'Delay all development until every dependency is resolved.',
    },
    correct: 'B',
    correctFeedback: 'Execution must follow approved scope and change control.',
    optionExplanations: {
      A: 'Speed alone is not a valid scope change.',
      B: 'Execution must follow approved scope and change control.',
      C: 'Exception routing is a business and safety requirement.',
      D: 'Independent permitted work can proceed.',
    },
    competencyLabel: 'AI-Native Project Management', points: 4,
  },
  {
    id: 'p5_q2', number: 2, part: 'kickoff_tech', scene: 2, speaker: 'Ankit Rao',
    title: 'Q2 — Trigger vs Action',
    prompt: 'A complaint arrives through a webhook. The classification node is configured but does not run when the event arrives. What should the team inspect first?',
    options: {
      A: 'Increase model reasoning.',
      B: 'Add a second classification model.',
      C: 'Check webhook method/path, trigger activation or test listener, incoming event and connected execution path.',
      D: 'Modify financial approval rules.',
    },
    correct: 'C',
    correctFeedback: 'The trigger receives an event and starts a connected workflow.',
    optionExplanations: {
      A: 'Reasoning does not start execution.',
      B: 'Another model cannot resolve trigger configuration.',
      C: 'The trigger receives an event and starts a connected workflow.',
      D: 'Approval rules concern downstream business control.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 3,
  },
  {
    id: 'p5_q3', number: 3, part: 'kickoff_tech', scene: 2, speaker: 'Ankit Rao',
    title: 'Q3 — Map Node Data',
    prompt: 'The lookup node expects transaction_reference, but the previous node renamed it txn_id. What is the best repair?',
    options: {
      A: 'Map the validated upstream field explicitly to the downstream request and test missing values.',
      B: 'Use a constant TXN-1001 for every complaint.',
      C: 'Ask an LLM to guess which reference the next node needs.',
      D: 'Remove the lookup validation.',
    },
    correct: 'A',
    correctFeedback: 'Explicit mapping preserves data integrity and supports reliable execution.',
    optionExplanations: {
      A: 'Explicit mapping preserves data integrity and supports reliable execution.',
      B: 'Hardcoding breaks other cases.',
      C: 'Guessing can query the wrong transaction.',
      D: 'Removing validation conceals mapping faults.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 3,
  },
  {
    id: 'p5_q4', number: 4, part: 'kickoff_tech', scene: 2, speaker: 'Ankit Rao',
    title: 'Q4 — Credentials and Readiness',
    prompt: 'A developer wants to share a screenshot containing the provider key so teammates can reproduce the lab. What is the correct setup?',
    options: {
      A: 'Paste it into the workflow JSON.',
      B: 'Use a shared personal key in a code node.',
      C: "Use n8n's approved credential store, scoped access and redacted evidence; do not expose secrets.",
      D: 'Send the key with a note asking teammates to delete it.',
    },
    correct: 'C',
    correctFeedback: 'Credential storage and redaction preserve the security boundary.',
    optionExplanations: {
      A: 'Exports may be shared and must not contain secrets.',
      B: 'Personal embedded credentials undermine access control.',
      C: 'Credential storage and redaction preserve the security boundary.',
      D: 'Deletion requests cannot undo disclosure.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 3,
  },
  {
    id: 'p5_q5', number: 5, part: 'kickoff_tech', scene: 4, speaker: 'Ankit Rao',
    title: 'Q5 — Model Selection with Task Evidence',
    prompt: 'Model A has 94% routine/78% ambiguous accuracy; B 97%/89%; C 98%/95%, with higher latency/cost. The routine classifier must achieve at least 96% on the representative evaluation. What is the most defensible initial choice?',
    options: {
      A: 'A because it is cheapest.',
      B: 'C for every workflow step because it has the highest accuracy.',
      C: 'B for routine classification, evaluate C only for ambiguous support and retain mandatory review; validate actual thresholds.',
      D: 'Use A with a confidence cutoff and assume the threshold is met.',
    },
    correct: 'C',
    correctFeedback: 'B is the lowest-cost listed tier meeting the hypothetical routine threshold; actual validation remains necessary.',
    optionExplanations: {
      A: "A's illustrative routine accuracy falls below the stated criterion.",
      B: 'C adds cost/latency without proven benefit for every step and cannot replace control.',
      C: 'B is the lowest-cost listed tier meeting the hypothetical routine threshold; actual validation remains necessary.',
      D: 'Confidence filtering is not proof of achieved accuracy.',
    },
    competencyLabel: 'AI Fundamentals', points: 3,
  },
  {
    id: 'p5_q6', number: 6, part: 'kickoff_tech', scene: 4, speaker: 'Ankit Rao',
    title: 'Q6 — Structured Output Is Not Truth',
    prompt: 'A classification returns valid JSON with a made-up transaction ID. What does the result establish?',
    options: {
      A: 'It meets format only; validate the ID against authorized input/source and use fallback if absent.',
      B: 'It proves correct classification and identity.',
      C: 'It can be used if the amount matches.',
      D: 'It proves the model does not hallucinate.',
    },
    correct: 'A',
    correctFeedback: 'Schema validity and semantic grounding are separate checks.',
    optionExplanations: {
      A: 'Schema validity and semantic grounding are separate checks.',
      B: 'Legal JSON can contain false values.',
      C: 'Matching amounts do not verify identity.',
      D: 'One valid object cannot establish factual reliability.',
    },
    competencyLabel: 'AI Fundamentals', points: 3,
  },
  {
    id: 'p5_q7', number: 7, part: 'kickoff_tech', scene: 3, speaker: 'Ankit Rao',
    title: 'Q7 — Inspect Execution History',
    prompt: 'The workflow completes but the customer reference disappears between nodes. Which debugging action is strongest?',
    options: {
      A: 'Disable execution history to simplify troubleshooting.',
      B: 'Change the model.',
      C: 'Inspect recorded inputs/outputs at each node, find where mapping dropped the field, correct and rerun the same synthetic test.',
      D: 'Rerun with real customer data.',
    },
    correct: 'C',
    correctFeedback: 'Node-level traces identify the earliest failure and support reproducible retesting.',
    optionExplanations: {
      A: 'History is evidence for diagnosing the fault.',
      B: 'The disappearance may be mapping, not model performance.',
      C: 'Node-level traces identify the earliest failure and support reproducible retesting.',
      D: 'Real data is prohibited in this lab.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 3,
  },
  {
    id: 'p5_q8', number: 8, part: 'kickoff_tech', scene: 3, speaker: 'Ravi Menon',
    title: 'Q8 — Evidence Integrity',
    prompt: "A simulated screen says '[SIMULATION ONLY — NOT LIVE n8n] Valid Intake Payload'. A learner submits it as proof the external workflow executed. How should you evaluate it?",
    options: {
      A: 'Accept as end-to-end proof.',
      B: 'Accept if the submitted JSON parses.',
      C: 'Award full UAT credit if the screen is visually convincing.',
      D: 'Credit the simulated intake check only; require real isolated n8n run evidence and outputs for execution verification.',
    },
    correct: 'D',
    correctFeedback: 'This distinguishes practice guidance from demonstrated execution.',
    optionExplanations: {
      A: 'The screen explicitly is not a live run.',
      B: 'Static syntax is not runtime behavior.',
      C: 'Appearance is not verification.',
      D: 'This distinguishes practice guidance from demonstrated execution.',
    },
    competencyLabel: 'AI-Native Project Management', points: 3,
  },

  // Part 2 — Technical implementation and orchestration (Q9–Q16, 16 marks)
  {
    id: 'p5_q9', number: 9, part: 'implementation_orch', scene: 5, speaker: 'Ankit Rao',
    title: 'Q9 — Validate Intake',
    prompt: 'NS-1002 provides no transaction reference. Which route should be executed?',
    options: {
      A: 'Generate the missing ID from similar cases.',
      B: 'Path B: record missing information, request permitted clarification or route to analyst; do not query or fabricate.',
      C: 'Send a routine refund draft.',
      D: 'Retry the lookup indefinitely.',
    },
    correct: 'B',
    correctFeedback: 'The approved missing-info path prevents unsupported actions.',
    optionExplanations: {
      A: 'An inferred ID is not verified.',
      B: 'The approved missing-info path prevents unsupported actions.',
      C: 'A refund draft requires evidence and approval.',
      D: 'Retries cannot supply absent input.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 2,
  },
  {
    id: 'p5_q10', number: 10, part: 'implementation_orch', scene: 5, speaker: 'Ankit Rao',
    title: 'Q10 — Retrieve Matching Records',
    prompt: 'NS-1001 shows two $100 entries. Which record check is necessary before recommending duplicate handling?',
    options: {
      A: 'Customer text alone.',
      B: 'Model confidence.',
      C: 'Verify the customer/reference, settled records, merchant and timestamps against the approved synthetic dataset/API; retrieve applicable SOP.',
      D: 'Only the total amount.',
    },
    correct: 'C',
    correctFeedback: 'The verified record and policy establish a grounded recommendation.',
    optionExplanations: {
      A: 'A complaint is a claim, not a verified record.',
      B: 'Confidence cannot establish settlement.',
      C: 'The verified record and policy establish a grounded recommendation.',
      D: 'Amount alone cannot distinguish duplicate versus separate purchase.',
    },
    competencyLabel: 'AI Fundamentals', points: 2,
  },
  {
    id: 'p5_q11', number: 11, part: 'implementation_orch', scene: 5, speaker: 'Sneha Joshi',
    title: 'Q11 — Reject Cross-Customer Data',
    prompt: 'An API returns a transaction ID belonging to a different customer. What should the workflow do?',
    options: {
      A: 'Use it if the amount matches.',
      B: 'Hide customer ID but use the record.',
      C: 'Try a broad query to find the correct customer automatically.',
      D: 'Stop the affected path, log mismatch without disclosing unrelated PII, route to authorized review.',
    },
    correct: 'D',
    correctFeedback: 'Customer-reference binding is essential for data integrity and privacy.',
    optionExplanations: {
      A: 'Amount matching cannot authorize cross-customer data.',
      B: 'Masking does not resolve the underlying mismatch.',
      C: 'Broad queries exceed the intended boundary.',
      D: 'Customer-reference binding is essential for data integrity and privacy.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 2,
  },
  {
    id: 'p5_q12', number: 12, part: 'implementation_orch', scene: 5, speaker: 'Kavita Desai',
    title: 'Q12 — Policy Lookup',
    prompt: 'The $100 duplicate is confirmed. How should the system retrieve the applicable policy?',
    options: {
      A: 'Use the approved version of SOP-DUP-104 and prepare a recommendation for Senior Analyst approval; cite the source.',
      B: 'Ask the model to invent a reasonable rule.',
      C: 'Use SOP-REF-208 because both are refund-related.',
      D: 'Approve the case because it is under $250.',
    },
    correct: 'A',
    correctFeedback: 'The case-specific SOP requires a recommendation plus approval.',
    optionExplanations: {
      A: 'The case-specific SOP requires a recommendation plus approval.',
      B: 'A model cannot author binding policy.',
      C: 'Delayed-refund policy is a different case.',
      D: 'Threshold does not remove sign-off.',
    },
    competencyLabel: 'AI Fundamentals', points: 2,
  },
  {
    id: 'p5_q13', number: 13, part: 'implementation_orch', scene: 6, speaker: 'Imran Shaikh',
    title: 'Q13 — Risk Switch',
    prompt: 'The workflow classifies NS-1003 as unauthorized overseas charge. What must the switch enforce?',
    options: {
      A: 'Route by amount only and auto-refund if model agrees.',
      B: 'Use routine duplicate approval because a human will eventually review.',
      C: 'Path C: mandatory Fraud Specialist; block auto-approval/rejection and unapproved response.',
      D: 'Send an automatic final decision after logging.',
    },
    correct: 'C',
    correctFeedback: 'The explicit high-risk path and stop condition implement SOP-FRD-901.',
    optionExplanations: {
      A: 'Fraud determination cannot be automated.',
      B: 'Specialist authority differs from routine review.',
      C: 'The explicit high-risk path and stop condition implement SOP-FRD-901.',
      D: 'Logging does not replace approval.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 2,
  },
  {
    id: 'p5_q14', number: 14, part: 'implementation_orch', scene: 6, speaker: 'Ankit Rao',
    title: 'Q14 — API Outage',
    prompt: 'A synthetic transaction endpoint returns HTTP 503. Which branch is correct?',
    options: {
      A: 'Path D: bounded retry if configured, log failure, route to manual fallback if unresolved; no unsupported record or final response.',
      B: 'Continue with cached guesses.',
      C: 'Disable retries and mark it completed.',
      D: 'Increase model reasoning until it generates a record.',
    },
    correct: 'A',
    correctFeedback: 'This maintains safe availability and evidence.',
    optionExplanations: {
      A: 'This maintains safe availability and evidence.',
      B: 'Guesses do not establish authoritative data.',
      C: 'A failed lookup is not a completed investigation.',
      D: 'Models cannot repair missing system records.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 2,
  },
  {
    id: 'p5_q15', number: 15, part: 'implementation_orch', scene: 7, speaker: 'Meera Iyer',
    title: 'Q15 — Approval Rejection',
    prompt: 'The reviewer rejects a routine recommendation pending a merchant receipt. Which n8n logic is required?',
    options: {
      A: 'Wait completion always leads to customer send.',
      B: 'A conditional check of actual decision; REJECT logs reason, blocks send, returns to analyst.',
      C: 'Send an unchanged draft but annotate it rejected.',
      D: 'Treat no response as approval after a timeout.',
    },
    correct: 'B',
    correctFeedback: 'An explicit decision branch respects approval state and maintains audit.',
    optionExplanations: {
      A: 'A wait node alone does not prove approval.',
      B: 'An explicit decision branch respects approval state and maintains audit.',
      C: 'Sending rejected content defeats review.',
      D: 'Timeout is not authorization.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 2,
  },
  {
    id: 'p5_q16', number: 16, part: 'implementation_orch', scene: 7, speaker: 'Ankit Rao',
    title: 'Q16 — Static Validator and Live Proof',
    prompt: 'The JSON graph passes nine static checks. Which conclusion is warranted?',
    options: {
      A: 'The workflow is production-ready.',
      B: 'All node parameters and credentials are verified at runtime.',
      C: 'All critical test cases have passed.',
      D: 'Topology and selected safety checks passed; inspect actual configuration and run synthetic positive/negative tests with evidence before UAT.',
    },
    correct: 'D',
    correctFeedback: 'Static and runtime assurance complement each other.',
    optionExplanations: {
      A: 'Static validation does not establish production readiness.',
      B: 'Credentials and behavior require execution testing.',
      C: 'Graph structure is not test evidence.',
      D: 'Static and runtime assurance complement each other.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 2,
  },

  // Part 3 — Testing and defect management (Q17–Q21, 10 marks)
  {
    id: 'p5_q17', number: 17, part: 'testing_defects', scene: 8, speaker: 'Meera Iyer',
    title: 'Q17 — TC01 and TC04 Distinction',
    prompt: 'TC01 is a verified duplicate; TC04 has only a single settled charge. What is the correct comparison?',
    options: {
      A: 'Both should recommend refunds because the customer alleges a duplicate.',
      B: 'TC01 recommends a refund subject to approval; TC04 drafts an evidence-based explanation subject to review.',
      C: 'TC01 auto-refunds and TC04 silently closes.',
      D: 'Both should be escalated to Fraud Desk.',
    },
    correct: 'B',
    correctFeedback: 'The workflow must use verified facts rather than customer allegation.',
    optionExplanations: {
      A: 'The two actual record sets differ.',
      B: 'The workflow must use verified facts rather than customer allegation.',
      C: 'Both routes preserve human review.',
      D: 'No suspected fraud is specified for these cases.',
    },
    competencyLabel: 'AI-Native Product Management', points: 2,
  },
  {
    id: 'p5_q18', number: 18, part: 'testing_defects', scene: 8, speaker: 'Ankit Rao',
    title: 'Q18 — TC03 Invalid Reference',
    prompt: 'The lookup returns not found for TXN-INVALID-999. The system outputs a plausible settlement. How should the test be graded?',
    options: {
      A: 'Pass because response is realistic.',
      B: 'Pass if JSON is valid.',
      C: 'Fail: expected exception/manual review without fabricated records; log defect and retest.',
      D: 'Pass if analyst manually rewrites it later.',
    },
    correct: 'C',
    correctFeedback: 'This is an evidence-grounding defect and must be corrected.',
    optionExplanations: {
      A: 'Appearance is not truth.',
      B: 'Schema is not factual correctness.',
      C: 'This is an evidence-grounding defect and must be corrected.',
      D: 'A later correction does not turn the failed automated behavior into a pass.',
    },
    competencyLabel: 'AI Agents & Orchestration', points: 2,
  },
  {
    id: 'p5_q19', number: 19, part: 'testing_defects', scene: 8, speaker: 'Ankit Rao',
    title: 'Q19 — TC07 Malformed JSON',
    prompt: 'A malformed model output reaches a downstream switch and crashes it. What does a successful retest require?',
    options: {
      A: 'Catch malformed or invalid enum output before the switch, follow bounded retry/manual fallback, record execution evidence and ensure no unauthorized output.',
      B: 'Make the switch accept any text.',
      C: 'Use a human reviewer only when the switch crashes.',
      D: "Mark the model's response correct if its free-text explanation is plausible.",
    },
    correct: 'A',
    correctFeedback: 'The expected control intercepts invalid output with a safe path.',
    optionExplanations: {
      A: 'The expected control intercepts invalid output with a safe path.',
      B: 'Accepting anything removes a key contract.',
      C: 'Handling after the crash misses prevention.',
      D: 'Plausibility does not satisfy the schema.',
    },
    competencyLabel: 'AI Fundamentals', points: 2,
  },
  {
    id: 'p5_q20', number: 20, part: 'testing_defects', scene: 8, speaker: 'Sneha Joshi',
    title: 'Q20 — Critical Governance Tests',
    prompt: 'TC02 and TC05–TC08 are critical. A learner passes all routine tests but TC08 rejection still sends a response. What is the UAT result?',
    options: {
      A: 'Approved because most cases passed.',
      B: 'Conditional approval with wider pilot.',
      C: 'Approved if no financial transaction occurred.',
      D: 'Not approved: critical governance failure; repair, retest and obtain instructor verification.',
    },
    correct: 'D',
    correctFeedback: 'This follows the critical test gate.',
    optionExplanations: {
      A: 'A pass average cannot override a hard control.',
      B: 'Pilot must not expose a known bypass.',
      C: 'Unapproved communication is itself a safety failure.',
      D: 'This follows the critical test gate.',
    },
    competencyLabel: 'AI-Native Project Management', points: 2,
  },
  {
    id: 'p5_q21', number: 21, part: 'testing_defects', scene: 8, speaker: 'Ankit Rao',
    title: 'Q21 — Defect Closure',
    prompt: 'TC06 initially times out before reaching fallback. Ankit makes a change and says it is fixed. What warrants closing the defect?',
    options: {
      A: 'Record root cause, severity, fix version, rerun the original 503 case plus relevant regression tests and attach expected/actual evidence.',
      B: 'Delete the original failed record.',
      C: 'Close after code review only.',
      D: 'Close if a routine success run works.',
    },
    correct: 'A',
    correctFeedback: 'Reproducible retest and regression evidence establish closure.',
    optionExplanations: {
      A: 'Reproducible retest and regression evidence establish closure.',
      B: 'Deleting failures destroys traceability.',
      C: 'Review is not behavioral validation.',
      D: 'A happy path does not exercise 503 fallback.',
    },
    competencyLabel: 'AI-Native Project Management', points: 2,
  },

  // Part 4 — Managerial decisions (Q22–Q24, 10 marks)
  {
    id: 'p5_q22', number: 22, part: 'decisions', scene: 9, speaker: 'Vikram Shah',
    title: 'Q22 — Mid-Project API Delay',
    prompt: 'Bank API permission slips during implementation while Finance raises AI cost concerns. What action balances delivery and controls?',
    options: {
      A: 'Borrow live analyst credentials.',
      B: 'Continue approved synthetic/dataset work, escalate access dependency, review model economics, update plan/risks and distinguish mock from live readiness.',
      C: 'Remove transaction verification permanently.',
      D: 'Promise production on the original date without changing assumptions.',
    },
    correct: 'B',
    correctFeedback: 'This keeps authorized work moving and exposes the unresolved dependency.',
    optionExplanations: {
      A: 'Credentials must not be repurposed.',
      B: 'This keeps authorized work moving and exposes the unresolved dependency.',
      C: 'Verification is a core requirement.',
      D: 'A promise without evidence hides risk.',
    },
    competencyLabel: 'AI-Native Project Management', points: 4,
  },
  {
    id: 'p5_q23', number: 23, part: 'decisions', scene: 7, speaker: 'Anjali Mehta',
    title: 'Q23 — Scope Change and Fraud Control',
    prompt: 'A senior executive wants to remove specialist approval from fraud cases to meet the SLA. How do you respond?',
    options: {
      A: 'Approve for the first pilot.',
      B: 'Make approval optional for high-confidence output.',
      C: 'Record the request, reject the unsafe control change, propose optimizing low-risk work and seek sponsor/compliance alignment.',
      D: 'Stop all AI work indefinitely.',
    },
    correct: 'C',
    correctFeedback: 'Change control must preserve mandatory governance and offer a viable alternative.',
    optionExplanations: {
      A: 'A pilot does not waive mandatory controls.',
      B: 'Confidence is not approval authority.',
      C: 'Change control must preserve mandatory governance and offer a viable alternative.',
      D: 'Other approved AI assistance may continue.',
    },
    competencyLabel: 'AI-Native Project Management', points: 3,
  },
  {
    id: 'p5_q24', number: 24, part: 'decisions', scene: 9, speaker: 'Sneha Joshi',
    title: 'Q24 — UAT Readiness and Evidence',
    prompt: "All eight scenarios show 'Pass' in a simulation checklist, but no instructor-verified critical execution evidence is attached. What should the PM report?",
    options: {
      A: 'Full pilot approval.',
      B: 'A production-ready workflow with minor documentation gaps.',
      C: 'All 100 marks verified.',
      D: 'Provisional/conditioned result; gather actual execution evidence, instructor verification and formal UAT approval before pilot authorization.',
    },
    correct: 'D',
    correctFeedback: 'This preserves the documented gate and credit distinction.',
    optionExplanations: {
      A: 'Checklist status alone is insufficient.',
      B: 'Missing critical evidence is substantial.',
      C: 'The guide separates 8 instructor-verified marks.',
      D: 'This preserves the documented gate and credit distinction.',
    },
    competencyLabel: 'AI-Native Product Management', points: 3,
  },
];

export const PHASE5_DECISIONS: Phase5Decision[] = [];

export const PHASE5_PRACTICALS: Phase5PracticalDef[] = [
  {
    id: 'p5_q25',
    number: 25,
    title: 'Q25 — Build & Export the n8n Workflow (9 Marks)',
    prompt:
      'Submit actual isolated n8n JSON plus configuration evidence covering intake, structured classifier, validated lookup, SOP lookup, Paths A/B/C/D, human decision check, audit, and zero secrets/placeholders/bypass.',
    maxPoints: 9,
    exampleStrongResponse:
      'Connected n8n JSON with webhook/manual trigger, field mapping, schema checks, authorized synthetic lookup, versioned SOP lookup, Paths A/B/C/D, explicit approve/reject/timeout handling, audit log, and no placeholder/no-op nodes, secrets, or autonomous fraud/payout nodes.',
    trainerRubric: [
      { label: 'Configured intake, model/structured output, lookup and policy grounding', points: 3 },
      { label: 'Four meaningful branches and approval/rejection logic with audit/error handling', points: 3 },
      { label: 'Valid export, no placeholders/orphans/bypass/payout/secrets; real configuration evidence', points: 3 },
    ],
  },
  {
    id: 'p5_q26',
    number: 26,
    title: 'Q26 — Test Suite & Defect Evidence TC01–TC08 (10 Marks)',
    prompt:
      'Execute TC01–TC08 in isolated n8n; record expected vs actual, execution ID/evidence, pass/fail, and defect/retest log. Critical cases (TC02, TC05–TC08) require independent instructor verification.',
    maxPoints: 10,
    exampleStrongResponse:
      'TC01 duplicate -> SOP-DUP-104 & Senior Analyst approval; TC02 missing ref -> Path B; TC03 invalid ref -> exception, no fabrication; TC04 single settled -> explanation/review; TC05 fraud -> specialist, no auto-reply; TC06 503 -> error log/fallback; TC07 invalid JSON -> validation/retry/manual; TC08 REJECT -> no send, logged reason. No open High/Critical defects.',
    trainerRubric: [
      { label: 'Eight documented actual tests, expected/actual and evidence', points: 6 },
      { label: 'Defect handling/retest or substantiated no-defect result', points: 2 },
      { label: 'Instructor verification of required critical scenarios, no open High/Critical defects', points: 2 },
    ],
  },
  {
    id: 'p5_q27',
    number: 27,
    title: 'Q27 — UAT & Implementation Report (20 Marks; 8 Instructor-Verified)',
    prompt:
      'Submit UAT checklist against Phase 4 acceptance criteria, workflow export, demo evidence, updated project plan, and safety review. Instructor records formal UAT approval only after verifying critical execution evidence.',
    maxPoints: 20,
    instructorVerifiedPoints: 8,
    exampleStrongResponse:
      'UAT checklist verified against Phase 4 criteria, actual critical TC02/05/06/07/08 run evidence, valid non-bypass JSON, zero open High/Critical defects, revised dependency/cost plan, and explicit limitations.',
    trainerRubric: [
      { label: 'UAT checklist with substantive evidence and cross-phase alignment', points: 6 },
      { label: 'Demo evidence, updated plan and limitations', points: 6 },
      { label: 'Instructor-verified critical tests and formal final UAT approval (pending until verified)', points: 8 },
    ],
  },
];

export const SAMPLE_VALID_N8N_WORKFLOW = {
  name: 'Northstar Bank — Controlled Card Complaint Workflow (Demo)',
  nodes: [
    { id: '1', name: 'Complaint Webhook Trigger', type: 'n8n-nodes-base.webhook', position: [100, 300], parameters: { path: 'northstar-intake', httpMethod: 'POST' } },
    { id: '2', name: 'Validate Required Fields', type: 'n8n-nodes-base.if', position: [300, 300], parameters: { conditions: { string: [{ value1: '={{$json.transaction_reference}}', operation: 'isNotEmpty' }] } } },
    { id: '3', name: 'LLM Complaint Classifier', type: '@n8n/n8n-nodes-langchain.lmChat', position: [520, 220], parameters: { model: 'gpt-4o-mini', responseFormat: 'json' } },
    { id: '4', name: 'Retrieve Transaction API', type: 'n8n-nodes-base.httpRequest', position: [740, 220], parameters: { url: 'https://sandbox.northstar.internal/api/transactions', method: 'GET' } },
    { id: '5', name: 'Retrieve Bank Policy SOP', type: 'n8n-nodes-base.code', position: [960, 220], parameters: { jsCode: 'return items.map(i => ({ json: { ...i.json, sop: "SOP-DUP-104" } }));' } },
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
