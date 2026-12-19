import { CompetencyId } from './certifications';

export type McqOptionKey = 'A' | 'B' | 'C' | 'D';

export interface McqQuestion {
  id: 'mcq1' | 'mcq2' | 'mcq3' | 'mcq4' | 'mcq5';
  scene: number;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<McqOptionKey, string>;
  correct: McqOptionKey;
  correctFeedback: string;
  incorrectFeedback: string;
  competency: CompetencyId;
  competencyLabel: string;
  points: number;
}

export interface DecisionQuestion {
  id: 'dec1' | 'dec2' | 'dec3';
  title: string;
  prompt: string;
  options: Record<McqOptionKey, string>;
  correct: McqOptionKey;
  feedback: string;
  incorrectFeedback: string;
  competency: CompetencyId;
  competencyLabel: string;
  points: number;
}

export const CONCEPTUAL_MCQS: McqQuestion[] = [
  {
    id: 'mcq1',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'MCQ 1 — Client Acquisition',
    prompt:
      'Another supplier quoted $4.81 million, while we quoted $4.96 million. Why might Northstar still select us?',
    options: {
      A: 'The highest quotation always wins.',
      B: 'Price, experience and delivery capability influence supplier selection.',
      C: 'Northstar must select an Indian company.',
      D: 'Contract value is irrelevant.',
    },
    correct: 'B',
    correctFeedback:
      'Exactly. Clients evaluate the overall ability to deliver the required service, including experience, capability, risk and commercial terms.',
    incorrectFeedback:
      'Review the supplier comparison document. Consider what a client might lose by choosing a cheaper supplier that cannot deliver the required quality.',
    competency: 'ai_native_project_mgmt',
    competencyLabel: 'AI-Native Project Management — Procurement and delivery',
    points: 5,
  },
  {
    id: 'mcq2',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'MCQ 2 — Staff Augmentation',
    prompt:
      'Northstar defines the complaint-handling procedures, while Sahyadri supplies professionals to execute them. Which model does this most closely represent?',
    options: {
      A: 'Product licensing',
      B: 'Revenue sharing',
      C: 'Staff augmentation',
      D: 'Software subscription',
    },
    correct: 'C',
    correctFeedback:
      'In this case, the client defines how the work should be performed and the service provider supplies the required professionals.',
    incorrectFeedback:
      'Look at Contract Summary (DOC-03): Northstar owns the SOPs while Sahyadri supplies the 59 professionals.',
    competency: 'ai_native_project_mgmt',
    competencyLabel: 'AI-Native Project Management — Delivery models',
    points: 5,
  },
  {
    id: 'mcq3',
    scene: 3,
    speaker: 'Vikram',
    title: 'MCQ 3 — Commercial Understanding',
    prompt:
      'Assume we deliver 1,000 billable hours at these rates ($28/hr billing, $11/hr delivery cost). What is our gross profit before other company expenses?',
    options: {
      A: '$28,000',
      B: '$11,000',
      C: '$17,000',
      D: '$39,000',
    },
    correct: 'C',
    correctFeedback:
      'Revenue is $28,000. Delivery cost is $11,000. The difference is $17,000 in gross profit.',
    incorrectFeedback:
      'Use the interactive calculator above with 1,000 hours: Gross profit = Revenue ($28,000) − Delivery cost ($11,000).',
    competency: 'ai_native_project_mgmt',
    competencyLabel: 'AI-Native Project Management — Financial understanding',
    points: 5,
  },
  {
    id: 'mcq4',
    scene: 3,
    speaker: 'Vikram',
    title: 'MCQ 4 — Business Model Pressure',
    prompt:
      'Suppose technology reduces the required billable hours from 1,000 to 500, while our hourly rate stays unchanged. What happens to billing revenue for this workload?',
    options: {
      A: 'Revenue doubles.',
      B: 'Revenue decreases by 50%.',
      C: 'Revenue remains unchanged.',
      D: 'Revenue increases by 50%.',
    },
    correct: 'B',
    correctFeedback:
      'Billing revenue falls from $28,000 to $14,000. This creates an important commercial challenge for companies that earn revenue through billable hours.',
    incorrectFeedback:
      'Try setting the calculator slider from 1,000 hours down to 500 hours and observe what happens to Revenue.',
    competency: 'ai_native_product_mgmt',
    competencyLabel: 'AI-Native Product Management — Business model analysis',
    points: 5,
  },
  {
    id: 'mcq5',
    scene: 4,
    speaker: 'Meera',
    title: 'MCQ 5 — Standard Operating Procedure',
    prompt:
      'Why should two analysts follow the same documented procedure when handling identical duplicate-payment complaints?',
    options: {
      A: 'To increase billable hours.',
      B: 'To eliminate every human decision.',
      C: 'To maintain consistency and reduce errors.',
      D: 'To avoid reviewing transaction records.',
    },
    correct: 'C',
    correctFeedback:
      'A standard operating procedure creates consistency across employees while preserving escalation paths for exceptions that require judgment.',
    incorrectFeedback:
      'Think about why Northstar Bank enforces SOP-CARD-204 across all 59 complaint analysts.',
    competency: 'ai_native_project_mgmt',
    competencyLabel: 'AI-Native Project Management — Process governance',
    points: 5,
  },
];

export const MANAGERIAL_DECISIONS: DecisionQuestion[] = [
  {
    id: 'dec1',
    title: 'Decision 1 — Time Analysis',
    prompt:
      'Based on the operational records, which step contributes the most to total elapsed time in the duplicate complaint?',
    options: {
      A: 'Reading the complaint',
      B: 'Retrieving transaction details',
      C: 'Checking policies and waiting for approvals',
      D: 'Preparing the response',
    },
    correct: 'C',
    feedback:
      'The policy step involves five minutes of active work and 120 minutes of waiting. It contributes the largest amount of elapsed time in this example.',
    incorrectFeedback:
      'Review the simulated operational timing data: Read (12m), Retrieve (19m), Check policies (5m active + 120m wait = 125m), Respond (26m).',
    competency: 'ai_native_product_mgmt',
    competencyLabel: 'AI-Native Product Management — Bottleneck diagnosis',
    points: 6,
  },
  {
    id: 'dec2',
    title: 'Decision 2 — Human Judgment',
    prompt:
      'Which situation requires the greatest level of human judgment under the fictional Northstar rulebook?',
    options: {
      A: 'Reading a clearly written complaint',
      B: 'Retrieving transaction records',
      C: 'Applying policy to a suspected fraud exception',
      D: 'Recording a ticket number',
    },
    correct: 'C',
    feedback:
      'Suspected fraud exceptions involve risk, ambiguity and specialist judgment.',
    incorrectFeedback:
      'Compare NS-001 (routine duplicate) with NS-003 ($1,200 unauthorized transaction under SOP-FRD-901).',
    competency: 'ai_agents_orchestration',
    competencyLabel: 'AI Agents & Orchestration — Human-in-the-loop judgment',
    points: 7,
  },
  {
    id: 'dec3',
    title: 'Decision 3 — Automation Opportunity',
    prompt:
      'Which activity would you investigate first for automation, based on repeatability and operational risk?',
    options: {
      A: 'Automatically approving suspected fraud cases',
      B: 'Retrieving relevant transaction details using verified identifiers and approved access',
      C: 'Automatically issuing every refund',
      D: 'Automatically rejecting incomplete complaints',
    },
    correct: 'B',
    feedback:
      'Retrieving transaction details is a structured, repeatable activity that can be investigated for automation while retaining appropriate access controls.',
    incorrectFeedback:
      'Avoid auto-approving fraud or refunds. Look for a structured, repeatable read/lookup step with low operational risk.',
    competency: 'ai_fundamentals',
    competencyLabel: 'AI Fundamentals — Repeatability & automation suitability',
    points: 7,
  },
];

export type ProcessRowKey = 'row1' | 'row2' | 'row3' | 'row4';
export type ProcessColKey = 'exactTask' | 'requiredInfo' | 'owner' | 'bottlenecks';

export interface ProcessRowCellValues {
  exactTask: string;
  requiredInfo: string;
  owner: string;
  bottlenecks: string;
  notes?: string;
  evidenceRef?: string;
}

export interface ProcessRowDefinition {
  key: ProcessRowKey;
  label: string;
  exactTaskOptions: string[];
  requiredInfoOptions: string[];
  ownerOptions: string[];
  bottleneckOptions: string[];
  answerKey: {
    exactTask: string;
    requiredInfo: string;
    owner: string;
    bottlenecks: string;
  };
}

export const PROCESS_MAP_ROWS: ProcessRowDefinition[] = [
  {
    key: 'row1',
    label: '1. Read and understand complaint',
    exactTaskOptions: [
      "Read and classify the customer's complaint.",
      'Issue immediate automated refund.',
      'Approve fraud escalation without reading.',
      'Close the ticket in CRM.',
    ],
    requiredInfoOptions: [
      'Complaint message, customer reference and transaction context.',
      'Only the final settlement bank fee.',
      'Supplier quotation matrix.',
      'Annual employee review score.',
    ],
    ownerOptions: [
      'Complaint analyst.',
      'Finance Manager.',
      'External merchant.',
      'Automated payout bot.',
    ],
    bottleneckOptions: [
      'Incomplete or ambiguous customer information.',
      'Too many team leads signing off.',
      'Excessive automated approvals.',
      'Hardware printer jam.',
    ],
    answerKey: {
      exactTask: "Read and classify the customer's complaint.",
      requiredInfo: 'Complaint message, customer reference and transaction context.',
      owner: 'Complaint analyst.',
      bottlenecks: 'Incomplete or ambiguous customer information.',
    },
  },
  {
    key: 'row2',
    label: '2. Retrieve transaction details',
    exactTaskOptions: [
      'Locate and verify the relevant transaction.',
      'Write a legal response to the cardholder.',
      'Negotiate supplier pricing.',
      'Update HR staffing roster.',
    ],
    requiredInfoOptions: [
      'Transaction ID, date, amount and account records.',
      'Employee salary band and tenure.',
      'Marketing campaign click rate.',
      'Office seating plan.',
    ],
    ownerOptions: [
      'Complaint analyst.',
      'Delivery Head only.',
      'Cardholder.',
      'Procurement officer.',
    ],
    bottleneckOptions: [
      'Missing records, incorrect references or system delays.',
      'Over-staffed senior management.',
      'Zero transaction volume.',
      'Customer satisfaction survey length.',
    ],
    answerKey: {
      exactTask: 'Locate and verify the relevant transaction.',
      requiredInfo: 'Transaction ID, date, amount and account records.',
      owner: 'Complaint analyst.',
      bottlenecks: 'Missing records, incorrect references or system delays.',
    },
  },
  {
    key: 'row3',
    label: '3. Check bank policies',
    exactTaskOptions: [
      'Identify applicable policies and determine required actions or escalation.',
      'Delete duplicate ledger entries directly.',
      'Skip SOPs to save billable hours.',
      'Send promotional offers to the customer.',
    ],
    requiredInfoOptions: [
      'Bank SOP, complaint category and verified records.',
      'Unverified social media posts.',
      'Supplier A quotation.',
      'Office Wi-Fi credentials.',
    ],
    ownerOptions: [
      'Analyst, senior analyst or specialist depending on risk.',
      'Receptionist.',
      'Merchant cashier.',
      'Finance intern.',
    ],
    bottleneckOptions: [
      'Complex exceptions, policy interpretation and waiting for approvals.',
      'Too few SOP documents.',
      'Instant automated approval.',
      'Short customer messages.',
    ],
    answerKey: {
      exactTask: 'Identify applicable policies and determine required actions or escalation.',
      requiredInfo: 'Bank SOP, complaint category and verified records.',
      owner: 'Analyst, senior analyst or specialist depending on risk.',
      bottlenecks: 'Complex exceptions, policy interpretation and waiting for approvals.',
    },
  },
  {
    key: 'row4',
    label: '4. Respond to customer',
    exactTaskOptions: [
      'Prepare and communicate the verified resolution or next steps.',
      'Archive the complaint without replying.',
      'Re-bill the customer for hourly fees.',
      'Rewrite the bank SOP.',
    ],
    requiredInfoOptions: [
      'Investigation findings, applicable policy and approvals.',
      'Raw unverified telemetry logs only.',
      'Competitor bid prices.',
      'Internal payroll spreadsheet.',
    ],
    ownerOptions: [
      'Complaint analyst or authorized reviewer.',
      'External courier.',
      'HR recruiter.',
      'Procurement lead.',
    ],
    bottleneckOptions: [
      'Pending approval, incomplete findings or communication review.',
      'Customer speaking too quickly.',
      'Zero compliance rules.',
      'Excessive system uptime.',
    ],
    answerKey: {
      exactTask: 'Prepare and communicate the verified resolution or next steps.',
      requiredInfo: 'Investigation findings, applicable policy and approvals.',
      owner: 'Complaint analyst or authorized reviewer.',
      bottlenecks: 'Pending approval, incomplete findings or communication review.',
    },
  },
];
