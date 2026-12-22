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

export type Phase1Part = 'commercial' | 'investigation' | 'process_map';

export interface Phase1Mcq {
  id: string;
  number: number;
  part: Phase1Part;
  scene: 2 | 3 | 4 | 5;
  ticketId?: TicketId;
  rowKey?: ProcessRowKey;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<McqOptionKey, string>;
  correct: McqOptionKey;
  correctFeedback: string;
  optionExplanations: Record<McqOptionKey, string>;
  competencyLabel: string;
  points: number;
}

export interface Phase1ShortAnswer {
  id: 'p1_q8' | 'p1_q12' | 'p1_q16';
  number: number;
  scene: 4;
  ticketId: TicketId;
  speaker: string;
  title: string;
  prompt: string;
  guidanceHint: string;
  expectedResponse: string; // Trainer-only reference (InstructorScreen)
  rubricCriteria: {
    criterionA: { label: string; keywords: string[] };
    criterionB: { label: string; keywords: string[] };
  };
  competencyLabel: string;
  points: number;
}

export interface Phase1Decision {
  id: 'p1_q21' | 'p1_q22' | 'p1_q23' | 'p1_q24';
  number: number;
  title: string;
  prompt: string;
  options: Record<McqOptionKey, string>;
  correct: McqOptionKey;
  feedback: string;
  optionExplanations: Record<McqOptionKey, string>;
  competencyLabel: string;
  points: number;
}

export const PHASE1_MCQS: Phase1Mcq[] = [
  // Part 1 — Commercial and discovery judgment (Q1–Q4, 25 marks)
  {
    id: 'p1_q1',
    number: 1,
    part: 'commercial',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'Q1 — Supplier Value and Due Diligence',
    prompt:
      "Northstar has a $4.81M alternative bid and Sahyadri's $4.96M proposal. The bank values complaint accuracy, turnaround and continuity. As Sahyadri's PM, what should you present to make the higher bid credible?",
    options: {
      A: 'A lower blended rate supported by an assumption that fewer experienced analysts will suffice.',
      B: 'Evidence of comparable delivery, quality and staffing continuity, quantified against the price premium.',
      C: 'A commitment to match the other bid after onboarding, without changing the delivery plan.',
      D: 'Projected productivity gains from AI that have not yet been validated.',
    },
    correct: 'B',
    correctFeedback:
      'The decision links the premium to demonstrated delivery outcomes and makes the trade-off explicit.',
    optionExplanations: {
      A: 'Lower experience may compromise the very service outcomes the bank values; the assumption needs validation.',
      B: 'The decision links the premium to demonstrated delivery outcomes and makes the trade-off explicit.',
      C: 'An unexamined discount risks making the proposed operating model commercially unsustainable.',
      D: 'Unvalidated AI gains are hypotheses, not evidence of delivery capability.',
    },
    competencyLabel: 'AI-Native Project Management · Procurement',
    points: 6,
  },
  {
    id: 'p1_q2',
    number: 2,
    part: 'commercial',
    scene: 2,
    speaker: 'Ravi Menon',
    title: 'Q2 — Accountability in Staff Augmentation',
    prompt:
      "Northstar owns the complaint SOP and financial approval rules; Sahyadri supplies analysts. A queue grows because approvals depend on Northstar's reviewers. What is Sahyadri's most appropriate discovery action?",
    options: {
      A: 'Assume ownership of approval decisions because Sahyadri runs daily operations.',
      B: 'Commit more analysts to intake and report the higher throughput as a resolution.',
      C: 'Ask Northstar to own the entire investigation because it owns the SOP.',
      D: 'Map the handoff, quantify queue delay, and agree with Northstar on approval ownership and escalation.',
    },
    correct: 'D',
    correctFeedback:
      "The action identifies the shared dependency and preserves the client's decision rights while addressing delivery risk.",
    optionExplanations: {
      A: "Operational execution does not confer authority to change the client's approval rules.",
      B: 'More intake capacity can increase the approval backlog without addressing its constraint.',
      C: "SOP ownership does not remove Sahyadri's responsibility to investigate delivery performance.",
      D: "The action identifies the shared dependency and preserves the client's decision rights while addressing delivery risk.",
    },
    competencyLabel: 'AI-Native Project Management · Delivery Models',
    points: 6,
  },
  {
    id: 'p1_q3',
    number: 3,
    part: 'commercial',
    scene: 3,
    speaker: 'Vikram Shah',
    title: 'Q3 — Commercial Viability of Automation',
    prompt:
      'Sahyadri bills Northstar $28 per analyst-hour and incurs $11 in direct analyst cost. A pilot suggests fewer analyst hours may be needed for the same complaint volume. The delivery head wants to scale immediately. What should the PM establish first?',
    options: {
      A: 'Whether verified capacity gains, client benefits and revised commercial terms can sustain delivery economics while preserving quality.',
      B: 'Whether the $17 hourly spread remains unchanged; if it does, the business case is automatically sound.',
      C: 'Whether staffing can be reduced at the same rate as active processing time, regardless of wait and approvals.',
      D: 'Whether billed hours can be retained by reallocating time to manual checks even if they add no value.',
    },
    correct: 'A',
    correctFeedback:
      'This tests the commercial and operational implications of efficiency, not arithmetic; validate workload, risk, capacity and pricing assumptions together.',
    optionExplanations: {
      A: 'This tests the commercial and operational implications of efficiency, not arithmetic; validate workload, risk, capacity and pricing assumptions together.',
      B: "A per-hour spread alone ignores fewer billable hours, transition costs and the client's value.",
      C: 'Active time savings do not automatically translate into equivalent staffing savings or reduced approval queues.',
      D: 'Retaining unnecessary work conflicts with improving client value and risks undermining trust.',
    },
    competencyLabel: 'AI-Native Project Management · Commercial Economics',
    points: 7,
  },
  {
    id: 'p1_q4',
    number: 4,
    part: 'commercial',
    scene: 3,
    speaker: 'Vikram Shah',
    title: 'Q4 — Discovery Before Solution Selection',
    prompt:
      'An executive proposes replacing complaint analysts with AI. The floor team says most delays occur outside active processing. Which discovery outcome would justify moving to initiation?',
    options: {
      A: 'A demonstration that an AI model can summarize a complaint accurately.',
      B: 'A fixed delivery date and estimated number of analysts to remove.',
      C: 'A validated problem statement, baseline across complaint types, affected stakeholders, and a risk-bounded improvement opportunity.',
      D: 'An automation roadmap based solely on the task taking the longest in one complaint.',
    },
    correct: 'C',
    correctFeedback:
      'This establishes evidence, measurable need and boundaries before choosing a solution.',
    optionExplanations: {
      A: 'A working component does not establish that it addresses the operational problem.',
      B: 'Delivery and workforce commitments are premature before validating the problem and constraints.',
      C: 'This establishes evidence, measurable need and boundaries before choosing a solution.',
      D: 'One long task may be an outlier or an approval dependency; validate the pattern first.',
    },
    competencyLabel: 'AI-Native Product Management · Discovery',
    points: 6,
  },

  // Part 2 — Complaint floor investigation MCQs (9 × 1 mark = 9 marks; short answers add 3 × 2 = 6 marks)
  // NS-001 — Duplicate transaction ($100, routine)
  {
    id: 'p1_q5',
    number: 5,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-001',
    speaker: 'Meera Iyer · NS-001',
    title: 'Q5 — Distinguish Complaint Classification from Verification',
    prompt:
      'A customer says two $100 charges appeared. The message names a merchant but does not establish settlement. Which action produces the most reliable intake handoff?',
    options: {
      A: 'Classify it as a potential duplicate and capture the customer reference, date, amount and merchant for ledger verification.',
      B: 'Classify it as confirmed duplicate because the amounts match and route it straight for reversal.',
      C: 'Classify it as delayed refund until the customer provides an acquirer reference.',
      D: 'Escalate as confirmed fraud because two entries appeared.',
    },
    correct: 'A',
    correctFeedback:
      "The PM should distinguish the customer's reported symptom from verified transaction facts; the evidence bundle supports the next task.",
    optionExplanations: {
      A: "The PM should distinguish the customer's reported symptom from verified transaction facts; the evidence bundle supports the next task.",
      B: 'Matching amounts do not prove two settled debits; a temporary hold may be involved.',
      C: 'A refund tracing reference is not the defining evidence for an initial duplicate-charge claim.',
      D: 'Repeated transactions are not by themselves evidence of fraud.',
    },
    competencyLabel: 'AI-Native Product Management · Intake Evidence',
    points: 1,
  },
  {
    id: 'p1_q6',
    number: 6,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-001',
    speaker: 'Meera Iyer · NS-001',
    title: 'Q6 — Retrieve the Right Evidence',
    prompt:
      'In the ledger, two $100 entries appear. One may be a temporary hold. Which input is essential to distinguish a duplicate settled charge from a pending authorization?',
    options: {
      A: 'The original complaint text and a screenshot of the two displayed amounts.',
      B: 'Both transaction IDs, settlement status, timestamps and merchant terminal codes.',
      C: "The Northstar reversal threshold and the analyst's approval level.",
      D: 'The final customer-response template and the merchant name.',
    },
    correct: 'B',
    correctFeedback:
      'Ledger identifiers and statuses allow the analyst to compare the underlying transaction records.',
    optionExplanations: {
      A: 'Customer evidence supports intake but cannot establish settlement status.',
      B: 'Ledger identifiers and statuses allow the analyst to compare the underlying transaction records.',
      C: 'Eligibility rules help later, once the transaction facts are verified.',
      D: 'The response template does not establish whether both transactions settled.',
    },
    competencyLabel: 'AI Foundation · Data Verification',
    points: 1,
  },
  {
    id: 'p1_q7',
    number: 7,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-001',
    speaker: 'Meera Iyer · NS-001',
    title: 'Q7 — Policy and Approval Boundary',
    prompt:
      "Suppose the ledger confirms two settled $100 entries. Northstar's SOP-DUP-104 has a $250 threshold, but the case requires Senior Analyst or Team Lead sign-off. What should the Complaint Analyst do?",
    options: {
      A: 'Send confirmation of reversal once the amount is below the threshold.',
      B: 'Forward only the customer complaint to the Team Lead, leaving out the ledger proof.',
      C: 'Prepare the verified eligibility check and evidence for the designated approval, then communicate only after approval.',
      D: 'Route the case to the Fraud Specialist because all duplicated payments require fraud approval.',
    },
    correct: 'C',
    correctFeedback:
      'This separates evidence preparation from authorized judgment and prevents premature commitments.',
    optionExplanations: {
      A: 'Being within the threshold does not remove the documented sign-off.',
      B: 'Incomplete evidence forces the approver to repeat investigation.',
      C: 'This separates evidence preparation from authorized judgment and prevents premature commitments.',
      D: 'The routine duplicate process already provides the appropriate route unless evidence warrants fraud escalation.',
    },
    competencyLabel: 'AI Agents & Orchestration · Approval Boundaries',
    points: 1,
  },

  // NS-002 — Delayed refund ($250, medium risk)
  {
    id: 'p1_q9',
    number: 9,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-002',
    speaker: 'Meera Iyer · NS-002',
    title: 'Q9 — Handle Missing Trace Evidence',
    prompt:
      'A customer reports a $250 refund is late. Their message includes the original purchase and refund dates but no merchant ARN. Which intake decision best preserves progress?',
    options: {
      A: 'Treat the refund as unpaid and recommend provisional credit immediately.',
      B: 'Suspend all investigation until the customer supplies the ARN.',
      C: 'Classify as a duplicate payment and compare the purchase ledger entries.',
      D: 'Record what is known, seek or trace the missing ARN where permitted, and distinguish claimed refund from verified credit.',
    },
    correct: 'D',
    correctFeedback:
      'This preserves the complaint classification, makes the evidence gap explicit and supports investigation without unauthorized action.',
    optionExplanations: {
      A: 'Provisional credit depends on policy and verified evidence, not the complaint alone.',
      B: 'An ARN helps tracing, but discovery should determine what can be verified without it rather than assume a total stop.',
      C: 'The described problem is delayed credit, not two settled purchases.',
      D: 'This preserves the complaint classification, makes the evidence gap explicit and supports investigation without unauthorized action.',
    },
    competencyLabel: 'AI-Native Product Management · Intake Evidence',
    points: 1,
  },
  {
    id: 'p1_q10',
    number: 10,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-002',
    speaker: 'Meera Iyer · NS-002',
    title: 'Q10 — Diagnose the External Handoff',
    prompt:
      "The merchant says it issued the refund. Northstar's analyst has not established whether the acquirer transmitted the credit. What evidence and ownership should the PM map?",
    options: {
      A: 'Card-network settlement batch ID, acquirer trace and merchant credit timestamp; Complaint Analyst with Senior Analyst trace access if required.',
      B: 'Merchant refund email and customer account balance; Complaint Analyst can deem the acquirer at fault.',
      C: 'Business-day count alone; Senior Analyst should approve credit before tracing.',
      D: "The customer's original purchase and merchant name; merchant alone is accountable for the entire bank-side investigation.",
    },
    correct: 'A',
    correctFeedback:
      'These trace fields distinguish merchant action from downstream transmission, and the access dependency identifies ownership.',
    optionExplanations: {
      A: 'These trace fields distinguish merchant action from downstream transmission, and the access dependency identifies ownership.',
      B: 'An email and balance do not show where the credit is in the settlement chain.',
      C: 'Policy timing cannot establish transmission status and does not replace evidence retrieval.',
      D: "The merchant may hold useful evidence, but the bank's investigation remains its own responsibility.",
    },
    competencyLabel: 'AI-Native Project Management · Handoff Mapping',
    points: 1,
  },
  {
    id: 'p1_q11',
    number: 11,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-002',
    speaker: 'Meera Iyer · NS-002',
    title: 'Q11 — Interpret a Conditional Policy',
    prompt:
      'SOP-REF-208 requires checking whether 10 business days have elapsed for provisional-credit review. The calendar shows 10 calendar days since refund confirmation. What is the defensible action?',
    options: {
      A: 'Treat the condition as met since the numerical threshold is ten.',
      B: 'Use the business-day calendar and merchant credit receipt, then route the findings to the Senior Complaint Analyst.',
      C: 'Start the ten-day count from complaint intake regardless of the documented refund evidence.',
      D: 'Communicate that the customer will receive credit because the merchant confirmed the refund.',
    },
    correct: 'B',
    correctFeedback:
      'The documented policy calls for the business-day calculation and receipt; the authorized senior analyst owns the review.',
    optionExplanations: {
      A: 'Calendar days and business days are not interchangeable.',
      B: 'The documented policy calls for the business-day calculation and receipt; the authorized senior analyst owns the review.',
      C: 'Changing the starting event without policy evidence can produce an incorrect eligibility decision.',
      D: 'Confirmation does not establish credit eligibility or approval.',
    },
    competencyLabel: 'AI Agents & Orchestration · Policy Interpretation',
    points: 1,
  },

  // NS-003 — Unauthorized overseas transaction ($1,200, high risk)
  {
    id: 'p1_q13',
    number: 13,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-003',
    speaker: 'Meera Iyer · NS-003',
    title: 'Q13 — Recognize Risk and Escalate Correctly',
    prompt:
      'A customer reports an unauthorized $1,200 overseas charge. The complaint analyst has incomplete travel information. Under the fictional SOP-FRD-901, which response best balances evidence collection and risk?',
    options: {
      A: 'Complete all routine verification first, then decide whether to escalate.',
      B: 'Classify as delayed refund until the cardholder supplies travel history.',
      C: 'Flag the case immediately for a Fraud Specialist, capture available card possession/travel/merchant context, and record missing evidence.',
      D: 'Ask the Customer Service Lead to authorize a reversal based on amount alone.',
    },
    correct: 'C',
    correctFeedback:
      'The case meets the documented specialist requirement; escalation and evidence capture can proceed together.',
    optionExplanations: {
      A: 'Mandatory escalation must not be delayed by completing every routine information field.',
      B: 'A report of unauthorized overseas activity indicates a different risk path from a delayed refund.',
      C: 'The case meets the documented specialist requirement; escalation and evidence capture can proceed together.',
      D: 'Amount alone is not an authorization to reverse the transaction.',
    },
    competencyLabel: 'AI Agents & Orchestration · Fraud Escalation',
    points: 1,
  },
  {
    id: 'p1_q14',
    number: 14,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-003',
    speaker: 'Meera Iyer · NS-003',
    title: 'Q14 — Evaluate Evidence Limits',
    prompt:
      "The specialist retrieves geolocation, IP and device telemetry, AVS/CVV match codes and recent travel alerts. An IP country differs from the customer's stated location. Which conclusion is justified?",
    options: {
      A: 'The mismatch proves fraud, so the charge can be automatically reversed.',
      B: 'A matching card verification code would prove the customer authorized it.',
      C: 'Telemetry can be omitted because the amount and overseas location already trigger escalation.',
      D: 'The signals inform specialist review but do not by themselves prove authorization or fraud; document the evidence and uncertainty.',
    },
    correct: 'D',
    correctFeedback:
      'The evidence supports risk assessment and investigation while preserving the human decision boundary.',
    optionExplanations: {
      A: 'An IP discrepancy is a risk signal, not conclusive proof.',
      B: "A match code is one signal, not proof of the cardholder's intent.",
      C: 'Escalation does not eliminate the need for evidence to support specialist judgment.',
      D: 'The evidence supports risk assessment and investigation while preserving the human decision boundary.',
    },
    competencyLabel: 'AI Foundation · Evidence Limits',
    points: 1,
  },
  {
    id: 'p1_q15',
    number: 15,
    part: 'investigation',
    scene: 4,
    ticketId: 'NS-003',
    speaker: 'Meera Iyer · NS-003',
    title: 'Q15 — Preserve the Control Boundary',
    prompt:
      'The PM sees a repeatable fraud rule: transactions above $500 or overseas fraud require specialist human judgment. What can an AI-assisted workflow responsibly standardize in this case?',
    options: {
      A: 'Flag eligible cases, retrieve approved evidence, prepare the affidavit/chargeback-window checklist and route to the authorized specialist.',
      B: 'Automatically determine liability whenever all evidence fields are populated.',
      C: 'Allow the Complaint Analyst to approve when the AI assigns high confidence.',
      D: 'Send the final fraud determination when the system predicts specialist approval.',
    },
    correct: 'A',
    correctFeedback:
      'This standardizes administrative work while retaining the mandatory specialist decision and sign-off.',
    optionExplanations: {
      A: 'This standardizes administrative work while retaining the mandatory specialist decision and sign-off.',
      B: 'Complete inputs do not substitute for specialist judgment.',
      C: "Model confidence does not change the policy's authority boundary.",
      D: 'Predicted approval is not actual approval; customer communications require the authorized decision.',
    },
    competencyLabel: 'AI Agents & Orchestration · Human-in-the-Loop',
    points: 1,
  },

  // Part 3 — As-Is Process Map MCQs (Q17–Q20, 4 × 10 = 40 marks)
  {
    id: 'p1_q17',
    number: 17,
    part: 'process_map',
    scene: 5,
    rowKey: 'row1',
    speaker: 'Your PM Desk · As-Is Map',
    title: 'Q17 — Intake: Build the Correct As-Is Row',
    prompt:
      'Across duplicate, refund and fraud complaints, which mapping accurately represents intake while showing where risk changes the routing?',
    options: {
      A: 'Classify complaint | customer message only | Complaint Analyst | waiting for final approval.',
      B: 'Classify and identify missing details | customer reference and transaction/risk context | Complaint Analyst, flags fraud to specialist | ambiguous or incomplete inputs and intake queue.',
      C: 'Verify transaction settlement | ledger and trace IDs | Complaint Analyst | settlement-system access.',
      D: 'Resolve the complaint | verified evidence and policy | Senior Analyst | approval queue.',
    },
    correct: 'B',
    correctFeedback:
      'It captures the task, required evidence, role and genuine intake friction; fraud is flagged early.',
    optionExplanations: {
      A: 'The message alone may omit identifiers; approval waiting belongs later, not initial classification.',
      B: 'It captures the task, required evidence, role and genuine intake friction; fraud is flagged early.',
      C: 'This is a retrieval-stage row rather than intake.',
      D: 'This describes a downstream policy or resolution stage.',
    },
    competencyLabel: 'AI-Native Project Management · As-Is Process Mapping',
    points: 10,
  },
  {
    id: 'p1_q18',
    number: 18,
    part: 'process_map',
    scene: 5,
    rowKey: 'row2',
    speaker: 'Your PM Desk · As-Is Map',
    title: 'Q18 — Retrieval: Map Access and Evidence Dependencies',
    prompt:
      'Which As-Is row correctly consolidates ledger lookup, refund tracing and fraud telemetry without flattening their different ownership requirements?',
    options: {
      A: 'Retrieve records | customer message and complaint category | Complaint Analyst for every case | slow typing.',
      B: 'Retrieve and decide eligibility | SOP thresholds only | Senior Analyst | policy ambiguity.',
      C: 'Verify relevant transaction/trace/telemetry | transaction identifiers and case-specific records | Complaint Analyst, Senior Analyst or Fraud Specialist depending on access/risk | missing references, access and system delay.',
      D: 'Retrieve records | verified transaction ID only | Northstar Team Lead for all tickets | approval queue.',
    },
    correct: 'C',
    correctFeedback:
      'It preserves case-dependent records and permissions while making access-related wait visible.',
    optionExplanations: {
      A: 'The customer message is not sufficient verification and specialist access differs by case.',
      B: 'Policy review is distinct from evidence retrieval.',
      C: 'It preserves case-dependent records and permissions while making access-related wait visible.',
      D: 'One ID may not suffice for trace or fraud evidence; the Team Lead is not the universal retriever.',
    },
    competencyLabel: 'AI-Native Project Management · As-Is Process Mapping',
    points: 10,
  },
  {
    id: 'p1_q19',
    number: 19,
    part: 'process_map',
    scene: 5,
    rowKey: 'row3',
    speaker: 'Your PM Desk · As-Is Map',
    title: 'Q19 — Policy Review: Map the True Control',
    prompt:
      'Which As-Is row best represents the documented policy review, including the risk-dependent approver?',
    options: {
      A: 'Interpret policy | complaint category and unverified customer account | Complaint Analyst | time spent drafting the response.',
      B: 'Apply relevant policy | verified records and SOP | Complaint Analyst alone for routine and fraud cases | lack of automation.',
      C: 'Apply relevant policy | verified records and SOP | Fraud Specialist for all complaint types | customer intake queue.',
      D: 'Determine eligibility, escalation and approval | current SOP and verified findings | Analyst prepares; designated senior/specialist reviews according to risk | interpretation, exceptions and approval wait.',
    },
    correct: 'D',
    correctFeedback:
      'The row reflects evidence, policy, role and the actual queue or interpretation constraints.',
    optionExplanations: {
      A: 'Verification is a prerequisite, and drafting belongs downstream.',
      B: 'The documented sign-off and fraud specialist boundary cannot be omitted.',
      C: 'Routine duplicate and refund cases use different approval routes.',
      D: 'The row reflects evidence, policy, role and the actual queue or interpretation constraints.',
    },
    competencyLabel: 'AI-Native Project Management · As-Is Process Mapping',
    points: 10,
  },
  {
    id: 'p1_q20',
    number: 20,
    part: 'process_map',
    scene: 5,
    rowKey: 'row4',
    speaker: 'Your PM Desk · As-Is Map',
    title: 'Q20 — Response: Map Approved Communication',
    prompt:
      'Which row captures the final response stage without confusing decision-making with notification?',
    options: {
      A: 'Communicate verified outcome or next steps | findings, references and requisite approvals | Complaint Analyst or authorized reviewer according to case | pending sign-off, incomplete findings or communication review.',
      B: 'Communicate proposed outcome | preliminary findings | Complaint Analyst for all cases | final approval can follow sending.',
      C: 'Determine eligibility | current policy and transaction records | Senior Analyst | approval queue.',
      D: 'Communicate verified outcome | customer reference alone | Fraud Specialist for all cases | customer clarification at intake.',
    },
    correct: 'A',
    correctFeedback:
      'The response depends on verified findings and actual authority; it also identifies the relevant blockers.',
    optionExplanations: {
      A: 'The response depends on verified findings and actual authority; it also identifies the relevant blockers.',
      B: 'A preliminary outcome cannot be treated as an approved customer commitment.',
      C: 'This maps policy review rather than customer response.',
      D: 'The reference alone is insufficient, and not every case requires a Fraud Specialist.',
    },
    competencyLabel: 'AI-Native Project Management · As-Is Process Mapping',
    points: 10,
  },
];

export const PHASE1_SHORT_ANSWERS: Phase1ShortAnswer[] = [
  {
    id: 'p1_q8',
    number: 8,
    scene: 4,
    ticketId: 'NS-001',
    speaker: 'Meera Iyer · NS-001',
    title: 'Q8 — Identify an Actionable Bottleneck (Short Answer)',
    prompt:
      'Meera reports a 10-minute intake queue and unclear customer messages. Explain one plausible cause of delay and one discovery action that would test it.',
    guidanceHint: 'Name one grounded cause of intake delay and one concrete discovery check that measures it.',
    expectedResponse:
      'Unclear or missing references can cause repeated clarification and queue dwell. Sample incomplete versus complete tickets, measuring wait and rework separately; accept an equivalent evidence-based hypothesis and validation method. Award 1 mark for a grounded cause and 1 for a testable action.',
    rubricCriteria: {
      criterionA: {
        label: 'Grounded cause of delay',
        keywords: ['missing', 'unclear', 'incomplete', 'ambiguous', 'reference', 'clarif', 'rework', 'dwell', 'queue', 'volume', 'info', 'detail'],
      },
      criterionB: {
        label: 'Testable discovery action',
        keywords: ['sample', 'measure', 'compare', 'track', 'audit', 'log', 'test', 'check', 'separat', 'time', 'count', 'review'],
      },
    },
    competencyLabel: 'AI-Native Product Management · Bottleneck Hypothesis',
    points: 2,
  },
  {
    id: 'p1_q12',
    number: 12,
    scene: 4,
    ticketId: 'NS-002',
    speaker: 'Meera Iyer · NS-002',
    title: 'Q12 — Separate Active Work from Dependency Delay (Short Answer)',
    prompt:
      'Describe how you would investigate whether the delayed-refund case is slowed by missing trace evidence, access permissions, or policy review. Specify the measurement you would collect.',
    guidanceHint: 'Distinguish a specific dependency from active processing time and specify the timestamps or metrics to collect.',
    expectedResponse:
      'Compare stage entry/exit timestamps, evidence completeness and access/approval wait; distinguish analyst processing time from external or senior-review idle time and compare similar cases. Award 1 mark for a plausible dependency and 1 for a discriminating measure.',
    rubricCriteria: {
      criterionA: {
        label: 'Plausible dependency isolated',
        keywords: ['arn', 'trace', 'access', 'permission', 'acquirer', 'merchant', 'policy', 'approval', 'review', 'external', 'idle', 'wait', 'handoff'],
      },
      criterionB: {
        label: 'Discriminating measurement',
        keywords: ['timestamp', 'entry', 'exit', 'dwell', 'active', 'wait', 'compare', 'complet', 'stage', 'measure', 'duration', 'track', 'split', 'separat'],
      },
    },
    competencyLabel: 'AI-Native Product Management · Queue Diagnostics',
    points: 2,
  },
  {
    id: 'p1_q16',
    number: 16,
    scene: 4,
    ticketId: 'NS-003',
    speaker: 'Meera Iyer · NS-003',
    title: 'Q16 — Investigate the Human-Review Queue (Short Answer)',
    prompt:
      'A specialist queue is identified as a potential bottleneck. How would you investigate it without proposing removal of mandatory human judgment?',
    guidanceHint: 'Propose how to measure the queue and investigate prep/triage improvements while preserving mandatory specialist approval.',
    expectedResponse:
      'Measure queue dwell, arrival rate, case evidence completeness and specialist capacity; check whether structured evidence packages or triage can reduce rework while retaining specialist approval. Award 1 mark for a meaningful measure and 1 for preserving the control while investigating an improvement.',
    rubricCriteria: {
      criterionA: {
        label: 'Meaningful queue measurement',
        keywords: ['dwell', 'arrival', 'capacity', 'volume', 'complet', 'rework', 'wait', 'queue', 'backlog', 'time', 'rate', 'measure'],
      },
      criterionB: {
        label: 'Control preserved during investigation',
        keywords: ['retain', 'keep', 'preserv', 'specialist', 'human', 'approval', 'mandatory', 'sign-off', 'bundle', 'package', 'triage', 'evidence', 'prep'],
      },
    },
    competencyLabel: 'AI Agents & Orchestration · Oversight Operations',
    points: 2,
  },
];

export const PHASE1_DECISIONS: Phase1Decision[] = [
  {
    id: 'p1_q21',
    number: 21,
    title: 'Q21 — Prioritize the Elapsed-Time Constraint',
    prompt:
      "Meera's walkthrough shows 17 minutes of active work and 165 minutes of waiting; policy review alone includes 120 minutes waiting. Which action best tests the dominant improvement opportunity?",
    options: {
      A: 'Deploy an AI summarizer for complaint reading and use its time savings as the full business case.',
      B: 'Measure approval queue arrivals, dwell and rework by case type; investigate reducing preparation and handoff delay without removing required approval.',
      C: 'Recruit more intake analysts to shorten the visible intake queue before studying downstream demand.',
      D: 'Automate final response drafting and assume the total turnaround falls proportionally.',
    },
    correct: 'B',
    feedback:
      'The action tests the largest elapsed-time contributor while respecting controlled decision rights.',
    optionExplanations: {
      A: 'Summarization targets active work but misses the observed main wait.',
      B: 'The action tests the largest elapsed-time contributor while respecting controlled decision rights.',
      C: 'Increasing arrivals at a constrained stage can worsen queueing.',
      D: 'Drafting may help, but elapsed time is dominated by waits rather than drafting alone.',
    },
    competencyLabel: 'AI-Native Product Management · Bottleneck Prioritization',
    points: 5,
  },
  {
    id: 'p1_q22',
    number: 22,
    title: 'Q22 — Choose a Defensible Automation Candidate',
    prompt:
      'The sponsor wants an AI workflow that demonstrates value without compromising bank controls. Which candidate is the strongest first discovery hypothesis?',
    options: {
      A: 'Let AI approve all duplicate reversals below $250, because the amount threshold is easy to encode.',
      B: 'Let AI issue provisional credit when 10 business days have elapsed, without requiring review.',
      C: 'Use approved read-only retrieval to assemble transaction evidence and exception flags for analysts; validate accuracy and access first.',
      D: 'Let AI decide unauthorized overseas cases whenever its risk score exceeds a threshold.',
    },
    correct: 'C',
    feedback:
      'Evidence assembly is repeatable, can be bounded by access controls and does not make financial decisions; validate it before building.',
    optionExplanations: {
      A: 'A threshold alone does not eliminate the documented senior sign-off.',
      B: 'Elapsed days are only one condition and do not establish approval.',
      C: 'Evidence assembly is repeatable, can be bounded by access controls and does not make financial decisions; validate it before building.',
      D: 'Risk scoring cannot replace mandatory specialist authority.',
    },
    competencyLabel: 'AI Foundation · Automation Opportunity',
    points: 5,
  },
  {
    id: 'p1_q23',
    number: 23,
    title: 'Q23 — Define Outcome and Guardrail Metrics',
    prompt:
      'The PM must propose how to judge an improvement during the next phase. Which metric set best distinguishes genuine customer benefit from apparent analyst productivity?',
    options: {
      A: 'Number of automated steps and number of AI-generated complaint summaries.',
      B: 'Analyst active minutes and automation adoption rate alone.',
      C: 'Total cases processed per day and billing hours, with no quality comparison.',
      D: 'End-to-end turnaround by complaint type, active versus wait time, rework/accuracy and adherence to required approvals, compared to baseline.',
    },
    correct: 'D',
    feedback:
      'The set captures the customer outcome, operational mechanism and guardrails; segmentation enables fair comparisons.',
    optionExplanations: {
      A: 'Output counts do not establish that complaints are resolved faster or correctly.',
      B: 'Active time alone misses downstream wait; adoption is not an outcome.',
      C: 'Raw volume and billing omit case mix, quality and control failures.',
      D: 'The set captures the customer outcome, operational mechanism and guardrails; segmentation enables fair comparisons.',
    },
    competencyLabel: 'AI-Native Product Management · Outcome Metrics',
    points: 5,
  },
  {
    id: 'p1_q24',
    number: 24,
    title: 'Q24 — Business Discovery Report and Initiation Gate',
    prompt:
      'The sponsor wants to approve development immediately after the walkthrough. What should your Business Discovery Report recommend before committing scope?',
    options: {
      A: 'Present case-based evidence and baseline, risk-specific As-Is map, validated problem and affected owners, potential solution hypotheses, outstanding data and approval dependencies.',
      B: 'Present the proposed AI tool architecture and a fixed staffing reduction target.',
      C: 'Present only an average turnaround time and request immediate approval of the project budget.',
      D: 'Present a complete rollout plan and remove cases with complex specialist approvals from the documented scope without agreement.',
    },
    correct: 'A',
    feedback:
      'Discovery should make the problem and constraints decision-ready while leaving solution choices as hypotheses until validated.',
    optionExplanations: {
      A: 'Discovery should make the problem and constraints decision-ready while leaving solution choices as hypotheses until validated.',
      B: 'Architecture and workforce commitments are premature without agreed scope and feasibility.',
      C: 'An average hides case differences and provides insufficient governance context.',
      D: 'Removing difficult cases without agreement conceals the risk and bypasses stakeholder alignment.',
    },
    competencyLabel: 'AI-Native Project Management · Initiation Gate',
    points: 5,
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
