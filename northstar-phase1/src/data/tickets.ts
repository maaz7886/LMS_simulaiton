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

export const COMPLAINT_TICKETS: ComplaintTicket[] = [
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
          { label: 'Customer Message', value: 'Duplicate $100 charge reported from yesterday.' },
          { label: 'Complaint Category', value: 'Duplicate transaction (Billing)' },
          { label: 'Relevant Information', value: 'Single $100 purchase, two posted/pending charges.' },
          { label: 'Missing Information', value: 'Merchant name and exact timestamp on receipt.' },
          { label: 'Requested Resolution', value: 'Investigate and refund the duplicate $100 charge.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I am reading the customer’s message to classify this as a duplicate-charge complaint and checking what details are missing before opening the payment system.',
            evidenceNote: 'NS-001 Step 1: Analyst classifies duplicate $100 charge and flags missing merchant/time.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer:
              'I need the customer reference ID, transaction date, amount ($100), and whether the customer mentions the merchant.',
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
            answer:
              'Waiting 10 minutes in the intake queue plus unclear customer messages that lack merchant or card-last-4 details.',
            evidenceNote: 'NS-001 Step 1 Delay: 10m queue wait + ambiguous customer info (2m active work).',
          },
        ],
      },
      {
        stepTitle: 'Step 2 — Retrieve Transaction Details',
        fields: [
          { label: 'Fictional Transaction IDs', value: 'TXN-88412-A and TXN-88412-B' },
          { label: 'Transaction Date', value: 'Yesterday · 14:22:08 EST (12 sec apart)' },
          { label: 'Amount', value: '$100.00 each ($200.00 total)' },
          { label: 'Transaction Status', value: 'TXN-88412-A Settled · TXN-88412-B Settled Duplicate' },
          { label: 'Merchant Information', value: 'Harbor Market #402 (POS Terminal 04)' },
          { label: 'Transaction History', value: 'No prior duplicate disputes on this card in 12 months.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I am querying the core card ledger to verify whether both $100 entries actually settled or if one is a temporary authorization hold.',
            evidenceNote: 'NS-001 Step 2: Verified two settled $100 entries 12 seconds apart at Harbor Market #402.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer:
              'Transaction IDs, settlement status, exact timestamps, and merchant terminal codes.',
            evidenceNote: 'NS-001 Step 2 Info: Ledger IDs, settlement status, timestamps, merchant.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'The Complaint Analyst looks this up across two internal banking screens.',
            evidenceNote: 'NS-001 Step 2 Owner: Complaint Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer:
              'Switching between legacy systems and waiting 15 minutes for ledger sync or missing reference numbers.',
            evidenceNote: 'NS-001 Step 2 Delay: 4m active lookup + 15m system/reference wait.',
          },
        ],
      },
      {
        stepTitle: 'Step 3 — Check Bank Policies',
        fields: [
          { label: 'Fictional SOP Document', value: 'SOP-CARD-204 · Duplicate POS Chargebacks' },
          { label: 'Applicable Policy', value: 'Identical merchant + amount within 60s qualifies for credit.' },
          { label: 'Verification Requirements', value: 'Confirm both entries are Settled (not Pending).' },
          { label: 'Approval Requirements', value: 'Refunds ≤ $250 require Senior Analyst / TL sign-off in queue.' },
          { label: 'Escalation Rules', value: 'Escalate only if > $500 or 3+ disputes in 90 days.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I am checking SOP-CARD-204 to confirm the $100 duplicate qualifies for reversal and submitting it to the policy approval queue.',
            evidenceNote: 'NS-001 Step 3: Policy check takes 5m active effort, then sits 120m waiting for approval.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Bank SOP-CARD-204, verified transaction status, and refund approval threshold.',
            evidenceNote: 'NS-001 Step 3 Info: Bank SOP, category, and verified ledger records.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Analyst checks the SOP; Senior Analyst or Team Lead signs off the refund.',
            evidenceNote: 'NS-001 Step 3 Owner: Analyst / Senior Analyst / Specialist depending on risk.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer:
              'Approval queues! Even though checking the SOP takes 5 minutes, waiting for sign-off adds 120 minutes (2 hours) of idle time.',
            evidenceNote: 'NS-001 Step 3 Bottleneck: 5m active vs. 120m waiting for policy approval!',
          },
        ],
      },
      {
        stepTitle: 'Step 4 — Respond to the Customer',
        fields: [
          { label: 'Verified Findings', value: 'Confirmed duplicate settlement TXN-88412-B ($100).' },
          { label: 'Proposed Response', value: 'Apologize and confirm $100 credit posting within 2–3 business days.' },
          { label: 'Required Approvals', value: 'Senior Analyst sign-off logged (ID #APR-1092).' },
          { label: 'Final Action / Escalation', value: 'Provisional credit issued; ticket closed after QA check.' },
          { label: 'Recorded Case Status', value: 'Resolved — Duplicate Refund Approved' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I am drafting the customer response using Northstar’s approved duplicate-refund template and logging the approval ID.',
            evidenceNote: 'NS-001 Step 4: Drafts template reply with verified findings & approval ID.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Verified findings, applicable SOP reference, and logged approval ID.',
            evidenceNote: 'NS-001 Step 4 Info: Findings, policy, and approval confirmation.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst drafts; Authorized Reviewer / QA checks before sending.',
            evidenceNote: 'NS-001 Step 4 Owner: Complaint Analyst or Authorized Reviewer.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer:
              'Waiting 20 minutes for communication review when approvals are pending or findings are incomplete.',
            evidenceNote: 'NS-001 Step 4 Delay: 6m active drafting + 20m review wait (Total 182m elapsed).',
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
      'The merchant confirmed my refund seven days ago, but I still haven’t received the money in my account.',
    steps: [
      {
        stepTitle: 'Step 1 — Read and Understand the Complaint',
        fields: [
          { label: 'Customer Message', value: 'Merchant confirmed $250 refund 7 days ago; not received.' },
          { label: 'Complaint Category', value: 'Delayed refund (Settlement)' },
          { label: 'Relevant Information', value: '$250 amount, 7-day elapsed time since merchant confirmation.' },
          { label: 'Missing Information', value: 'Acquirer Reference Number (ARN) from merchant receipt.' },
          { label: 'Requested Resolution', value: 'Trace and post the missing $250 refund.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I am checking whether the 7-day window exceeds our standard 5-business-day clearing SLA for merchant refunds.',
            evidenceNote: 'NS-002 Step 1: Classifies 7-day delayed $250 refund; notes missing ARN.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Original purchase date, refund confirmation date, and ARN if available.',
            evidenceNote: 'NS-002 Step 1 Info: Refund confirmation date and ARN.',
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
            answer: 'Customers rarely have the merchant’s ARN code, forcing manual follow-up.',
            evidenceNote: 'NS-002 Step 1 Delay: Missing merchant ARN code.',
          },
        ],
      },
      {
        stepTitle: 'Step 2 — Retrieve Transaction Details',
        fields: [
          { label: 'Fictional Transaction IDs', value: 'TXN-55901 (Original) · RFD-55901 (Pending Credit)' },
          { label: 'Transaction Date', value: '12 days ago (Refund initiated 7 days ago)' },
          { label: 'Amount', value: '$250.00' },
          { label: 'Transaction Status', value: 'Credit batch stuck in clearing settlement queue' },
          { label: 'Merchant Information', value: 'Apex Home Furnishings Online' },
          { label: 'Transaction History', value: 'Original $250 debit settled cleanly.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I am checking the settlement batch log to see if Apex Home Furnishings transmitted the refund credit to Northstar’s clearing house.',
            evidenceNote: 'NS-002 Step 2: Found pending credit RFD-55901 stuck in clearing.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Original debit ID, refund batch ID, and settlement clearing status.',
            evidenceNote: 'NS-002 Step 2 Info: Debit ID, refund batch ID, clearing status.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst checks ledger; Settlement Ops confirms batch.',
            evidenceNote: 'NS-002 Step 2 Owner: Complaint Analyst / Settlement Ops.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting on clearing-house batch logs across separate banking tools.',
            evidenceNote: 'NS-002 Step 2 Delay: Cross-system clearing batch lookup.',
          },
        ],
      },
      {
        stepTitle: 'Step 3 — Check Bank Policies',
        fields: [
          { label: 'Fictional SOP Document', value: 'SOP-RFD-118 · Delayed Merchant Credits' },
          { label: 'Applicable Policy', value: 'If credit is stuck >5 business days, raise clearing trace + provisional hold release.' },
          { label: 'Verification Requirements', value: 'Verify merchant credit batch timestamp.' },
          { label: 'Approval Requirements', value: 'Senior Analyst approval required to release $250 trace.' },
          { label: 'Escalation Rules', value: 'Escalate to Settlement Ops if unposted after 10 business days.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I am verifying SOP-RFD-118 to see whether we can release the stuck credit today or must request a 48-hour clearing trace.',
            evidenceNote: 'NS-002 Step 3: Applies SOP-RFD-118 (>5 business days) for clearing trace.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'SOP-RFD-118 SLA thresholds and verified batch timestamp.',
            evidenceNote: 'NS-002 Step 3 Info: SOP SLA thresholds + batch timestamp.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Senior Complaint Analyst approves the clearing trace.',
            evidenceNote: 'NS-002 Step 3 Owner: Senior Complaint Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting for Senior Analyst sign-off and Settlement Ops queue confirmation.',
            evidenceNote: 'NS-002 Step 3 Delay: Policy approval & Settlement Ops hand-off.',
          },
        ],
      },
      {
        stepTitle: 'Step 4 — Respond to the Customer',
        fields: [
          { label: 'Verified Findings', value: 'Refund batch RFD-55901 located in clearing queue.' },
          { label: 'Proposed Response', value: 'Confirm clearing trace initiated; $250 posts within 48 hours.' },
          { label: 'Required Approvals', value: 'Senior Analyst trace approval logged.' },
          { label: 'Final Action / Escalation', value: 'Escalated to Settlement Trace Queue.' },
          { label: 'Recorded Case Status', value: 'In Progress — Clearing Trace Active' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer: 'Sending an update with the trace reference number so the customer knows their $250 is located.',
            evidenceNote: 'NS-002 Step 4: Sends trace reference update to customer.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Trace reference ID and expected 48-hour posting window.',
            evidenceNote: 'NS-002 Step 4 Info: Trace ID and posting SLA.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst.',
            evidenceNote: 'NS-002 Step 4 Owner: Complaint Analyst.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting for Settlement Ops to return the trace reference ID.',
            evidenceNote: 'NS-002 Step 4 Delay: Waiting for trace ID from Settlement Ops.',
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
      'I noticed a transaction of $1,200 on my card. I did not authorize this payment.',
    steps: [
      {
        stepTitle: 'Step 1 — Read and Understand the Complaint',
        fields: [
          { label: 'Customer Message', value: 'Customer reports unauthorized $1,200 card transaction.' },
          { label: 'Complaint Category', value: 'Unauthorized transaction (Suspected Fraud)' },
          { label: 'Relevant Information', value: '$1,200 charge explicitly denied by cardholder.' },
          { label: 'Missing Information', value: 'Whether card is still in customer’s possession & IP/device match.' },
          { label: 'Requested Resolution', value: 'Block card, investigate fraud, and reverse $1,200.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I immediately flag this as a High-Risk Fraud Exception. Under Northstar’s rulebook, unauthorized transactions NEVER receive an automated refund or standard billing closure.',
            evidenceNote: 'NS-003 Step 1: Flagged $1,200 unauthorized charge as High-Risk Fraud Exception.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Cardholder statement, card possession status, and transaction location/device metadata.',
            evidenceNote: 'NS-003 Step 1 Info: Card possession status & device/location metadata.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst flags intake, then immediately hands off to Fraud Specialist.',
            evidenceNote: 'NS-003 Step 1 Owner: Analyst intake → Fraud Specialist.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Urgent card-freeze verification and contacting the customer for fraud affidavit.',
            evidenceNote: 'NS-003 Step 1 Delay: Card freeze & fraud verification.',
          },
        ],
      },
      {
        stepTitle: 'Step 2 — Retrieve Transaction Details',
        fields: [
          { label: 'Fictional Transaction IDs', value: 'TXN-99204-FRD' },
          { label: 'Transaction Date', value: 'Today · 03:14:51 EST' },
          { label: 'Amount', value: '$1,200.00' },
          { label: 'Transaction Status', value: 'Authorized · Card-Not-Present (CNP)' },
          { label: 'Merchant Information', value: 'ElectroHub Intl (Out-of-state IP mismatch)' },
          { label: 'Transaction History', value: 'Cardholder’s prior transactions were all local in-person.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'I am pulling the CNP IP log and merchant risk score—notice it happened at 3:14 AM from an out-of-state IP.',
            evidenceNote: 'NS-003 Step 2: 3:14 AM CNP $1,200 charge from mismatched out-of-state IP.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'CNP IP address, device fingerprint, AVS/CVV match, and historical spend pattern.',
            evidenceNote: 'NS-003 Step 2 Info: IP, device fingerprint, AVS/CVV, spend history.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Complaint Analyst gathers ledger; Fraud Specialist reviews risk signals.',
            evidenceNote: 'NS-003 Step 2 Owner: Analyst + Fraud Specialist.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Pulling fraud telemetry from the separate risk-scoring portal.',
            evidenceNote: 'NS-003 Step 2 Delay: Separate fraud telemetry lookup.',
          },
        ],
      },
      {
        stepTitle: 'Step 3 — Check Bank Policies',
        fields: [
          { label: 'Fictional SOP Document', value: 'SOP-FRD-901 · Unauthorized & High-Value Fraud' },
          { label: 'Applicable Policy', value: 'Mandatory Specialist Review for all unauthorized claims & amounts > $500.' },
          { label: 'Verification Requirements', value: 'Identity verification + fraud risk review required.' },
          { label: 'Approval Requirements', value: 'Fraud Specialist human decision required — NO auto-approval.' },
          { label: 'Escalation Rules', value: 'Immediate escalation to Northstar Fraud Desk.' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'SOP-FRD-901 strictly prohibits me from approving a $1,200 fraud claim. I must escalate it to a Fraud Specialist.',
            evidenceNote: 'NS-003 Step 3: SOP-FRD-901 mandates Fraud Specialist human judgment (no auto-approve).',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'SOP-FRD-901, verified telemetry, and customer identity confirmation.',
            evidenceNote: 'NS-003 Step 3 Info: SOP-FRD-901 + telemetry + KYC check.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Fraud Specialist (human judgment required — cannot be delegated to routine automation).',
            evidenceNote: 'NS-003 Step 3 Owner: Fraud Specialist.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Fraud Desk specialist backlog and manual identity verification calls.',
            evidenceNote: 'NS-003 Step 3 Delay: Specialist queue + KYC verification.',
          },
        ],
      },
      {
        stepTitle: 'Step 4 — Respond to the Customer',
        fields: [
          { label: 'Verified Findings', value: 'High-risk CNP anomaly ($1,200) confirmed for specialist review.' },
          { label: 'Proposed Response', value: 'Confirm card frozen, fraud case opened, and specialist review underway.' },
          { label: 'Required Approvals', value: 'Fraud Specialist review pending (not auto-approved).' },
          { label: 'Final Action / Escalation', value: 'Escalated to Fraud Specialist Desk.' },
          { label: 'Recorded Case Status', value: 'Escalated — Specialist Fraud Review' },
        ],
        questions: [
          {
            id: 'doing',
            question: 'What exactly are you doing?',
            answer:
              'Sending a holding acknowledgment confirming the card is secured while the Fraud Specialist completes human review.',
            evidenceNote: 'NS-003 Step 4: Secures card and routes to Fraud Specialist without auto-approving refund.',
          },
          {
            id: 'info',
            question: 'What information do you need?',
            answer: 'Escalation case number and card-freeze confirmation.',
            evidenceNote: 'NS-003 Step 4 Info: Escalation ID and card-freeze status.',
          },
          {
            id: 'owner',
            question: 'Who is responsible for this task?',
            answer: 'Fraud Specialist / Authorized Reviewer.',
            evidenceNote: 'NS-003 Step 4 Owner: Fraud Specialist.',
          },
          {
            id: 'delays',
            question: 'What usually causes delays?',
            answer: 'Waiting for specialist triage during high-volume fraud spikes.',
            evidenceNote: 'NS-003 Step 4 Delay: Specialist triage wait.',
          },
        ],
      },
    ],
  },
];
