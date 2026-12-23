export type Phase3McqOptionKey = 'A' | 'B' | 'C' | 'D';

export type Phase3Part = 'fundamentals' | 'opportunity_arch';

export interface Phase3ConceptCard {
  id: string;
  term: string;
  explanation: string;
}

export interface Phase3Mcq {
  id: string;
  number: number;
  part: Phase3Part;
  scene: 1 | 2 | 3 | 4 | 5 | 6;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase3McqOptionKey, string>;
  correct: Phase3McqOptionKey;
  correctFeedback: string;
  optionExplanations: Record<Phase3McqOptionKey, string>;
  competencyLabel: string;
  points: number;
}

export interface Phase3Decision {
  id: string;
  number: number;
  scene: 6;
  title: string;
  prompt: string;
  options: Record<Phase3McqOptionKey, string>;
  correct: Phase3McqOptionKey;
  feedback: string;
  optionExplanations: Record<Phase3McqOptionKey, string>;
  competencyLabel: string;
  points: number;
}

export interface Phase3ReportBlock {
  id: 'p3_q28' | 'p3_q29' | 'p3_q30';
  number: number;
  key: 'q28' | 'q29' | 'q30';
  title: string;
  prompt: string;
  bulletPrompts: string[];
  maxPoints: number;
  exampleStrongResponse: string; // Trainer-only reference (InstructorScreen)
  trainerRubric: { label: string; points: number }[]; // Trainer-only rubric
}

export const PHASE3_CONCEPT_CARDS: Phase3ConceptCard[] = [
  {
    id: 'llm',
    term: 'Large Language Model',
    explanation: 'A model trained to process and generate language based on learned patterns and context.',
  },
  {
    id: 'ai_app',
    term: 'AI application',
    explanation: 'A software product that uses one or more AI models to deliver functionality.',
  },
  {
    id: 'token',
    term: 'Token',
    explanation: 'A unit of text processed by an AI model.',
  },
  {
    id: 'context_window',
    term: 'Context window',
    explanation: 'The amount of information a model can process within a request or interaction.',
  },
  {
    id: 'prompt',
    term: 'Prompt',
    explanation: 'Instructions and context provided to an AI model.',
  },
  {
    id: 'api',
    term: 'API',
    explanation: 'An interface that allows software systems to communicate.',
  },
  {
    id: 'ai_workflow',
    term: 'AI workflow',
    explanation: 'A predefined sequence of steps that includes AI-powered activities.',
  },
  {
    id: 'ai_agent',
    term: 'AI agent',
    explanation: 'A system that uses AI to make decisions and select actions or tools toward a defined objective.',
  },
  {
    id: 'hitl',
    term: 'Human-in-the-loop',
    explanation: 'A mechanism requiring human review or approval at designated points.',
  },
];

export const PHASE3_TECHNOLOGY_OPTIONS = [
  'Human execution',
  'Traditional rule-based automation',
  'API integration',
  'LLM-based processing',
  'AI workflow',
  'AI agent',
  'Hybrid approach',
] as const;

export type OpportunityRowId = 'opp1' | 'opp2' | 'opp3' | 'opp4';

export interface OpportunityActivityDef {
  id: OpportunityRowId;
  activity: string;
  referenceRecommendation: string;
  defaultDataRequired: string;
  recommendedTechs: string[];
  requiresHumanOversight: boolean;
}

export const PHASE3_OPPORTUNITY_ACTIVITIES: OpportunityActivityDef[] = [
  {
    id: 'opp1',
    activity: '1. Read & understand complaint',
    referenceRecommendation: 'LLM-assisted classification with exception escalation',
    defaultDataRequired: 'Customer message, category taxonomy, card/account ID',
    recommendedTechs: ['LLM-based processing', 'AI workflow', 'Hybrid approach'],
    requiresHumanOversight: false,
  },
  {
    id: 'opp2',
    activity: '2. Retrieve transaction details',
    referenceRecommendation: 'Verified API-based retrieval',
    defaultDataRequired: 'Transaction ID, date, merchant, ledger API permissions',
    recommendedTechs: ['API integration', 'Traditional rule-based automation'],
    requiresHumanOversight: false,
  },
  {
    id: 'opp3',
    activity: '3. Check bank policies',
    referenceRecommendation: 'Approved policy retrieval and AI-assisted recommendations',
    defaultDataRequired: 'Versioned Northstar Bank SOPs, complaint category, verified txn record',
    recommendedTechs: ['Traditional rule-based automation', 'LLM-based processing', 'AI workflow', 'Hybrid approach'],
    requiresHumanOversight: true,
  },
  {
    id: 'opp4',
    activity: '4. Respond to customer',
    referenceRecommendation: 'AI-generated drafts with risk-based human review',
    defaultDataRequired: 'Investigation findings, applicable SOP, human approval status',
    recommendedTechs: ['LLM-based processing', 'Hybrid approach', 'Human execution'],
    requiresHumanOversight: true,
  },
];

export const PHASE3_ILLUSTRATIVE_MODELS = [
  {
    id: 'Model A',
    name: 'Model A (Illustrative Fast Tier)',
    strength: 'Classification and extraction',
    relativeSpeed: 'High',
    relativeCost: 'Low',
    illustrativeInputPer1M: 0.15,
    illustrativeOutputPer1M: 0.60,
  },
  {
    id: 'Model B',
    name: 'Model B (Illustrative Balanced Tier)',
    strength: 'Drafting and instruction following',
    relativeSpeed: 'Medium',
    relativeCost: 'Medium',
    illustrativeInputPer1M: 1.50,
    illustrativeOutputPer1M: 5.00,
  },
  {
    id: 'Model C',
    name: 'Model C (Illustrative Reasoning Tier)',
    strength: 'Ambiguous exception reasoning',
    relativeSpeed: 'Lower',
    relativeCost: 'High',
    illustrativeInputPer1M: 5.00,
    illustrativeOutputPer1M: 15.00,
  },
];

export const PHASE3_MODEL_TASKS = [
  {
    id: 'task_categorize',
    label: '1. Categorizing a routine complaint',
    recommended: 'Model A',
  },
  {
    id: 'task_extract',
    label: '2. Extracting relevant information from a complaint',
    recommended: 'Model A',
  },
  {
    id: 'task_exception',
    label: '3. Interpreting an ambiguous policy exception',
    recommended: 'Model C',
  },
  {
    id: 'task_draft',
    label: '4. Drafting a customer response',
    recommended: 'Model B',
  },
];

export const PHASE3_ARCH_COMPONENTS = [
  'LLM',
  'API',
  'Database',
  'Knowledge base',
  'Rules engine',
  'Conditional branching',
  'Human approval',
  'AI agent',
] as const;

export const PHASE3_CONSTRAINTS = {
  technical: [
    'Transaction API access has not yet been confirmed.',
    'Complaint records may be incomplete.',
    'Policy documentation may have multiple versions.',
    'Model accuracy and latency must still be validated.',
  ],
  business: [
    'The existing contract uses Time & Materials billing ($4.96M / 6 months).',
    'Reduced billable hours may affect vendor revenue.',
    'The transformation proposal must be presented within the 30-day renewal window.',
  ],
  governance: [
    'Suspected fraud requires specialist human judgment.',
    'Sensitive customer data requires approved access controls.',
    'Financial determinations require appropriate authorization.',
    'All significant actions must be auditable.',
  ],
};

// Part 1 (Q1–Q10, 25 marks) & Part 2 (Q11–Q20, 30 marks) = 20 MCQs, 55 marks
export const PHASE3_MCQS: Phase3Mcq[] = [
  // Part 1 — AI fundamentals, model selection and economics (Q1–Q10, 25 marks)
  {
    id: 'p3_q1',
    number: 1,
    part: 'fundamentals',
    scene: 1,
    speaker: 'Ravi Menon',
    title: 'Q1 — Charter to Technical Discovery',
    prompt:
      'Ravi hands you the approved charter. The client wants faster turnaround, the policy queue is a key delay, and API access is unconfirmed. What is the right immediate next step?',
    options: {
      A: 'Select a reasoning model and build a prototype based on its capabilities.',
      B: 'Define testable technical questions for each workflow stage, validate access and data, and compare automation options against the charter.',
      C: 'Commit to a single end-to-end agent and ask operations to refine its behavior later.',
      D: 'Start with response drafting because it is easiest to demo, regardless of the observed bottleneck.',
    },
    correct: 'B',
    correctFeedback:
      'Feasibility translates the approved business need into testable solution hypotheses and dependencies.',
    optionExplanations: {
      A: 'Model choice before task and constraints may solve the wrong problem.',
      B: 'Feasibility translates the approved business need into testable solution hypotheses and dependencies.',
      C: 'This prematurely commits architecture and autonomy.',
      D: 'Ease of demonstration is not the same as business value; evaluate each stage and the actual bottleneck.',
    },
    competencyLabel: 'AI-Native Product Management · Solution Discovery',
    points: 3,
  },
  {
    id: 'p3_q2',
    number: 2,
    part: 'fundamentals',
    scene: 2,
    speaker: 'Ankit Rao',
    title: 'Q2 — LLM Versus Source of Truth',
    prompt:
      'A complaint says two $100 card transactions were posted. A model produces plausible ledger details, but the model has not accessed bank records. What should the workflow do?',
    options: {
      A: 'Accept the details if they match the amounts and customer description.',
      B: 'Use a larger model to confirm the generated ledger details.',
      C: 'Treat the details as unverified; retrieve the actual records through an approved API and return no factual ledger claim if verification fails.',
      D: 'Use the previously generated ledger details in the draft and ask the analyst to correct only obvious discrepancies.',
    },
    correct: 'C',
    correctFeedback:
      'An LLM assists language reasoning, while deterministic retrieval supplies authoritative data; fail safely when evidence is absent.',
    optionExplanations: {
      A: 'Matching narrative information does not establish actual ledger records.',
      B: 'A larger model cannot independently know private real-time ledger facts.',
      C: 'An LLM assists language reasoning, while deterministic retrieval supplies authoritative data; fail safely when evidence is absent.',
      D: 'It unnecessarily passes invented facts downstream and burdens the reviewer.',
    },
    competencyLabel: 'AI Fundamentals · Grounding & Truth',
    points: 3,
  },
  {
    id: 'p3_q3',
    number: 3,
    part: 'fundamentals',
    scene: 2,
    speaker: 'Ankit Rao',
    title: 'Q3 — Prompt and Context Design',
    prompt:
      'A classification model confuses routine duplicate charges with suspected unauthorized overseas transactions when customer descriptions are ambiguous. What is the strongest improvement to test first?',
    options: {
      A: 'Provide a clear category taxonomy, required structured output, representative examples, evidence boundaries and explicit ambiguity/escalation instructions; validate on held-out cases.',
      B: 'Ask the model to reason harder and always choose one category.',
      C: 'Add the complete bank handbook to every request regardless of relevance.',
      D: 'Switch all cases to a reasoning model without examining prompt or context quality.',
    },
    correct: 'A',
    correctFeedback:
      'Clear context plus output constraints and escalation address ambiguity directly; testing verifies benefit.',
    optionExplanations: {
      A: 'Clear context plus output constraints and escalation address ambiguity directly; testing verifies benefit.',
      B: 'Forcing a category can conceal uncertainty and misroute fraud.',
      C: 'Irrelevant instructions may obscure the applicable context and add latency/cost.',
      D: 'Model substitution may help but does not fix unclear taxonomy or missing evidence.',
    },
    competencyLabel: 'AI Fundamentals · Prompt & Context',
    points: 3,
  },
  {
    id: 'p3_q4',
    number: 4,
    part: 'fundamentals',
    scene: 2,
    speaker: 'Ankit Rao',
    title: 'Q4 — Context and Policy Versioning',
    prompt:
      "Northstar's SOP library contains multiple versions. A developer puts every version into a long context window to maximize coverage. Some versions disagree. What change best reduces the risk?",
    options: {
      A: "Increase the model's context window so all variations can be included.",
      B: 'Ask the model to use whichever version is most frequently mentioned.',
      C: 'Keep only the shortest SOP to reduce tokens.',
      D: 'Retrieve the authorized current SOP for the case using version/effective-date metadata; provide relevant passages and escalate conflicts rather than guessing.',
    },
    correct: 'D',
    correctFeedback:
      'Grounding in authorized current policy and preserving version evidence reduces ambiguity, cost and conflicting instructions.',
    optionExplanations: {
      A: 'Capacity does not resolve which instruction is authoritative.',
      B: 'Frequency is not evidence of current policy.',
      C: 'Length is unrelated to validity or applicability.',
      D: 'Grounding in authorized current policy and preserving version evidence reduces ambiguity, cost and conflicting instructions.',
    },
    competencyLabel: 'AI Fundamentals · Context Window & Versioning',
    points: 3,
  },
  {
    id: 'p3_q5',
    number: 5,
    part: 'fundamentals',
    scene: 2,
    speaker: 'Ankit Rao',
    title: 'Q5 — API Permissions Versus Capability',
    prompt:
      'A prototype returns a correct transaction record from synthetic data. The team says it has thereby demonstrated bank integration feasibility. Which inference is valid?',
    options: {
      A: 'The demo proves production API access because the same record format is used.',
      B: 'It validates the retrieval logic only on the provided data; separately verify authorization, API schema, latency and failures with approved test access.',
      C: 'It proves model accuracy is high enough for all complaint stages.',
      D: 'It proves data privacy because synthetic data contains no real customer identifiers.',
    },
    correct: 'B',
    correctFeedback:
      'A synthetic success demonstrates a component under test, not live access or production behavior.',
    optionExplanations: {
      A: 'Schema similarity does not establish credentials, authorization or API availability.',
      B: 'A synthetic success demonstrates a component under test, not live access or production behavior.',
      C: 'A retrieval test is not a classification or drafting evaluation.',
      D: 'Handling synthetic data does not establish compliance when real PII is introduced.',
    },
    competencyLabel: 'AI Fundamentals · API Readiness',
    points: 3,
  },
  {
    id: 'p3_q6',
    number: 6,
    part: 'fundamentals',
    scene: 4,
    speaker: 'Ankit Rao',
    title: 'Q6 — Routine Model Selection',
    prompt:
      'Model A passes a representative routine-classification evaluation at the agreed quality level. B and C also pass; A is faster and cheaper. Which recommendation is best?',
    options: {
      A: 'Use C because its reasoning strength may become useful someday.',
      B: 'Use B for every routine case to standardize a medium-priced model.',
      C: 'Use A for validated routine classifications, with explicit uncertainty and high-risk escalation; monitor performance by case type.',
      D: 'Use A for every case, including ambiguous policy exceptions, because it passed the routine evaluation.',
    },
    correct: 'C',
    correctFeedback:
      'The least expensive suitable validated tier meets the task while preserving exception routing.',
    optionExplanations: {
      A: 'Additional cost and delay have no demonstrated routine benefit.',
      B: 'Standardization alone is not justification for a more expensive tier.',
      C: 'The least expensive suitable validated tier meets the task while preserving exception routing.',
      D: 'Performance does not generalize from routine tasks to ambiguous or high-risk decisions.',
    },
    competencyLabel: 'AI Fundamentals · Model Selection',
    points: 2,
  },
  {
    id: 'p3_q7',
    number: 7,
    part: 'fundamentals',
    scene: 4,
    speaker: 'Ankit Rao',
    title: 'Q7 — Extraction Model and Validation',
    prompt:
      'Ankit evaluates Model A for extracting transaction IDs, amounts and dates. It sometimes returns a plausible ID when none is stated. How should you proceed?',
    options: {
      A: 'Use the low-cost model for extraction only after adding explicit missing-value handling, schema validation and verified-ID checks, with fallback when references are absent.',
      B: 'Accept plausible IDs if two model calls agree.',
      C: 'Use Model C as a substitute for checking whether an ID actually exists.',
      D: 'Ask the analyst to approve the generated ID without consulting an authoritative record.',
    },
    correct: 'A',
    correctFeedback:
      'Extraction needs validated structure and a safe missing-data route before a lookup; the model must not invent identifiers.',
    optionExplanations: {
      A: 'Extraction needs validated structure and a safe missing-data route before a lookup; the model must not invent identifiers.',
      B: 'Two outputs can reproduce the same error and do not prove the ID exists.',
      C: 'Reasoning does not establish missing customer input or ledger facts.',
      D: 'Human approval without evidence is not effective verification.',
    },
    competencyLabel: 'AI Fundamentals · Structured Validation',
    points: 2,
  },
  {
    id: 'p3_q8',
    number: 8,
    part: 'fundamentals',
    scene: 4,
    speaker: 'Ankit Rao',
    title: 'Q8 — Ambiguous Exception Reasoning',
    prompt:
      'A routine model handles clear complaints well, but a policy exception is ambiguous and Model C performs better in a controlled comparative test. What is the defensible use of C?',
    options: {
      A: 'Replace specialist review with C for ambiguous policy decisions because comparative accuracy is better.',
      B: 'Switch all cases and deterministic lookups to C so the workflow has one model.',
      C: 'Allow C to infer the applicable SOP when the approved policy retrieval fails.',
      D: 'Use C to prepare an evidence-grounded recommendation for the authorized human reviewer; escalate if policy evidence is missing or conflicting.',
    },
    correct: 'D',
    correctFeedback:
      'Higher reasoning capacity can support a difficult recommendation without replacing the control.',
    optionExplanations: {
      A: 'Better reasoning is not authorization to decide regulated or mandatory-review cases.',
      B: 'Using a costly model for simple or deterministic work adds unnecessary latency and expense.',
      C: 'Missing policy must be retrieved or escalated; reasoning cannot invent a binding rule.',
      D: 'Higher reasoning capacity can support a difficult recommendation without replacing the control.',
    },
    competencyLabel: 'AI Fundamentals · Reasoning Tiering',
    points: 2,
  },
  {
    id: 'p3_q9',
    number: 9,
    part: 'fundamentals',
    scene: 4,
    speaker: 'Ankit Rao',
    title: 'Q9 — Drafting Model Selection',
    prompt:
      'Model A extracts structured facts reliably. In a hypothetical evaluation Model B follows approved response templates more consistently; Model C is slower and offers no measured drafting improvement. What should the PM propose?',
    options: {
      A: 'Use Model A for drafting because it is already validated for extraction.',
      B: 'Use Model B for drafts grounded in verified findings and approval status, with appropriate human review and template validation.',
      C: 'Use Model C for all drafts because any customer-facing task needs maximum reasoning.',
      D: 'Use Model B to send customer responses without checking whether the financial decision was approved.',
    },
    correct: 'B',
    correctFeedback:
      'The recommendation matches measured task quality to tier cost and retained review.',
    optionExplanations: {
      A: 'Extraction performance does not establish language and template quality.',
      B: 'The recommendation matches measured task quality to tier cost and retained review.',
      C: 'An expensive tier must show meaningful benefit over a suitable cheaper tier.',
      D: 'Good drafts do not replace approval checks or authorized communication.',
    },
    competencyLabel: 'AI Fundamentals · Task-to-Model Fit',
    points: 2,
  },
  {
    id: 'p3_q10',
    number: 10,
    part: 'fundamentals',
    scene: 4,
    speaker: 'Vikram Shah',
    title: 'Q10 — Interpret Model Economics',
    prompt:
      'The illustrative calculator estimates $19.80 per month for model token charges at 12,000 complaints, two calls per complaint, and its stated token/pricing defaults. Ravi asks whether that is the full monthly cost of the AI solution. What do you say?',
    options: {
      A: 'Yes; the model bill effectively covers all costs for a structured workflow.',
      B: 'Yes, if the model tier remains unchanged even when retries and complaint mix change.',
      C: 'No; validate real call mix, token counts and retries, then add integration, hosting, monitoring, maintenance and human review; compare cost per resolved complaint and service margin.',
      D: 'No; use more expensive models so the estimate is automatically conservative and accurate.',
    },
    correct: 'C',
    correctFeedback:
      'This treats calculator output as one cost component and links economics to stakeholder outcomes.',
    optionExplanations: {
      A: 'Token spend excludes operational and implementation components.',
      B: 'Volume, retries and tier routing alter actual usage even at unchanged prices.',
      C: 'This treats calculator output as one cost component and links economics to stakeholder outcomes.',
      D: 'A pricier tier alone does not cover non-model cost and may misrepresent the architecture.',
    },
    competencyLabel: 'AI Fundamentals · Token & TCO Economics',
    points: 2,
  },

  // Part 2 — AI opportunity assessment and architecture (Q11–Q20, 10 × 3 = 30 marks)
  {
    id: 'p3_q11',
    number: 11,
    part: 'opportunity_arch',
    scene: 3,
    speaker: 'Opportunity Matrix · Stage 1',
    title: 'Q11 — Opportunity Row: Classify Complaint',
    prompt:
      'Which matrix row best represents a feasible future approach to reading customer messages across the three Northstar complaint categories?',
    options: {
      A: 'Rule-only keyword routing | raw message | no exception handling | high feasibility for every case.',
      B: 'LLM-assisted classification and structured extraction | message, category taxonomy, card/account reference | standard cases routed automatically, uncertain or suspected-fraud cases escalated | validate accuracy and business value.',
      C: 'AI agent decides complaint resolution | customer message only | reviewer samples cases later | high value from full autonomy.',
      D: 'Manual classification unchanged | verified settlement logs only | specialist on every case | no pilot validation.',
    },
    correct: 'B',
    correctFeedback:
      'It fits unstructured language, structured routing and missing/ambiguous evidence; risk and performance must be tested.',
    optionExplanations: {
      A: 'Keywords can help but may miss language variations and risk signals.',
      B: 'It fits unstructured language, structured routing and missing/ambiguous evidence; risk and performance must be tested.',
      C: "Intake is not financial determination; unchecked autonomy exceeds this stage's mandate.",
      D: 'Settlement logs belong downstream; specialist review on every routine intake may add delay.',
    },
    competencyLabel: 'AI-Native Product Management · Opportunity Fit',
    points: 3,
  },
  {
    id: 'p3_q12',
    number: 12,
    part: 'opportunity_arch',
    scene: 3,
    speaker: 'Opportunity Matrix · Stage 2',
    title: 'Q12 — Opportunity Row: Retrieve Transaction Details',
    prompt:
      'Which opportunity row is best for deterministic lookup while recognizing unconfirmed access?',
    options: {
      A: 'LLM answers using customer message and cached context | manual confirmation only if inconsistent.',
      B: 'AI agent searches all available systems with broad credentials | human approves final response.',
      C: 'Manual copying permanently retained | no assessment of API availability.',
      D: 'Verified read-only API lookup using transaction ID/date/merchant and permissions | validate response and missing records, retry safely or route to analyst | feasibility conditional on actual access.',
    },
    correct: 'D',
    correctFeedback:
      'This separates deterministic retrieval from model reasoning, specifies data/access and preserves failure handling.',
    optionExplanations: {
      A: 'Cached context is not the authoritative live record.',
      B: 'Broad access is not needed and increases risk; output approval does not fix unauthorized access.',
      C: 'Manual fallback is useful, but a scoped API investigation may address repeatable work.',
      D: 'This separates deterministic retrieval from model reasoning, specifies data/access and preserves failure handling.',
    },
    competencyLabel: 'AI Agents & Orchestration · Deterministic Retrieval',
    points: 3,
  },
  {
    id: 'p3_q13',
    number: 13,
    part: 'opportunity_arch',
    scene: 3,
    speaker: 'Opportunity Matrix · Stage 3',
    title: 'Q13 — Opportunity Row: Check Bank Policies',
    prompt:
      'Which row integrates policy retrieval, reasoned recommendations and the right decision owner?',
    options: {
      A: 'Versioned approved SOP retrieval plus rules/model support | verified record and category | named human reviewer approves exceptions and financial determinations | validate current versions and rule accuracy.',
      B: 'Model-generated policy summary from general training | category only | analyst approves the final customer message.',
      C: 'Traditional rules only | fixed threshold | approve all cases below threshold even with conflicting evidence.',
      D: 'Specialist review of every case without retrieval support | raw complaint message | no investigation of evidence preparation.',
    },
    correct: 'A',
    correctFeedback:
      'This uses authorized current policy, grounds recommendations, and preserves the approval boundary.',
    optionExplanations: {
      A: 'This uses authorized current policy, grounds recommendations, and preserves the approval boundary.',
      B: 'General model knowledge may be outdated or incorrect; final message review is not the required policy decision.',
      C: 'Thresholds do not resolve conflicting evidence or unconditional authority.',
      D: 'Specialist review remains essential but could be supported by verified records and policy retrieval.',
    },
    competencyLabel: 'AI Agents & Orchestration · Policy Grounding',
    points: 3,
  },
  {
    id: 'p3_q14',
    number: 14,
    part: 'opportunity_arch',
    scene: 3,
    speaker: 'Opportunity Matrix · Stage 4',
    title: 'Q14 — Opportunity Row: Respond to Customer',
    prompt:
      'The bank expects consistent status updates but cannot promise an unapproved refund. Which proposed row is most appropriate?',
    options: {
      A: 'LLM generates and sends the response as soon as an intake category is available.',
      B: 'Rules engine selects a template using only the complaint amount, regardless of decision status.',
      C: 'Model B prepares a draft from verified investigation findings, applicable SOP and actual approval status; route to appropriate reviewer before authorized communication.',
      D: 'Human reviewer writes every response from scratch; no exploration of drafting assistance.',
    },
    correct: 'C',
    correctFeedback:
      'A grounded draft can reduce repetitive writing while preserving approved communication and review controls.',
    optionExplanations: {
      A: 'An intake category does not establish verified findings or approval.',
      B: 'Amount alone does not determine outcome, policy or permission.',
      C: 'A grounded draft can reduce repetitive writing while preserving approved communication and review controls.',
      D: 'Manual drafting is a viable fallback but misses a testable opportunity for assistance.',
    },
    competencyLabel: 'AI-Native Product Management · Grounded Drafting',
    points: 3,
  },
  {
    id: 'p3_q15',
    number: 15,
    part: 'opportunity_arch',
    scene: 5,
    speaker: 'Architecture Lab',
    title: 'Q15 — Design for Incomplete Intake Data',
    prompt:
      "A message says 'I was charged twice' without a transaction reference. The workflow's next action is to retrieve the exact charge. Which branch should you design?",
    options: {
      A: 'Ask the model to infer the missing transaction ID from past patterns.',
      B: 'Return a structured missing-field status; seek authorized clarification or analyst review before an exact-record lookup.',
      C: 'Execute a broad search across every customer account to avoid delaying the case.',
      D: 'Apply the routine duplicate reversal workflow based on the amount alone.',
    },
    correct: 'B',
    correctFeedback:
      'Explicit missing-data handling reduces false retrieval without blocking legitimate clarification.',
    optionExplanations: {
      A: 'Generated identifiers cannot reliably identify an actual transaction.',
      B: 'Explicit missing-data handling reduces false retrieval without blocking legitimate clarification.',
      C: 'Unbounded search exceeds least-privilege design and could disclose unrelated records.',
      D: 'A reversal decision requires verified evidence and the applicable approval path.',
    },
    competencyLabel: 'AI Agents & Orchestration · Conditional Routing',
    points: 3,
  },
  {
    id: 'p3_q16',
    number: 16,
    part: 'opportunity_arch',
    scene: 5,
    speaker: 'Architecture Lab',
    title: 'Q16 — Build Input–Logic–Output Architecture',
    prompt:
      "Which architecture best matches Northstar's defined workflow and predictable integration steps?",
    options: {
      A: 'Input: complaint; logic: agent chooses any database/tools; output: final settlement and customer notification.',
      B: 'Input: complaint and SOP; logic: model drafts response; output: analyst later checks whether transaction records support it.',
      C: 'Input: customer complaint; logic: rule-engine classifies without considering language ambiguity; output: approved refund when threshold matches.',
      D: 'Input: complaint and approved identifiers; logic: classification, conditional routing, verified API, current SOP and task-specific draft/recommendation; output: required human approval and audited authorized response.',
    },
    correct: 'D',
    correctFeedback:
      'The workflow places deterministic evidence and risk-based review before authorized output.',
    optionExplanations: {
      A: 'Unrestricted tool selection and settlement authority contradict governance.',
      B: 'Generating the response before authoritative retrieval can introduce unsupported claims.',
      C: 'Rule-only classification and a threshold-driven financial output ignore ambiguous cases and approval requirements.',
      D: 'The workflow places deterministic evidence and risk-based review before authorized output.',
    },
    competencyLabel: 'AI Agents & Orchestration · Workflow Architecture',
    points: 3,
  },
  {
    id: 'p3_q17',
    number: 17,
    part: 'opportunity_arch',
    scene: 5,
    speaker: 'Ankit Rao',
    title: 'Q17 — Identify When an Agent Is Useful',
    prompt:
      'Ankit argues for an agent to handle exceptions because the next tool may vary. The routine complaint process has clear steps. What is the best architecture hypothesis?',
    options: {
      A: 'Use a bounded agent only where flexible tool choice adds demonstrated value, with allowlisted tools, limited permissions and human escalation; use deterministic orchestration for the fixed routine path.',
      B: 'Use an agent for the entire workflow to maximize flexibility and assume the tool set will prevent all mistakes.',
      C: 'Never consider agents even when a bounded investigation has genuinely variable steps.',
      D: 'Use the model directly without tools for all exceptions; it can reason from its training data.',
    },
    correct: 'A',
    correctFeedback:
      'This matches autonomy to task variability and preserves limits; test whether it actually outperforms a workflow.',
    optionExplanations: {
      A: 'This matches autonomy to task variability and preserves limits; test whether it actually outperforms a workflow.',
      B: 'Broad autonomy adds failure modes and a tool set alone does not guarantee safe action.',
      C: 'A bounded agent may be useful for a genuine variable sequence if validated.',
      D: 'Exception facts and current SOPs must be grounded in authorized source data.',
    },
    competencyLabel: 'AI Agents & Orchestration · Workflow vs Agent',
    points: 3,
  },
  {
    id: 'p3_q18',
    number: 18,
    part: 'opportunity_arch',
    scene: 5,
    speaker: 'Architecture Lab',
    title: 'Q18 — Design Tool/API Failure Handling',
    prompt:
      'The approved lookup returns a timeout; the model has enough context to generate a plausible transaction result. What should the workflow do on failure?',
    options: {
      A: 'Retry indefinitely so the case never reaches a human queue.',
      B: "Use the model's plausible result to keep the customer turnaround target.",
      C: 'Perform bounded retry for transient failures, record the failure, withhold unsupported claims and route to manual investigation if unavailable.',
      D: 'Skip the transaction stage and rely on SOP rules alone.',
    },
    correct: 'C',
    correctFeedback:
      'This preserves reliability, traceability and a safe fallback when a dependency fails.',
    optionExplanations: {
      A: 'Unlimited retry can increase load, delay and costs; retries need bounds.',
      B: 'Plausibility is not authoritative transaction evidence.',
      C: 'This preserves reliability, traceability and a safe fallback when a dependency fails.',
      D: 'Policy alone cannot verify what happened to the transaction.',
    },
    competencyLabel: 'AI Agents & Orchestration · Safe Fallback',
    points: 3,
  },
  {
    id: 'p3_q19',
    number: 19,
    part: 'opportunity_arch',
    scene: 5,
    speaker: 'Architecture Lab',
    title: 'Q19 — Make AI Output Verifiable',
    prompt:
      'A draft includes a refund reference absent from the verified API response. The wording is otherwise excellent. What design best prevents this error from reaching the customer?',
    options: {
      A: 'Use a more persuasive prompt asking the model to be correct.',
      B: 'Accept the draft if the model reports high confidence.',
      C: 'Mask all reference IDs after generation and send the remaining text automatically.',
      D: 'Require structured fields tied to verified source records, validate reference values before routing for review, and block unsupported commitments.',
    },
    correct: 'D',
    correctFeedback:
      'Validation against source facts plus review blocks unsupported factual claims.',
    optionExplanations: {
      A: 'A request for accuracy is not an enforceable data check.',
      B: 'Self-reported confidence does not verify factual references.',
      C: "Removing an ID doesn't establish that the remaining customer commitments are accurate or authorized.",
      D: 'Validation against source facts plus review blocks unsupported factual claims.',
    },
    competencyLabel: 'AI Fundamentals · Verifiable Outputs',
    points: 3,
  },
  {
    id: 'p3_q20',
    number: 20,
    part: 'opportunity_arch',
    scene: 6,
    speaker: 'Prioritization Review',
    title: 'Q20 — Feasibility Versus Business Value',
    prompt:
      'Suppose approved API access is still pending for retrieval, but intake classification can be tested on permitted samples and shows promising value. Policy queue delay is material, but mandatory approvals remain. How should you rate and sequence opportunities?',
    options: {
      A: 'Assign high feasibility to all four stages because their maximum potential value is high.',
      B: 'Separate business value from feasibility, start with approved classification testing, identify API-access dependency and assess policy evidence/queue preparation without removing human approval.',
      C: 'Prioritize policy auto-approval because it accounts for the longest observed wait.',
      D: 'Rate all unknown opportunities low value until every technical dependency is resolved.',
    },
    correct: 'B',
    correctFeedback:
      'This makes prioritization evidence-based and conditional; unknown access is a dependency, not a proven blocker or proven solution.',
    optionExplanations: {
      A: 'Business impact and implementation feasibility are different dimensions.',
      B: 'This makes prioritization evidence-based and conditional; unknown access is a dependency, not a proven blocker or proven solution.',
      C: 'The largest delay may involve a mandatory control, which cannot be removed just because it is slow.',
      D: 'Unknown feasibility does not imply low business value; preserve the hypothesis and test dependencies.',
    },
    competencyLabel: 'AI-Native Project Management · Prioritization',
    points: 3,
  },
];

// Part 3 — Managerial feasibility decisions (Q21–Q27, 15 marks: Q21–Q26=2, Q27=3)
export const PHASE3_DECISIONS: Phase3Decision[] = [
  {
    id: 'p3_q21',
    number: 21,
    scene: 6,
    title: "Q21 — Handle the Sponsor's Auto-Approval Request",
    prompt:
      'Northstar asks to automatically approve every refund and suspected fraud case to maximize efficiency. How should you respond?',
    options: {
      A: 'Accept for routine refunds and suspected fraud, and use retrospective audit to identify exceptions.',
      B: 'Recommend controlled assistance for retrieval, recommendations and drafting; preserve approvals required for financial decisions and mandatory specialist review of suspected fraud.',
      C: 'Pause all automation until Northstar agrees to remove approval requirements.',
      D: 'Allow suspected-fraud auto-approval only when the model and rules agree.',
    },
    correct: 'B',
    feedback:
      'This offers meaningful low-risk automation while respecting policy and authorization.',
    optionExplanations: {
      A: 'Retrospective audit does not substitute for an approval required before action.',
      B: 'This offers meaningful low-risk automation while respecting policy and authorization.',
      C: 'AI assistance remains possible without removing controls; the proposal need not wait for a policy change.',
      D: 'Agreement between software systems does not confer mandatory human authority.',
    },
    competencyLabel: 'AI-Native Project Management · Governance Boundary',
    points: 2,
  },
  {
    id: 'p3_q22',
    number: 22,
    scene: 6,
    title: 'Q22 — Reject a Uniform Frontier Model',
    prompt:
      'Technology proposes Model C for every step to reduce architectural complexity. Model A meets agreed routine accuracy in sample tests, Model B meets drafting quality, and deterministic retrieval remains available subject to permission. What should you recommend?',
    options: {
      A: 'Use C for everything until production costs become material.',
      B: 'Use A for every model call, including difficult policy recommendations.',
      C: 'Use C for ledger lookup and B for every other step.',
      D: 'Use a task-specific approach: verified API for retrieval, A for classification/extraction, B for drafting, C only for validated complex recommendations routed to a human.',
    },
    correct: 'D',
    feedback:
      'The mix aligns measured task requirements, costs and oversight; validate under actual permitted conditions.',
    optionExplanations: {
      A: 'The proposal incurs extra latency and cost without a measured benefit on simpler tasks.',
      B: 'Routine accuracy does not establish performance on ambiguous exceptions.',
      C: 'Exact retrieval should not rely on generative reasoning; B is not proven for every task.',
      D: 'The mix aligns measured task requirements, costs and oversight; validate under actual permitted conditions.',
    },
    competencyLabel: 'AI Fundamentals · Tiered Economics',
    points: 2,
  },
  {
    id: 'p3_q23',
    number: 23,
    scene: 6,
    title: 'Q23 — Interpret Pilot Quality Rather Than Average Accuracy',
    prompt:
      'In a hypothetical offline test, overall classification accuracy is 98%, but several suspected-fraud complaints were classified as routine disputes. What decision is appropriate?',
    options: {
      A: 'Do not approve unrestricted rollout; measure performance by category and risk, adjust routing and evaluate escalations and false negatives before a bounded pilot.',
      B: 'Approve all classifications because 98% exceeds typical expectations.',
      C: 'Approve Model A precisely because the aggregate accuracy is high and exceptions can be corrected later.',
      D: 'Discard classification entirely without investigating taxonomy or escalation failures.',
    },
    correct: 'A',
    feedback:
      'Aggregate accuracy hides serious category-specific failure; risk-weighted evaluation and routing guardrails are needed.',
    optionExplanations: {
      A: 'Aggregate accuracy hides serious category-specific failure; risk-weighted evaluation and routing guardrails are needed.',
      B: 'An aggregate metric does not establish safety in critical categories.',
      C: 'Later correction may be too late if a case misses a mandatory specialist path.',
      D: 'The failure calls for targeted investigation, not necessarily abandoning a potentially useful capability.',
    },
    competencyLabel: 'AI-Native Product Management · Segmented Evaluation',
    points: 2,
  },
  {
    id: 'p3_q24',
    number: 24,
    scene: 6,
    title: 'Q24 — Validate Commercial Feasibility',
    prompt:
      'A proposed workflow cuts manual retrieval effort in a test, but Sahyadri bills by analyst-hours. What must the PM resolve before claiming a commercially viable recommendation?',
    options: {
      A: 'Calculate only saved analyst time; lower labor always yields a higher vendor margin.',
      B: 'Keep the existing contract assumption while extrapolating the test benefit to all complaint types.',
      C: 'Quantify workload savings, AI and review costs, impact on billable revenue/margin, and evaluate revised commercial arrangements with finance and client stakeholders.',
      D: 'Change to outcome-based pricing immediately to remove the need for further cost modeling.',
    },
    correct: 'C',
    feedback:
      'This evaluates total economics for both client and supplier without assuming terms have changed.',
    optionExplanations: {
      A: 'Reduced hours can decrease billed revenue and may not reduce staffing cost proportionately.',
      B: 'Case mix and contract terms materially affect realized value.',
      C: 'This evaluates total economics for both client and supplier without assuming terms have changed.',
      D: 'A pricing change must be agreed and tested economically; it is not automatic.',
    },
    competencyLabel: 'AI-Native Project Management · Commercial Viability',
    points: 2,
  },
  {
    id: 'p3_q25',
    number: 25,
    scene: 6,
    title: 'Q25 — Handle Security and Permission Uncertainty',
    prompt:
      'The team can test a hosted LLM on real complaint text quickly, but the bank has not approved external processing of sensitive customer data. What is the best feasibility decision?',
    options: {
      A: 'Use real data after removing names, then request authorization retrospectively.',
      B: 'Use the real data temporarily provided the provider commits not to train on it.',
      C: 'Treat access as approved because the project charter was signed.',
      D: 'Use permitted synthetic or appropriately authorized de-identified samples; document data-processing approval and role-based access as dependencies for any real-data test.',
    },
    correct: 'D',
    feedback:
      'This enables safe preliminary testing while making the unresolved approval visible.',
    optionExplanations: {
      A: 'Names are not the only sensitive identifiers; approval is needed before processing.',
      B: 'A training restriction does not itself authorize processing or address retention/access controls.',
      C: 'A charter authorizes bounded discovery; it does not grant every data permission.',
      D: 'This enables safe preliminary testing while making the unresolved approval visible.',
    },
    competencyLabel: 'AI-Native Project Management · Privacy & Access',
    points: 2,
  },
  {
    id: 'p3_q26',
    number: 26,
    scene: 6,
    title: 'Q26 — Select a Bounded Pilot',
    prompt:
      "The renewal proposal must be credible, and Northstar's historic cases include routine duplicates, delayed refunds and high-risk fraud. What pilot scope offers the strongest next step?",
    options: {
      A: 'Pilot all complaint categories with automated final responses to prove capability at scale.',
      B: 'Start with routine duplicate and delayed-refund assistance using approved evidence and mandatory review, keep suspected-fraud determinations human-owned, and set test/stop criteria.',
      C: 'Pilot suspected fraud first because reasoning capability is the highest-value demonstration.',
      D: 'Pilot only a generic chatbot with no ledger or SOP context and claim it validates the complaint workflow.',
    },
    correct: 'B',
    feedback:
      "This matches the guide's recommended bounded pilot while preserving approval and measurable validation.",
    optionExplanations: {
      A: 'Broad rollout is premature and could bypass required controls.',
      B: "This matches the guide's recommended bounded pilot while preserving approval and measurable validation.",
      C: 'Risk and mandatory specialist judgment make unrestricted high-risk experimentation inappropriate.',
      D: 'A generic chatbot cannot validate the actual evidence-backed workflow.',
    },
    competencyLabel: 'AI-Native Product Management · Pilot Scope',
    points: 2,
  },
  {
    id: 'p3_q27',
    number: 27,
    scene: 6,
    title: 'Q27 — Approve or Return the Feasibility Recommendation',
    prompt:
      'Ravi and Ankit review a report recommending a structured workflow, model tiers and a pilot. It lacks verified API access, estimates token spend as total operating cost, and says fraud may be automatically approved if confidence is high. What is the right decision?',
    options: {
      A: 'Approve subject to fixing the issues during deployment.',
      B: 'Approve architecture and cost sections and move to development while separately discussing fraud with compliance.',
      C: 'Return for revision: document and own unresolved access, correct total-cost assumptions, explicitly enforce mandatory specialist oversight, and define validation gates before approving Phase 4 planning.',
      D: 'Reject AI entirely because access is not yet confirmed.',
    },
    correct: 'C',
    feedback:
      'The report can recommend a bounded approach with explicit dependencies, but unsafe approval and misleading costs must be corrected before authorization.',
    optionExplanations: {
      A: 'The safety boundary and feasibility assumptions are critical to authorize the next phase, not cleanup items.',
      B: 'A partial approval cannot silently authorize a design that permits autonomous fraud determination.',
      C: 'The report can recommend a bounded approach with explicit dependencies, but unsafe approval and misleading costs must be corrected before authorization.',
      D: 'Unknown access requires validation, not automatic rejection of every assistive opportunity.',
    },
    competencyLabel: 'AI-Native Project Management · Approval Gate',
    points: 3,
  },
];

// Part 4 — AI Feasibility & Solution Recommendation Report (Q28–Q30, 3 × 10 = 30 marks)
export const PHASE3_REPORT_BLOCKS: Phase3ReportBlock[] = [
  {
    id: 'p3_q28',
    number: 28,
    key: 'q28',
    title: 'Q28 — Business Context, Opportunity Matrix & Recommended Technology',
    prompt:
      'Create the first report block: project background, charter reference, existing workflow, identified opportunities, recommended technology for each of the four stages, model-choice rationale and business value. Include evidence, required data, feasibility and human involvement by stage.',
    bulletPrompts: [
      'Project background, actual charter constraints & Phase 1 timing qualification (17m active vs 165m waiting)',
      'Four-stage opportunity matrix (Intake, Retrieval, Policy, Response): tech & required data',
      'Model-tier rationale (A/B/C as hypotheses to validate) & risk-dependent human involvement',
      'Business value linked to measurable outcomes (accuracy, turnaround, cost/complaint, compliance)',
    ],
    maxPoints: 10,
    exampleStrongResponse:
      'Background: retain the fictional $4.96M, 59-person T&M engagement via a credible proposal within 30 days. Chartered constraints: no core rebuild and retain mandatory oversight. Phase 1 routine example: 17m active, 165m waiting; validate wider baseline. Intake: Model A for classification/extraction using customer message and taxonomy, escalate uncertainty/fraud flags; retrieval: approved read-only API using verified identifiers, validate permissions/latency; policy: current versioned SOP plus rules and Model C when ambiguous, authorized review; response: grounded Model B draft using verified findings and approval status, risk-based review. A/B/C tiering is a hypothesis to validate; target reduced repeated effort and elapsed wait while measuring accuracy, total turnaround, cost per resolved complaint and compliance.',
    trainerRubric: [
      { label: 'Business background & actual charter/evidence alignment, qualifying timing example', points: 2 },
      { label: 'Four-stage opportunity matrix: suitable technology & data by stage', points: 4 },
      { label: 'Model-tier rationale with validation & risk-dependent human involvement', points: 2 },
      { label: 'Business value tied to customer outcomes & measurable feasibility', points: 2 },
    ],
  },
  {
    id: 'p3_q29',
    number: 29,
    key: 'q29',
    title: 'Q29 — Conceptual Architecture, Economics & Technical Readiness',
    prompt:
      'Create the second report block: conceptual Input → Logic → Output architecture; estimated operating costs with transparent calculator assumptions; technical requirements; technical dependencies; and assumptions to validate. Explain how the workflow behaves when records, policy or approval are missing.',
    bulletPrompts: [
      'Input → Logic → Output sequence with approval gate & safe fallback on missing data/failed lookup/conflict',
      'Transparent token estimate ($19.80/mo default formula) distinguished from total operating cost (integration, hosting, review, maintenance)',
      'Technical requirements (RBAC read-only access, versioned SOP, structured outputs, audit logs)',
      'Named technical dependencies (unconfirmed API access/latency, SOP versioning, permitted data) & assumptions to validate',
    ],
    maxPoints: 10,
    exampleStrongResponse:
      'Input: complaint and approved identifiers. Logic: Model A structured classification → conditional routing → read-only transaction API and versioned current SOP → Model B draft / Model C exception recommendation → schema/source validation → mandatory human approval where required. Output: authorized response and audited records; missing data, failed lookup or policy conflict routes to analyst, with no unsupported claim. Illustrative calculator at 12,000 monthly complaints, 2 calls, 900/250 tokens and $0.50/$1.50 per million = $19.80/month token charges only; re-estimate model-specific call mix and actual total integration, infrastructure, human review, monitoring and maintenance costs. Requirements: role-based access, approved data processing, versioned SOP, structured outputs, audit logs. Dependencies: Northstar transaction API permission/latency, SOP ownership/versioning, permitted data and model quality. Validate case-specific volumes, actual tokens, retries, cost and performance.',
    trainerRubric: [
      { label: 'Coherent Input–Logic–Output sequence with explicit approval & safe fallback', points: 3 },
      { label: 'Transparent token estimate distinguished from total cost; real usage assumptions', points: 3 },
      { label: 'Technical requirements for access, data, validation and logging', points: 2 },
      { label: 'Named technical dependencies and validation steps rather than assumed readiness', points: 2 },
    ],
  },
  {
    id: 'p3_q30',
    number: 30,
    key: 'q30',
    title: 'Q30 — Risk Governance, Pilot Scope & Next Steps',
    prompt:
      'Create the final report block: risks and mitigations, human-in-the-loop boundaries, recommended pilot scope and next steps. State what would cause you to stop or return for revision rather than progress to detailed planning.',
    bulletPrompts: [
      'Material risks mapped to mitigations & named owners (incomplete input, hallucination, SOP conflict, PII, T&M compression)',
      'Mandatory human approval for suspected fraud (SOP-FRD-901) & financial decisions — never autonomous fraud approval',
      'Bounded pilot scope (routine duplicate & delayed-refund assistance; fraud human-owned), metrics & stop criteria',
      'Progression gate & next steps (Ravi, Ankit, Sneha, Vikram roles -> Phase 4 planning)',
    ],
    maxPoints: 10,
    exampleStrongResponse:
      'Risks: incomplete complaint → clarify/escalate; hallucination → ground in verified sources and validate output; policy version conflict → current approved SOP or specialist review; PII exposure → authorized access and processing; T&M compression → finance/client cost and commercial validation. Mandatory specialist approval for all suspected fraud (SOP-FRD-901); retain applicable human approval for financial determinations and exceptions; no autonomous fraud approval. Pilot routine duplicate and delayed-refund assistance with approved data and review; fraud remains human-owned, test routing and evidence preparation only where permitted. Compare segmented accuracy, false-negative/escalation rates, turnaround, cost per resolved complaint and compliance against agreed baseline controls. Stop for material breach, unapproved access, harmful misrouting or missing approval. Owners: Ankit validates technical access/performance, Sneha approves governance boundaries, Vikram evaluates economics and Ravi aligns sponsor/delivery. Next: seek report approval then Phase 4 detailed workflow, RACI and pilot execution planning.',
    trainerRubric: [
      { label: 'Material risks mapped to concrete mitigations & responsible parties', points: 3 },
      { label: 'Mandatory human approval & no autonomous fraud determination enforced', points: 3 },
      { label: 'Bounded pilot, meaningful metrics and stop criteria consistent with charter', points: 2 },
      { label: 'Credible progression gate and next-phase planning deliverables', points: 2 },
    ],
  },
];

export const PHASE3_CERTIFICATIONS = [
  {
    id: 'ai_fundamentals',
    name: 'AI Fundamentals',
    competencies: 'LLMs, tokens, context windows, model selection (Model A/B/C), structured output, and token economics.',
  },
  {
    id: 'ai_agents_orchestration',
    name: 'AI Agents & Orchestration',
    competencies: 'Rules vs models, workflows vs bounded agents, conditional routing, safe tool use, and human approval.',
  },
  {
    id: 'ai_native_project_mgmt',
    name: 'AI-Native Project Management',
    competencies: 'Feasibility, risk, priorities, dependencies, cost, stakeholder alignment, and approval gates.',
  },
  {
    id: 'ai_native_product_mgmt',
    name: 'AI-Native Product Management',
    competencies: 'Problem–solution fit, value, segmentation, quality metrics, and pilot scope.',
  },
];

export const SAMPLE_FEASIBILITY_REPORT = {
  projectBackground:
    'Retain the fictional $4.96M, 59-person T&M engagement via a credible proposal within 30 days. Phase 1 routine example: 17m active, 165m waiting; validate wider baseline.',
  charterReference:
    'Chartered constraints: no core banking rebuild and retain mandatory human oversight on fraud/financial determinations.',
  existingProcessSummary:
    '4-stage As-Is workflow: (1) Read & classify complaint, (2) Retrieve transaction details, (3) Check Northstar Bank SOPs, (4) Respond to customer.',
  identifiedOpportunities:
    'Classification/extraction (Model A), verified read-only API retrieval, versioned SOP support (Model C for exceptions), and grounded Model B drafts.',
  recommendedTechnology:
    'Intake: Model A classification with fraud escalation; Retrieval: approved read-only API; Policy: versioned SOP + rules + Model C for ambiguous exceptions; Response: grounded Model B draft with risk-based human review.',
  conceptualArchitecture:
    'Input (complaint + identifiers) -> Logic (Model A classify -> conditional routing -> read-only API + versioned SOP -> Model B/C -> schema/source validation -> mandatory human approval) -> Output (audited response; safe analyst fallback on missing data/failure).',
  modelSelectionRationale:
    'Task-specific A/B/C tiering is a hypothesis to validate against routine accuracy, exception reasoning, template quality, latency, and cost.',
  estimatedOperatingCosts:
    'Illustrative calculator at 12,000 complaints/mo, 2 calls, 900/250 tokens, $0.50/$1.50 per 1M = $19.80/mo token charges only; add integration, infra, monitoring, maintenance, and human review.',
  technicalRequirements:
    'RBAC read-only access, approved data processing, versioned SOPs, structured outputs, and immutable audit logs.',
  businessValueAssessment:
    'Target reduced repetitive effort and elapsed wait while measuring accuracy, total turnaround, cost per resolved complaint, and compliance.',
  technicalDependencies:
    'Unconfirmed Northstar transaction API permission/latency, SOP ownership/versioning, permitted data, and model quality validation.',
  risksAndMitigation:
    'Incomplete complaint -> clarify/escalate; Hallucination -> verified source grounding; Policy conflict -> current SOP/specialist; PII -> RBAC/approved processing; T&M compression -> finance/client validation.',
  humanInTheLoop:
    'Mandatory specialist approval for all suspected fraud (SOP-FRD-901); retain applicable human approval for financial determinations and exceptions; no autonomous fraud approval.',
  assumptionsToValidate:
    'Case-specific volumes, actual token counts, retries, API latency/access, and model accuracy in pilot testing.',
  recommendedPilotScope:
    'Routine duplicate and delayed-refund assistance with approved data and review; fraud remains human-owned. Stop for breach, unapproved access, harmful misrouting, or missing approval.',
  nextSteps:
    'Seek Ravi, Ankit, Sneha & Vikram alignment/approval, then proceed to Phase 4 detailed workflow, RACI, and pilot execution planning.',
};
