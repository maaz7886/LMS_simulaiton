export type DocumentId = 'doc_client_req' | 'doc_supplier_comp' | 'doc_contract_summary';

export interface SimulationDocument {
  id: DocumentId;
  code: string;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
  sections: { heading: string; content: string[] }[];
}

export const PHASE1_DOCUMENTS: SimulationDocument[] = [
  {
    id: 'doc_client_req',
    code: 'DOC-01',
    title: 'Client Requirement — Northstar Bank',
    category: 'Client Brief',
    summary: 'Card complaint management scope, expected daily volume, and staffing requirements.',
    highlights: [
      'Northstar Bank (United States) receives hundreds of card-related complaints daily.',
      'Complaint types: duplicate transactions, unauthorized transactions, delayed refunds, incorrect charges, payment disputes.',
      'Requires 59 dedicated complaint-handling professionals for an initial 6-month engagement.',
    ],
    sections: [
      {
        heading: 'Business Background',
        content: [
          'Client: Northstar Bank (United States, Banking and Financial Services).',
          'Northstar Bank receives hundreds of card-related customer complaints every day and decided to outsource operations to an Indian IT services provider.',
        ],
      },
      {
        heading: 'Resource Structure (59 Professionals)',
        content: [
          '3 Team Leads — 10 years of experience',
          '22 Senior Complaint Analysts — 5 years of experience',
          '34 Complaint Analysts — 2 years of experience',
        ],
      },
    ],
  },
  {
    id: 'doc_supplier_comp',
    code: 'DOC-02',
    title: 'Supplier Comparison Matrix',
    category: 'Procurement',
    summary: 'Four fictional supplier quotations for 59 professionals over 6 months.',
    highlights: [
      'Supplier A: $5.18M | Sahyadri Tech: $4.96M | Supplier C: $5.42M | Supplier D: $4.81M.',
      'Supplier D was cheaper ($4.81M), yet Northstar selected Sahyadri Tech ($4.96M).',
      'Supplier selection weighs pricing, experience, delivery capability, risk, and domain expertise.',
    ],
    sections: [
      {
        heading: 'Supplier Quotations (59 Professionals · 6 Months)',
        content: [
          'Supplier A: $5.18 million',
          'Sahyadri Tech (Selected): $4.96 million',
          'Supplier C: $5.42 million',
          'Supplier D: $4.81 million',
        ],
      },
      {
        heading: 'Evaluation Criteria',
        content: [
          'Pricing is only one factor. Clients evaluate overall delivery capability, banking domain experience, operational risk, and SLA reliability.',
        ],
      },
    ],
  },
  {
    id: 'doc_contract_summary',
    code: 'DOC-03',
    title: 'Contract Summary — Sahyadri Tech & Northstar Bank',
    category: 'Commercial & Legal',
    summary: 'Commercial model, resource mix, and governance boundaries.',
    highlights: [
      'Total resources: 59 professionals | Duration: 6 months | Contract value: $4.96 million.',
      'Commercial model: Time and Materials (T&M) with hourly billing.',
      'Northstar Bank defines complaint-handling procedures; Sahyadri Tech supplies professionals to execute them (Staff Augmentation).',
    ],
    sections: [
      {
        heading: 'Commercial Terms',
        content: [
          'Contract value: $4.96 million over 6 months · Time and Materials (Hourly Billing).',
          'Northstar Bank owns SOPs and approval thresholds; Sahyadri Tech supplies trained staff.',
        ],
      },
    ],
  },
];

export const PHASE1_TIMING_DATA = {
  title: 'Illustrative Routine Duplicate Complaint Timing (Fictional Prototype Data)',
  steps: [
    { step: '1. Read complaint', activeMin: 2, waitingMin: 10 },
    { step: '2. Retrieve transaction', activeMin: 4, waitingMin: 15 },
    { step: '3. Check policies', activeMin: 5, waitingMin: 120 },
    { step: '4. Prepare customer response', activeMin: 6, waitingMin: 20 },
  ],
  totalActiveMin: 17,
  totalWaitingMin: 165,
  totalElapsedMin: 182,
};

export type TicketId = 'NS-001' | 'NS-002' | 'NS-003';
export type WorkflowStepIndex = 0 | 1 | 2 | 3;

export interface StepQuestion {
  id: 'doing' | 'info' | 'owner' | 'delays';
  question: string;
  answer: string;
  evidenceNote: string;
}

export interface TicketStepData {
  stepTitle: string;
  fields: { label: string; value: string }[];
  questions: StepQuestion[];
}

export interface ComplaintTicket {
  id: TicketId;
  category: string;
  amount: string;
  riskLevel: 'Routine' | 'Medium' | 'High Risk (Fraud Exception)';
  customerMessage: string;
  steps: [TicketStepData, TicketStepData, TicketStepData, TicketStepData];
}

export const PHASE1_TICKETS: ComplaintTicket[] = [
  {
    id: 'NS-001',
    category: 'Duplicate transaction',
    amount: '$100',
    riskLevel: 'Routine',
    customerMessage:
      'I made one purchase of $100 yesterday, but my account shows two charges. Please investigate and refund the additional amount.',
    steps: [
      {
        stepTitle: 'Step 1 — Read and Understand the Complaint',
        fields: [
          { label: 'Complaint Category', value: 'Duplicate transaction (Billing)' },
          { label: 'Relevant Information', value: 'Single $100 purchase, two posted charges.' },
          { label: 'Missing Information', value: 'Merchant name and exact timestamp on receipt.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'I am reading the customer’s message to classify this as a duplicate-charge complaint and checking what details are missing.',
            evidenceNote: 'NS-001 Step 1: Analyst classifies duplicate $100 charge and flags missing merchant/time.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Customer reference ID, transaction date, amount ($100), and merchant mention.',
            evidenceNote: 'NS-001 Step 1 Info: Customer ref, date, amount, and complaint text.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'A Complaint Analyst handles initial intake and classification.',
            evidenceNote: 'NS-001 Step 1 Owner: Complaint Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting 10 minutes in the intake queue plus unclear customer messages.',
            evidenceNote: 'NS-001 Step 1 Delay: 10m queue wait + ambiguous info (2m active).',
          },
        ],
      },
      {
        stepTitle: 'Step 2 — Retrieve Transaction Details',
        fields: [
          { label: 'Transaction IDs', value: 'TXN-88412-A and TXN-88412-B (12 sec apart)' },
          { label: 'Amount & Status', value: '$100.00 each · Both settled at Harbor Market #402' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Querying the core card ledger to verify whether both $100 entries settled or if one is a temporary hold.',
            evidenceNote: 'NS-001 Step 2: Verified two settled $100 entries 12 seconds apart.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Transaction IDs, settlement status, exact timestamps, and merchant terminal codes.',
            evidenceNote: 'NS-001 Step 2 Info: Ledger IDs, settlement status, timestamps.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'A Complaint Analyst performs the ledger lookup.',
            evidenceNote: 'NS-001 Step 2 Owner: Complaint Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting 15 minutes for payment-system queue access and switching across legacy screens.',
            evidenceNote: 'NS-001 Step 2 Delay: 15m queue/system latency (4m active).',
          },
        ],
      },
      {
        stepTitle: 'Step 3 — Check Bank Policies',
        fields: [
          { label: 'Applicable Policy', value: 'SOP-DUP-104 (Routine duplicate ≤ $250)' },
          { label: 'Escalation / Approval', value: 'Routine reversal — Senior Analyst sign-off queue' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Checking Northstar Bank’s SOP-DUP-104 to confirm reversal eligibility and approval limits.',
            evidenceNote: 'NS-001 Step 3: Checking SOP-DUP-104 reversal eligibility and sign-off queue.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Northstar SOP threshold ($250), verified ledger proof, and approval queue status.',
            evidenceNote: 'NS-001 Step 3 Info: Bank SOP, verified records, approval queue.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst prepares the check; Senior Analyst or Team Lead signs off.',
            evidenceNote: 'NS-001 Step 3 Owner: Analyst + Senior Analyst sign-off.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: '120 minutes spent waiting in the policy sign-off queue for only 5 minutes of active review!',
            evidenceNote: 'NS-001 Step 3 Bottleneck: 120m waiting vs 5m active policy review.',
          },
        ],
      },
      {
        stepTitle: 'Step 4 — Respond to Customer',
        fields: [
          { label: 'Resolution', value: 'Approve $100 duplicate reversal and send confirmation' },
          { label: 'SLA Window', value: '3–5 business days' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Drafting the customer refund notice using Northstar’s approved template and logging closure.',
            evidenceNote: 'NS-001 Step 4: Drafting approved refund communication.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Verified findings, reversal reference ID, and Senior Analyst approval.',
            evidenceNote: 'NS-001 Step 4 Info: Findings, SOP citation, approval.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst or authorized reviewer.',
            evidenceNote: 'NS-001 Step 4 Owner: Complaint Analyst / Authorized Reviewer.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting 20 minutes for final QA/approval sign-off before sending.',
            evidenceNote: 'NS-001 Step 4 Delay: 20m waiting for final sign-off (6m active).',
          },
        ],
      },
    ],
  },
  {
    id: 'NS-002',
    category: 'Delayed refund',
    amount: '$250',
    riskLevel: 'Medium',
    customerMessage:
      'I returned an order 12 days ago and the merchant confirmed the refund, but $250 still has not appeared on my card.',
    steps: [
      {
        stepTitle: 'Step 1 — Read and Understand the Complaint',
        fields: [
          { label: 'Complaint Category', value: 'Delayed refund (Settlement tracking)' },
          { label: 'Missing Information', value: 'Merchant refund ARN (Acquirer Reference Number).' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Classifying a delayed $250 refund dispute and checking if the merchant ARN was attached.',
            evidenceNote: 'NS-002 Step 1: Delayed $250 refund missing merchant ARN.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Original purchase date, refund confirmation date, and ARN if provided.',
            evidenceNote: 'NS-002 Step 1 Info: Purchase date, refund date, ARN.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst.',
            evidenceNote: 'NS-002 Step 1 Owner: Complaint Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Customers rarely have the 23-digit ARN, requiring follow-up.',
            evidenceNote: 'NS-002 Step 1 Delay: Missing 23-digit ARN.',
          },
        ],
      },
      {
        stepTitle: 'Step 2 — Retrieve Transaction Details',
        fields: [
          { label: 'Transaction ID', value: 'TXN-77109-R ($250.00)' },
          { label: 'Settlement Status', value: 'Original debit settled; pending acquirer credit' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Checking card-network settlement logs to see if the acquirer transmitted the credit.',
            evidenceNote: 'NS-002 Step 2: Checking settlement logs for pending acquirer credit.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Settlement batch ID, acquirer trace number, and merchant credit timestamp.',
            evidenceNote: 'NS-002 Step 2 Info: Settlement batch & acquirer trace.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst (with Senior Analyst trace access if needed).',
            evidenceNote: 'NS-002 Step 2 Owner: Analyst / Senior Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Cross-checking acquirer settlement batches across systems.',
            evidenceNote: 'NS-002 Step 2 Delay: Multi-system settlement trace.',
          },
        ],
      },
      {
        stepTitle: 'Step 3 — Check Bank Policies',
        fields: [
          { label: 'Applicable Policy', value: 'SOP-REF-208 (10-business-day posting rule)' },
          { label: 'Escalation', value: 'Senior Analyst provisional credit review' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Verifying whether 10 business days elapsed under SOP-REF-208 for provisional credit.',
            evidenceNote: 'NS-002 Step 3: Checking 10-business-day threshold under SOP-REF-208.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Business-day calendar count and merchant credit receipt.',
            evidenceNote: 'NS-002 Step 3 Info: Elapsed business days & receipt.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Senior Complaint Analyst.',
            evidenceNote: 'NS-002 Step 3 Owner: Senior Complaint Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting in Senior Analyst review queue for provisional credit approval.',
            evidenceNote: 'NS-002 Step 3 Delay: Senior Analyst approval queue.',
          },
        ],
      },
      {
        stepTitle: 'Step 4 — Respond to Customer',
        fields: [
          { label: 'Resolution', value: 'Issue provisional credit update and timeline' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Sending the customer an explanation of acquirer settlement timelines and credit status.',
            evidenceNote: 'NS-002 Step 4: Communicating provisional credit status.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Provisional credit reference and approval note.',
            evidenceNote: 'NS-002 Step 4 Info: Credit ref and approval.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst or Senior Analyst.',
            evidenceNote: 'NS-002 Step 4 Owner: Analyst / Senior Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Compliance wording check before sending.',
            evidenceNote: 'NS-002 Step 4 Delay: Compliance template check.',
          },
        ],
      },
    ],
  },
  {
    id: 'NS-003',
    category: 'Unauthorized transaction',
    amount: '$1,200',
    riskLevel: 'High Risk (Fraud Exception)',
    customerMessage:
      'There is a $1,200 transaction on my card from an overseas electronics store that I never authorized.',
    steps: [
      {
        stepTitle: 'Step 1 — Read and Understand the Complaint',
        fields: [
          { label: 'Complaint Category', value: 'Unauthorized transaction (High-Risk Fraud)' },
          { label: 'Amount', value: '$1,200.00 (Exceeds standard $250 limit)' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Flagging this immediately as a high-risk unauthorized overseas transaction.',
            evidenceNote: 'NS-003 Step 1: Flagged $1,200 unauthorized overseas transaction as High Risk.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Card possession status, travel history, and merchant location.',
            evidenceNote: 'NS-003 Step 1 Info: Card possession & travel flags.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst flags; Fraud Specialist takes over.',
            evidenceNote: 'NS-003 Step 1 Owner: Analyst flags -> Fraud Specialist.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Verifying cardholder identity and locking compromised credentials safely.',
            evidenceNote: 'NS-003 Step 1 Delay: Identity verification & card freeze.',
          },
        ],
      },
      {
        stepTitle: 'Step 2 — Retrieve Transaction Details',
        fields: [
          { label: 'Transaction ID', value: 'TXN-99204-F ($1,200.00 · Card-Not-Present)' },
          { label: 'Geo / IP Signal', value: 'Overseas IP mismatch vs cardholder home city' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Pulling geolocation, IP, and device-fingerprint telemetry for the $1,200 charge.',
            evidenceNote: 'NS-003 Step 2: Pulled CNP overseas IP mismatch telemetry.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'AVS/CVV match codes, IP country, and prior 30-day travel alerts.',
            evidenceNote: 'NS-003 Step 2 Info: AVS/CVV, IP country, travel alerts.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Senior Analyst / Fraud Specialist.',
            evidenceNote: 'NS-003 Step 2 Owner: Senior Analyst / Fraud Specialist.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting for fraud telemetry enrichment from external gateway.',
            evidenceNote: 'NS-003 Step 2 Delay: External fraud telemetry lookup.',
          },
        ],
      },
      {
        stepTitle: 'Step 3 — Check Bank Policies',
        fields: [
          { label: 'Applicable Policy', value: 'SOP-FRD-901 (Mandatory Human Fraud Escalation)' },
          { label: 'Rule', value: 'Never auto-reply or auto-refund suspected fraud' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Applying SOP-FRD-901: transactions >$500 or overseas fraud require mandatory specialist human judgment.',
            evidenceNote: 'NS-003 Step 3: SOP-FRD-901 mandates human fraud specialist judgment (never auto-reply).',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Fraud affidavit requirement, chargeback window, and specialist sign-off.',
            evidenceNote: 'NS-003 Step 3 Info: Fraud affidavit & specialist sign-off.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Northstar Fraud Specialist / Team Lead.',
            evidenceNote: 'NS-003 Step 3 Owner: Fraud Specialist / Team Lead.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Specialist fraud review and mandatory compliance audit sign-off.',
            evidenceNote: 'NS-003 Step 3 Delay: Specialist fraud & compliance sign-off.',
          },
        ],
      },
      {
        stepTitle: 'Step 4 — Respond to Customer',
        fields: [
          { label: 'Resolution', value: 'Specialist-approved fraud case confirmation & card replacement' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Communicating card replacement and formal fraud claim tracking once approved by the specialist.',
            evidenceNote: 'NS-003 Step 4: Specialist-approved fraud claim notice.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Fraud case ID, replacement card dispatch status, and compliance sign-off.',
            evidenceNote: 'NS-003 Step 4 Info: Fraud case ID & compliance sign-off.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Authorized Fraud Reviewer.',
            evidenceNote: 'NS-003 Step 4 Owner: Authorized Fraud Reviewer.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Strict regulatory review before sending any fraud-determination notice.',
            evidenceNote: 'NS-003 Step 4 Delay: Regulatory compliance check.',
          },
        ],
      },
    ],
  },
];

export type McqOptionKey = 'A' | 'B' | 'C' | 'D';

export interface Phase1Mcq {
  id: 'mcq1' | 'mcq2' | 'mcq3' | 'mcq4' | 'mcq5';
  scene: number;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<McqOptionKey, string>;
  correct: McqOptionKey;
  correctFeedback: string;
  incorrectFeedback: string;
  competencyLabel: string;
  points: number;
}

export const PHASE1_MCQS: Phase1Mcq[] = [
  {
    id: 'mcq1',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'MCQ 1 — Client Acquisition',
    prompt: 'Another supplier quoted $4.81M, while we quoted $4.96M. Why might Northstar still select us?',
    options: {
      A: 'The highest quotation always wins.',
      B: 'Price, experience and delivery capability influence supplier selection.',
      C: 'Northstar must select an Indian company.',
      D: 'Contract value is irrelevant.',
    },
    correct: 'B',
    correctFeedback: 'Exactly. Clients evaluate overall ability to deliver: experience, capability, risk, and commercial terms.',
    incorrectFeedback: 'Review DOC-02: consider what a client risks by choosing a cheaper supplier unable to meet SLAs.',
    competencyLabel: 'AI-Native Project Management · Procurement',
    points: 5,
  },
  {
    id: 'mcq2',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'MCQ 2 — Staff Augmentation',
    prompt: 'Northstar defines complaint procedures while Sahyadri supplies professionals to execute them. Which model is this?',
    options: {
      A: 'Product licensing',
      B: 'Revenue sharing',
      C: 'Staff augmentation',
      D: 'Software subscription',
    },
    correct: 'C',
    correctFeedback: 'Correct. The client defines the SOPs and the service provider supplies trained professionals.',
    incorrectFeedback: 'Check DOC-03: Northstar owns the SOPs while Sahyadri provides the 59 professionals.',
    competencyLabel: 'AI-Native Project Management · Delivery Models',
    points: 5,
  },
  {
    id: 'mcq3',
    scene: 3,
    speaker: 'Vikram Shah',
    title: 'MCQ 3 — Commercial Understanding',
    prompt: 'Assume we deliver 1,000 billable hours at $28/hr billing and $11/hr cost. What is gross profit before other expenses?',
    options: {
      A: '$28,000',
      B: '$11,000',
      C: '$17,000',
      D: '$39,000',
    },
    correct: 'C',
    correctFeedback: 'Revenue is $28,000, delivery cost is $11,000, leaving $17,000 in gross profit.',
    incorrectFeedback: 'Set the slider to 1,000 hours: Gross profit = Revenue ($28,000) − Cost ($11,000).',
    competencyLabel: 'AI-Native Project Management · Financials',
    points: 5,
  },
  {
    id: 'mcq4',
    scene: 3,
    speaker: 'Vikram Shah',
    title: 'MCQ 4 — Business Model Awareness',
    prompt: 'In an hourly billing contract, what typically happens to service provider revenue if fewer human hours are billed?',
    options: {
      A: 'Revenue automatically doubles.',
      B: 'Revenue increases immediately.',
      C: 'Revenue decreases unless the commercial model changes.',
      D: 'Client demand disappears.',
    },
    correct: 'C',
    correctFeedback: 'In Time & Materials billing, fewer billable hours reduce revenue unless pricing shifts toward outcomes.',
    incorrectFeedback: 'Under hourly T&M, revenue = hours × hourly rate.',
    competencyLabel: 'AI-Native Product Management · Commercial Pressure',
    points: 5,
  },
  {
    id: 'mcq5',
    scene: 4,
    speaker: 'Meera Iyer',
    title: 'MCQ 5 — Operational Bottleneck',
    prompt: 'Based on Meera’s walkthrough and the timing breakdown (17m active vs 165m wait), where is most time lost?',
    options: {
      A: 'Typing the final customer greeting',
      B: 'Waiting for policy verification, approvals, and cross-team handoffs',
      C: 'Opening the complaint inbox',
      D: 'Recording the ticket ID number',
    },
    correct: 'B',
    correctFeedback: 'Waiting for policy verification, approvals, and handoffs accounts for 165 of 182 minutes.',
    incorrectFeedback: 'Compare 17m active work against 120m waiting in Step 3 alone.',
    competencyLabel: 'AI-Native Product Management · Bottleneck Diagnosis',
    points: 5,
  },
];

export interface Phase1Decision {
  id: 'dec1' | 'dec2' | 'dec3';
  title: string;
  prompt: string;
  options: Record<McqOptionKey, string>;
  correct: McqOptionKey;
  feedback: string;
  incorrectFeedback: string;
  points: number;
}

export const PHASE1_DECISIONS: Phase1Decision[] = [
  {
    id: 'dec1',
    title: 'Decision 1 — Bottleneck Identification',
    prompt: 'In the simulated operational timing data, which stage accounts for the largest amount of elapsed time?',
    options: {
      A: 'Reading the complaint (12m)',
      B: 'Retrieving transaction details (19m)',
      C: 'Checking bank policies (5m active + 120m wait = 125m)',
      D: 'Sending the customer response (26m)',
    },
    correct: 'C',
    feedback: 'The policy step involves 5 minutes of active work and 120 minutes of waiting—the largest elapsed bottleneck.',
    incorrectFeedback: 'Review the timing data: Check policies takes 125m total elapsed time.',
    points: 6,
  },
  {
    id: 'dec2',
    title: 'Decision 2 — Human Judgment',
    prompt: 'Which situation requires the greatest level of human judgment under the fictional Northstar rulebook?',
    options: {
      A: 'Reading a clearly written complaint',
      B: 'Retrieving transaction records',
      C: 'Applying policy to a suspected fraud exception',
      D: 'Recording a ticket number',
    },
    correct: 'C',
    feedback: 'Suspected fraud exceptions involve risk, ambiguity, and specialist judgment.',
    incorrectFeedback: 'Compare NS-001 (routine) against NS-003 ($1,200 unauthorized under SOP-FRD-901).',
    points: 7,
  },
  {
    id: 'dec3',
    title: 'Decision 3 — Automation Opportunity',
    prompt: 'Which activity would you investigate first for automation, based on repeatability and operational risk?',
    options: {
      A: 'Automatically approving suspected fraud cases',
      B: 'Retrieving relevant transaction details using verified identifiers and approved access',
      C: 'Automatically issuing every refund',
      D: 'Automatically rejecting incomplete complaints',
    },
    correct: 'B',
    feedback: 'Retrieving transaction details is structured and repeatable while keeping human approvals intact.',
    incorrectFeedback: 'Never auto-approve fraud or all refunds; look for a structured read/lookup step.',
    points: 7,
  },
];

export type ProcessRowKey = 'row1' | 'row2' | 'row3' | 'row4';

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

export const PHASE1_PROCESS_MAP_ROWS: ProcessRowDefinition[] = [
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
    ownerOptions: ['Complaint analyst.', 'Finance Manager.', 'External merchant.', 'Automated payout bot.'],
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
    ownerOptions: ['Complaint analyst.', 'Delivery Head only.', 'Cardholder.', 'Procurement officer.'],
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
    ownerOptions: ['Complaint analyst or authorized reviewer.', 'External courier.', 'HR recruiter.', 'Procurement lead.'],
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

export const PHASE1_CERTIFICATIONS = [
  {
    id: 'ai_native_project_mgmt',
    name: 'AI-Native Project Management',
    focus: 'Procurement, staff augmentation, hourly economics, and as-is process mapping (Scenes 02–05).',
  },
  {
    id: 'ai_native_product_mgmt',
    name: 'AI-Native Product Management',
    focus: 'Commercial pressure, analyst shadowing, and waiting-time bottleneck diagnosis (Scenes 03–06).',
  },
  {
    id: 'ai_agents_orchestration',
    name: 'AI Agents & Orchestration',
    focus: 'Mapping human-in-the-loop judgment boundaries and fraud escalation paths (Scenes 04–06).',
  },
  {
    id: 'ai_fundamentals',
    name: 'AI Foundation',
    focus: 'Identifying structured, repeatable read/lookup steps suitable for future automation (Scene 06).',
  },
];
