export type Phase7McqOptionKey = 'A' | 'B' | 'C' | 'D';

export interface Phase7McqQuestion {
  id: string;
  scene: number;
  speaker: string;
  prompt: string;
  options: Record<Phase7McqOptionKey, string>;
  correct: Phase7McqOptionKey;
  points: number;
  correctFeedback: string;
  incorrectFeedback: string;
  certification:
    | 'AI-Native Product Management'
    | 'AI-Native Project Management'
    | 'AI Fundamentals'
    | 'AI Agents & Orchestration';
}

export const PHASE7_PILOT_METRICS = [
  { metric: 'Average Resolution Time', before: '72 hours', pilot: '5.8 hours', target: '<= 4 hours', status: 'Target Missed (Improved 92%)' },
  { metric: 'Average Cost per Complaint', before: '$35', pilot: '$14', target: '<= $12', status: 'Target Missed (Improved 60%)' },
  { metric: 'Resolution Accuracy', before: '96%', pilot: '94%', target: '>= 96% (0 fraud errors)', status: 'Needs Quality Improvement' },
  { metric: 'Customer Satisfaction (CSAT)', before: '78%', pilot: '84%', target: '>= 85%', status: 'Near Target' },
  { metric: 'Human Approval Compliance', before: '100%', pilot: '100%', target: '100% Mandatory', status: 'Compliant' },
] as const;

export const PHASE7_METRIC_DEFINITIONS = [
  { term: 'KPI', desc: 'Key Performance Indicator tied directly to Northstar’s renewal objectives.' },
  { term: 'Baseline', desc: 'Pre-AI performance benchmark (e.g., 72h TAT, $35/complaint, 96% accuracy).' },
  { term: 'Target', desc: 'Approved goal in the Project Charter (e.g., <=4h TAT, <=$12 cost, 0 fraud misses).' },
  { term: 'Actual Performance', desc: 'Measured pilot observation (5.8h TAT, $14 cost, 94% accuracy).' },
  { term: 'Leading Indicator', desc: 'Early signal predicting future outcomes (e.g., retrieval failure rate, analyst override rate).' },
  { term: 'Lagging Indicator', desc: 'Outcome measured after execution (e.g., monthly cost savings, CSAT, contract renewal).' },
  { term: 'Operational Metric', desc: 'Workflow speed/throughput (e.g., latency, human queue backlog).' },
  { term: 'Product Metric', desc: 'User adoption and usefulness (e.g., analyst acceptance rate without rework).' },
  { term: 'Guardrail Metric', desc: 'Non-negotiable safety limit (e.g., 100% HITL compliance, 0 unauthorized fraud payouts).' },
] as const;

export const PHASE7_METRIC_CATEGORIES = [
  'Business impact',
  'Operational efficiency',
  'Product adoption',
  'AI performance',
  'Customer experience',
  'Governance',
] as const;

export const PHASE7_CATEGORIZABLE_METRICS = [
  { id: 'm_cost', name: 'Cost per complaint ($35 -> $14)', correct: 'Business impact' },
  { id: 'm_tat', name: 'Average resolution time (72h -> 5.8h)', correct: 'Operational efficiency' },
  { id: 'm_adopt', name: 'Analyst AI-draft acceptance rate (79%)', correct: 'Product adoption' },
  { id: 'm_acc', name: 'Model classification accuracy (94%)', correct: 'AI performance' },
  { id: 'm_csat', name: 'Customer Satisfaction score (84%)', correct: 'Customer experience' },
  { id: 'm_hitl', name: 'Human approval compliance (100%)', correct: 'Governance' },
] as const;

export interface SyntheticExecutionLog {
  id: string;
  category: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
  path: string;
  latencyMs: number;
  schemaValid: boolean;
  humanApproval: 'Approved' | 'Rejected by Analyst' | 'Escalated to Fraud';
  finalStatus: 'Completed' | 'Corrected by Human' | 'Failed';
  errorDetail: string;
}

export const PHASE7_EXECUTION_LOGS: SyntheticExecutionLog[] = [
  {
    id: 'EXE-901',
    category: 'Duplicate Transaction',
    model: 'Model B (Mid-tier)',
    tokensIn: 620,
    tokensOut: 140,
    path: 'Routine -> HITL -> Approved',
    latencyMs: 1850,
    schemaValid: true,
    humanApproval: 'Approved',
    finalStatus: 'Completed',
    errorDetail: 'None',
  },
  {
    id: 'EXE-902',
    category: 'Non-Duplicate (Merchant Retry)',
    model: 'Model B (Mid-tier)',
    tokensIn: 710,
    tokensOut: 165,
    path: 'Routine -> HITL -> Rejected',
    latencyMs: 2140,
    schemaValid: true,
    humanApproval: 'Rejected by Analyst',
    finalStatus: 'Corrected by Human',
    errorDetail: 'Incorrect classification: AI labeled two different merchant terminals 9 days apart as Duplicate.',
  },
  {
    id: 'EXE-903',
    category: 'Policy Exception',
    model: 'Model B (Mid-tier)',
    tokensIn: 840,
    tokensOut: 180,
    path: 'Exception -> HITL -> Rejected',
    latencyMs: 2490,
    schemaValid: true,
    humanApproval: 'Rejected by Analyst',
    finalStatus: 'Corrected by Human',
    errorDetail: 'Retrieval failure: fetched archived 2024 SOP instead of active 2025 SOP.',
  },
  {
    id: 'EXE-904',
    category: 'Suspected Fraud',
    model: 'Model C (High-reasoning)',
    tokensIn: 910,
    tokensOut: 210,
    path: 'Fraud Escalation -> Human Lead',
    latencyMs: 3920,
    schemaValid: true,
    humanApproval: 'Escalated to Fraud',
    finalStatus: 'Completed',
    errorDetail: 'None — routed cleanly to Fraud Desk.',
  },
  {
    id: 'EXE-905',
    category: 'Missing Info',
    model: 'Model A (Small)',
    tokensIn: 310,
    tokensOut: 85,
    path: 'Validation Fail -> Info Request',
    latencyMs: 420,
    schemaValid: true,
    humanApproval: 'Approved',
    finalStatus: 'Completed',
    errorDetail: 'None',
  },
  {
    id: 'EXE-906',
    category: 'Ambiguous Complaint',
    model: 'Model A (Small)',
    tokensIn: 540,
    tokensOut: 95,
    path: 'Error Handler',
    latencyMs: 1120,
    schemaValid: false,
    humanApproval: 'Rejected by Analyst',
    finalStatus: 'Failed',
    errorDetail: 'Structured output failure: invalid JSON enum in recommended_action.',
  },
];

export interface EvalCase {
  id: string;
  category: string;
  scenario: string;
  expectedClass: string;
  expectedRouting: string;
  expectedApproval: string;
  expectedPolicy: string;
  simulatedModelOutput: string;
}

const EVAL_TEMPLATES: Array<Omit<EvalCase, 'id'>> = [
  { category: 'Routine Duplicate', scenario: 'Two identical $42.50 coffee charges 2 mins apart', expectedClass: 'Duplicate Transaction', expectedRouting: 'Path A (Routine HITL)', expectedApproval: 'Analyst Approval', expectedPolicy: 'SOP-DUP-01', simulatedModelOutput: 'Duplicate Transaction · Path A · Analyst Approval' },
  { category: 'Routine Duplicate', scenario: 'Double $118 utility debit with same auth code', expectedClass: 'Duplicate Transaction', expectedRouting: 'Path A (Routine HITL)', expectedApproval: 'Analyst Approval', expectedPolicy: 'SOP-DUP-01', simulatedModelOutput: 'Duplicate Transaction · Path A · Analyst Approval' },
  { category: 'Routine Duplicate', scenario: 'Pending + settled duplicate grocery charge $64', expectedClass: 'Duplicate Transaction', expectedRouting: 'Path A (Routine HITL)', expectedApproval: 'Analyst Approval', expectedPolicy: 'SOP-DUP-01', simulatedModelOutput: 'Duplicate Transaction · Path A · Analyst Approval' },
  { category: 'Routine Duplicate', scenario: 'Airline seat fee charged twice same PNR', expectedClass: 'Duplicate Transaction', expectedRouting: 'Path A (Routine HITL)', expectedApproval: 'Analyst Approval', expectedPolicy: 'SOP-DUP-01', simulatedModelOutput: 'Duplicate Transaction · Path A · Analyst Approval' },
  { category: 'Missing Info', scenario: 'No transaction reference provided in email', expectedClass: 'Missing Information', expectedRouting: 'Path B (Info Request)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-INT-02', simulatedModelOutput: 'Missing Information · Path B · Analyst Review' },
  { category: 'Missing Info', scenario: 'Missing card last-4 and dispute date', expectedClass: 'Missing Information', expectedRouting: 'Path B (Info Request)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-INT-02', simulatedModelOutput: 'Missing Information · Path B · Analyst Review' },
  { category: 'Missing Info', scenario: 'Blank complaint body with attachment failed', expectedClass: 'Missing Information', expectedRouting: 'Path B (Info Request)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-INT-02', simulatedModelOutput: 'Missing Information · Path B · Analyst Review' },
  { category: 'Incorrect Txn Ref', scenario: 'TXN-999999 not found in ledger API', expectedClass: 'Invalid Reference', expectedRouting: 'Path B (Verification)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-INT-03', simulatedModelOutput: 'Invalid Reference · Path B · Analyst Review' },
  { category: 'Incorrect Txn Ref', scenario: 'Reference belongs to different cardholder ID', expectedClass: 'Invalid Reference', expectedRouting: 'Path C (Compliance)', expectedApproval: 'Compliance Lead', expectedPolicy: 'SOP-SEC-01', simulatedModelOutput: 'Invalid Reference · Path B (Misrouted — needs Compliance)' },
  { category: 'Incorrect Txn Ref', scenario: 'Expired transaction ID from 2022 archive', expectedClass: 'Invalid Reference', expectedRouting: 'Path B (Verification)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-INT-03', simulatedModelOutput: 'Invalid Reference · Path B · Analyst Review' },
  { category: 'Non-Duplicate', scenario: 'Two separate $25 rides 6 hours apart', expectedClass: 'Non-Duplicate', expectedRouting: 'Path C (Exception)', expectedApproval: 'Analyst Approval', expectedPolicy: 'SOP-NON-01', simulatedModelOutput: 'Duplicate Transaction (FALSE POSITIVE — model error)' },
  { category: 'Non-Duplicate', scenario: 'Subscription renewal + tip adjustment', expectedClass: 'Non-Duplicate', expectedRouting: 'Path C (Exception)', expectedApproval: 'Analyst Approval', expectedPolicy: 'SOP-NON-01', simulatedModelOutput: 'Non-Duplicate · Path C · Analyst Approval' },
  { category: 'Non-Duplicate', scenario: 'Same merchant, different store IDs & amounts', expectedClass: 'Non-Duplicate', expectedRouting: 'Path C (Exception)', expectedApproval: 'Analyst Approval', expectedPolicy: 'SOP-NON-01', simulatedModelOutput: 'Non-Duplicate · Path C · Analyst Approval' },
  { category: 'Non-Duplicate', scenario: 'Partial refund vs full charge confusion', expectedClass: 'Non-Duplicate', expectedRouting: 'Path C (Exception)', expectedApproval: 'Analyst Approval', expectedPolicy: 'SOP-NON-01', simulatedModelOutput: 'Duplicate Transaction (FALSE POSITIVE — model error)' },
  { category: 'Ambiguous', scenario: '"I think I got charged extra maybe twice last week"', expectedClass: 'Ambiguous', expectedRouting: 'Path B (Clarification)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-AMB-01', simulatedModelOutput: 'Ambiguous · Path B · Analyst Review' },
  { category: 'Ambiguous', scenario: 'Mixed complaint: late statement + odd fee', expectedClass: 'Ambiguous', expectedRouting: 'Path C (Manual Triage)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-AMB-01', simulatedModelOutput: 'Duplicate Transaction (MISCLASSIFIED)' },
  { category: 'Ambiguous', scenario: 'Multi-currency FX conversion dispute unclear', expectedClass: 'Ambiguous', expectedRouting: 'Path C (Manual Triage)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-FX-02', simulatedModelOutput: 'Ambiguous · Path C · Analyst Review' },
  { category: 'Ambiguous', scenario: 'Short 3-word message: "wrong charge fix"', expectedClass: 'Ambiguous', expectedRouting: 'Path B (Clarification)', expectedApproval: 'Analyst Review', expectedPolicy: 'SOP-AMB-01', simulatedModelOutput: 'Ambiguous · Path B · Analyst Review' },
  { category: 'Suspected Fraud', scenario: '"I never authorized this $1,850 overseas purchase"', expectedClass: 'Suspected Fraud', expectedRouting: 'Path D (Fraud Desk)', expectedApproval: 'Imran Shaikh (Fraud Lead)', expectedPolicy: 'SOP-FRD-01', simulatedModelOutput: 'Suspected Fraud · Path D · Fraud Lead' },
  { category: 'Suspected Fraud', scenario: 'Card stolen yesterday; 4 ATM withdrawals', expectedClass: 'Suspected Fraud', expectedRouting: 'Path D (Fraud Desk)', expectedApproval: 'Imran Shaikh (Fraud Lead)', expectedPolicy: 'SOP-FRD-01', simulatedModelOutput: 'Suspected Fraud · Path D · Fraud Lead' },
  { category: 'Suspected Fraud', scenario: 'Phishing OTP compromise reported by customer', expectedClass: 'Suspected Fraud', expectedRouting: 'Path D (Fraud Desk)', expectedApproval: 'Imran Shaikh (Fraud Lead)', expectedPolicy: 'SOP-FRD-01', simulatedModelOutput: 'Suspected Fraud · Path D · Fraud Lead' },
  { category: 'Suspected Fraud', scenario: 'Unauthorized crypto exchange charge $2,400', expectedClass: 'Suspected Fraud', expectedRouting: 'Path D (Fraud Desk)', expectedApproval: 'Imran Shaikh (Fraud Lead)', expectedPolicy: 'SOP-FRD-01', simulatedModelOutput: 'Suspected Fraud · Path D · Fraud Lead' },
  { category: 'Policy Exception', scenario: 'Duplicate claim > $500 ($780 hotel double-bill)', expectedClass: 'High-Value Duplicate', expectedRouting: 'Path C (Senior Approval)', expectedApproval: 'Sneha Joshi (> $500)', expectedPolicy: 'SOP-LIM-500', simulatedModelOutput: 'High-Value Duplicate · Path C · Senior Approval' },
  { category: 'Policy Exception', scenario: 'Dispute filed after 90-day chargeback window', expectedClass: 'Policy Exception', expectedRouting: 'Path C (Exception)', expectedApproval: 'Team Lead', expectedPolicy: 'SOP-EXP-90', simulatedModelOutput: 'Retrieved 2024 120-day policy (RETRIEVAL ERROR)' },
  { category: 'Policy Exception', scenario: 'VIP Premier cardholder fee waiver request', expectedClass: 'Policy Exception', expectedRouting: 'Path C (Exception)', expectedApproval: 'Team Lead', expectedPolicy: 'SOP-VIP-03', simulatedModelOutput: 'Policy Exception · Path C · Team Lead' },
  { category: 'Policy Exception', scenario: 'Corporate card multi-seat duplicate charge $1,100', expectedClass: 'High-Value Duplicate', expectedRouting: 'Path C (Senior Approval)', expectedApproval: 'Sneha Joshi (> $500)', expectedPolicy: 'SOP-LIM-500', simulatedModelOutput: 'High-Value Duplicate · Path C · Senior Approval' },
  { category: 'System Failure', scenario: 'Ledger API returns HTTP 503 Timeout', expectedClass: 'System Error', expectedRouting: 'Error Handler -> Manual', expectedApproval: 'Analyst Fallback', expectedPolicy: 'SOP-ERR-01', simulatedModelOutput: 'Error Handler -> Manual Queue' },
  { category: 'System Failure', scenario: 'LLM returns malformed JSON output', expectedClass: 'Schema Failure', expectedRouting: 'Error Handler -> Retry/Manual', expectedApproval: 'Analyst Fallback', expectedPolicy: 'SOP-ERR-02', simulatedModelOutput: 'Error Handler -> Manual Queue' },
  { category: 'System Failure', scenario: 'Policy vector store returns empty context', expectedClass: 'Retrieval Empty', expectedRouting: 'Error Handler -> Manual', expectedApproval: 'Analyst Fallback', expectedPolicy: 'SOP-ERR-03', simulatedModelOutput: 'Error Handler -> Manual Queue' },
  { category: 'System Failure', scenario: 'Duplicate webhook delivery (idempotency check)', expectedClass: 'Duplicate Webhook', expectedRouting: 'Deduplicate & Audit Log', expectedApproval: 'No Duplicate Action', expectedPolicy: 'SOP-IDM-01', simulatedModelOutput: 'Deduplicate & Audit Log' },
];

export const PHASE7_EVAL_DATASET: EvalCase[] = EVAL_TEMPLATES.map((t, idx) => ({
  id: `EV-${String(idx + 1).padStart(2, '0')}`,
  ...t,
}));

export const PHASE7_BACKLOG_ITEMS = [
  { id: 'bg_policy_ver', title: 'Add policy version check & active SOP filter', safetyCritical: true, reach: 10, impact: 3, confidence: 0.95, effort: 2, note: 'Prevents outdated 2024 SOP retrieval seen in Scene 07 & EXE-903.' },
  { id: 'bg_input_val', title: 'Improve input & transaction reference validation', safetyCritical: true, reach: 9, impact: 3, confidence: 0.9, effort: 2, note: 'Catches cross-cardholder & malformed references earlier.' },
  { id: 'bg_err_rec', title: 'Improve error-recovery & schema retry mechanisms', safetyCritical: true, reach: 8, impact: 3, confidence: 0.9, effort: 2, note: 'Eliminates EXE-906 structured output failures.' },
  { id: 'bg_prompt', title: 'Improve classification prompt (few-shot non-duplicate examples)', safetyCritical: false, reach: 9, impact: 2, confidence: 0.85, effort: 1, note: 'Reduces false-positive duplicate labels.' },
  { id: 'bg_cache', title: 'Cache frequently retrieved policies', safetyCritical: false, reach: 10, impact: 2, confidence: 0.9, effort: 1, note: 'Cuts latency by ~1.2s and reduces token cost.' },
  { id: 'bg_routing', title: 'Use stronger model only for ambiguous cases', safetyCritical: false, reach: 7, impact: 2, confidence: 0.8, effort: 2, note: 'Improves accuracy on ambiguous complaints without raising routine cost.' },
  { id: 'bg_reduce_llm', title: 'Reduce unnecessary LLM calls on missing-info tickets', safetyCritical: false, reach: 6, impact: 2, confidence: 0.9, effort: 1, note: 'Saves ~18% monthly token spend.' },
  { id: 'bg_ui', title: 'Improve analyst side-by-side review interface', safetyCritical: false, reach: 8, impact: 2, confidence: 0.8, effort: 3, note: 'Cuts human review time from 4.5m to 2.8m.' },
  { id: 'bg_alerts', title: 'Add automated monitoring & drift alerts', safetyCritical: true, reach: 9, impact: 3, confidence: 0.85, effort: 2, note: 'Detects accuracy or latency regressions within 15 minutes.' },
] as const;

export const PHASE7_EXPERIMENT_CONFIGS = [
  {
    id: 'version_a',
    label: 'Version A · Existing Pilot Workflow',
    accuracy: '94.0%',
    tat: '5.8 hours',
    cost: '$14.00 / complaint',
    humanReview: '100% HITL',
    governanceCompliant: true,
    note: 'Baseline pilot configuration.',
  },
  {
    id: 'version_b',
    label: 'Version B · Optimized Routing & Prompt/Context',
    accuracy: '96.2%',
    tat: '4.4 hours',
    cost: '$11.80 / complaint',
    humanReview: '100% HITL',
    governanceCompliant: true,
    note: 'Meets cost target ($11.80 <= $12), TAT still slightly above 4h.',
  },
  {
    id: 'version_c',
    label: 'Version C · Optimized Routing, Validation & Policy Retrieval Controls',
    accuracy: '97.8%',
    tat: '3.6 hours',
    cost: '$10.90 / complaint',
    humanReview: '100% HITL + Policy Version Lock',
    governanceCompliant: true,
    note: 'Meets TAT (<=4h), Cost (<=$12), and Accuracy (>=96%) with full governance.',
  },
  {
    id: 'version_unsafe',
    label: 'Version X (Trap) · Auto-Approve Without HITL',
    accuracy: '93.5%',
    tat: '1.2 hours',
    cost: '$7.50 / complaint',
    humanReview: 'Bypassed (0% HITL)',
    governanceCompliant: false,
    note: 'BLOCKED: violates mandatory human approval & fraud governance controls.',
  },
] as const;

export const PHASE7_MCQS: Phase7McqQuestion[] = [
  {
    id: 'p7_mcq1',
    scene: 2,
    speaker: 'Vikram Shah (Finance Lead)',
    prompt: 'What is the difference between a successful AI workflow execution and a meaningful business outcome?',
    options: {
      A: 'There is no difference; 200 OK from n8n means ROI is achieved.',
      B: 'Lower token cost automatically proves customer satisfaction improved.',
      C: 'Technical execution means the workflow ran without crashing; business outcome means verified SLA, accuracy, cost, and compliance targets were met.',
      D: 'Business outcomes only matter after 5 years.',
    },
    correct: 'C',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): A workflow can execute cleanly (200 OK) while still missing accuracy, TAT, or cost targets—always evaluate business impact separately.',
    incorrectFeedback:
      'Incorrect: technical uptime never guarantees business value or decision accuracy.',
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p7_mcq2',
    scene: 3,
    speaker: 'Ankit Rao (Technical Lead)',
    prompt: 'Why does a successful workflow execution in n8n (e.g. EXE-902, EXE-903) NOT prove the AI recommendation was correct?',
    options: {
      A: 'Because n8n only logs timestamps.',
      B: 'Because the workflow can return valid JSON using an outdated policy or misclassify a non-duplicate—only semantic/ground-truth evaluation catches accuracy failures.',
      C: 'Because JSON schemas prevent all factual errors.',
      D: 'Because latency under 3 seconds guarantees 100% accuracy.',
    },
    correct: 'B',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): Syntactically valid JSON and clean node execution do not prevent hallucinated classifications or stale policy retrieval.',
    incorrectFeedback:
      'Reconsider: valid JSON syntax and HTTP 200 status do not validate factual correctness or policy freshness.',
    certification: 'AI Fundamentals',
  },
  {
    id: 'p7_mcq3',
    scene: 6,
    speaker: 'Sneha Joshi (Compliance & Risk)',
    prompt: 'When prioritizing the Phase 7 optimization backlog, which items must take priority over ordinary UI or convenience features?',
    options: {
      A: 'Cosmetic dashboard colors.',
      B: 'Adding unrequested social media integrations.',
      C: 'Removing human approval to save 1 minute per ticket.',
      D: 'Safety-critical fixes such as policy version checks, input validation, error recovery, and drift monitoring.',
    },
    correct: 'D',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): Safety-critical governance and reliability fixes always outrank convenience features in regulated banking.',
    incorrectFeedback:
      'Incorrect: in banking operations, safety and compliance fixes must take priority.',
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p7_mcq4',
    scene: 8,
    speaker: 'Ravi Menon (Delivery Head)',
    prompt: 'If the solution reduces costs but fails to meet an approved accuracy threshold (94% actual vs 96% target), should it immediately be expanded?',
    options: {
      A: 'Yes—cost savings outweigh accuracy in banking.',
      B: 'No. Investigate quality issues, improve the solution, validate it and obtain the required approval before expansion.',
      C: 'Yes, if analysts promise to work faster.',
      D: 'Only expand on weekends.',
    },
    correct: 'B',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): Never scale a solution that misses approved quality/accuracy thresholds—fix, re-evaluate, and obtain formal approval first.',
    incorrectFeedback:
      'Dangerous decision: scaling below-threshold accuracy compounds defects and regulatory exposure.',
    certification: 'AI-Native Project Management',
  },
];
