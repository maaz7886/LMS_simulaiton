import {
  AccountCardData,
  CertificationCriterion,
  FinalDecisionBranch,
  MilestoneSpec,
  OperatorBehaviorBranch,
  RoundNumber,
  RuleBranchData,
  SimulationSessionState,
  StakeholderQuestion,
} from '@/types/wisprSimulation';

export const WISPR_CEO_BRIEF =
  'Priya spends too much time researching accounts. We want her to spend more time speaking with the right customers. Build something she can trust. By Sunday, show me which account she should call, why she should trust that recommendation and what happened when someone else tried your tool.';

export const ROUND_METADATA: Record<
  RoundNumber,
  {
    session: 'Saturday' | 'Sunday';
    title: string;
    subtitle: string;
    promptTitle: string;
  }
> = {
  1: {
    session: 'Saturday',
    title: 'Round 1 · Opening Account Decision',
    subtitle: 'Saturday Morning · Individual Baseline (5 min)',
    promptTitle:
      'You’re the PM building a tool for Priya. She sells voice-to-text software and has time for one call. Which account has the strongest reason to need her product today?',
  },
  2: {
    session: 'Saturday',
    title: 'Round 2 · Discovery & Stakeholder Interviews',
    subtitle: 'Saturday Discovery · What is actually slowing sales down?',
    promptTitle:
      'State your first hypothesis, question stakeholders, then commit to your bottleneck, evidence, and qualification rule.',
  },
  3: {
    session: 'Saturday',
    title: 'Round 3 · Apply Your Rule & See What Breaks',
    subtitle: 'Saturday Decision · Stakeholder Checkpoint (5 Sample Accounts)',
    promptTitle:
      'Priya ran your written qualification rule against 5 sample accounts. Inspect what broke and commit to your team’s response.',
  },
  4: {
    session: 'Sunday',
    title: 'Round 4 · Build Milestones (V1 → V2 → V3)',
    subtitle: 'Saturday Scope & V1 · Sunday V2 Workflow & V3 Internal Tool',
    promptTitle:
      'Carry your bottleneck, qualification rule, and approval decision into V1, V2, and V3, then rerun Saturday’s opening accounts.',
  },
  5: {
    session: 'Sunday',
    title: 'Round 5 · Sunday Operator Trial',
    subtitle: 'Sunday Operator Trial · Partner Team Live Observation',
    promptTitle:
      'Pair with a partner team, observe an operator on an unseen account, and respond to the behavior-driven prompt.',
  },
  6: {
    session: 'Sunday',
    title: 'Round 6 · Final CEO Approval & Individual Story',
    subtitle: 'Sunday Sponsor Verdict · Pilot, Revise, or Stop',
    promptTitle:
      'Present your team’s recommendation to the CEO and submit your personal reflection story.',
  },
};

export const OPENING_ACCOUNTS: AccountCardData[] = [
  {
    id: 'apex',
    name: 'Apex Financial',
    initialInfo:
      'Large enterprise. Announced a technology partnership 18 months ago. Could support a substantial contract.',
    facilitatorEvidence:
      'A recent procurement update says new vendor purchases are on hold.',
    followUpIntro:
      'You chose Apex because of its enterprise contract potential and past partnership.',
    followUpQuestion:
      'Priya is about to make the call despite the purchasing freeze. What should she try to achieve?',
    callGoalOptions: [
      { key: 'A', label: 'Push for a product demo this week anyway.' },
      {
        key: 'B',
        label:
          'Ask a team lead if reps are losing time on manual notes and when the freeze lifts.',
      },
      {
        key: 'C',
        label: 'Confirm whether any department has an exemption from the freeze.',
      },
    ],
  },
  {
    id: 'lumina',
    name: 'Lumina Health',
    initialInfo:
      'Smaller company expanding its sales team. A sales manager recently described reps spending time typing follow-up notes after calls.',
    facilitatorEvidence:
      'The manager is willing to explore a short pilot. She hasn’t measured how much time the team spends on notes, and whether the product can be used with sensitive information still needs clarification.',
    followUpIntro:
      'You chose Lumina because its reps described a problem that voice-to-text could solve. The sales manager is open to a pilot. She hasn’t measured how much time the team spends on notes.',
    followUpQuestion:
      'Priya is about to make the call. What should she try to achieve?',
    callGoalOptions: [
      { key: 'A', label: 'Book a product demo.' },
      {
        key: 'B',
        label:
          'Ask one rep to walk through their last follow-up and establish a baseline.',
      },
      { key: 'C', label: 'Confirm who can approve a pilot.' },
    ],
  },
  {
    id: 'cloudscale',
    name: 'CloudScale DevOps',
    initialInfo:
      'Several visits to the pricing page this week. The CTO recently attended an AI event.',
    facilitatorEvidence:
      'The visits came from developers exploring individual accounts. The available evidence does not establish a team buyer.',
    followUpIntro:
      'You chose CloudScale because of recent pricing page visits and the CTO attending an AI event.',
    followUpQuestion:
      'Priya is about to make the call knowing traffic came from individual developers. What should she try to achieve?',
    callGoalOptions: [
      { key: 'A', label: 'Pitch a company-wide enterprise rollout.' },
      {
        key: 'B',
        label:
          'Ask one active user what workflow they are trying to speed up.',
      },
      {
        key: 'C',
        label: 'Verify whether a sales or ops leader is sponsoring a team purchase.',
      },
    ],
  },
];

export const STAKEHOLDER_QUESTIONS: StakeholderQuestion[] = [
  {
    id: 'priya-rejected',
    stakeholderName: 'Priya',
    stakeholderRole: 'Sales Rep',
    question: 'Walk us through the last recommendation you rejected.',
    reveal:
      'It ranked the company first because of an old announcement. I opened three tabs to check it myself. By then I’d done the research again.',
  },
  {
    id: 'priya-morning',
    stakeholderName: 'Priya',
    stakeholderRole: 'Sales Rep',
    question: 'What would make you use the tool every morning?',
    reveal:
      'Give me a short list, the reason for each account and the date of the evidence. I can review three accounts before my first call.',
  },
  {
    id: 'arjun-data',
    stakeholderName: 'Arjun',
    stakeholderRole: 'Technical Lead',
    question: 'What data can we actually rely on?',
    reveal:
      'Company name and source links are generally available. Some dates and buyer roles are missing. Your workflow needs a rule for those records.',
  },
  {
    id: 'ceo-approval',
    stakeholderName: 'CEO / Security Owner',
    stakeholderRole: 'Executive Sponsor',
    question: 'What can the system decide, and what requires approval?',
    reveal:
      'It can recommend an account and draft a next step. A person approves any external outreach. Use the supplied sample data for this trial.',
  },
  {
    id: 'ceo-metrics',
    stakeholderName: 'CEO / Security Owner',
    stakeholderRole: 'Executive Sponsor',
    question: 'How will we know the trial helped?',
    reveal:
      'Show how long it takes a rep to reach a recommendation they can act on, and whether they can explain why that account was selected.',
  },
];

export const RULE_BRANCHES: RuleBranchData[] = [
  {
    id: 'size_or_score',
    label: 'Rank mainly by company size or model fit score',
    whatHappensNext:
      'An account with 18-month-old evidence reaches the top. Priya asks, “What tells me they need us now?”',
    decisionRequired:
      'Keep the rank, lower it or require a current signal. Explain the trade-off.',
  },
  {
    id: 'uncertain_to_priya',
    label: 'Send every undated or uncertain account to Priya for review',
    whatHappensNext:
      'Four of five accounts entered Priya’s queue for manual review. She has capacity for only three.',
    decisionRequired:
      'Improve your rule: decide which cases merit Priya’s time and what happens to the rest.',
  },
  {
    id: 'reject_missing',
    label: 'Reject every account with missing evidence',
    whatHappensNext:
      'A potentially strong prospect disappears because its source has no date.',
    decisionRequired:
      'Decide whether to discard it, seek one more fact or hold it for later.',
  },
  {
    id: 'current_fit_limited_review',
    label: 'Use current evidence, product fit and limited human review',
    whatHappensNext:
      'Two accounts qualify, but one has clearer user pain while the other has stronger purchasing authority.',
    decisionRequired:
      'Decide which signal matters more for Priya’s next call and defend that choice.',
  },
  {
    id: 'custom_defensible',
    label: 'Team proposes another defensible rule',
    whatHappensNext:
      'The facilitator applies it to the same five records and identifies an actual consequence.',
    decisionRequired:
      'The team decides whether the result warrants a change.',
  },
];

export const BUILD_MILESTONES: MilestoneSpec[] = [
  {
    id: 'v1',
    sessionLabel: 'Saturday · Scope and V1',
    title: 'Scope & Clickable Prototype',
    learnerTask:
      'Define the user, success measure, tasks, owners and risks. Build a clickable prototype Priya can use to select her next account.',
    evidenceRequired:
      'A peer can identify the recommendation, find the reason and source, and show how Priya would challenge it.',
  },
  {
    id: 'v2',
    sessionLabel: 'Sunday · V2 workflow',
    title: 'n8n Qualification Rule Workflow',
    learnerTask:
      'Use the supplied n8n starter to implement the team’s qualification rule. Run a strong-fit account, a stale record and a record with a missing field.',
    evidenceRequired:
      'Save the actual result for each input. If the workflow behaves differently from the team’s rule, record the discrepancy and fix or explain it.',
  },
  {
    id: 'v3',
    sessionLabel: 'Sunday · V3 internal tool',
    title: 'Integrated Priya Review Flow',
    learnerTask:
      'Connect the working logic to Priya’s review flow. She can accept, override or hold a recommendation and record her reason.',
    evidenceRequired:
      'A second person can complete the task independently. The tool preserves the decision and requires human approval before external outreach.',
  },
];

export const OPERATOR_BEHAVIOR_BRANCHES: OperatorBehaviorBranch[] = [
  {
    id: 'accepted_explained',
    label: 'Accepted and explained the recommendation',
    generatedPrompt:
      'Which evidence made the decision clear enough to act on?',
  },
  {
    id: 'accepted_unexplained',
    label: 'Accepted but could not explain it',
    generatedPrompt:
      'The operator followed the tool. What would help you establish whether the recommendation was trustworthy?',
  },
  {
    id: 'overrode',
    label: 'Overrode the recommendation',
    generatedPrompt: 'What did the operator notice that your rule missed?',
  },
  {
    id: 'could_not_complete',
    label: 'Could not complete the task',
    generatedPrompt:
      'Where did the operator get stuck? Which single change would let them finish?',
  },
  {
    id: 'bypassed_approval',
    label: 'Found that an action bypassed required approval',
    generatedPrompt:
      'Pause that action. Where should approval be enforced, and how will you retest it?',
  },
];

export const FINAL_DECISION_BRANCHES: FinalDecisionBranch[] = [
  {
    id: 'pilot',
    label: 'Run a limited pilot',
    ceoPrompt:
      'Who gets access first, what will you measure, and what result would make you pause?',
  },
  {
    id: 'revise',
    label: 'Revise and retest',
    ceoPrompt:
      'Which single change are you making, and what test would convince you it worked?',
  },
  {
    id: 'stop',
    label: 'Stop this approach',
    ceoPrompt:
      'Which assumption failed, and what did you learn that the sales team can still use?',
  },
];

export const DEFAULT_CERTIFICATION_CRITERIA: CertificationCriterion[] = [
  {
    key: 'ai_foundation',
    label: 'AI Foundation',
    observableRequirement:
      'Did the learner recognise stale, missing or unsupported evidence?',
    nextStepAction:
      'Test your workflow with an account that has no source date and attach the result.',
    weight: 25,
  },
  {
    key: 'ai_agents',
    label: 'AI Agents & Orchestration',
    observableRequirement:
      'Did they implement and test the qualification, exception or approval rule?',
    nextStepAction:
      'Run the V2 n8n workflow on a strong-fit, stale, and missing-field record and log any discrepancy.',
    weight: 25,
  },
  {
    key: 'ai_pm_project',
    label: 'AI-Native Project Management',
    observableRequirement:
      'Did they own a scope, capacity, responsibility or risk decision?',
    nextStepAction:
      'Record your team’s queue capacity trade-off and name one owner for the unresolved risk.',
    weight: 25,
  },
  {
    key: 'ai_pm_product',
    label: 'AI-Native Product Management',
    observableRequirement:
      'Did they discover a user need and use operator feedback to make a product decision?',
    nextStepAction:
      'Capture one partner operator observation from Round 5 and state the single UI or rule change it triggered.',
    weight: 25,
  },
];

export const INITIAL_SIMULATION_STATE: SimulationSessionState = {
  currentRound: 1,
  roundPhase: 'OPEN',
  showAnonymousSplit: false,
  timerEndsAt: null,
  revealedInterviewIds: [],
  criterionWeights: {
    ai_foundation: 25,
    ai_agents: 25,
    ai_pm_project: 25,
    ai_pm_product: 25,
  },
  weightsApproved: false,
};
