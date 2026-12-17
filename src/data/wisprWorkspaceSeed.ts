import {
  StageDefinition,
  StakeholderPersona,
  TeamBuildArtifacts,
  WorkspaceSessionState,
  WorkspaceStageId,
} from '@/types/wisprWorkspace';
import { TeamNumber } from '@/types/situationRoom';

export const COMPANY_BRIEF_DATA = {
  name: 'Wispr Flow',
  founders: 'Tanay Kothari and Sahaj Garg',
  foundersPhoto: '/images/wispr-flow/wispr-founders.jpg',
  founderProfiles: [
    {
      name: 'Tanay Kothari',
      role: 'Co-Founder & CEO',
      image: '/images/wispr-flow/wispr-founders.jpg',
    },
    {
      name: 'Sahaj Garg',
      role: 'Co-Founder & CTO',
      image: '/images/wispr-flow/wispr-founders.jpg',
    },
  ],
  productDescription:
    'Voice-to-text AI dictation software that turns natural speech into clean, formatted writing across apps.',
  milestones: [
    {
      year: '2021',
      title: 'Wispr Founded',
      detail:
        'Founded in 2021 by Tanay Kothari and Sahaj Garg to build next-generation human-computer voice interfaces.',
    },
    {
      year: '30 September 2024',
      title: 'Public Flow Launch & Product Hunt',
      detail:
        'The Flow product launched publicly in 2024, with its Product Hunt launch featured on 30 September 2024.',
    },
    {
      year: 'August 2026',
      title: 'Series B & $2B Valuation',
      detail:
        'Wispr announced a $2 billion valuation in August 2026 (shown on the company brief as a later milestone).',
    },
  ],
  sources: [
    {
      label: 'Founding & co-founders (NEA)',
      url: 'https://nea.com/blog/wispr-ai-neas-investment-in-the-next-generation-of-human-computer-interface',
    },
    {
      label: 'Public product launch (Product Hunt · 30 Sep 2024)',
      url: 'https://www.producthunt.com/leaderboard/daily/2024/9/30',
    },
    {
      label: 'Series B & valuation (Wispr Flow)',
      url: 'https://wisprflow.ai/post/series-b',
    },
  ],
  transitionCopy:
    'Simulation begins · March 2025. Imagine you’ve joined Wispr about six months after Flow’s public launch. The company profile above is based on public sources. Your role, the team messages and the internal sales assignment are fictional.',
  roleResponsibilities: [
    {
      pillar: 'AI-Native Product Management',
      task: 'Investigate the sales bottleneck & discover what makes Priya trust a recommendation.',
    },
    {
      pillar: 'AI-Native Project Management',
      task: 'Define what to build, agree on scope, RACI, timeline, risks & deliver V1 → V3.',
    },
    {
      pillar: 'AI Agents & Orchestration',
      task: 'Decide what AI handles vs. fixed rules, and enforce human approval gates.',
    },
    {
      pillar: 'AI Foundation',
      task: 'Spot stale or missing evidence and show whether the tool actually helped.',
    },
  ],
};

export const FOUNDER_OPENING_MESSAGE =
  'Sales is moving slower than I expected. I think an internal tool could help. Speak to Priya and Arjun. Tell me where we’re losing time, what you would fix first and how we’d know it worked.';

export const STAKEHOLDER_PERSONAS: StakeholderPersona[] = [
  {
    id: 'founder',
    name: 'Founder',
    role: 'Sponsor',
    avatar: '/images/wispr-flow/wispr-founders.jpg',
    statusText: 'Active · Reviewing metrics',
    personalityTrait: 'Outcome-obsessed; wants measurable time savings & proof.',
    focus:
      'Sales goals, the deadline, investment trade-offs and what would justify a pilot.',
    pushbackExample:
      '“If you can fix one part of sales this week, which one and why?”',
    suggestedQuestions: [
      'Which business outcome matters most for this trial?',
      'What would justify running a limited pilot after Sunday?',
      'If we can fix one part of sales this week, what should we prioritize?',
    ],
  },
  {
    id: 'priya',
    name: 'Priya',
    role: 'Sales',
    avatar: '/images/wispr-flow/priya-sales.jpg',
    statusText: 'Between prospect calls',
    personalityTrait: 'Fast-moving AE; allergic to stale CRM fluff and extra tabs.',
    focus:
      'Her actual account research process, what makes a prospect worth calling and how much review she can handle.',
    pushbackExample:
      '“If I still have to open three tabs to verify this, what time did we save?”',
    suggestedQuestions: [
      'Walk me through the last account you rejected.',
      'How many accounts can you review before your first call?',
      'What would make you trust and use the tool every morning?',
    ],
  },
  {
    id: 'arjun',
    name: 'Arjun',
    role: 'Engineering',
    avatar: '/images/wispr-flow/arjun-eng.jpg',
    statusText: 'Shipping workflow',
    personalityTrait: 'Pragmatic builder; watches token cost, latency & edge cases.',
    focus:
      'Available inputs, missing fields, source freshness, workflow feasibility and delivery effort.',
    pushbackExample:
      '“What should the workflow do when an account looks promising but the source date is missing?”',
    suggestedQuestions: [
      'What data fields and sources can we actually rely on?',
      'How should the workflow handle an account with a missing source date?',
      'What is feasible to build for V1 vs. V2?',
    ],
  },
  {
    id: 'security',
    name: 'Meera',
    role: 'Security Lead',
    avatar: '/images/wispr-flow/security-lead.jpg',
    statusText: 'Audit guardrails active',
    personalityTrait: 'Calm governance lead; insists on human approval & logs.',
    focus:
      'Approved sample data, external sharing, human approval and what decisions need a record.',
    pushbackExample:
      '“Who can approve outreach, and where do I see the approval?”',
    suggestedQuestions: [
      'What data is approved for this trial?',
      'Who can approve external outreach, and where is it logged?',
      'What decisions require an explicit audit record?',
    ],
  },
];

export const WORKSPACE_STAGES: StageDefinition[] = [
  {
    id: 'discovery',
    order: 1,
    title: '1. Discovery',
    shortLabel: 'Discovery',
    session: 'Saturday',
    whatHappens:
      'Interview Priya, Arjun, and the Founder. Uncover why Priya researched an account twice and agree on the baseline (40 min) and target (10 min).',
    learnerSaves:
      'Problem statement, supporting evidence, baseline (40m) and target (10m).',
  },
  {
    id: 'plan',
    order: 2,
    title: '2. Plan & Charter',
    shortLabel: 'Plan',
    session: 'Saturday',
    whatHappens:
      'Security joins before the build. Confirm approved sample data, human approval rule, RACI, MoSCoW scope, timeline, and risk register.',
    learnerSaves:
      'One-page charter with owner, measurable goal, scope, and test plan.',
  },
  {
    id: 'build_v1',
    order: 3,
    title: '3. Build V1',
    shortLabel: 'Build V1',
    session: 'Saturday',
    whatHappens:
      'Create or attach a clickable prototype showing Priya the recommendation, its reason, and the source and date.',
    learnerSaves: 'Prototype link/notes and the decision it helps Priya make.',
  },
  {
    id: 'review_v1',
    order: 4,
    title: '4. Review V1',
    shortLabel: 'Review V1',
    session: 'Saturday',
    whatHappens:
      'Founder checks focus, Priya tests verification effort, and Arjun confirms input feasibility. Record Go / Revise / Stop.',
    learnerSaves:
      'Go / Revise / Stop, feedback accepted or declined, and requirement carried into V2.',
    requiresReviewGate: true,
  },
  {
    id: 'mid_change',
    order: 5,
    title: '5. Mid-Project Change',
    shortLabel: 'Mid-Change',
    session: 'Saturday',
    whatHappens:
      'Engineering posts a new constraint: a key account source is stale or missing dates. Decide what changes in scope, timing, or workflow.',
    learnerSaves:
      'Change decision, impact, owner, and revised acceptance criterion.',
  },
  {
    id: 'build_v2',
    order: 6,
    title: '6. Build V2 (n8n)',
    shortLabel: 'Build V2',
    session: 'Sunday',
    whatHappens:
      'Design the n8n workflow for research, qualification, explanation, and routing. Test a strong-fit account, stale evidence, and missing data.',
    learnerSaves:
      'Workflow link plus expected and actual results for all 3 test cases.',
  },
  {
    id: 'review_v2',
    order: 7,
    title: '7. Review V2',
    shortLabel: 'Review V2',
    session: 'Sunday',
    whatHappens:
      'Sales checks review queue capacity (3 max); Security checks approved inputs, human approval, and logging. Record Go / Revise / Stop.',
    learnerSaves: 'Go / Revise / Stop, rationale, owner, and agreed V3 fixes.',
    requiresReviewGate: true,
  },
  {
    id: 'build_v3',
    order: 8,
    title: '8. Build V3 Tool',
    shortLabel: 'Build V3',
    session: 'Sunday',
    whatHappens:
      'Connect workflow to Priya’s review tool so she can accept, hold, or override with a reason, and enforce human approval before outreach.',
    learnerSaves:
      'Working tool link and record of how handoff and approval were tested.',
  },
  {
    id: 'outside_test',
    order: 9,
    title: '9. Outside-User Test',
    shortLabel: 'User Test',
    session: 'Sunday',
    whatHappens:
      'A learner from another team tries an unseen account without coaching. Record choice, time, hesitations, and any override evidence.',
    learnerSaves:
      'Operator observation, result, and what the team will change.',
  },
  {
    id: 'final_demo',
    order: 10,
    title: '10. PM Wrap-Up & Final Demo',
    shortLabel: 'Final Demo',
    session: 'Sunday',
    whatHappens:
      'Review original target (40m → 10m), what changed across V1–V3, and trial results. Present Pilot / Revise / Stop and defend one personal decision.',
    learnerSaves:
      'Pilot / Revise / Stop with observation, unresolved risk, owner, and personal defense.',
  },
];

export const INITIAL_WORKSPACE_STATE: WorkspaceSessionState = {
  activeStage: 'discovery',
  privatePollOpen: false,
  privatePollLocked: false,
  showAnonymousPollSummary: false,
  privatePollPrompt:
    'Which bottleneck should we fix first before building V1?',
  privatePollOptions: [
    'Stale/missing source dates forcing Priya to re-research in 3 tabs',
    'Too many uncertain accounts flooding Priya’s 3-slot review queue',
    'Unclear human approval boundary before external outreach',
  ],
  releasedEvents: [],
  criterionWeights: {
    ai_foundation: 25,
    ai_agents: 25,
    ai_pm_project: 25,
    ai_pm_product: 25,
  },
  weightsApproved: false,
};

export function createEmptyTeamBuild(team: TeamNumber): TeamBuildArtifacts {
  return {
    team,
    problemStatement: '',
    supportingEvidence: '',
    baselineMinutes: 40,
    targetMinutes: 10,
    qualityCheckNote: 'Priya can explain why this account deserves a call.',
    charterOwner: '',
    charterGoal: '',
    charterScope: '',
    charterTestPlan: '',
    charterRaciNotes: '',
    charterRiskRegister: '',
    approvedDataRule: 'Use supplied sample records only; human approves outreach.',
    v1PrototypeLink: '',
    v1DecisionSupported: '',
    v1ReviewFeedback: '',
    v1CarriedForwardReq: '',
    v1RevisionOwner: '',
    midChangeDecision: '',
    midChangeImpact: '',
    midChangeOwner: '',
    midChangeRevisedCriterion: '',
    v2WorkflowLink: '',
    v2RuleSummary: '',
    v2TestStrongFitExpected: 'Qualifies with source + date + clear reason',
    v2TestStrongFitActual: '',
    v2TestStaleExpected: 'Flagged or filtered (>90d / stale)',
    v2TestStaleActual: '',
    v2TestMissingExpected: 'Routed to human review with missing-date note',
    v2TestMissingActual: '',
    v2ReviewRationale: '',
    v2ReviewOwner: '',
    v2AgreedV3Fixes: '',
    v3ToolLink: '',
    v3HandoffApprovalRecord: '',
    outsidePartnerTeam: '',
    outsideAccountTested: '',
    outsideTimeMinutes: '',
    outsideOperatorChoice: '',
    outsideHesitationPoints: '',
    outsideOverrideEvidence: '',
    outsidePlannedChange: '',
    finalObservedResult: '',
    finalUnresolvedRisk: '',
    finalOwner: '',
    finalSuccessMeasure: '',
    finalStopCondition: '',
    finalPersonalDefense: '',
    updatedAt: '',
  };
}

export const STAGE_INDEX_MAP: Record<WorkspaceStageId, number> = {
  discovery: 0,
  plan: 1,
  build_v1: 2,
  review_v1: 3,
  mid_change: 4,
  build_v2: 5,
  review_v2: 6,
  build_v3: 7,
  outside_test: 8,
  final_demo: 9,
};
