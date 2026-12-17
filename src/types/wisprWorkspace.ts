import { ExperienceTrack, TeamNumber } from './situationRoom';
import {
  CertificationCriterionKey,
  VerdictStatus,
} from './wisprSimulation';

export type WorkspaceStageId =
  | 'discovery'
  | 'plan'
  | 'build_v1'
  | 'review_v1'
  | 'mid_change'
  | 'build_v2'
  | 'review_v2'
  | 'build_v3'
  | 'outside_test'
  | 'final_demo';

export type StakeholderPersonaId =
  | 'founder'
  | 'priya'
  | 'arjun'
  | 'security';

export type GateDecision = 'Go' | 'Revise' | 'Stop';

export interface ChatMessage {
  id: string;
  senderType: 'learner' | 'stakeholder' | 'system';
  senderId: StakeholderPersonaId | 'learner' | 'system';
  senderName: string;
  senderRole: string;
  targetPersona?: StakeholderPersonaId;
  stageId: WorkspaceStageId;
  text: string;
  artifactTag?: string;
  createdAt: string;
}

export interface StakeholderPersona {
  id: StakeholderPersonaId;
  name: string;
  role: string;
  avatar: string;
  statusText: string;
  personalityTrait: string;
  focus: string;
  pushbackExample: string;
  suggestedQuestions: string[];
}

export interface StageDefinition {
  id: WorkspaceStageId;
  order: number;
  title: string;
  shortLabel: string;
  session: 'Saturday' | 'Sunday';
  whatHappens: string;
  learnerSaves: string;
  requiresReviewGate?: boolean;
}

export interface TeamBuildArtifacts {
  team: TeamNumber;
  // Discovery
  problemStatement: string;
  supportingEvidence: string;
  baselineMinutes: number;
  targetMinutes: number;
  qualityCheckNote: string;
  // Plan
  charterOwner: string;
  charterGoal: string;
  charterScope: string;
  charterTestPlan: string;
  charterRaciNotes: string;
  charterRiskRegister: string;
  approvedDataRule: string;
  // Build V1
  v1PrototypeLink: string;
  v1DecisionSupported: string;
  // Review V1
  v1ReviewDecision?: GateDecision;
  v1ReviewFeedback: string;
  v1CarriedForwardReq: string;
  v1RevisionOwner: string;
  // Mid-project change
  midChangeDecision: string;
  midChangeImpact: string;
  midChangeOwner: string;
  midChangeRevisedCriterion: string;
  // Build V2
  v2WorkflowLink: string;
  v2RuleSummary: string;
  v2TestStrongFitExpected: string;
  v2TestStrongFitActual: string;
  v2TestStaleExpected: string;
  v2TestStaleActual: string;
  v2TestMissingExpected: string;
  v2TestMissingActual: string;
  // Review V2
  v2ReviewDecision?: GateDecision;
  v2ReviewRationale: string;
  v2ReviewOwner: string;
  v2AgreedV3Fixes: string;
  // Build V3
  v3ToolLink: string;
  v3HandoffApprovalRecord: string;
  // Outside-user test
  outsidePartnerTeam: string;
  outsideAccountTested: string;
  outsideTimeMinutes: string;
  outsideOperatorChoice: string;
  outsideHesitationPoints: string;
  outsideOverrideEvidence: string;
  outsidePlannedChange: string;
  // Final Demo
  finalDecision?: 'Pilot' | 'Revise' | 'Stop';
  finalObservedResult: string;
  finalUnresolvedRisk: string;
  finalOwner: string;
  finalSuccessMeasure: string;
  finalStopCondition: string;
  finalPersonalDefense: string;
  updatedAt: string;
}

export interface PrivatePollResponse {
  id: string;
  stageId: WorkspaceStageId;
  learnerName: string;
  learnerEmail: string;
  team: TeamNumber;
  track: ExperienceTrack;
  choice: string;
  reason: string;
  submittedAt: string;
}

export interface ProgressionOverrideRecord {
  id: string;
  team: TeamNumber;
  fromStage: WorkspaceStageId;
  toStage: WorkspaceStageId;
  reason: string;
  createdAt: string;
}

export interface WorkspaceSessionState {
  activeStage: WorkspaceStageId;
  privatePollOpen: boolean;
  privatePollLocked: boolean;
  showAnonymousPollSummary: boolean;
  privatePollPrompt: string;
  privatePollOptions: string[];
  releasedEvents: string[];
  criterionWeights: Record<CertificationCriterionKey, number>;
  weightsApproved: boolean;
}

export interface LearnerCertificationAssessment {
  learnerEmail: string;
  criteria: Record<
    CertificationCriterionKey,
    {
      evidenceSubmitted: string;
      evidenceReviewed: string;
      creditEarned: VerdictStatus;
    }
  >;
  updatedAt: string;
}
