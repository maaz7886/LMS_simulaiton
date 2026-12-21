export type Phase3McqOptionKey = 'A' | 'B' | 'C' | 'D';

export interface Phase3ConceptCard {
  id: string;
  term: string;
  explanation: string;
}

export interface Phase3Mcq {
  id: 'p3_mcq1' | 'p3_mcq2' | 'p3_mcq3' | 'p3_mcq4' | 'p3_mcq5';
  scene: number;
  speaker: string;
  title: string;
  prompt: string;
  options: Record<Phase3McqOptionKey, string>;
  correct: Phase3McqOptionKey;
  correctFeedback: string;
  incorrectFeedback: string;
  competencyLabel: string;
  points: number;
}

export interface Phase3Decision {
  id: 'p3_dec1' | 'p3_dec2' | 'p3_dec3';
  scene: number;
  title: string;
  prompt: string;
  options: Record<Phase3McqOptionKey, string>;
  correct: Phase3McqOptionKey;
  feedback: string;
  incorrectFeedback: string;
  points: number;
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
    strength: 'Basic classification and structured information extraction',
    relativeSpeed: 'High',
    relativeCost: 'Low',
    illustrativeInputPer1M: 0.15,
    illustrativeOutputPer1M: 0.60,
  },
  {
    id: 'Model B',
    name: 'Model B (Illustrative Balanced Tier)',
    strength: 'Balanced language processing, drafting, and instruction following',
    relativeSpeed: 'Medium',
    relativeCost: 'Medium',
    illustrativeInputPer1M: 1.50,
    illustrativeOutputPer1M: 5.00,
  },
  {
    id: 'Model C',
    name: 'Model C (Illustrative Reasoning Tier)',
    strength: 'Complex reasoning and ambiguous policy exception analysis',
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
    'Complaint records contain incomplete information.',
    'Policy documentation may have multiple versions.',
    'Model performance has not yet been validated.',
  ],
  business: [
    'The existing contract uses Time & Materials billing.',
    'Reduced billable hours may affect provider revenue.',
    'The transformation proposal must be presented before contract renewal.',
  ],
  governance: [
    'Suspected fraud requires specialist human judgment.',
    'Sensitive customer data requires approved access controls.',
    'Financial determinations require appropriate authorization.',
    'All significant actions should be auditable.',
  ],
};

export const PHASE3_MCQS: Phase3Mcq[] = [
  {
    id: 'p3_mcq1',
    scene: 1,
    speaker: 'Ravi Menon',
    title: 'MCQ 1 — Solution Discovery',
    prompt: 'What should the Project Manager do after receiving project charter approval?',
    options: {
      A: 'Immediately purchase the most powerful AI model.',
      B: 'Investigate requirements, automation opportunities and technical feasibility.',
      C: 'Replace every existing process with an AI agent.',
      D: 'Begin development without consulting the technical team.',
    },
    correct: 'B',
    correctFeedback: 'Correct. Charter approval authorizes discovery—investigating requirements, automation suitability, and technical feasibility before committing to a build.',
    incorrectFeedback: 'Purchasing models or building autonomous agents before discovery ignores constraints and risks solving the wrong bottleneck.',
    competencyLabel: 'AI-Native Product Management · Solution Discovery',
    points: 5,
  },
  {
    id: 'p3_mcq2',
    scene: 2,
    speaker: 'Ankit Rao',
    title: 'MCQ 2 — Choosing the Right Technology',
    prompt: 'Northstar needs to retrieve an exact transaction record using a verified transaction ID. Which approach should be investigated first?',
    options: {
      A: 'An image-generation model.',
      B: 'An autonomous AI agent with unrestricted database access.',
      C: 'A structured API lookup with appropriate access controls.',
      D: 'An LLM generating transaction information from its training data.',
    },
    correct: 'C',
    correctFeedback: 'Exactly. Deterministic record lookup belongs to a structured API with RBAC access controls—never an LLM hallucinating records or unrestricted DB access.',
    incorrectFeedback: 'AI should not replace deterministic, reliable software functionality unnecessarily.',
    competencyLabel: 'AI Fundamentals · Technology Selection',
    points: 5,
  },
  {
    id: 'p3_mcq3',
    scene: 4,
    speaker: 'Ankit Rao & Vikram Shah',
    title: 'MCQ 3 — Model Selection',
    prompt: 'Why should we not use the most powerful reasoning model for every complaint-handling activity?',
    options: {
      A: 'Reasoning models cannot process text.',
      B: 'Every AI model has identical operating costs.',
      C: 'Simple tasks may not require advanced reasoning, and model selection must balance quality, speed and cost.',
      D: 'More expensive models always produce incorrect results.',
    },
    correct: 'C',
    correctFeedback: 'Correct. Simple classification/extraction works faster and cheaper on lightweight models, reserving reasoning models for complex exceptions.',
    incorrectFeedback: 'Consider latency, token pricing, and task complexity across Model A, Model B, and Model C.',
    competencyLabel: 'AI Fundamentals · Model Economics',
    points: 5,
  },
  {
    id: 'p3_mcq4',
    scene: 5,
    speaker: 'Ankit Rao',
    title: 'MCQ 4 — Architecture Selection',
    prompt: 'Which approach is most appropriate when the complaint process has defined steps, approval rules and predictable system integrations?',
    options: {
      A: 'A completely unrestricted autonomous agent.',
      B: 'A structured AI workflow with deterministic steps and controlled escalation.',
      C: 'A standalone chatbot without access to relevant information.',
      D: 'Manual execution of every activity regardless of feasibility.',
    },
    correct: 'B',
    correctFeedback: 'Right. Defined steps, approval rules, and predictable integrations are best served by a structured AI workflow with controlled human escalation.',
    incorrectFeedback: 'Unrestricted autonomy adds unpredictability where deterministic steps and compliance rules already exist.',
    competencyLabel: 'AI Agents & Orchestration · Workflow vs Agent',
    points: 5,
  },
  {
    id: 'p3_mcq5',
    scene: 6,
    speaker: 'Sneha Joshi (Compliance)',
    title: 'MCQ 5 — Risk-Based Automation',
    prompt: 'Which activity requires the strongest human oversight?',
    options: {
      A: 'Extracting a transaction ID.',
      B: 'Categorizing a clearly written duplicate-charge complaint.',
      C: 'Retrieving an approved policy document.',
      D: 'Making a financial determination on a suspected fraud case.',
    },
    correct: 'D',
    correctFeedback: 'Correct. Financial determinations on suspected fraud cases carry the highest regulatory, financial, and customer risk and require mandatory human specialist oversight.',
    incorrectFeedback: 'Review Sneha Joshi’s governance constraints: suspected fraud and financial determinations require specialist human judgment.',
    competencyLabel: 'AI-Native Project Management · Risk & Oversight',
    points: 5,
  },
];

export const PHASE3_DECISIONS: Phase3Decision[] = [
  {
    id: 'p3_dec1',
    scene: 5,
    title: 'Managerial Decision 1 — Autonomy vs. Control',
    prompt: 'Should Sahyadri Tech recommend maximum autonomy immediately or introduce controlled automation with appropriate approval mechanisms?',
    options: {
      A: 'Recommend maximum autonomy immediately across all complaint categories.',
      B: 'Introduce controlled automation (structured AI workflow) with mandatory human approval mechanisms.',
      C: 'Avoid all automation and keep 100% manual handling.',
      D: 'Deploy an unverified chatbot without transaction or policy integrations.',
    },
    correct: 'B',
    feedback: 'Balanced technical and governance judgment. Controlled automation captures efficiency on routine steps while preserving human approvals for exceptions and fraud.',
    incorrectFeedback: 'Maximum autonomy violates banking governance; zero automation fails Northstar’s transformation mandate.',
    points: 5,
  },
  {
    id: 'p3_dec2',
    scene: 6,
    title: 'Managerial Decision 2 — Client Auto-Approval Request',
    prompt: 'Northstar requests that the proposed solution automatically approve every refund and suspected fraud case to maximize efficiency. How do you respond?',
    options: {
      A: 'Agree immediately so the proposal looks more aggressive.',
      B: 'Refuse all AI use in the entire project.',
      C: 'Explain the compliance/fraud risks and recommend automating low-risk retrieval/drafting while keeping human approval for refunds >limits and all suspected fraud.',
      D: 'Auto-approve fraud cases silently without logging them.',
    },
    correct: 'C',
    feedback: 'Strong stakeholder leadership. You protect Northstar from regulatory and fraud losses while still delivering measurable workflow efficiency.',
    incorrectFeedback: 'Auto-approving suspected fraud or unlogged refunds violates mandatory banking oversight.',
    points: 5,
  },
  {
    id: 'p3_dec3',
    scene: 6,
    title: 'Managerial Decision 3 — Uniform Frontier Model Proposal',
    prompt: 'The technical team proposes using a highly expensive reasoning model (Model C) for every step in the workflow. What do you decide?',
    options: {
      A: 'Approve Model C for every single step regardless of cost and latency.',
      B: 'Reject all AI models and use regex rules for nuanced policy text.',
      C: 'Recommend a task-specific mix: deterministic APIs for lookups, fast Model A for classification/extraction, Model B for drafting, and Model C only for complex exceptions.',
      D: 'Use Model C without estimating monthly token volume or API costs.',
    },
    correct: 'C',
    feedback: 'Optimal AI economics. Matching each step to deterministic APIs or right-sized models optimizes cost, latency, and accuracy.',
    incorrectFeedback: 'Running an expensive reasoning model on simple lookups/classification wastes budget and slows response time.',
    points: 5,
  },
];

export const PHASE3_CERTIFICATIONS = [
  {
    id: 'ai_fundamentals',
    name: 'AI Fundamentals',
    competencies: 'LLMs, tokens, context windows, model selection (Model A/B/C), and AI cost estimation.',
  },
  {
    id: 'ai_agents_orchestration',
    name: 'AI Agents & Orchestration',
    competencies: 'Differentiating traditional automation, structured AI workflows, AI agents, and human-in-the-loop gates.',
  },
  {
    id: 'ai_native_project_mgmt',
    name: 'AI-Native Project Management',
    competencies: 'Feasibility assessment, technical/business/governance dependencies, risks, and Value vs. Feasibility prioritization.',
  },
  {
    id: 'ai_native_product_mgmt',
    name: 'AI-Native Product Management',
    competencies: 'Problem-solution alignment, business value evaluation, and technology/cost trade-offs.',
  },
];

export const SAMPLE_FEASIBILITY_REPORT = {
  projectBackground:
    'Sahyadri Tech operates Northstar Bank’s 59-person card-complaint team ($4.96M, 6-month T&M contract). Following Phase 1 discovery (17m active vs 165m waiting) and Phase 2 Charter approval, Phase 3 evaluates where AI and automation create measurable value.',
  charterReference:
    'Approved Charter: Northstar Bank — AI-Native Complaint Operations Transformation (30-day renewal window; no core banking rebuild; mandatory human oversight on fraud/financial approvals).',
  existingProcessSummary:
    '4-stage workflow: (1) Read & classify complaint, (2) Retrieve transaction details, (3) Check Northstar Bank SOPs, (4) Respond to customer.',
  identifiedOpportunities:
    'High-value opportunities in automated intake classification, verified API ledger lookups, SOP retrieval, and AI-assisted response drafting.',
  recommendedTechnology:
    'Step 1: LLM-assisted classification (Model A) with escalation; Step 2: Verified API lookup; Step 3: Policy retrieval + AI-assisted recommendation (Model C for exceptions); Step 4: AI-generated draft (Model B) with risk-based human approval.',
  conceptualArchitecture:
    'Structured AI Workflow: Input (Complaint + Customer ID) -> Logic (Model A classify -> Rules/Conditional Branch -> Verified Transaction API + Versioned SOP Knowledge Base -> Model B/C draft/recommendation -> Mandatory Human Approval Gate for fraud/financials) -> Output (Audited Customer Response).',
  modelSelectionRationale:
    'Task-specific tiering avoids over-spending on Model C for routine lookups/classification while reserving reasoning capability for ambiguous policy exceptions.',
  estimatedOperatingCosts:
    'Illustrative API cost calculated transparently based on complaint volume and token counts; total cost also includes API integration, infrastructure, human review, and maintenance.',
  technicalRequirements:
    'RBAC read-only transaction API, versioned SOP knowledge base, structured JSON output validation, and immutable audit logging.',
  businessValueAssessment:
    'Reduces repetitive manual lookups and queue wait time while preserving accuracy and compliance.',
  technicalDependencies:
    'Pending confirmation of Northstar Transaction API access, clean SOP versioning, and model accuracy validation on sample cases.',
  risksAndMitigation:
    'Incomplete complaint inputs -> fallback manual review queue; Hallucination -> ground in verified API + SOP retrieval; PII exposure -> RBAC & no unauthorized sharing; T&M revenue compression -> prepare hybrid commercial alignment.',
  humanInTheLoop:
    'Mandatory human specialist approval for all suspected fraud cases (SOP-FRD-901), ambiguous exceptions, and financial determinations.',
  assumptionsToValidate:
    'Transaction API latency and availability, actual token counts per ticket, and baseline accuracy of Model A/B/C in pilot testing.',
  recommendedPilotScope:
    'Phase 4 pilot scoped to routine duplicate transactions and delayed refunds with human review, keeping fraud 100% human-owned.',
  nextSteps:
    'Proceed to Phase 4 detailed workflow design, RACI definition, and pilot execution plan once approved.',
};
