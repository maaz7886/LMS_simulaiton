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

export const SIMULATION_DOCUMENTS: SimulationDocument[] = [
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
        heading: 'Complaint-Handling Requirement & Workload',
        content: [
          'Handle duplicate transactions, unauthorized transactions, delayed refunds, incorrect charges, and payment-related disputes.',
          'Follow Northstar Bank’s documented Standard Operating Procedures (SOPs) and escalation policies.',
        ],
      },
      {
        heading: 'Required Resources & Experience',
        content: [
          '3 Team Leads — 10 years of experience',
          '22 Senior Complaint Analysts — 5 years of experience',
          '34 Complaint Analysts — 2 years of experience',
          'Engagement duration: 6 months (59 professionals total).',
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
          'Choosing the lowest bidder ($4.81M) can expose the bank to quality failures, compliance errors, and rework.',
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
          'Contract value: $4.96 million over 6 months.',
          'Commercial model: Time and Materials (Billing mechanism: Hourly).',
          'Service scope: Card complaint handling.',
        ],
      },
      {
        heading: 'Resource Structure (59 Professionals)',
        content: [
          '3 Team Leads (10 yrs exp) · 22 Senior Complaint Analysts (5 yrs exp) · 34 Complaint Analysts (2 yrs exp).',
        ],
      },
      {
        heading: 'Operating Governance',
        content: [
          'Northstar Bank owns and defines all card complaint SOPs and approval thresholds.',
          'Sahyadri Tech provides trained staff to execute those procedures accurately.',
        ],
      },
    ],
  },
];

export const OPERATIONAL_TIMING_DATA = {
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
