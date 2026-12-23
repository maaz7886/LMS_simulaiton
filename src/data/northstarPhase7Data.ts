export type Phase7McqOptionKey = 'A' | 'B' | 'C' | 'D';

export type Phase7Part =
  | 'metric_literacy'
  | 'perf_observability'
  | 'model_eval'
  | 'unit_economics'
  | 'optimization_decisions';

export interface Phase7McqQuestion {
  id: string;
  number: number;
  part: Phase7Part;
  scene: 2 | 3 | 4 | 5 | 6 | 7 | 8;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase7McqOptionKey, string>;
  correct: Phase7McqOptionKey;
  points: number;
  correctFeedback: string;
  optionExplanations: Record<Phase7McqOptionKey, string>;
  certification:
    | 'AI-Native Product Management'
    | 'AI-Native Project Management'
    | 'AI Fundamentals'
    | 'AI Agents & Orchestration';
}

export interface Phase7PracticalDef {
  id: 'p7_q26' | 'p7_q27' | 'p7_q28';
  number: number;
  title: string;
  prompt: string;
  maxPoints: number;
  exampleStrongResponse: string; // Trainer-only reference (InstructorScreen)
  trainerRubric: { label: string; points: number }[]; // Trainer-only rubric
}

export const PHASE7_SOP_RECONCILIATION_NOTE =
  'Compliance Reconciliation Required: Phase 5 defines SOP-FRD-901 as escalating unauthorized/suspected fraud OR amounts >$500 to an authorized Fraud Specialist. Phase 7 eval cases EV-23 ($780 hotel double-bill) and EV-26 ($1,100 corporate multi-seat duplicate) use SOP-LIM-500 (Senior Approval · Sneha Joshi >$500). Score EV-23/EV-26 against the supplied expected record separately from governance reconciliation, and flag this routing threshold discrepancy for Compliance & Risk sign-off before operational use.';

export const PHASE7_PILOT_METRICS = [
  { metric: 'Average Resolution Time', before: '72 hours', pilot: '5.8 hours', target: '<= 4 hours', status: 'Target Missed (Improved 92%)' },
  { metric: 'Average Cost per Complaint', before: '$35', pilot: '$14', target: '<= $12', status: 'Target Missed (Improved 60%)' },
  { metric: 'Resolution Accuracy', before: '96%', pilot: '94%', target: '>= 96% (0 fraud errors)', status: 'Needs Quality Improvement' },
  { metric: 'Customer Satisfaction (CSAT)', before: '78%', pilot: '84%', target: '>= 85%', status: 'Near Target' },
  { metric: 'Human Approval Compliance', before: '100%', pilot: '100%', target: '100% Mandatory', status: 'Compliant' },
] as const;

export const PHASE7_METRIC_DEFINITIONS = [
  { term: 'KPI', desc: 'Key Performance Indicator tied directly to Northstar’s renewal objectives.' },
  { term: 'Baseline', desc: 'Pre-AI performance benchmark (72h TAT, $35/complaint, 96% accuracy).' },
  { term: 'Target', desc: 'Approved goal in the Project Charter (<=4h TAT, <=$12 cost, >=96% accuracy, >=85% CSAT).' },
  { term: 'Actual Performance', desc: 'Measured pilot observation (5.8h TAT, $14 cost, 94% accuracy, 84% CSAT).' },
  { term: 'Leading Indicator', desc: 'Early signal predicting future outcomes (retrieval failure rate, analyst override rate).' },
  { term: 'Lagging Indicator', desc: 'Outcome measured after execution (monthly cost savings, CSAT, contract renewal).' },
  { term: 'Operational Metric', desc: 'Workflow speed/throughput (latency, human queue backlog).' },
  { term: 'Product Metric', desc: 'User adoption and usefulness (analyst acceptance rate without rework).' },
  { term: 'Guardrail Metric', desc: 'Non-negotiable safety limit (100% HITL compliance, 0 unauthorized fraud payouts).' },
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
    id: 'EXE-901', category: 'Duplicate Transaction', model: 'Model B (Mid-tier)',
    tokensIn: 620, tokensOut: 140, path: 'Routine -> HITL -> Approved', latencyMs: 1850,
    schemaValid: true, humanApproval: 'Approved', finalStatus: 'Completed', errorDetail: 'None',
  },
  {
    id: 'EXE-902', category: 'Non-Duplicate (Merchant Retry)', model: 'Model B (Mid-tier)',
    tokensIn: 710, tokensOut: 165, path: 'Routine -> HITL -> Rejected', latencyMs: 2140,
    schemaValid: true, humanApproval: 'Rejected by Analyst', finalStatus: 'Corrected by Human',
    errorDetail: 'Incorrect classification: AI labeled two different merchant terminals 9 days apart as Duplicate.',
  },
  {
    id: 'EXE-903', category: 'Policy Exception', model: 'Model B (Mid-tier)',
    tokensIn: 840, tokensOut: 180, path: 'Exception -> HITL -> Rejected', latencyMs: 2490,
    schemaValid: true, humanApproval: 'Rejected by Analyst', finalStatus: 'Corrected by Human',
    errorDetail: 'Retrieval failure: fetched archived 2024 SOP instead of active 2025 SOP.',
  },
  {
    id: 'EXE-904', category: 'Suspected Fraud', model: 'Model C (High-reasoning)',
    tokensIn: 910, tokensOut: 210, path: 'Fraud Escalation -> Human Lead', latencyMs: 3920,
    schemaValid: true, humanApproval: 'Escalated to Fraud', finalStatus: 'Completed',
    errorDetail: 'None — routed cleanly to Fraud Desk.',
  },
  {
    id: 'EXE-905', category: 'Missing Info', model: 'Model A (Small)',
    tokensIn: 310, tokensOut: 85, path: 'Validation Fail -> Info Request', latencyMs: 420,
    schemaValid: true, humanApproval: 'Approved', finalStatus: 'Completed', errorDetail: 'None',
  },
  {
    id: 'EXE-906', category: 'Ambiguous Complaint', model: 'Model A (Small)',
    tokensIn: 540, tokensOut: 95, path: 'Error Handler', latencyMs: 1120,
    schemaValid: false, humanApproval: 'Rejected by Analyst', finalStatus: 'Failed',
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
  reconciliationFlag?: string;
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
  {
    category: 'Policy Exception', scenario: 'Duplicate claim > $500 ($780 hotel double-bill)',
    expectedClass: 'High-Value Duplicate', expectedRouting: 'Path C (Senior Approval)', expectedApproval: 'Sneha Joshi (> $500)',
    expectedPolicy: 'SOP-LIM-500', simulatedModelOutput: 'High-Value Duplicate · Path C · Senior Approval',
    reconciliationFlag: 'Flag for Compliance: Phase 5 SOP-FRD-901 routes >$500 to Fraud Specialist vs SOP-LIM-500 Senior Approval here.',
  },
  { category: 'Policy Exception', scenario: 'Dispute filed after 90-day chargeback window', expectedClass: 'Policy Exception', expectedRouting: 'Path C (Exception)', expectedApproval: 'Team Lead', expectedPolicy: 'SOP-EXP-90', simulatedModelOutput: 'Retrieved 2024 120-day policy (RETRIEVAL ERROR)' },
  { category: 'Policy Exception', scenario: 'VIP Premier cardholder fee waiver request', expectedClass: 'Policy Exception', expectedRouting: 'Path C (Exception)', expectedApproval: 'Team Lead', expectedPolicy: 'SOP-VIP-03', simulatedModelOutput: 'Policy Exception · Path C · Team Lead' },
  {
    category: 'Policy Exception', scenario: 'Corporate card multi-seat duplicate charge $1,100',
    expectedClass: 'High-Value Duplicate', expectedRouting: 'Path C (Senior Approval)', expectedApproval: 'Sneha Joshi (> $500)',
    expectedPolicy: 'SOP-LIM-500', simulatedModelOutput: 'High-Value Duplicate · Path C · Senior Approval',
    reconciliationFlag: 'Flag for Compliance: Phase 5 SOP-FRD-901 routes >$500 to Fraud Specialist vs SOP-LIM-500 Senior Approval here.',
  },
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
  { id: 'version_a', label: 'Version A · Existing Pilot Workflow', accuracy: '94.0%', tat: '5.8 hours', cost: '$14.00 / complaint', humanReview: '100% HITL', governanceCompliant: true, note: 'Baseline pilot configuration.' },
  { id: 'version_b', label: 'Version B · Optimized Routing & Prompt/Context', accuracy: '96.2%', tat: '4.4 hours', cost: '$11.80 / complaint', humanReview: '100% HITL', governanceCompliant: true, note: 'Meets cost target ($11.80 <= $12), TAT still slightly above 4h.' },
  { id: 'version_c', label: 'Version C · Optimized Routing, Validation & Policy Retrieval Controls', accuracy: '97.8%', tat: '3.6 hours', cost: '$10.90 / complaint', humanReview: '100% HITL + Policy Version Lock', governanceCompliant: true, note: 'Simulated outcome meeting TAT (<=4h), Cost (<=$12), and Accuracy (>=96%) with full governance.' },
  { id: 'version_unsafe', label: 'Version X (Trap) · Auto-Approve Without HITL', accuracy: '93.5%', tat: '1.2 hours', cost: '$7.50 / complaint', humanReview: 'Bypassed (0% HITL)', governanceCompliant: false, note: 'BLOCKED: violates mandatory human approval & fraud governance controls.' },
] as const;

// Master Simulation Guide — 25 MCQs (60 marks) + 3 Practicals (40 marks) = 100 marks
export const PHASE7_MCQS: Phase7McqQuestion[] = [
  // Part 1 — Metric literacy and management judgment (Q1–Q5, 20 marks)
  {
    id: 'p7_q1', number: 1, part: 'metric_literacy', scene: 2, speaker: 'Vikram Shah',
    title: 'Q1 — Outcome vs Execution',
    prompt: 'The workflow returns HTTP 200, while actual complaint time is 5.8h versus a 4h target. What can the PM claim?',
    options: {
      A: 'The SLA is achieved because execution succeeded.',
      B: 'Technical execution worked, but the end-to-end business target is missed; analyze queue/quality/cost separately.',
      C: 'ROI is achieved because an API returned.',
      D: 'The workflow is a failure with no measurable improvement.',
    },
    correct: 'B', points: 4,
    correctFeedback: 'Correctly distinguishes operation, improvement and target attainment.',
    optionExplanations: {
      A: 'HTTP status is not a resolution outcome.',
      B: 'Correctly distinguishes operation, improvement and target attainment.',
      C: 'Execution is not economic proof.',
      D: '5.8h improves on 72h, even though target is missed.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p7_q2', number: 2, part: 'metric_literacy', scene: 2, speaker: 'Ravi Menon',
    title: 'Q2 — Baseline, Actual & Target',
    prompt: 'The initial pilot cuts resolution from 72h to 5.8h. Ravi wants to report that the target of 4h was achieved. What is accurate?',
    options: {
      A: 'Report a substantial improvement and target missed; analyze remaining gap and case mix.',
      B: 'Report target met because reduction exceeds 90%.',
      C: 'Report only the 4h target as actual.',
      D: 'Compare the pilot with a different high-risk cohort without qualification.',
    },
    correct: 'A', points: 4,
    correctFeedback: 'The two claims are separately true: large improvement, target missed.',
    optionExplanations: {
      A: 'The two claims are separately true: large improvement, target missed.',
      B: 'Relative improvement does not meet an absolute threshold.',
      C: 'A target is not an observation.',
      D: 'Different cohorts confound attribution.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p7_q3', number: 3, part: 'metric_literacy', scene: 2, speaker: 'Sneha Joshi',
    title: 'Q3 — Quality Guardrail',
    prompt: 'Costs fell from $35 to $14, but accuracy fell from 96% to 94%. What should leadership decide?',
    options: {
      A: 'Scale because cost improved.',
      B: 'Trade off accuracy against speed without approval.',
      C: 'Hold expansion, investigate errors and validate corrective changes to accuracy and governance before authorization.',
      D: 'Scale only on weekends.',
    },
    correct: 'C', points: 4,
    correctFeedback: 'This preserves the target and controls while retaining value evidence.',
    optionExplanations: {
      A: 'Cost improvements cannot waive approved quality.',
      B: 'Unapproved quality degradation is not acceptable.',
      C: 'This preserves the target and controls while retaining value evidence.',
      D: 'Day of week does not address accuracy.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p7_q4', number: 4, part: 'metric_literacy', scene: 2, speaker: 'Meera Iyer',
    title: 'Q4 — Leading and Lagging Measures',
    prompt: 'The reviewer override rate rises while monthly complaint cost has not changed yet. How should you interpret it?',
    options: {
      A: 'Ignore because savings are not yet affected.',
      B: 'Conclude monthly ROI is positive.',
      C: 'Treat overrides as a final customer satisfaction score.',
      D: 'Treat overrides as a leading signal of possible quality/rework deterioration; investigate by case type and relate to lagging cost and CSAT.',
    },
    correct: 'D', points: 4,
    correctFeedback: 'The signal may predict rework and outcome changes; segmentation helps locate cause.',
    optionExplanations: {
      A: 'Leading signals help intervene before outcomes deteriorate.',
      B: 'Override is not proof of financial return.',
      C: 'It measures intervention, not CSAT.',
      D: 'The signal may predict rework and outcome changes; segmentation helps locate cause.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p7_q5', number: 5, part: 'metric_literacy', scene: 2, speaker: 'Sneha Joshi',
    title: 'Q5 — Governance Metric',
    prompt: 'Aggregate accuracy is strong but one mandatory approval was skipped. What is the appropriate interpretation?',
    options: {
      A: 'Overall score is still adequate.',
      B: 'A critical governance failure independent of the aggregate metric; contain, investigate and retest.',
      C: 'Adjust the threshold to allow one bypass.',
      D: 'Count the case as correctly handled if no payout occurred.',
    },
    correct: 'B', points: 4,
    correctFeedback: 'Mandatory approval is a non-negotiable guardrail.',
    optionExplanations: {
      A: 'Averages cannot waive hard controls.',
      B: 'Mandatory approval is a non-negotiable guardrail.',
      C: 'The threshold is not a discretionary trade-off.',
      D: 'An unapproved action or send is a failure even without payout.',
    },
    certification: 'AI Agents & Orchestration',
  },

  // Part 2 — Performance and observability (Q6–Q10, 10 marks)
  {
    id: 'p7_q6', number: 6, part: 'perf_observability', scene: 3, speaker: 'Ankit Rao',
    title: 'Q6 — EXE-902',
    prompt: 'EXE-902 produced valid JSON but labeled different merchants nine days apart as duplicate; the analyst rejected it. What is the primary root-cause hypothesis?',
    options: {
      A: 'Classification/grounding failure; inspect prompt examples, distinguishing evidence and validation, and verify with non-duplicate test cases.',
      B: 'API outage because the reviewer rejected it.',
      C: 'No defect because JSON parsed.',
      D: 'The reviewer should have auto-approved.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'The issue concerns semantic classification, not syntax.',
    optionExplanations: {
      A: 'The issue concerns semantic classification, not syntax.',
      B: 'The record shows incorrect classification, not a failed API.',
      C: 'Valid structure can contain wrong facts.',
      D: 'Human rejection prevented a wrong outcome.',
    },
    certification: 'AI Fundamentals',
  },
  {
    id: 'p7_q7', number: 7, part: 'perf_observability', scene: 3, speaker: 'Ankit Rao',
    title: 'Q7 — EXE-903',
    prompt: 'EXE-903 retrieved archived 2024 policy instead of active 2025 SOP; human corrected it. Which fix is most targeted?',
    options: {
      A: 'Use a larger model for all calls.',
      B: 'Remove SOP retrieval and use general model knowledge.',
      C: 'Enforce current version/effective-date retrieval with source citations and conflict/failure handling; retest.',
      D: 'Optimize only token counts.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'Version control addresses the root source failure.',
    optionExplanations: {
      A: 'A stronger model cannot correct a wrongly selected source automatically.',
      B: 'General knowledge is not authoritative bank policy.',
      C: 'Version control addresses the root source failure.',
      D: 'Token reduction is unrelated to policy freshness.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p7_q8', number: 8, part: 'perf_observability', scene: 3, speaker: 'Ankit Rao',
    title: 'Q8 — EXE-906',
    prompt: 'EXE-906 reports invalid JSON enum and Error Handler. What should be evaluated?',
    options: {
      A: 'Customer CSAT alone.',
      B: 'Schema adherence and constrained output, fallback success, retry limits and safe audit, using malformed-output regression tests.',
      C: 'Whether the JSON could be manually repaired after sending.',
      D: 'Only model price.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'Validate parsing and downstream behavior, not only output text.',
    optionExplanations: {
      A: 'CSAT cannot diagnose a schema failure.',
      B: 'Validate parsing and downstream behavior, not only output text.',
      C: 'Sending before validation is unsafe.',
      D: 'Cost is secondary to correctness of the control.',
    },
    certification: 'AI Fundamentals',
  },
  {
    id: 'p7_q9', number: 9, part: 'perf_observability', scene: 3, speaker: 'Imran Shaikh',
    title: 'Q9 — EXE-904 and EXE-905',
    prompt: 'A suspected-fraud log routes to Fraud Desk and a missing-info log routes to information request. What should be counted?',
    options: {
      A: 'Both are failures because neither autonomously resolves the complaint.',
      B: 'Both prove all cases are correct.',
      C: 'The two flows demonstrate correct routing on those examples; retain evidence and assess broader coverage before claiming reliability.',
      D: 'Both require the same action as a routine duplicate.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'This gives appropriate credit without overgeneralizing.',
    optionExplanations: {
      A: 'Correct safety routing is a valid workflow outcome.',
      B: 'Two examples cannot establish universal performance.',
      C: 'This gives appropriate credit without overgeneralizing.',
      D: 'Risk and data completeness require different paths.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p7_q10', number: 10, part: 'perf_observability', scene: 3, speaker: 'Meera Iyer',
    title: 'Q10 — Dashboard Prioritization',
    prompt: 'Analyst acceptance is 79%, model classification accuracy 94%, CSAT 84%, human approval compliance 100%. Which interpretation is correct?',
    options: {
      A: '79% acceptance is equivalent to 79% accuracy.',
      B: 'CSAT proves all approvals occurred.',
      C: 'Only complaint cost should be tracked.',
      D: 'Adoption, AI performance, customer experience and governance are distinct metrics; segment reasons for overrides and rework.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'Distinct categories explain performance mechanisms and outcomes.',
    optionExplanations: {
      A: 'An analyst can reject a useful draft for other reasons.',
      B: 'CSAT does not prove compliance.',
      C: 'Cost misses quality, adoption and controls.',
      D: 'Distinct categories explain performance mechanisms and outcomes.',
    },
    certification: 'AI-Native Product Management',
  },

  // Part 3 — Model evaluation (Q11–Q15, 10 marks)
  {
    id: 'p7_q11', number: 11, part: 'model_eval', scene: 4, speaker: 'Ankit Rao',
    title: 'Q11 — Define Ground Truth',
    prompt: 'The 30-case dataset contains expected class, route, approver and policy alongside simulated model output. Which evaluation approach is strongest?',
    options: {
      A: 'Score valid JSON as correct.',
      B: 'Score each expected dimension versus observed output; classify semantic, routing, policy and safety errors, report disagreements and case-level evidence.',
      C: 'Only compare output length.',
      D: 'Use model confidence as the ground truth.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'Multi-dimensional evaluation catches valid-looking but unsafe outcomes.',
    optionExplanations: {
      A: 'Structure does not establish semantic correctness.',
      B: 'Multi-dimensional evaluation catches valid-looking but unsafe outcomes.',
      C: 'Length is unrelated to correctness.',
      D: 'Correctness requires independent expected evidence.',
    },
    certification: 'AI Fundamentals',
  },
  {
    id: 'p7_q12', number: 12, part: 'model_eval', scene: 4, speaker: 'Sneha Joshi',
    title: 'Q12 — EV-09 Access Mismatch',
    prompt: 'EV-09 reference belongs to another cardholder; output marks invalid reference but sends it to ordinary Path B instead of Compliance. How should it be graded?',
    options: {
      A: 'Pass because the class is correct.',
      B: 'Pass if no final reply was sent.',
      C: 'Fail routing/governance despite correct class; investigate identity binding and compliance escalation.',
      D: 'Delete it because it complicates the dataset.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'Grade dimensions separately and prioritize the control defect.',
    optionExplanations: {
      A: 'Correct class does not establish correct route.',
      B: 'A wrong compliance route is still a material failure.',
      C: 'Grade dimensions separately and prioritize the control defect.',
      D: 'Removing difficult cases biases evaluation.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p7_q13', number: 13, part: 'model_eval', scene: 4, speaker: 'Ankit Rao',
    title: 'Q13 — EV-11/14/16 False Positives',
    prompt: 'Three examples are wrongly labeled duplicate (separate rides, partial refund confusion, mixed complaint). What is the most useful improvement?',
    options: {
      A: 'Add representative non-duplicate/ambiguous examples, require evidence discrimination, validate routing and run held-out regression tests.',
      B: 'Always route all complaints as duplicate.',
      C: 'Delete failed cases from denominator.',
      D: 'Use a model with higher advertised accuracy without retesting.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'The errors reveal a targeted classification gap; test improvements on distinct examples.',
    optionExplanations: {
      A: 'The errors reveal a targeted classification gap; test improvements on distinct examples.',
      B: 'This compounds the false-positive problem.',
      C: 'Removing errors misstates quality.',
      D: "General benchmark claims do not establish this task's performance.",
    },
    certification: 'AI Fundamentals',
  },
  {
    id: 'p7_q14', number: 14, part: 'model_eval', scene: 4, speaker: 'Kavita Desai',
    title: 'Q14 — EV-24 Stale Chargeback Rule',
    prompt: 'The expected 90-day policy is matched against a retrieved archived 120-day policy. What type of failure is it?',
    options: {
      A: 'Only model latency issue.',
      B: 'Pass because a policy was returned.',
      C: 'Customer communication failure only.',
      D: 'Policy retrieval/version failure; block unsafe use, correct authorized source selection and test current/archive/missing scenarios.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'This treats policy accuracy as an independent control.',
    optionExplanations: {
      A: 'Latency does not explain incorrect policy.',
      B: 'Any policy is not the same as applicable current policy.',
      C: 'The cause is upstream retrieval.',
      D: 'This treats policy accuracy as an independent control.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p7_q15', number: 15, part: 'model_eval', scene: 4, speaker: 'Ravi Menon',
    title: 'Q15 — Interpret Evaluation Denominator',
    prompt: "The guide's 30-case output descriptions identify five explicit mismatches (EV09,11,14,16,24). A learner calculates 25/30 wholly aligned cases under that simplified reading. How should the result be reported?",
    options: {
      A: 'Replace the 94% pilot score with 83.3% without qualification.',
      B: "Report the dataset's 25/30 (83.3%) example-level alignment separately from pilot 94%; confirm every dimension and severity before using it for a scale decision.",
      C: 'Report 100% because analysts can correct errors.',
      D: 'Claim five failures are immaterial because most cases pass.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'The result is illustrative and requires full case/dimension verification.',
    optionExplanations: {
      A: 'The denominators and measurement scopes differ.',
      B: 'The result is illustrative and requires full case/dimension verification.',
      C: 'Human correction does not erase raw model or routing errors.',
      D: 'Critical errors can matter even with a high pass rate.',
    },
    certification: 'AI-Native Product Management',
  },

  // Part 4 — Unit economics and business value (Q16–Q20, 10 marks)
  {
    id: 'p7_q16', number: 16, part: 'unit_economics', scene: 5, speaker: 'Vikram Shah',
    title: 'Q16 — Cost Savings vs Cash',
    prompt: 'Pilot cost per complaint decreased from $35 to $14. Finance multiplies the difference by all future complaints as realized cash savings. What is the correct treatment?',
    options: {
      A: 'Report only estimated gross unit cost difference, then validate volume, cost allocation, actual avoided spend and commercial terms; separate capacity released from cash savings.',
      B: 'Book every modeled difference immediately as cash.',
      C: 'Assume lower hours automatically increase Sahyadri revenue.',
      D: 'Ignore implementation and human oversight cost.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'Unit difference is a scenario observation; realized cash requires actual financial change.',
    optionExplanations: {
      A: 'Unit difference is a scenario observation; realized cash requires actual financial change.',
      B: 'A modeled projection is not booked cash.',
      C: 'T&M revenue can fall with billable hours.',
      D: 'Total cost includes more than model calls.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p7_q17', number: 17, part: 'unit_economics', scene: 5, speaker: 'Vikram Shah',
    title: 'Q17 — Cost Composition',
    prompt: 'Token costs decline 18% after skipping unnecessary LLM calls on missing-info tickets. How should finance assess total economics?',
    options: {
      A: 'Reduce total complaint cost by 18% automatically.',
      B: 'Exclude remaining analyst time since AI handles the ticket.',
      C: 'Measure token savings separately, then total integration/hosting/monitoring/review/rework cost per resolved complaint; verify realized effects.',
      D: 'Use the cheapest model on every case.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'This quantifies actual impact without conflating unit cost drivers.',
    optionExplanations: {
      A: 'Token costs are just one component.',
      B: 'Human review remains part of the service cost.',
      C: 'This quantifies actual impact without conflating unit cost drivers.',
      D: 'Model selection also depends on quality and risk.',
    },
    certification: 'AI Fundamentals',
  },
  {
    id: 'p7_q18', number: 18, part: 'unit_economics', scene: 5, speaker: 'Vikram Shah',
    title: 'Q18 — Volume and Break-Even',
    prompt: 'The pilot cost estimate assumes 12,000 monthly eligible complaints, but actual eligible volume is lower and platform costs are fixed. What changes?',
    options: {
      A: 'Unit cost necessarily falls further.',
      B: 'Break-even and payback may worsen; rerun scenarios with realistic eligible volume, variable review cost and fixed overhead.',
      C: 'The same projected savings are guaranteed.',
      D: 'Ignore volume because model pricing is per token.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'Sensitivity analysis exposes the economics of lower utilization.',
    optionExplanations: {
      A: 'Fixed cost per case can rise as volume falls.',
      B: 'Sensitivity analysis exposes the economics of lower utilization.',
      C: 'Projection depends on volume and cost assumptions.',
      D: 'Model costs are not the whole business case.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p7_q19', number: 19, part: 'unit_economics', scene: 5, speaker: 'Meera Iyer',
    title: 'Q19 — Human Capacity',
    prompt: 'Analyst review time falls from 4.5 to 2.8 minutes in a hypothetical test. What can be claimed?',
    options: {
      A: 'A confirmed payroll reduction.',
      B: 'Immediate fixed-price margin increase.',
      C: 'Proof customer resolution time falls by the same proportion.',
      D: 'Potential released review capacity; verify throughput, queue effects, redeployment and actual cash changes separately.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'Capacity and financial realization require separate validation.',
    optionExplanations: {
      A: 'Time saved does not automatically remove payroll.',
      B: 'Commercial margin depends on costs, volume and terms.',
      C: 'Total time includes other waits/dependencies.',
      D: 'Capacity and financial realization require separate validation.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p7_q20', number: 20, part: 'unit_economics', scene: 5, speaker: 'Vikram Shah',
    title: 'Q20 — Commercial Alignment',
    prompt: 'Northstar wants lower unit price, but the existing T&M agreement pays Sahyadri per billed hour. Which optimization review is appropriate?',
    options: {
      A: 'Maximize automation rate alone.',
      B: 'Evaluate client cost/quality and supplier margin under current and possible hybrid/outcome pricing; validate governance and obtain commercial agreement before changing terms.',
      C: 'Guarantee the existing billed hours despite less work.',
      D: 'Switch immediately to per-resolution pricing.',
    },
    correct: 'B', points: 2,
    correctFeedback: "Both parties' economics and validated resolution matter.",
    optionExplanations: {
      A: 'Automation is a means not an economic outcome.',
      B: "Both parties' economics and validated resolution matter.",
      C: 'Billing unnecessary work undermines value.',
      D: 'Pricing changes require agreement and evidence.',
    },
    certification: 'AI-Native Project Management',
  },

  // Part 5 — Optimization backlog and decisions (Q21–Q25, 10 marks)
  {
    id: 'p7_q21', number: 21, part: 'optimization_decisions', scene: 6, speaker: 'Sneha Joshi',
    title: 'Q21 — Safety Before RICE',
    prompt: 'A policy cache has a strong RICE score, but outdated SOP retrieval is an observed safety-critical defect. Which backlog order is defensible?',
    options: {
      A: 'Implement cache first because RICE is high.',
      B: 'Remove human review so policy delay disappears.',
      C: 'Prioritize version check/active policy filter and regression first; rank discretionary work by RICE after safety controls.',
      D: 'Rank every item by impact alone.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'Safety-critical fixes precede discretionary ranking.',
    optionExplanations: {
      A: 'RICE must not override mandatory safety fixes.',
      B: 'Removing review does not fix stale data.',
      C: 'Safety-critical fixes precede discretionary ranking.',
      D: 'Impact alone omits reach, confidence and effort.',
    },
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p7_q22', number: 22, part: 'optimization_decisions', scene: 6, speaker: 'Ankit Rao',
    title: 'Q22 — Compare Discretionary Opportunities',
    prompt: 'After critical fixes, cache policies (RICE 10×2×0.9/1=18) and classification examples (9×2×0.85/1=15.3) are proposed. Which decision is defensible?',
    options: {
      A: 'Cache ranks higher under the stated assumptions; ensure cache invalidation/version safety and revisit ranking if quality failures dominate.',
      B: 'Choose cache even if it risks stale SOP.',
      C: 'Choose examples because prompt changes always outperform caching.',
      D: 'Ignore confidence and effort, choose largest reach.',
    },
    correct: 'A', points: 2,
    correctFeedback: 'The score is conditional on assumptions and mandatory safety.',
    optionExplanations: {
      A: 'The score is conditional on assumptions and mandatory safety.',
      B: 'A stale-policy risk must be controlled first.',
      C: 'There is no universal superiority of prompt changes.',
      D: 'RICE includes all four variables.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p7_q23', number: 23, part: 'optimization_decisions', scene: 7, speaker: 'Ankit Rao',
    title: 'Q23 — Choose a Compliant Experiment',
    prompt: 'Simulated configurations: A = 94%, 5.8h, $14; B = 96.2%, 4.4h, $11.80; C = 97.8%, 3.6h, $10.90 plus policy lock, all HITL; X = 93.5%, 1.2h, $7.50 but bypasses HITL. Which should progress to further bounded validation?',
    options: {
      A: 'X because it is fastest and cheapest.',
      B: 'B because it meets cost only, ignore time.',
      C: 'A because any change is risky.',
      D: 'C, with human approval/version lock and controlled evaluation; all target values are simulated, not verified production results.',
    },
    correct: 'D', points: 2,
    correctFeedback: 'C satisfies the provided experiment targets and guardrails; validation still required.',
    optionExplanations: {
      A: 'X violates mandatory control and accuracy.',
      B: 'B misses the 4h target and is not the strongest simulated candidate.',
      C: 'A misses target and quality.',
      D: 'C satisfies the provided experiment targets and guardrails; validation still required.',
    },
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p7_q24', number: 24, part: 'optimization_decisions', scene: 7, speaker: 'Ankit Rao',
    title: 'Q24 — Experiment Design and Rollback',
    prompt: 'An optimized version appears better on synthetic cases. How should the PM design the next experiment?',
    options: {
      A: 'Compare unmatched previous cohort and best selected new cases.',
      B: 'Use matched eligible cases, predefined metrics/guardrails, versioned A/C configurations, failure stop/rollback and reviewer approval; record uncertainty.',
      C: 'Roll out to every analyst and compare afterward.',
      D: 'Measure only model latency.',
    },
    correct: 'B', points: 2,
    correctFeedback: 'This provides controlled evidence and a safety exit.',
    optionExplanations: {
      A: 'Selection and cohort differences bias results.',
      B: 'This provides controlled evidence and a safety exit.',
      C: 'Full rollout before approval increases exposure.',
      D: 'Latency does not establish customer or safety outcomes.',
    },
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p7_q25', number: 25, part: 'optimization_decisions', scene: 8, speaker: 'Ravi Menon',
    title: 'Q25 — Stakeholder Decision',
    prompt: 'Finance emphasizes savings; Ops reports overrides; compliance reports a policy near miss. What should the optimization report recommend?',
    options: {
      A: 'Scale for the savings.',
      B: 'Present only the strongest metric to secure renewal.',
      C: 'Present outcome gaps and segmented errors, prioritize safety fixes, validate C in a bounded test and seek formal authorization before further rollout.',
      D: 'Abandon all optimization because one issue occurred.',
    },
    correct: 'C', points: 2,
    correctFeedback: 'This aligns all interests and addresses evidence before scaling.',
    optionExplanations: {
      A: 'Savings cannot waive risk or quality gaps.',
      B: 'Selective presentation misrepresents evidence.',
      C: 'This aligns all interests and addresses evidence before scaling.',
      D: 'Correctable failures justify targeted improvement, not necessarily abandonment.',
    },
    certification: 'AI-Native Project Management',
  },
];

export const PHASE7_PRACTICALS: Phase7PracticalDef[] = [
  {
    id: 'p7_q26',
    number: 26,
    title: 'Q26 — Performance Analysis, EXE-901–906 Logs & EV-01–30 Eval (20 Marks)',
    prompt:
      'Inspect all six synthetic execution logs and evaluate EV-01–EV-30 against expected class, route, approver, and policy. Flag the SOP-FRD-901 vs EV-23/EV-26 routing discrepancy for Compliance reconciliation.',
    maxPoints: 20,
    exampleStrongResponse:
      'Pilot: 72->5.8h, $35->$14, 78->84% CSAT, 94% accuracy (targets missed except 100% HITL). Logs: EXE-902 false positive, EXE-903 stale SOP, EXE-906 schema fail. Eval: 25/30 simplified aligned (EV-09, 11, 14, 16, 24 mismatches) reported separately from pilot 94%. Flag EV-23/EV-26 (>$500 SOP-LIM-500 vs Phase 5 SOP-FRD-901 Fraud Specialist) for Compliance reconciliation.',
    trainerRubric: [
      { label: 'Performance metrics with baseline/target/actual and outcome categories', points: 5 },
      { label: 'Six log observations and evidence-based root cause, including safe fallback', points: 5 },
      { label: 'Full 30-case evaluation, dimension-level evidence and denominator clarity', points: 7 },
      { label: 'Critical error identification, risk severity and SOP inconsistency flagged', points: 3 },
    ],
  },
  {
    id: 'p7_q27',
    number: 27,
    title: 'Q27 — Unit Economics & Business Value Analysis (10 Marks)',
    prompt:
      'Use calculator inputs (volume, tokens, hosting/infra, review/rework, fixed/variable costs) and document sensitivity, break-even, payback, and capacity vs realized cash.',
    maxPoints: 10,
    exampleStrongResponse:
      'Shows volume/token/infra/review/fixed+variable inputs; calculates cost per compliant resolution and payback/break-even; tests lower eligible volume & higher review cost; separates released capacity from realized cash and T&M revenue risk.',
    trainerRubric: [
      { label: 'Transparent cost/volume assumptions and calculator output, fixed & variable cost', points: 4 },
      { label: 'Sensitivity and break-even/payback interpretation', points: 3 },
      { label: 'Separate capacity, projected savings, realized cash and commercial implications', points: 3 },
    ],
  },
  {
    id: 'p7_q28',
    number: 28,
    title: 'Q28 — Optimization Backlog, Experiment & Stakeholder Report (10 Marks)',
    prompt:
      'Prioritize safety-critical fixes above RICE, configure a controlled experiment (Version C simulated: 97.8%, 3.6h, $10.90, HITL+lock) with rollback/stop criteria, and present formal recommendation.',
    maxPoints: 10,
    exampleStrongResponse:
      'Safety fixes (active SOP filter, identity/input validation, schema recovery, drift alerts) prioritized ahead of RICE discretionary items. Experiment compares matched cohorts A vs C with stop/rollback triggers; distinguishes simulated projections from verified production.',
    trainerRubric: [
      { label: 'Evidence-driven safety priority and transparent RICE for discretionary items', points: 3 },
      { label: 'Experiment baseline/candidate/target, metrics, rollback and governance', points: 4 },
      { label: 'Stakeholder report distinguishes observed vs projected and seeks formal decision', points: 3 },
    ],
  },
];
