import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { simZustandStorage } from './simStorage';
import { getAuthSession } from './authSession';
import {
  CharacterId,
  CHARACTERS,
  findWalkablePath,
  OFFICE_ZONES,
  OfficeZoneId,
} from '../company-data/officeLayout';
import { NORTHSTAR_CHARACTERS } from '../company-data/northstarLayout';
import {
  CertificationName,
  DecisionCategory,
  DIALOGUE_NODES,
  DialogueChoice,
  DialogueNode,
  PHASE_META,
  SimulationPhaseNum,
} from '../dialogue/wisprMissions';
import {
  NORTHSTAR_NODES,
  NORTHSTAR_PHASE_META,
} from '../dialogue/northstarMissions';
import {
  NORTHSTAR_GATES,
  NORTHSTAR_KPI_START,
  countNonEmptyLines,
  countWords,
} from '../config/northstarConfig';
import { useNorthstarPhase1Store } from './useNorthstarPhase1Store';
import { usePhase1GameStore } from './usePhase1GameStore';
import { useGameStore } from './useGameStore';
import { useNorthstarPhase2Store } from './useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from './useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from './useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from './useNorthstarPhase5Store';
import { useNorthstarPhase6Store } from './useNorthstarPhase6Store';
import { useNorthstarPhase7Store } from './useNorthstarPhase7Store';
import { useNorthstarPhase8Store } from './useNorthstarPhase8Store';
import { playerPositionRef } from './playerPositionRef';
import {
  getOrCreateLearnerId,
  isCohortPhaseUnlocked,
  publishLearnerProgress,
  recordCohortDecisionSplit,
} from './cohortSync';

export type ProjectId = 'northstar' | 'wispr';
export type GameScreen = 'intro' | 'office';
export type QualityPreset = 'performance' | 'balanced' | 'high';
export type AccountChoice = 'Account A' | 'Account B' | 'Account C';

export interface PlayerCustomization {
  displayName: string;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  hairStyle: 'short' | 'ponytail' | 'bob' | 'parted';
}

export interface JournalEntry {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
}

export interface DecisionLogEntry {
  id: string;
  phase: string;
  certification: CertificationName;
  missionId: string;
  type: DecisionCategory;
  choiceLabel: string;
  impactSummary: string;
  timestamp: string;
}

export interface UsabilityLog {
  timeTakenMin: number;
  overrideNote: string;
  confusionPoint: string;
}

export interface CheckpointSnapshot {
  day: number;
  currentPhase: SimulationPhaseNum;
  phaseLabel: string;
  activeCertificationBadge: CertificationName;
  simulatedTime: string;
  currentMission: string;
  budget: number;
  daysRemaining: number;
  trust: number;
  morale: number;
  researchTime: number;
  progress: number;
  completedCharacters: CharacterId[];
  availableMissionChar: CharacterId | null;
  evidence: string[];
  scopeCreepsAccepted: string[];
  activeFailures: string[];
  privacyBreaches: number;
  v1Unlocked: boolean;
  v2Unlocked: boolean;
  v3Unlocked: boolean;
  agentSpawned: boolean;
}

interface SimulationState {
  activeProject: ProjectId;
  screen: GameScreen;
  day: number;
  currentPhase: SimulationPhaseNum;
  phaseLabel: string;
  activeCertificationBadge: CertificationName;
  simulatedTime: string;
  currentMission: string;
  budget: number;
  daysRemaining: number;
  trust: number;
  morale: number;
  researchTime: number;
  targetResearchTime: number;
  costPerComplaint: number;
  deliveryMargin: number;
  progress: number;

  // Player & Navigation
  playerPos: [number, number, number];
  playerPath: [number, number, number][];
  playerFacing: number;
  activeZone: OfficeZoneId;
  pendingInteractionChar: CharacterId | null;
  playerCustomization: PlayerCustomization;
  learnerTeam: string;

  // 6-Phase Progression, Failures, Scope Creeps & Checkpoints
  initialAccountChoice: AccountChoice | null;
  pilotScope: 'narrow' | 'medium' | 'wide' | null;
  pricingModel: 'per_hour' | 'per_complaint' | 'hybrid' | null;
  boardroomDefense: string;
  runMode: 'graded' | 'practice';
  usabilityLog: UsabilityLog | null;
  decisionLog: DecisionLogEntry[];
  scopeCreepsAccepted: string[];
  activeFailures: string[];
  privacyBreaches: number;
  checkpointState: CheckpointSnapshot | null;
  v1Unlocked: boolean;
  v2Unlocked: boolean;
  v3Unlocked: boolean;
  simulationCompleted: boolean;
  pilotHalted: boolean;

  // Dialogue & Mission Progress
  activeDialogueNodeId: string | null;
  completedCharacters: CharacterId[];
  availableMissionChar: CharacterId | null;
  evidence: string[];
  journal: JournalEntry[];
  lastConsequence: string | null;
  agentSpawned: boolean;
  onboardingDismissed: boolean;

  // Visual, Camera & Audio Settings
  qualityPreset: QualityPreset;
  audioEnabled: boolean;
  cameraOverviewNonce: number;
  cameraResetNonce: number;

  // Actions
  selectProject: (project: ProjectId) => void;
  backToProjects: () => void;
  enterOffice: () => void;
  setPlayerCustomization: (patch: Partial<PlayerCustomization>) => void;
  setLearnerTeam: (team: string) => void;
  setQualityPreset: (preset: QualityPreset) => void;
  toggleAudio: () => void;
  triggerCameraOverview: () => void;
  triggerCameraReset: () => void;
  dismissOnboarding: () => void;
  walkToPoint: (target: [number, number, number], zoneId?: OfficeZoneId) => void;
  interactWithCharacter: (charId: CharacterId) => void;
  completeWalkPath: (finalPos: [number, number, number], facing: number) => void;
  selectDialogueChoice: (choice: DialogueChoice) => void;
  completePhase5Usability: (log: UsabilityLog) => void;
  submitBoardroomDefense: (
    renewalChoice: 'Renew as is' | 'Renew smaller' | 'Do not renew',
    defenseText: string
  ) => void;
  postMortemNotes: string;
  savePostMortemAndReplay: (notes: string) => void;
  replayFromLastGate: () => void;
  closeDialogue: () => void;
  clearConsequence: () => void;
  dismissCompletionModal: () => void;
  resetSimulation: () => void;
}

export const PM_DESK_SEAT: [number, number, number] = [-2.3, 0, -0.48];

interface RemoteSimulationHooks {
  onProjectSelected?: (project: ProjectId) => void;
  onStartPracticeRun?: (project: ProjectId) => void;
  onPostMortemAndReplay?: (notes: string, checkpoint: CheckpointSnapshot | null) => void;
}

let remoteHooks: RemoteSimulationHooks = {};

export function setRemoteSimulationHooks(hooks: RemoteSimulationHooks): void {
  remoteHooks = hooks;
}

function resolveDefaultDisplayName(project: ProjectId, currentName?: string): string {
  const auth = getAuthSession();
  if (auth.status === 'authenticated' && auth.fullName?.trim()) {
    return auth.fullName.trim();
  }
  if (currentName && currentName !== 'You (PM)' && currentName !== 'PM Learner' && currentName !== 'Maaz Patel') {
    return currentName;
  }
  return project === 'northstar' ? 'PM Learner' : 'You (PM)';
}

export function getInitialCoreSnapshot(project: ProjectId) {
  return getInitialForProject(project);
}

function buildReturnToDeskPath(
  from: [number, number, number]
): [number, number, number][] {
  if (
    Math.hypot(from[0] - PM_DESK_SEAT[0], from[2] - PM_DESK_SEAT[2]) < 0.35
  ) {
    return [];
  }
  return [...findWalkablePath(from, [-3.6, 0, -0.48]), PM_DESK_SEAT];
}

function getInitialForProject(project: ProjectId) {
  const isNorthstar = project === 'northstar';
  const meta = isNorthstar ? NORTHSTAR_PHASE_META[1] : PHASE_META[1];
  return {
    activeProject: project,
    screen: 'intro' as GameScreen,
    day: 1,
    currentPhase: 1 as SimulationPhaseNum,
    phaseLabel: meta.label,
    activeCertificationBadge: meta.certification,
    simulatedTime: '09:30 AM',
    currentMission: isNorthstar
      ? 'Meet Ravi Menon in the Delivery Head Cabin (Phase 1).'
      : 'Meet Tanay in the CEO cabin (Phase 1).',
    budget: isNorthstar ? NORTHSTAR_KPI_START.budget : 500000,
    daysRemaining: isNorthstar ? NORTHSTAR_KPI_START.daysRemaining : 30,
    trust: isNorthstar ? NORTHSTAR_KPI_START.trust : 70,
    morale: isNorthstar ? NORTHSTAR_KPI_START.morale : 75,
    researchTime: isNorthstar ? NORTHSTAR_KPI_START.resolutionTimeHours : 40,
    targetResearchTime: isNorthstar ? NORTHSTAR_KPI_START.targetResolutionTimeHours : 10,
    costPerComplaint: isNorthstar ? NORTHSTAR_KPI_START.pricePerComplaint : 0,
    deliveryMargin: isNorthstar ? NORTHSTAR_KPI_START.deliveryMargin : 0,
    progress: 0,
    playerPos: PM_DESK_SEAT,
    playerPath: [] as [number, number, number][],
    playerFacing: 0,
    activeZone: 'learner_desk' as OfficeZoneId,
    pendingInteractionChar: null as CharacterId | null,
    initialAccountChoice: null as AccountChoice | null,
    pilotScope: null as 'narrow' | 'medium' | 'wide' | null,
    pricingModel: null as 'per_hour' | 'per_complaint' | 'hybrid' | null,
    boardroomDefense: '',
    runMode: 'graded' as 'graded' | 'practice',
    usabilityLog: null as UsabilityLog | null,
    decisionLog: [] as DecisionLogEntry[],
    scopeCreepsAccepted: [] as string[],
    activeFailures: [] as string[],
    privacyBreaches: 0,
    checkpointState: null as CheckpointSnapshot | null,
    postMortemNotes: '',
    v1Unlocked: false,
    v2Unlocked: false,
    v3Unlocked: false,
    simulationCompleted: false,
    pilotHalted: false,
    activeDialogueNodeId: null as string | null,
    completedCharacters: [] as CharacterId[],
    availableMissionChar: (isNorthstar ? 'ravi' : 'ceo') as CharacterId | null,
    evidence: [] as string[],
    journal: [
      {
        id: 'init-1',
        title: isNorthstar ? 'Joined Sahyadri Tech (Day 1)' : 'Joined Wispr Flow (Day 1)',
        detail: isNorthstar
          ? 'Redesign Northstar Bank’s 59-analyst, $4.96M hourly contract as AI-native (≤4h, ≤$5/complaint, ≥25% margin).'
          : 'Assigned as PM & Project Manager. Baseline research: 40 min/account.',
        timestamp: '09:30 AM',
      },
    ] as JournalEntry[],
    lastConsequence: null as string | null,
    agentSpawned: false,
    onboardingDismissed: false,
  };
}

const INITIAL_DATA = {
  ...getInitialForProject('northstar'),
  playerCustomization: {
    displayName: 'PM Learner',
    skinColor: '#E5B89B',
    hairColor: '#1F2937',
    shirtColor: '#064E3B',
    hairStyle: 'short' as const,
  },
  learnerTeam: 'Team 1',
  qualityPreset: 'balanced' as QualityPreset,
  audioEnabled: false,
  cameraOverviewNonce: 0,
  cameraResetNonce: 0,
};

function makeCheckpoint(
  overrides: Partial<CheckpointSnapshot> &
    Pick<
      CheckpointSnapshot,
      | 'day'
      | 'currentPhase'
      | 'phaseLabel'
      | 'activeCertificationBadge'
      | 'simulatedTime'
      | 'currentMission'
      | 'budget'
      | 'daysRemaining'
      | 'trust'
      | 'morale'
      | 'researchTime'
      | 'progress'
      | 'completedCharacters'
      | 'availableMissionChar'
      | 'evidence'
      | 'scopeCreepsAccepted'
      | 'activeFailures'
      | 'privacyBreaches'
      | 'v1Unlocked'
      | 'v2Unlocked'
      | 'v3Unlocked'
      | 'agentSpawned'
    >
): CheckpointSnapshot {
  return {
    ...overrides,
    completedCharacters: [...overrides.completedCharacters],
    evidence: [...overrides.evidence],
    scopeCreepsAccepted: [...overrides.scopeCreepsAccepted],
    activeFailures: [...overrides.activeFailures],
  };
}

export function getDialogueNode(
  project: ProjectId,
  nodeId: string | null
): DialogueNode | null {
  if (!nodeId) return null;
  if (project === 'northstar') {
    return NORTHSTAR_NODES[nodeId] ?? DIALOGUE_NODES[nodeId] ?? null;
  }
  return DIALOGUE_NODES[nodeId] ?? NORTHSTAR_NODES[nodeId] ?? null;
}

export const useSimulationStore = create<SimulationState>()(
  persist(
    (set, get) => ({
      ...INITIAL_DATA,

      selectProject: (project) => {
        playerPositionRef.x = PM_DESK_SEAT[0];
        playerPositionRef.z = PM_DESK_SEAT[2];
        playerPositionRef.facing = 0;
        const currCust = get().playerCustomization;
        const nextDisplayName = resolveDefaultDisplayName(project, currCust.displayName);
        set({
          ...getInitialForProject(project),
          playerCustomization: { ...currCust, displayName: nextDisplayName },
          screen: 'intro',
        });
        remoteHooks.onProjectSelected?.(project);
      },

      backToProjects: () => set({ screen: 'intro', activeDialogueNodeId: null }),

      enterOffice: () => {
        set({ screen: 'office' });
        syncLearnerToCohort(get());
      },

      setPlayerCustomization: (patch) =>
        set({
          playerCustomization: { ...get().playerCustomization, ...patch },
        }),

      setLearnerTeam: (learnerTeam) => set({ learnerTeam }),

      setQualityPreset: (qualityPreset) => set({ qualityPreset }),

      toggleAudio: () => set({ audioEnabled: !get().audioEnabled }),

      triggerCameraOverview: () =>
        set({ cameraOverviewNonce: get().cameraOverviewNonce + 1 }),

      triggerCameraReset: () =>
        set({ cameraResetNonce: get().cameraResetNonce + 1 }),

      dismissOnboarding: () => set({ onboardingDismissed: true }),

      walkToPoint: (target, zoneId) => {
        const curr: [number, number, number] = [
          playerPositionRef.x,
          0,
          playerPositionRef.z,
        ];
        const path = findWalkablePath(curr, target);
        set({
          playerPath: path,
          pendingInteractionChar: null,
          activeZone: zoneId ?? get().activeZone,
        });
      },

      interactWithCharacter: (charId) => {
        if (charId === 'learner') return;
        const chars =
          get().activeProject === 'northstar' ? NORTHSTAR_CHARACTERS : CHARACTERS;
        const charDef = chars.find((c) => c.id === charId);
        if (!charDef) return;
        const curr: [number, number, number] = [
          playerPositionRef.x,
          0,
          playerPositionRef.z,
        ];
        const dist = Math.hypot(
          curr[0] - charDef.interactPoint[0],
          curr[2] - charDef.interactPoint[2]
        );

        if (dist < 0.75) {
          if (get().activeProject === 'northstar') {
            const p8 = useNorthstarPhase8Store.getState();
            const p7 = useNorthstarPhase7Store.getState();
            const p6 = useNorthstarPhase6Store.getState();
            const p5 = useNorthstarPhase5Store.getState();
            const p4 = useNorthstarPhase4Store.getState();
            const p3 = useNorthstarPhase3Store.getState();
            const p2 = useNorthstarPhase2Store.getState();
            const targetPhase = p8.phase8Active
              ? 8
              : p7.phase7Active
                ? 7
                : p6.phase6Active
                  ? 6
                  : p5.phase5Active
                    ? 5
                    : p4.phase4Active
                      ? 4
                      : p3.phase3Active
                        ? 3
                        : p2.phase2Active
                          ? 2
                          : 1;
            if (!isCohortPhaseUnlocked(targetPhase)) {
              set({
                activeZone: charDef.zoneId,
                pendingInteractionChar: null,
                lastConsequence: `Waiting for your instructor to unlock Phase ${targetPhase}.`,
              });
              return;
            }
            if (p8.phase8Active) {
              if (charId === 'ravi') p8.openDrawer(p8.scene >= 9 ? 'final_completion' : 'final_review');
              else if (charId === 'arjun') p8.openDrawer('commercial_review');
              else if (charId === 'priya') p8.openDrawer('op_handover');
              else p8.openDrawer('exec_presentation');
              set({ activeZone: charDef.zoneId, pendingInteractionChar: null });
              return;
            }
            if (p7.phase7Active) {
              if (charId === 'arjun') p7.openDrawer(p7.scene >= 5 ? 'unit_economics' : 'perf_review');
              else if (charId === 'karan') p7.openDrawer('observability_logs');
              else if (charId === 'ravi') p7.openDrawer('stakeholder_review');
              else p7.openDrawer('backlog_rice');
              set({ activeZone: charDef.zoneId, pendingInteractionChar: null });
              return;
            }
            if (p6.phase6Active) {
              if (charId === 'ravi') p6.openDrawer('deploy_kickoff');
              else if (charId === 'karan') p6.openDrawer('deploy_strategy');
              else if (charId === 'neha') p6.openDrawer('readiness_review');
              else if (charId === 'priya') p6.openDrawer('change_mgmt');
              else if (charId === 'rahul') p6.openDrawer('incident_response');
              else p6.openDrawer('pilot_planner');
              set({ activeZone: charDef.zoneId, pendingInteractionChar: null });
              return;
            }
            if (p5.phase5Active) {
              if (charId === 'ravi') {
                p5.openDrawer(p5.scene === 10 ? 'uat_demo' : p5.scene === 9 ? 'mid_project_challenge' : 'exec_kickoff');
              } else if (charId === 'karan') {
                p5.openDrawer(p5.scene === 2 ? 'n8n_env' : p5.scene === 3 ? 'intake_build' : p5.scene === 4 ? 'llm_structured' : p5.scene === 5 ? 'business_systems' : 'conditional_branching');
              } else if (charId === 'priya') {
                p5.openDrawer('hitl_governance');
              } else if (charId === 'riya') {
                p5.openDrawer('mid_project_challenge');
              }
              set({ activeZone: charDef.zoneId, pendingInteractionChar: null });
              return;
            }
            if (p4.phase4Active) {
              if (charId === 'ravi') {
                p4.openDrawer(p4.scene === 9 ? 'phase4_complete' : p4.planSubmitted ? 'execution_approval' : 'ravi_execution_handoff');
              } else if (charId === 'priya') {
                p4.openDrawer('to_be_process_map');
              } else if (charId === 'karan') {
                p4.openDrawer(p4.scene === 5 ? 'sop_instructions' : 'workflow_builder');
              } else if (charId === 'neha') {
                p4.openDrawer('autonomy_matrix');
              }
              set({ activeZone: charDef.zoneId, pendingInteractionChar: null });
              return;
            }
            if (p3.phase3Active) {
              if (charId === 'ravi') {
                p3.openDrawer(
                  p3.scene === 8
                    ? 'phase3_complete'
                    : p3.reportSubmitted
                      ? 'ravi_ankit_presentation'
                      : 'ravi_charter_handoff'
                );
              } else if (charId === 'karan') {
                p3.openDrawer(
                  p3.scene <= 2
                    ? 'ankit_concepts'
                    : p3.scene === 4
                      ? 'model_economics'
                      : p3.scene === 5
                        ? 'architecture_choice'
                        : 'ankit_concepts'
                );
              } else if (charId === 'riya') {
                p3.openDrawer('model_economics');
              } else if (charId === 'priya') {
                p3.openDrawer('opportunity_matrix');
              } else if (charId === 'neha') {
                p3.openDrawer('feasibility_prioritization');
              }
              set({ activeZone: charDef.zoneId, pendingInteractionChar: null });
              return;
            }
            if (p2.phase2Active) {
              if (charId === 'ravi') {
                p2.openDrawer(
                  p2.scene === 7
                    ? 'phase2_complete'
                    : p2.charterSubmitted
                      ? 'ravi_approval'
                      : p2.scene === 2
                        ? 'ravi_initiation'
                        : 'stakeholder_interview',
                  'ravi'
                );
              } else if (charId === 'ceo') {
                p2.openDrawer('stakeholder_interview', 'northstar_rep');
              } else if (charId === 'riya') {
                p2.openDrawer('stakeholder_interview', 'vikram');
              } else if (charId === 'priya') {
                p2.openDrawer('stakeholder_interview', 'meera');
              } else if (charId === 'karan') {
                p2.openDrawer('stakeholder_interview', 'tech_lead');
              } else if (charId === 'neha') {
                p2.openDrawer('stakeholder_interview', 'compliance');
              }
              set({ activeZone: charDef.zoneId, pendingInteractionChar: null });
              return;
            }
            const p1 = useNorthstarPhase1Store.getState();
            if (charId === 'ravi') {
              if (!p1.assignmentAccepted) p1.acceptAssignment();
              p1.openDrawer(p1.scene === 7 ? 'phase1_complete' : p1.processMapSubmitted || p1.scene >= 6 ? 'ravi_debrief' : 'ravi_docs');
            } else if (charId === 'riya') {
              p1.openDrawer('vikram_finance');
            } else if (charId === 'priya') {
              p1.openDrawer('meera_floor');
            } else {
              set({
                lastConsequence:
                  'Phase 1 Scope: Focus on Ravi Menon (Cabin), Vikram Shah (Finance), Meera Iyer (Ops Floor), and Your PM Desk. Phase 2+ is locked.',
              });
            }
            set({ activeZone: charDef.zoneId, pendingInteractionChar: null });
            return;
          }
          const nodeId = resolveDialogueNode(charId, get());
          set({
            activeDialogueNodeId: nodeId,
            activeZone: charDef.zoneId,
            pendingInteractionChar: null,
          });
        } else {
          const path = findWalkablePath(curr, charDef.interactPoint);
          set({
            playerPath: path,
            pendingInteractionChar: charId,
            activeZone: charDef.zoneId,
          });
        }
      },

      completeWalkPath: (finalPos, facing) => {
        const pending = get().pendingInteractionChar;
        if (pending) {
          if (get().activeProject === 'northstar') {
            const p8 = useNorthstarPhase8Store.getState();
            const p7 = useNorthstarPhase7Store.getState();
            const p6 = useNorthstarPhase6Store.getState();
            const p5 = useNorthstarPhase5Store.getState();
            const p4 = useNorthstarPhase4Store.getState();
            const p3 = useNorthstarPhase3Store.getState();
            const p2 = useNorthstarPhase2Store.getState();
            const targetPhase = p8.phase8Active
              ? 8
              : p7.phase7Active
                ? 7
                : p6.phase6Active
                  ? 6
                  : p5.phase5Active
                    ? 5
                    : p4.phase4Active
                      ? 4
                      : p3.phase3Active
                        ? 3
                        : p2.phase2Active
                          ? 2
                          : 1;
            if (!isCohortPhaseUnlocked(targetPhase)) {
              set({
                playerPos: finalPos,
                playerPath: [],
                playerFacing: facing,
                pendingInteractionChar: null,
                lastConsequence: `Waiting for your instructor to unlock Phase ${targetPhase}.`,
              });
              return;
            }
            if (p8.phase8Active) {
              if (pending === 'ravi') p8.openDrawer(p8.scene >= 9 ? 'final_completion' : 'final_review');
              else if (pending === 'arjun') p8.openDrawer('commercial_review');
              else if (pending === 'priya') p8.openDrawer('op_handover');
              else p8.openDrawer('exec_presentation');
              set({ playerPos: finalPos, playerPath: [], playerFacing: facing, pendingInteractionChar: null });
              return;
            }
            if (p7.phase7Active) {
              if (pending === 'arjun') p7.openDrawer(p7.scene >= 5 ? 'unit_economics' : 'perf_review');
              else if (pending === 'karan') p7.openDrawer('observability_logs');
              else if (pending === 'ravi') p7.openDrawer('stakeholder_review');
              else p7.openDrawer('backlog_rice');
              set({ playerPos: finalPos, playerPath: [], playerFacing: facing, pendingInteractionChar: null });
              return;
            }
            if (p6.phase6Active) {
              if (pending === 'ravi') p6.openDrawer('deploy_kickoff');
              else if (pending === 'karan') p6.openDrawer('deploy_strategy');
              else if (pending === 'neha') p6.openDrawer('readiness_review');
              else if (pending === 'priya') p6.openDrawer('change_mgmt');
              else if (pending === 'rahul') p6.openDrawer('incident_response');
              else p6.openDrawer('pilot_planner');
              set({ playerPos: finalPos, playerPath: [], playerFacing: facing, pendingInteractionChar: null });
              return;
            }
            if (p5.phase5Active) {
              if (pending === 'ravi') {
                p5.openDrawer(p5.scene === 10 ? 'uat_demo' : p5.scene === 9 ? 'mid_project_challenge' : 'exec_kickoff');
              } else if (pending === 'karan') {
                p5.openDrawer(p5.scene === 2 ? 'n8n_env' : p5.scene === 3 ? 'intake_build' : p5.scene === 4 ? 'llm_structured' : p5.scene === 5 ? 'business_systems' : 'conditional_branching');
              } else if (pending === 'priya') {
                p5.openDrawer('hitl_governance');
              } else if (pending === 'riya') {
                p5.openDrawer('mid_project_challenge');
              }
              set({ playerPos: finalPos, playerPath: [], playerFacing: facing, pendingInteractionChar: null });
              return;
            }
            if (p4.phase4Active) {
              if (pending === 'ravi') {
                p4.openDrawer(p4.scene === 9 ? 'phase4_complete' : p4.planSubmitted ? 'execution_approval' : 'ravi_execution_handoff');
              } else if (pending === 'priya') {
                p4.openDrawer('to_be_process_map');
              } else if (pending === 'karan') {
                p4.openDrawer(p4.scene === 5 ? 'sop_instructions' : 'workflow_builder');
              } else if (pending === 'neha') {
                p4.openDrawer('autonomy_matrix');
              }
              set({ playerPos: finalPos, playerPath: [], playerFacing: facing, pendingInteractionChar: null });
              return;
            }
            if (p3.phase3Active) {
              if (pending === 'ravi') {
                p3.openDrawer(
                  p3.scene === 8
                    ? 'phase3_complete'
                    : p3.reportSubmitted
                      ? 'ravi_ankit_presentation'
                      : 'ravi_charter_handoff'
                );
              } else if (pending === 'karan') {
                p3.openDrawer(
                  p3.scene <= 2
                    ? 'ankit_concepts'
                    : p3.scene === 4
                      ? 'model_economics'
                      : p3.scene === 5
                        ? 'architecture_choice'
                        : 'ankit_concepts'
                );
              } else if (pending === 'riya') {
                p3.openDrawer('model_economics');
              } else if (pending === 'priya') {
                p3.openDrawer('opportunity_matrix');
              } else if (pending === 'neha') {
                p3.openDrawer('feasibility_prioritization');
              }
              set({
                playerPos: finalPos,
                playerPath: [],
                playerFacing: facing,
                pendingInteractionChar: null,
              });
              return;
            }
            if (p2.phase2Active) {
              if (pending === 'ravi') {
                p2.openDrawer(
                  p2.scene === 7
                    ? 'phase2_complete'
                    : p2.charterSubmitted
                      ? 'ravi_approval'
                      : p2.scene === 2
                        ? 'ravi_initiation'
                        : 'stakeholder_interview',
                  'ravi'
                );
              } else if (pending === 'ceo') {
                p2.openDrawer('stakeholder_interview', 'northstar_rep');
              } else if (pending === 'riya') {
                p2.openDrawer('stakeholder_interview', 'vikram');
              } else if (pending === 'priya') {
                p2.openDrawer('stakeholder_interview', 'meera');
              } else if (pending === 'karan') {
                p2.openDrawer('stakeholder_interview', 'tech_lead');
              } else if (pending === 'neha') {
                p2.openDrawer('stakeholder_interview', 'compliance');
              }
              set({
                playerPos: finalPos,
                playerPath: [],
                playerFacing: facing,
                pendingInteractionChar: null,
              });
              return;
            }
            const p1 = useNorthstarPhase1Store.getState();
            if (pending === 'ravi') {
              if (!p1.assignmentAccepted) p1.acceptAssignment();
              p1.openDrawer(p1.scene === 7 ? 'phase1_complete' : p1.processMapSubmitted || p1.scene >= 6 ? 'ravi_debrief' : 'ravi_docs');
            } else if (pending === 'riya') {
              p1.openDrawer('vikram_finance');
            } else if (pending === 'priya') {
              p1.openDrawer('meera_floor');
            } else {
              set({
                lastConsequence:
                  'Phase 1 Scope: Focus on Ravi Menon (Cabin), Vikram Shah (Finance), Meera Iyer (Ops Floor), and Your PM Desk. Phase 2+ is locked.',
              });
            }
            set({
              playerPos: finalPos,
              playerPath: [],
              playerFacing: facing,
              pendingInteractionChar: null,
            });
            return;
          }
          const nodeId = resolveDialogueNode(pending, get());
          set({
            playerPos: finalPos,
            playerPath: [],
            playerFacing: facing,
            pendingInteractionChar: null,
            activeDialogueNodeId: nodeId,
          });
        } else {
          const atDesk =
            Math.hypot(
              finalPos[0] - PM_DESK_SEAT[0],
              finalPos[2] - PM_DESK_SEAT[2]
            ) < 0.35;
          const resolvedFacing = atDesk ? 0 : facing;
          if (atDesk) {
            playerPositionRef.facing = 0;
          }
          set({
            playerPos: finalPos,
            playerPath: [],
            playerFacing: resolvedFacing,
          });
        }
      },

      selectDialogueChoice: (choice) => {
        const s = get();
        const fx = choice.effects;
        const activeNode = getDialogueNode(
          s.activeProject,
          s.activeDialogueNodeId
        );

        const nextCompleted = [...s.completedCharacters];
        if (
          activeNode &&
          !choice.nextNodeId &&
          !nextCompleted.includes(activeNode.speakerId)
        ) {
          nextCompleted.push(activeNode.speakerId);
        }

        const nextEvidence =
          choice.evidenceAdded && !s.evidence.includes(choice.evidenceAdded)
            ? [...s.evidence, choice.evidenceAdded]
            : s.evidence;

        const nextScopeCreeps =
          choice.addsScopeCreep && !s.scopeCreepsAccepted.includes(choice.addsScopeCreep)
            ? [...s.scopeCreepsAccepted, choice.addsScopeCreep]
            : s.scopeCreepsAccepted;

        let nextFailures = [...s.activeFailures];
        if (choice.addsFailure && !nextFailures.includes(choice.addsFailure)) {
          nextFailures.push(choice.addsFailure);
        }
        if (choice.resolvesFailure) {
          nextFailures = nextFailures.filter((f) => f !== choice.resolvesFailure);
        }

        const nextPrivacyBreaches =
          s.privacyBreaches + (choice.incrementsPrivacyBreach ? 1 : 0);

        const compliancePenalty =
          choice.appliesLinkedinCompliancePenalty &&
          nextScopeCreeps.includes('linkedin_auto_dm')
            ? -15
            : 0;

        const nextBudget = Math.max(0, s.budget + (fx.budgetDelta ?? 0));
        const nextDays = Math.max(0, s.daysRemaining + (fx.daysDelta ?? 0));
        const nextTrust = Math.max(
          0,
          Math.min(100, s.trust + (fx.trustDelta ?? 0) + compliancePenalty)
        );
        const nextMorale = Math.max(
          0,
          Math.min(100, s.morale + (fx.moraleDelta ?? 0))
        );
        const minTime = s.activeProject === 'northstar' ? NORTHSTAR_GATES.minResolutionTimeHours : 5;
        const nextResearchTime = Math.max(
          minTime,
          s.researchTime + (fx.researchTimeDelta ?? 0)
        );
        const nextCostPerComplaint =
          fx.priceDelta !== undefined
            ? Math.max(NORTHSTAR_GATES.minPricePerComplaintUsd, s.costPerComplaint + fx.priceDelta)
            : s.costPerComplaint;
        const nextDeliveryMargin = Math.max(
          0,
          Math.min(60, s.deliveryMargin + (fx.marginDelta ?? 0))
        );

        const nextPhaseNum = choice.advancesToPhase ?? s.currentPhase;
        const phaseMeta =
          s.activeProject === 'northstar'
            ? NORTHSTAR_PHASE_META[nextPhaseNum]
            : PHASE_META[nextPhaseNum];
        const nextCert = phaseMeta.certification;
        const nextPhaseLabel = phaseMeta.label;
        const nextDay =
          s.activeProject === 'northstar'
            ? NORTHSTAR_PHASE_META[nextPhaseNum].day
            : nextPhaseNum >= 5
              ? 2
              : s.day;
        const nextTime = choice.timeAdvance ?? s.simulatedTime;

        const nextMission =
          choice.nextMissionText ??
          (choice.unlocksCharacter === 'priya' && s.currentPhase === 1
            ? 'Visit Priya in the Sales department.'
            : s.currentMission);

        const nextAvailableChar = choice.completesSimulation
          ? null
          : (choice.unlocksCharacter ?? s.availableMissionChar);

        const nextV1 = s.v1Unlocked || choice.unlocksMilestone === 'v1';
        const nextV2 = s.v2Unlocked || choice.unlocksMilestone === 'v2';
        const nextV3 = s.v3Unlocked || choice.unlocksMilestone === 'v3';
        const nextAgent = s.agentSpawned || Boolean(choice.spawnsAgent);

        // Pilot Readiness Gate check on Phase 6 completion
        let nextCompletedFlag = s.simulationCompleted;
        let nextHaltedFlag = s.pilotHalted;
        let nextProgress = Math.max(
          0,
          Math.min(100, s.progress + (fx.progressDelta ?? 0))
        );

        if (choice.completesSimulation) {
          const passesGate =
            s.activeProject === 'northstar'
              ? nextPrivacyBreaches === NORTHSTAR_GATES.maxWrongFraudDecisions &&
                nextTrust >= NORTHSTAR_GATES.minTrustPct &&
                nextMorale >= NORTHSTAR_GATES.minMoralePct &&
                nextBudget > NORTHSTAR_GATES.minBudgetUsd &&
                nextDays > NORTHSTAR_GATES.minDaysRemaining &&
                nextFailures.length === 0
              : nextTrust >= 45 &&
                nextBudget > 0 &&
                nextDays > 0 &&
                nextFailures.length === 0;
          if (passesGate) {
            nextCompletedFlag = true;
            nextHaltedFlag = false;
            nextProgress = 100;
          } else {
            nextHaltedFlag = true;
            nextCompletedFlag = false;
          }
        }

        const banner =
          compliancePenalty < 0
            ? `${choice.consequenceBanner} (Extra -15% Trust compliance penalty from LinkedIn auto-DM scope creep!)`
            : choice.consequenceBanner;

        const decisionEntry: DecisionLogEntry = {
          id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          phase: s.phaseLabel,
          certification: activeNode?.certification ?? s.activeCertificationBadge,
          missionId: s.activeDialogueNodeId ?? 'unknown',
          type: choice.decisionType ?? 'decision',
          choiceLabel: choice.label,
          impactSummary: banner,
          timestamp: nextTime,
        };

        // Save phase-entry checkpoint whenever advancing to a new phase
        const nextCheckpoint =
          choice.advancesToPhase && choice.advancesToPhase !== s.currentPhase
            ? makeCheckpoint({
                day: nextDay,
                currentPhase: nextPhaseNum,
                phaseLabel: nextPhaseLabel,
                activeCertificationBadge: nextCert,
                simulatedTime: nextTime,
                currentMission: nextMission,
                budget: nextBudget,
                daysRemaining: nextDays,
                trust: nextTrust,
                morale: nextMorale,
                researchTime: nextResearchTime,
                progress: nextProgress,
                completedCharacters: nextCompleted,
                availableMissionChar: nextAvailableChar,
                evidence: nextEvidence,
                scopeCreepsAccepted: nextScopeCreeps,
                activeFailures: nextFailures,
                privacyBreaches: nextPrivacyBreaches,
                v1Unlocked: nextV1,
                v2Unlocked: nextV2,
                v3Unlocked: nextV3,
                agentSpawned: nextAgent,
              })
            : s.checkpointState;

        if (s.activeDialogueNodeId) {
          recordCohortDecisionSplit(s.activeDialogueNodeId, choice.id, choice.label);
        }

        set({
          budget: nextBudget,
          daysRemaining: nextDays,
          trust: nextTrust,
          morale: nextMorale,
          researchTime: nextResearchTime,
          costPerComplaint: nextCostPerComplaint,
          deliveryMargin: nextDeliveryMargin,
          pilotScope: choice.setsPilotScope ?? s.pilotScope,
          pricingModel: choice.setsPricingModel ?? s.pricingModel,
          progress: nextProgress,
          day: nextDay,
          currentPhase: nextPhaseNum,
          phaseLabel: nextPhaseLabel,
          activeCertificationBadge: nextCert,
          simulatedTime: nextTime,
          activeDialogueNodeId: choice.nextNodeId ?? null,
          pendingInteractionChar: !choice.nextNodeId ? null : s.pendingInteractionChar,
          playerPath: !choice.nextNodeId
            ? buildReturnToDeskPath([
                playerPositionRef.x,
                0,
                playerPositionRef.z,
              ])
            : s.playerPath,
          availableMissionChar: nextAvailableChar,
          completedCharacters: nextCompleted,
          evidence: nextEvidence,
          scopeCreepsAccepted: nextScopeCreeps,
          activeFailures: nextFailures,
          privacyBreaches: nextPrivacyBreaches,
          checkpointState: nextCheckpoint,
          initialAccountChoice: choice.setsAccountChoice ?? s.initialAccountChoice,
          v1Unlocked: nextV1,
          v2Unlocked: nextV2,
          v3Unlocked: nextV3,
          simulationCompleted: nextCompletedFlag,
          pilotHalted: nextHaltedFlag,
          lastConsequence: banner,
          currentMission: nextMission,
          agentSpawned: nextAgent,
          decisionLog: [...s.decisionLog, decisionEntry],
          journal: [
            {
              id: `j-${Date.now()}`,
              title: choice.label,
              detail: banner,
              timestamp: nextTime,
            },
            ...s.journal,
          ],
        });
        syncLearnerToCohort(get());
      },

      completePhase5Usability: (log) => {
        const s = get();
        const phase6Meta = PHASE_META[6];
        const summary = `FlowPulse V3 usability verified (${log.timeTakenMin}m/acct). UX fix shipped with Riya (+8% Morale, -3m research time).`;
        const nextMorale = Math.min(100, s.morale + 8);
        const nextResearchTime = Math.max(5, s.researchTime - 3);
        const nextProgress = Math.min(95, s.progress + 10);
        const nextEvidence = [
          ...s.evidence,
          `Usability Trial: ${log.timeTakenMin}m/acct · Override: ${log.overrideNote} · Fix: ${log.confusionPoint}`,
        ];
        const nextMission =
          'Walk to the CEO Cabin / Presentation Room for Phase 6: Boardroom Sign-Off.';

        const decisionEntry: DecisionLogEntry = {
          id: `dec-${Date.now()}`,
          phase: s.phaseLabel,
          certification: 'AI Product Management',
          missionId: 'uncoached_usability_test',
          type: 'decision',
          choiceLabel: `Logged Usability Test (${log.timeTakenMin}m, Override: ${log.overrideNote})`,
          impactSummary: summary,
          timestamp: '07:00 PM',
        };

        const nextCheckpoint = makeCheckpoint({
          day: 2,
          currentPhase: 6,
          phaseLabel: phase6Meta.label,
          activeCertificationBadge: phase6Meta.certification,
          simulatedTime: '07:00 PM',
          currentMission: nextMission,
          budget: s.budget,
          daysRemaining: s.daysRemaining,
          trust: s.trust,
          morale: nextMorale,
          researchTime: nextResearchTime,
          progress: nextProgress,
          completedCharacters: s.completedCharacters,
          availableMissionChar: 'ceo',
          evidence: nextEvidence,
          scopeCreepsAccepted: s.scopeCreepsAccepted,
          activeFailures: s.activeFailures,
          privacyBreaches: s.privacyBreaches,
          v1Unlocked: s.v1Unlocked,
          v2Unlocked: s.v2Unlocked,
          v3Unlocked: true,
          agentSpawned: s.agentSpawned,
        });

        set({
          usabilityLog: log,
          v3Unlocked: true,
          morale: nextMorale,
          researchTime: nextResearchTime,
          progress: nextProgress,
          currentPhase: 6,
          day: 2,
          phaseLabel: phase6Meta.label,
          activeCertificationBadge: phase6Meta.certification,
          simulatedTime: '07:00 PM',
          activeDialogueNodeId: null,
          pendingInteractionChar: null,
          playerPath: buildReturnToDeskPath([
            playerPositionRef.x,
            0,
            playerPositionRef.z,
          ]),
          availableMissionChar: 'ceo',
          currentMission: nextMission,
          lastConsequence: summary,
          evidence: nextEvidence,
          checkpointState: nextCheckpoint,
          decisionLog: [...s.decisionLog, decisionEntry],
          journal: [
            {
              id: `j-${Date.now()}`,
              title: 'Phase 5 Usability Trial & V3 UX Fix',
              detail: summary,
              timestamp: '07:00 PM',
            },
            ...s.journal,
          ],
        });
        syncLearnerToCohort(get());
      },

      submitBoardroomDefense: (renewalChoice, defenseText) => {
        const s = get();
        const trimmedDefense = defenseText.trim();
        if (countWords(trimmedDefense) < NORTHSTAR_GATES.minBoardroomDefenseWords) {
          set({
            lastConsequence: `Written defense requires at least ${NORTHSTAR_GATES.minBoardroomDefenseWords} words before submitting.`,
          });
          return;
        }
        const passesGate =
          s.privacyBreaches === NORTHSTAR_GATES.maxWrongFraudDecisions &&
          s.trust >= NORTHSTAR_GATES.minTrustPct &&
          s.morale >= NORTHSTAR_GATES.minMoralePct &&
          s.budget > NORTHSTAR_GATES.minBudgetUsd &&
          s.daysRemaining > NORTHSTAR_GATES.minDaysRemaining &&
          s.activeFailures.length === 0;

        const decisionEntry: DecisionLogEntry = {
          id: `dec-${Date.now()}-defense`,
          phase: s.phaseLabel,
          certification: 'AI-Native Product Management',
          missionId: 'boardroom_defense',
          type: 'decision',
          choiceLabel: `Renewal Pitch: ${renewalChoice}`,
          impactSummary: trimmedDefense,
          timestamp: '04:00 PM',
        };

        set({
          boardroomDefense: trimmedDefense,
          activeDialogueNodeId: null,
          simulationCompleted: passesGate,
          pilotHalted: !passesGate,
          progress: passesGate ? 100 : s.progress,
          decisionLog: [...s.decisionLog, decisionEntry],
          evidence: [
            ...s.evidence,
            `Boardroom Renewal & Defense (${renewalChoice}): Saved for mentor grading.`,
          ],
          journal: [
            {
              id: `j-${Date.now()}`,
              title: `Boardroom Pitch: ${renewalChoice}`,
              detail: trimmedDefense,
              timestamp: '04:00 PM',
            },
            ...s.journal,
          ],
        });
        syncLearnerToCohort(get());
      },

      savePostMortemAndReplay: (notes) => {
        const trimmed = notes.trim();
        if (countNonEmptyLines(trimmed) < NORTHSTAR_GATES.minPostMortemLines) {
          set({
            lastConsequence: `Please complete all ${NORTHSTAR_GATES.minPostMortemLines} non-empty post-mortem lines before replaying.`,
          });
          return;
        }
        const cp = get().checkpointState;
        set({ postMortemNotes: trimmed, runMode: 'practice' });
        get().replayFromLastGate();
        remoteHooks.onPostMortemAndReplay?.(trimmed, cp);
      },

      replayFromLastGate: () => {
        const cp = get().checkpointState;
        if (!cp) {
          get().resetSimulation();
          return;
        }
        set({
          ...cp,
          runMode: 'practice',
          activeDialogueNodeId: null,
          pilotHalted: false,
          simulationCompleted: false,
          lastConsequence: `Restored checkpoint at Phase ${cp.phaseLabel} (Practice Mode). Resolve any open risks before Boardroom Sign-Off.`,
        });
        syncLearnerToCohort(get());
      },

      closeDialogue: () =>
        set({
          activeDialogueNodeId: null,
          pendingInteractionChar: null,
          playerPath: buildReturnToDeskPath([
            playerPositionRef.x,
            0,
            playerPositionRef.z,
          ]),
        }),

      clearConsequence: () => set({ lastConsequence: null }),

      dismissCompletionModal: () =>
        set({ simulationCompleted: false, pilotHalted: false }),

      resetSimulation: () => {
        const prevProject = get().activeProject;
        const wasDone = get().pilotHalted || get().simulationCompleted;
        playerPositionRef.x = PM_DESK_SEAT[0];
        playerPositionRef.z = PM_DESK_SEAT[2];
        playerPositionRef.facing = 0;
        if (prevProject === 'northstar') {
          useNorthstarPhase1Store.getState().resetPhase1();
          useNorthstarPhase2Store.getState().resetPhase2();
          useNorthstarPhase3Store.getState().resetPhase3();
          useNorthstarPhase4Store.getState().resetPhase4();
          useNorthstarPhase5Store.getState().resetPhase5();
          useNorthstarPhase6Store.getState().resetPhase6();
          useNorthstarPhase7Store.getState().resetPhase7();
          useNorthstarPhase8Store.getState().resetPhase8();
          usePhase1GameStore.getState().reset();
          useGameStore.getState().reset();
        }
        const currCust = get().playerCustomization;
        const nextDisplayName = resolveDefaultDisplayName(prevProject, currCust.displayName);
        set({
          ...getInitialForProject(prevProject),
          playerCustomization: { ...currCust, displayName: nextDisplayName },
          runMode: wasDone ? 'practice' : get().runMode,
          screen: 'office',
          onboardingDismissed: false,
        });
        syncLearnerToCohort(get());
        if (wasDone) {
          remoteHooks.onStartPracticeRun?.(prevProject);
        }
      },
    }),
    {
      name: 'aivalytics-sim-v2-state',
      storage: simZustandStorage,
      onRehydrateStorage: () => (state) => {
        if (state?.playerPos) {
          playerPositionRef.x = state.playerPos[0];
          playerPositionRef.z = state.playerPos[2];
          playerPositionRef.facing = state.playerFacing || 0;
        }
      },
    }
  )
);

function resolveDialogueNode(
  charId: CharacterId,
  state: SimulationState
): string {
  if (state.activeProject === 'northstar') {
    if (state.currentPhase === 6 && (charId === 'ceo' || charId === 'ravi')) {
      return 'ns_boardroom_pitch';
    }
    if (state.currentPhase === 5 && charId === 'karan') return 'ns_phase5_n8n';
    if (state.currentPhase === 4 && (charId === 'neha' || charId === 'arjun')) {
      return 'ns_phase4_taskmap';
    }
    if (state.currentPhase === 3) {
      if (charId === 'karan') return 'ns_phase3_models';
      if (charId === 'arjun') return 'ns_chaos_wrong_routing';
    }
    if (state.currentPhase === 2) {
      if (charId === 'ceo') return 'ns_client_ultimatum';
      if (charId === 'riya') return 'ns_phase2_scope';
      if (charId === 'ravi') return 'ns_chaos_old_model';
    }
    if (state.currentPhase === 1) {
      if (charId === 'ravi') return 'ns_ravi_opening';
      if (charId === 'priya') return 'ns_meera_shadow';
    }
    if (charId === 'ravi') return 'ns_side_ravi';
    if (charId === 'ceo') return 'ns_side_anjali';
    if (charId === 'riya') return 'ns_side_vikram';
    if (charId === 'rahul') return 'ns_side_kavita';
    if (charId === 'arjun') return 'ns_side_imran';
    if (charId === 'neha') return 'ns_side_sneha';
    if (charId === 'karan') return 'ns_side_ankit';
    return 'ns_side_meera';
  }

  // Phase 6: Boardroom Defense
  if (state.currentPhase === 6 && (charId === 'ceo' || charId === 'rahul')) {
    return 'boardroom_pitch';
  }

  // Phase 5: Adoption Failure #3 -> Uncoached Usability Testing
  if (state.currentPhase === 5 && (charId === 'priya' || charId === 'riya')) {
    const failure3Handled = state.evidence.some(
      (e) => e.includes('Failure #3 Recovery') || e.includes('Unresolved Failure #3')
    );
    if (!failure3Handled) return 'priya_shadow_excel';
    return 'uncoached_usability_test';
  }

  // Phase 4: AI Agents & Orchestration + Failure #2
  if (state.currentPhase === 4) {
    if (charId === 'karan') return 'agent_orchestration_gate';
    if (charId === 'neha') return 'neha_autonomy_gate';
  }

  // Phase 3: AI Native Project Management + Crisis + Scope Creep #2
  if (state.currentPhase === 3) {
    if (charId === 'arjun') {
      if (state.evidence.some((e) => e.includes('Project Charter:'))) {
        return 'crisis_18mo_stale';
      }
      return 'project_charter_raci';
    }
    if (charId === 'priya') return 'crisis_18mo_stale';
    if (charId === 'ceo') {
      const crisisDone = state.evidence.some(
        (e) =>
          e.includes('Crisis Fix') ||
          e.includes('Scope Overreaction') ||
          e.includes('Trust Violation')
      );
      if (crisisDone) return 'tanay_salesforce_creep';
    }
  }

  // Phase 2: Generative AI Fundamentals + Failure #1 + Scope Creep #1
  if (state.currentPhase === 2) {
    if (charId === 'karan') {
      if (state.v1Unlocked) return 'karan_token_blowout';
      return 'karan_fundamentals';
    }
    if (charId === 'rahul' && state.v1Unlocked) {
      return 'rahul_linkedin_creep';
    }
  }

  // Phase 1: Problem & Discovery
  if (state.currentPhase === 1) {
    if (charId === 'ceo') {
      if (state.initialAccountChoice) return 'ceo_clarified';
      return 'ceo_intro';
    }
    if (charId === 'priya') {
      if (
        state.evidence.some(
          (e) =>
            e.includes('Workflow Observation') || e.includes('Root Cause')
        )
      ) {
        return 'priya_deep_dive';
      }
      return 'priya_discovery';
    }
  }

  // Fallback contextual side chats (no phase regression)
  if (charId === 'ceo') return 'ceo_clarified';
  if (charId === 'priya') return 'priya_chat';
  if (charId === 'arjun') return 'arjun_chat';
  if (charId === 'neha') return 'neha_chat';
  if (charId === 'riya') return 'riya_chat';
  if (charId === 'rahul') return 'rahul_chat';
  return 'karan_chat';
}

export function getZoneById(id: OfficeZoneId) {
  return OFFICE_ZONES.find((z) => z.id === id);
}

function syncLearnerToCohort(state: SimulationState) {
  const auth = getAuthSession();
  const latest = state.decisionLog[state.decisionLog.length - 1];
  publishLearnerProgress({
    id: getOrCreateLearnerId(),
    name:
      (auth.status === 'authenticated' && auth.fullName) ||
      state.playerCustomization.displayName ||
      (state.activeProject === 'northstar' ? 'PM Learner' : 'You (PM)'),
    team:
      (auth.status === 'authenticated' && auth.cohort) ||
      state.learnerTeam ||
      'Team 1',
    project: state.activeProject,
    currentPhase: state.currentPhase,
    phaseLabel: state.phaseLabel,
    certification: state.activeCertificationBadge,
    researchTime: state.researchTime,
    costPerComplaint: state.costPerComplaint,
    deliveryMargin: state.deliveryMargin,
    daysRemaining: state.daysRemaining,
    wrongFraudDecisions: state.privacyBreaches,
    runMode: state.runMode,
    trust: state.trust,
    morale: state.morale,
    budget: state.budget,
    progress: state.progress,
    decisionCount: state.decisionLog.length,
    latestDecision: latest
      ? latest.choiceLabel
      : state.activeProject === 'northstar'
        ? 'Joined Sahyadri Tech'
        : 'Entered Wispr Flow Office',
    decisions: state.decisionLog.map((d) => ({
      phase: d.phase,
      certification: d.certification,
      type: d.type,
      choiceLabel: d.choiceLabel,
      timestamp: d.timestamp,
    })),
    updatedAt: Date.now(),
  });
}
