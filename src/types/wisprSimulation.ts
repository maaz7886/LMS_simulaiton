import { ExperienceTrack, TeamNumber } from './situationRoom';

export type RoundNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type RoundPhase = 'OPEN' | 'LOCKED' | 'REVEALED';

export type AccountChoiceId = 'apex' | 'lumina' | 'cloudscale';

export type RuleArchetypeId =
  | 'size_or_score'
  | 'uncertain_to_priya'
  | 'reject_missing'
  | 'current_fit_limited_review'
  | 'custom_defensible';

export type OperatorBehaviorId =
  | 'accepted_explained'
  | 'accepted_unexplained'
  | 'overrode'
  | 'could_not_complete'
  | 'bypassed_approval';

export type FinalDecisionId = 'pilot' | 'revise' | 'stop';

export type VerdictStatus =
  | 'Demonstrated'
  | 'Needs revision'
  | 'Awaiting evidence';

export type CertificationCriterionKey =
  | 'ai_foundation'
  | 'ai_agents'
  | 'ai_pm_project'
  | 'ai_pm_product';

export interface AccountCardData {
  id: AccountChoiceId;
  name: string;
  initialInfo: string;
  facilitatorEvidence: string;
  followUpIntro: string;
  followUpQuestion: string;
  callGoalOptions: { key: 'A' | 'B' | 'C'; label: string }[];
}

export interface StakeholderQuestion {
  id: string;
  stakeholderName: string;
  stakeholderRole: string;
  question: string;
  reveal: string;
}

export interface RuleBranchData {
  id: RuleArchetypeId;
  label: string;
  whatHappensNext: string;
  decisionRequired: string;
}

export interface MilestoneSpec {
  id: 'v1' | 'v2' | 'v3';
  sessionLabel: string;
  title: string;
  learnerTask: string;
  evidenceRequired: string;
}

export interface OperatorBehaviorBranch {
  id: OperatorBehaviorId;
  label: string;
  generatedPrompt: string;
}

export interface FinalDecisionBranch {
  id: FinalDecisionId;
  label: string;
  ceoPrompt: string;
}

export interface CertificationCriterion {
  key: CertificationCriterionKey;
  label: string;
  observableRequirement: string;
  nextStepAction: string;
  weight: number;
}

export interface IndividualRoundResponse {
  id: string;
  round: RoundNumber;
  learnerName: string;
  learnerEmail: string;
  team: TeamNumber;
  track: ExperienceTrack;
  initialChoice: string;
  initialEvidence: string;
  needToKnow?: string;
  preRevealChangeMind?: string;
  submittedAt: string;
  // Reflection (Step 5)
  callGoalChoice?: string;
  reflectionAction?: 'kept' | 'revised';
  revisedChoice?: string;
  reflectionReason?: string;
  reflectedAt?: string;
  // Instructor Decision Verdict (Step 9)
  instructorNote?: string;
  reasonableRetentionRewarded?: boolean;
}

export interface TeamCommitment {
  team: TeamNumber;
  // Round 2
  firstHypothesis?: string;
  bottleneck?: string;
  bottleneckEvidence?: string;
  ruleArchetype?: RuleArchetypeId;
  customRuleText?: string;
  // Round 3
  ruleWhatHappened?: string;
  ruleChangedOrRetained?: string;
  ruleWhy?: string;
  facilitatorCustomConsequence?: string;
  // Round 4 (Scope & V1, V2, V3)
  v1ScopeSummary?: string;
  v1PrototypeLinkOrNotes?: string;
  v2TestStrongFitResult?: string;
  v2TestStaleResult?: string;
  v2TestMissingFieldResult?: string;
  v2DiscrepancyNotes?: string;
  v3ReviewFlowNotes?: string;
  // Round 5 (Operator Trial)
  partnerTeam?: TeamNumber;
  operatorTimeSeconds?: string;
  operatorDecision?: string;
  operatorEvidenceUsed?: string;
  operatorConfusionPoints?: string;
  operatorBehavior?: OperatorBehaviorId;
  operatorFollowUpAnswer?: string;
  // Round 6 (Final CEO Decision)
  finalDecision?: FinalDecisionId;
  finalObservedResult?: string;
  finalUnresolvedRisk?: string;
  finalNamedOwner?: string;
  finalCeoResponse?: string;
  updatedAt: string;
}

export interface LearnerProjectVerdict {
  learnerEmail: string;
  criteria: Record<CertificationCriterionKey, VerdictStatus>;
  mentorSummary: string;
  updatedAt: string;
}

export interface SimulationSessionState {
  currentRound: RoundNumber;
  roundPhase: RoundPhase;
  showAnonymousSplit: boolean;
  timerEndsAt: string | null;
  // Tracks which stakeholder questions have been unlocked per team or cohort
  revealedInterviewIds: string[];
  criterionWeights: Record<CertificationCriterionKey, number>;
  weightsApproved: boolean;
}
