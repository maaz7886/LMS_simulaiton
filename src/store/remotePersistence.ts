import { isSupabaseConfigured } from '../lib/supabaseClient';
import { parseSimRoute } from '../lib/simRouter';
import { getAuthSession, subscribeAuthSession } from './authSession';
import {
  CohortLearnerRecord,
  getOrCreateLearnerId,
  isCohortPhaseUnlocked,
} from './cohortSync';
import { playerPositionRef } from './playerPositionRef';
import {
  ensureLearnerRun,
  isSupabaseSyncActive,
  saveDecisionRecord,
  saveOutputRecord,
  subscribeCohortPhaseLock,
  updateLearnerRunProgress,
} from './syncAdapter';
import {
  getInitialCoreSnapshot,
  PM_DESK_SEAT,
  ProjectId,
  setRemoteSimulationHooks,
  useSimulationStore,
} from './useSimulationStore';
import { computePhase1Totals, useNorthstarPhase1Store } from './useNorthstarPhase1Store';
import { computePhase2Totals, useNorthstarPhase2Store } from './useNorthstarPhase2Store';
import { computePhase3Totals, useNorthstarPhase3Store } from './useNorthstarPhase3Store';
import { computePhase4Totals, useNorthstarPhase4Store } from './useNorthstarPhase4Store';
import { computePhase5Totals, useNorthstarPhase5Store } from './useNorthstarPhase5Store';
import { computePhase6Totals, useNorthstarPhase6Store } from './useNorthstarPhase6Store';
import { computePhase7Totals, useNorthstarPhase7Store } from './useNorthstarPhase7Store';
import { computePhase8Totals, useNorthstarPhase8Store } from './useNorthstarPhase8Store';

type PhaseStoreTuple = {
  phase: number;
  getState: () => Record<string, unknown>;
  setState: (partial: Record<string, unknown>) => void;
  subscribe: (listener: () => void) => () => void;
};

const PHASE_STORES: PhaseStoreTuple[] = [
  {
    phase: 1,
    getState: () => useNorthstarPhase1Store.getState() as unknown as Record<string, unknown>,
    setState: (p) => useNorthstarPhase1Store.setState(p),
    subscribe: (cb) => useNorthstarPhase1Store.subscribe(cb),
  },
  {
    phase: 2,
    getState: () => useNorthstarPhase2Store.getState() as unknown as Record<string, unknown>,
    setState: (p) => useNorthstarPhase2Store.setState(p),
    subscribe: (cb) => useNorthstarPhase2Store.subscribe(cb),
  },
  {
    phase: 3,
    getState: () => useNorthstarPhase3Store.getState() as unknown as Record<string, unknown>,
    setState: (p) => useNorthstarPhase3Store.setState(p),
    subscribe: (cb) => useNorthstarPhase3Store.subscribe(cb),
  },
  {
    phase: 4,
    getState: () => useNorthstarPhase4Store.getState() as unknown as Record<string, unknown>,
    setState: (p) => useNorthstarPhase4Store.setState(p),
    subscribe: (cb) => useNorthstarPhase4Store.subscribe(cb),
  },
  {
    phase: 5,
    getState: () => useNorthstarPhase5Store.getState() as unknown as Record<string, unknown>,
    setState: (p) => useNorthstarPhase5Store.setState(p),
    subscribe: (cb) => useNorthstarPhase5Store.subscribe(cb),
  },
  {
    phase: 6,
    getState: () => useNorthstarPhase6Store.getState() as unknown as Record<string, unknown>,
    setState: (p) => useNorthstarPhase6Store.setState(p),
    subscribe: (cb) => useNorthstarPhase6Store.subscribe(cb),
  },
  {
    phase: 7,
    getState: () => useNorthstarPhase7Store.getState() as unknown as Record<string, unknown>,
    setState: (p) => useNorthstarPhase7Store.setState(p),
    subscribe: (cb) => useNorthstarPhase7Store.subscribe(cb),
  },
  {
    phase: 8,
    getState: () => useNorthstarPhase8Store.getState() as unknown as Record<string, unknown>,
    setState: (p) => useNorthstarPhase8Store.setState(p),
    subscribe: (cb) => useNorthstarPhase8Store.subscribe(cb),
  },
];

function extractDataFields(
  raw: Record<string, unknown>,
  excludeKeys: Set<string> = new Set()
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'function' || excludeKeys.has(k)) continue;
    out[k] = v;
  }
  return out;
}

const CORE_TRANSIENT_KEYS = new Set([
  'playerPath',
  'pendingInteractionChar',
  'activeDialogueNodeId',
  'cameraOverviewNonce',
  'cameraResetNonce',
]);

// Capture clean initial data baselines for all 8 phases before any hydration occurs
const INITIAL_PHASE_BASELINES: Record<number, Record<string, unknown>> = {};
for (const ps of PHASE_STORES) {
  INITIAL_PHASE_BASELINES[ps.phase] = structuredClone(extractDataFields(ps.getState()));
}

export interface RemoteSyncStatus {
  phase: 'idle' | 'hydrating' | 'saving' | 'synced' | 'error';
  runId: string | null;
  runMode: 'graded' | 'practice';
  phaseLockedError: string | null;
  error: string | null;
}

let syncStatus: RemoteSyncStatus = {
  phase: 'idle',
  runId: null,
  runMode: 'graded',
  phaseLockedError: null,
  error: null,
};

const statusListeners = new Set<(st: RemoteSyncStatus) => void>();

function updateSyncStatus(patch: Partial<RemoteSyncStatus>) {
  syncStatus = { ...syncStatus, ...patch };
  statusListeners.forEach((cb) => {
    try {
      cb(syncStatus);
    } catch {
      // Ignore UI subscriber errors
    }
  });
}

export function getRemoteSyncStatus(): RemoteSyncStatus {
  return syncStatus;
}

export function subscribeRemoteSyncStatus(
  cb: (st: RemoteSyncStatus) => void
): () => void {
  statusListeners.add(cb);
  cb(syncStatus);
  return () => {
    statusListeners.delete(cb);
  };
}

export function clearRemoteSyncError(): void {
  updateSyncStatus({ phaseLockedError: null, error: null });
}

// Runtime coordinator state
let initialized = false;
let isHydrating = false;
let activeProjectLoaded: ProjectId | null = null;
let activeUserLoaded: string | null = null;
let activeRunId: string | null = null;
let activeAbort: AbortController | null = null;
let cohortUnsub: (() => void) | null = null;
let storeUnsubs: Array<() => void> = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let posCheckpointTimer: ReturnType<typeof setInterval> | null = null;

let lastCoreHash = '';
let lastCoreDecisionsSeen = new Set<string>();
const lastPhaseHashes: Record<number, string> = {};
const dirtyPhases = new Set<number>();
let coreDirty = false;
const sentStructuredOutputs = new Map<string, string>();
const recordedPhaseAnswerKeys = new Set<string>();

function resolveEffectiveNorthstarPhase(): number {
  const core = useSimulationStore.getState();
  if (core.activeProject !== 'northstar') return core.currentPhase;
  if (useNorthstarPhase8Store.getState().phase8Active) return 8;
  if (useNorthstarPhase7Store.getState().phase7Active) return 7;
  if (useNorthstarPhase6Store.getState().phase6Active) return 6;
  if (useNorthstarPhase5Store.getState().phase5Active) return 5;
  if (useNorthstarPhase4Store.getState().phase4Active) return 4;
  if (useNorthstarPhase3Store.getState().phase3Active) return 3;
  if (useNorthstarPhase2Store.getState().phase2Active) return 2;
  return Math.max(1, Math.min(8, core.currentPhase));
}

function resolveActiveSceneAndScore(effectivePhase: number): {
  activeScene: number;
  score: number;
} {
  const s = useSimulationStore.getState();
  if (s.activeProject !== 'northstar') {
    return { activeScene: Math.max(1, s.currentPhase), score: s.progress };
  }
  switch (effectivePhase) {
    case 1: {
      const p1 = useNorthstarPhase1Store.getState();
      return { activeScene: p1.scene, score: computePhase1Totals(p1).total };
    }
    case 2: {
      const p2 = useNorthstarPhase2Store.getState();
      return { activeScene: p2.scene, score: computePhase2Totals(p2).total };
    }
    case 3: {
      const p3 = useNorthstarPhase3Store.getState();
      return { activeScene: p3.scene, score: computePhase3Totals(p3).total };
    }
    case 4: {
      const p4 = useNorthstarPhase4Store.getState();
      return { activeScene: p4.scene, score: computePhase4Totals(p4).total };
    }
    case 5: {
      const p5 = useNorthstarPhase5Store.getState();
      return { activeScene: p5.scene, score: computePhase5Totals(p5).total };
    }
    case 6: {
      const p6 = useNorthstarPhase6Store.getState();
      return { activeScene: p6.scene, score: computePhase6Totals(p6).total };
    }
    case 7: {
      const p7 = useNorthstarPhase7Store.getState();
      return { activeScene: p7.scene, score: computePhase7Totals(p7).total };
    }
    case 8: {
      const p8 = useNorthstarPhase8Store.getState();
      return { activeScene: p8.scene, score: computePhase8Totals(p8).total };
    }
    default:
      return { activeScene: 1, score: s.progress };
  }
}

function syncMovedPlayerPositionToStore(): boolean {
  const curr = useSimulationStore.getState();
  const [sx, , sz] = curr.playerPos;
  const dist = Math.hypot(playerPositionRef.x - sx, playerPositionRef.z - sz);
  if (dist <= 0.15) return false;
  useSimulationStore.setState({
    playerPos: [
      Number(playerPositionRef.x.toFixed(2)),
      0,
      Number(playerPositionRef.z.toFixed(2)),
    ],
    playerFacing: Number((playerPositionRef.facing || 0).toFixed(3)),
  });
  return true;
}

function buildKpiPayload(): Record<string, unknown> {
  const s = useSimulationStore.getState();
  const auth = getAuthSession();
  const latest = s.decisionLog[s.decisionLog.length - 1];
  const effectivePhase = resolveEffectiveNorthstarPhase();
  const { activeScene, score } = resolveActiveSceneAndScore(effectivePhase);
  return {
    resolutionTime: s.researchTime,
    pricePerComplaint: s.costPerComplaint,
    deliveryMargin: s.deliveryMargin,
    budget: s.budget,
    daysRemaining: s.daysRemaining,
    clientTrust: s.trust,
    teamMorale: s.morale,
    wrongFraudDecisions: s.privacyBreaches,
    progress: s.progress,
    score,
    activeScene,
    playerPos: s.playerPos,
    phaseLabel:
      s.activeProject === 'northstar' && effectivePhase > 1
        ? `Phase ${effectivePhase}`
        : s.phaseLabel,
    learnerName: auth.fullName || s.playerCustomization.displayName,
    learnerEmail: auth.email || '',
    latestDecision: latest?.choiceLabel || s.currentMission,
  };
}

function buildCoreSimStatePayload(): Record<string, unknown> {
  const raw = useSimulationStore.getState() as unknown as Record<string, unknown>;
  return extractDataFields(raw, CORE_TRANSIENT_KEYS);
}

function buildLocalRecordFromState(): CohortLearnerRecord {
  const s = useSimulationStore.getState();
  const auth = getAuthSession();
  const latest = s.decisionLog[s.decisionLog.length - 1];
  return {
    id: getOrCreateLearnerId(),
    name: auth.fullName || s.playerCustomization.displayName,
    team: auth.cohort || s.learnerTeam || 'Team 1',
    project: s.activeProject,
    currentPhase: resolveEffectiveNorthstarPhase(),
    phaseLabel: s.phaseLabel,
    certification: s.activeCertificationBadge,
    researchTime: s.researchTime,
    costPerComplaint: s.costPerComplaint,
    deliveryMargin: s.deliveryMargin,
    daysRemaining: s.daysRemaining,
    wrongFraudDecisions: s.privacyBreaches,
    runMode: s.runMode,
    trust: s.trust,
    morale: s.morale,
    budget: s.budget,
    progress: s.progress,
    decisionCount: s.decisionLog.length,
    latestDecision: latest?.choiceLabel || s.currentMission,
    decisions: s.decisionLog.map((d) => ({
      phase: d.phase,
      certification: d.certification,
      type: d.type,
      choiceLabel: d.choiceLabel,
      timestamp: d.timestamp,
    })),
    updatedAt: Date.now(),
  };
}

function collectPhaseAnswerRecords(
  phase: number,
  state: Record<string, unknown>
): Array<{ key: string; optionKey: string; optionLabel: string; type: string }> {
  const out: Array<{ key: string; optionKey: string; optionLabel: string; type: string }> = [];
  const collectMap = (mapObj: unknown, type: string) => {
    if (!mapObj || typeof mapObj !== 'object') return;
    for (const [id, entry] of Object.entries(mapObj as Record<string, unknown>)) {
      if (!entry || typeof entry !== 'object') continue;
      const obj = entry as Record<string, unknown>;
      const opt =
        (typeof obj.latestAttempt === 'string' && obj.latestAttempt) ||
        (typeof obj.selected === 'string' && obj.selected) ||
        '';
      if (opt) {
        out.push({
          key: `p${phase}:${type}:${id}`,
          optionKey: opt,
          optionLabel: `${id.toUpperCase()} -> Option ${opt}`,
          type,
        });
      }
    }
  };
  collectMap(state.mcqAnswers, 'mcq');
  collectMap(state.decisionAnswers, 'decision');
  return out;
}

function collectStructuredOutputForPhase(
  phase: number,
  state: Record<string, unknown>
): { outputKey: string; content: Record<string, unknown> } | null {
  if (phase === 1 && state.processMapSubmitted) {
    return {
      outputKey: 'process_map',
      content: {
        processMap: state.processMap,
        score: state.processMapScore,
        recommendations: state.recommendations,
      },
    };
  }
  if (phase === 2 && state.charterSubmitted) {
    return {
      outputKey: 'project_charter',
      content: {
        charter: state.charter,
        rubric: state.charterRubric,
        problemStatement: state.selectedProblemStatementId,
      },
    };
  }
  if (phase === 3 && state.reportSubmitted) {
    return {
      outputKey: 'feasibility_report',
      content: {
        report: state.report,
        rubric: state.reportRubric,
        opportunityMatrix: state.opportunityMatrix,
      },
    };
  }
  if (phase === 4 && state.planSubmitted) {
    return {
      outputKey: 'execution_plan',
      content: {
        executionPlan: state.executionPlan,
        rubric: state.planRubric,
        wbs: state.wbsItems,
        workflowNodes: state.workflowNodes,
        workflowEdges: state.workflowEdges,
      },
    };
  }
  if (phase === 5 && state.uatOutcome && state.uatOutcome !== 'Pending Review') {
    return {
      outputKey: 'uat_build',
      content: {
        uatOutcome: state.uatOutcome,
        selectedModel: state.selectedClassificationModel,
        workflowJsonValid: Boolean(
          (state.n8nValidation as { validStaticArchitecture?: boolean } | null)
            ?.validStaticArchitecture
        ),
        instructorFeedback: state.instructorFeedback,
      },
    };
  }
  if (phase === 6 && state.scorecardSubmitted) {
    return {
      outputKey: 'deployment_plan',
      content: {
        outcome: state.phase6Outcome,
        strategy: state.selectedDeployOption,
        pilotScope: state.pilotConfig,
      },
    };
  }
  if (phase === 7 && state.reportSubmitted) {
    return {
      outputKey: 'evaluation_metrics',
      content: {
        approvedForPhase8: state.approvedForPhase8,
        instructorFeedback: state.instructorFeedback,
      },
    };
  }
  if (phase === 8 && state.closureSubmitted) {
    return {
      outputKey: 'executive_deliverable',
      content: {
        finalOutcome: state.completionOutcome,
        boardSlides: state.execSlides,
        commercialOption: state.recommendedCommercialModel,
        instructorFeedback: state.instructorFeedback,
      },
    };
  }
  return null;
}

function resetAllStoresToCleanBaseline(projectId: ProjectId = useSimulationStore.getState().activeProject): void {
  isHydrating = true;
  try {
    const defaults = getInitialCoreSnapshot(projectId);
    const currCust = useSimulationStore.getState().playerCustomization;
    const urlRoute =
      typeof window !== 'undefined'
        ? parseSimRoute(window.location.pathname, window.location.search)
        : null;
    useSimulationStore.setState({
      ...defaults,
      activeProject: projectId,
      screen: urlRoute?.screen ?? 'intro',
      playerCustomization: {
        ...currCust,
        displayName: 'PM Learner',
      },
      learnerTeam: 'Team 1',
      playerPath: [],
      pendingInteractionChar: null,
      activeDialogueNodeId: null,
    });
    playerPositionRef.x = PM_DESK_SEAT[0];
    playerPositionRef.z = PM_DESK_SEAT[2];
    playerPositionRef.facing = 0;

    for (const ps of PHASE_STORES) {
      ps.setState(structuredClone(INITIAL_PHASE_BASELINES[ps.phase]));
      lastPhaseHashes[ps.phase] = JSON.stringify(INITIAL_PHASE_BASELINES[ps.phase]);
    }
    lastCoreDecisionsSeen = new Set();
    recordedPhaseAnswerKeys.clear();
    sentStructuredOutputs.clear();
    dirtyPhases.clear();
    coreDirty = false;
  } finally {
    isHydrating = false;
  }
}

export async function flushRemoteStateNow(): Promise<void> {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  const auth = getAuthSession();
  if (
    !isSupabaseSyncActive() ||
    !activeRunId ||
    !activeUserLoaded ||
    auth.userId !== activeUserLoaded ||
    isHydrating
  ) {
    return;
  }

  if (syncMovedPlayerPositionToStore()) {
    coreDirty = true;
  }

  const coreState = useSimulationStore.getState();
  const effectivePhase = resolveEffectiveNorthstarPhase();
  const status: 'in_progress' | 'halted' | 'completed' = coreState.pilotHalted
    ? 'halted'
    : coreState.simulationCompleted
      ? 'completed'
      : 'in_progress';

  let sawAnyWrite = false;

  if (coreDirty) {
    coreDirty = false;
    sawAnyWrite = true;
    updateSyncStatus({ phase: 'saving' });

    const simState = buildCoreSimStatePayload();
    const kpis = buildKpiPayload();
    lastCoreHash = JSON.stringify({ currentPhase: effectivePhase, kpis, simState, status });

    const res = await updateLearnerRunProgress({
      runId: activeRunId,
      currentPhase: effectivePhase,
      kpis,
      simState,
      status,
      localRecord: buildLocalRecordFromState(),
    });

    if (!res.ok) {
      updateSyncStatus({
        phase: 'error',
        phaseLockedError: res.phaseLocked ? res.error ?? null : null,
        error: res.error ?? 'Failed to sync simulation progress.',
      });
      return;
    }

    // Flush newly added dialogue / boardroom decisions
    for (const d of coreState.decisionLog) {
      if (lastCoreDecisionsSeen.has(d.id)) continue;
      lastCoreDecisionsSeen.add(d.id);
      const decRes = await saveDecisionRecord({
        runId: activeRunId,
        phase: effectivePhase,
        decisionKey: d.missionId || d.id,
        optionKey: d.choiceLabel.slice(0, 64),
        optionLabel: d.choiceLabel,
        certification: d.certification,
        decisionType: d.type,
      });
      if (!decRes.ok && decRes.phaseLocked) {
        updateSyncStatus({
          phase: 'error',
          phaseLockedError: decRes.error ?? 'This phase is locked by your instructor.',
        });
      }
    }

    // Structured core outputs (Boardroom defense, Post-mortem, Usability trial)
    const coreOutputs: Array<{ key: string; content: Record<string, unknown> | null }> = [
      {
        key: 'boardroom_defense',
        content: coreState.boardroomDefense.trim()
          ? {
              defense: coreState.boardroomDefense.trim(),
              pilotScope: coreState.pilotScope,
              pricingModel: coreState.pricingModel,
              completed: coreState.simulationCompleted,
              halted: coreState.pilotHalted,
            }
          : null,
      },
      {
        key: 'post_mortem',
        content: coreState.postMortemNotes.trim()
          ? { notes: coreState.postMortemNotes.trim(), halted: coreState.pilotHalted }
          : null,
      },
      {
        key: 'usability_log',
        content: coreState.usabilityLog
          ? (coreState.usabilityLog as unknown as Record<string, unknown>)
          : null,
      },
    ];

    for (const item of coreOutputs) {
      if (!item.content) continue;
      const hash = JSON.stringify(item.content);
      if (sentStructuredOutputs.get(item.key) === hash) continue;
      sentStructuredOutputs.set(item.key, hash);
      await saveOutputRecord({
        runId: activeRunId,
        phase: Math.min(8, Math.max(1, coreState.currentPhase)),
        outputKey: item.key,
        content: item.content,
      });
    }
  }

  // Flush dirty Northstar Phase 1–8 stores
  const phasesToFlush = Array.from(dirtyPhases).sort((a, b) => a - b);
  dirtyPhases.clear();

  for (const phaseNum of phasesToFlush) {
    const ps = PHASE_STORES.find((p) => p.phase === phaseNum);
    if (!ps) continue;
    const rawData = extractDataFields(ps.getState());
    const phaseHash = JSON.stringify(rawData);
    lastPhaseHashes[phaseNum] = phaseHash;

    if (!isCohortPhaseUnlocked(phaseNum)) {
      updateSyncStatus({
        phase: 'error',
        phaseLockedError: `Phase ${phaseNum} is locked by your instructor. Changes will not be saved until Phase ${phaseNum} is unlocked.`,
      });
      continue;
    }

    sawAnyWrite = true;
    updateSyncStatus({ phase: 'saving' });

    const outRes = await saveOutputRecord({
      runId: activeRunId,
      phase: phaseNum,
      outputKey: 'phase_store',
      content: rawData,
    });

    if (!outRes.ok) {
      updateSyncStatus({
        phase: 'error',
        phaseLockedError: outRes.phaseLocked ? outRes.error ?? null : null,
        error: outRes.error ?? `Failed to save Phase ${phaseNum} progress.`,
      });
      continue;
    }

    // Also store structured grading deliverable summary when submitted
    const structured = collectStructuredOutputForPhase(phaseNum, rawData);
    if (structured) {
      const shash = JSON.stringify(structured.content);
      if (sentStructuredOutputs.get(structured.outputKey) !== shash) {
        sentStructuredOutputs.set(structured.outputKey, shash);
        await saveOutputRecord({
          runId: activeRunId,
          phase: phaseNum,
          outputKey: structured.outputKey,
          content: structured.content,
        });
      }
    }

    // Sync any newly submitted Phase N MCQ / executive decisions
    for (const ans of collectPhaseAnswerRecords(phaseNum, rawData)) {
      const dedupKey = `${ans.key}:${ans.optionKey}`;
      if (recordedPhaseAnswerKeys.has(dedupKey)) continue;
      recordedPhaseAnswerKeys.add(dedupKey);
      await saveDecisionRecord({
        runId: activeRunId,
        phase: phaseNum,
        decisionKey: ans.key,
        optionKey: ans.optionKey,
        optionLabel: ans.optionLabel,
        certification: 'Northstar Project 01',
        decisionType: ans.type,
      });
    }
  }

  if (sawAnyWrite && syncStatus.phase === 'saving') {
    updateSyncStatus({ phase: 'synced', error: null });
  }
}

function scheduleFlush(immediate = false) {
  if (!isSupabaseSyncActive() || !activeRunId || isHydrating) return;
  if (immediate) {
    void flushRemoteStateNow();
    return;
  }
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushRemoteStateNow();
  }, 600);
}

function armStoreListeners() {
  for (const unsub of storeUnsubs) unsub();
  storeUnsubs = [];
  if (posCheckpointTimer) {
    clearInterval(posCheckpointTimer);
    posCheckpointTimer = null;
  }

  if (!isSupabaseSyncActive()) return;

  // Periodic checkpoint: only syncs 3D player position if avatar moved since last save
  posCheckpointTimer = setInterval(() => {
    if (isHydrating || !isSupabaseSyncActive() || !activeRunId) return;
    if (syncMovedPlayerPositionToStore()) {
      coreDirty = true;
      scheduleFlush(false);
    }
  }, 12000);

  storeUnsubs.push(
    useSimulationStore.subscribe((state) => {
      if (isHydrating) return;
      const effectivePhase = resolveEffectiveNorthstarPhase();
      const status = state.pilotHalted
        ? 'halted'
        : state.simulationCompleted
          ? 'completed'
          : 'in_progress';
      const nextHash = JSON.stringify({
        currentPhase: effectivePhase,
        kpis: buildKpiPayload(),
        simState: buildCoreSimStatePayload(),
        status,
      });
      if (nextHash !== lastCoreHash) {
        const hadNewDecision = state.decisionLog.some((d) => !lastCoreDecisionsSeen.has(d.id));
        coreDirty = true;
        scheduleFlush(hadNewDecision || status !== 'in_progress');
      }
    })
  );

  for (const ps of PHASE_STORES) {
    storeUnsubs.push(
      ps.subscribe(() => {
        if (isHydrating) return;
        const hash = JSON.stringify(extractDataFields(ps.getState()));
        if (hash !== lastPhaseHashes[ps.phase]) {
          dirtyPhases.add(ps.phase);
          scheduleFlush(false);
        }
      })
    );
  }
}

async function bootstrapProjectSession(
  projectId: ProjectId,
  forceNewRun = false
): Promise<void> {
  if (!isSupabaseConfigured) return;

  const auth = getAuthSession();
  if (auth.status !== 'authenticated' || !auth.userId) {
    if (cohortUnsub) {
      cohortUnsub();
      cohortUnsub = null;
    }
    for (const unsub of storeUnsubs) unsub();
    storeUnsubs = [];
    activeRunId = null;
    activeUserLoaded = null;
    activeProjectLoaded = null;
    resetAllStoresToCleanBaseline(projectId);
    updateSyncStatus({ phase: 'idle', runId: null });
    return;
  }

  if (
    !forceNewRun &&
    activeUserLoaded === auth.userId &&
    activeProjectLoaded === projectId &&
    activeRunId
  ) {
    return;
  }

  if (activeAbort) activeAbort.abort();
  const controller = new AbortController();
  activeAbort = controller;

  // Enforce strict per-user isolation: wipe any prior user's in-memory state before fetching new user's run
  const targetUserId = auth.userId;
  activeRunId = null;
  activeUserLoaded = null;
  activeProjectLoaded = null;
  for (const unsub of storeUnsubs) unsub();
  storeUnsubs = [];
  resetAllStoresToCleanBaseline(projectId);

  if (cohortUnsub) {
    cohortUnsub();
    cohortUnsub = null;
  }
  cohortUnsub = subscribeCohortPhaseLock(projectId, auth.cohort, (lockSnap) => {
    if (
      lockSnap.phaseLockEnabled &&
      syncStatus.phaseLockedError &&
      resolveEffectiveNorthstarPhase() <= lockSnap.unlockedPhase
    ) {
      updateSyncStatus({ phaseLockedError: null });
    }
  });

  updateSyncStatus({ phase: 'hydrating', runId: null, error: null, phaseLockedError: null });

  const initialCore = getInitialCoreSnapshot(projectId);
  const res = await ensureLearnerRun({
    projectId,
    currentPhase: 1,
    kpis: buildKpiPayload(),
    simState: {
      ...initialCore,
      playerCustomization: {
        ...useSimulationStore.getState().playerCustomization,
        displayName: auth.fullName || useSimulationStore.getState().playerCustomization.displayName,
      },
      learnerTeam: auth.cohort || useSimulationStore.getState().learnerTeam,
    },
    forceNewRun,
    createIfMissing: true,
    signal: controller.signal,
  });

  if (controller.signal.aborted || getAuthSession().userId !== targetUserId) return;

  if (!res.ok || !res.data) {
    updateSyncStatus({
      phase: 'error',
      phaseLockedError: res.phaseLocked ? res.error ?? null : null,
      error: res.error ?? 'Failed to initialize learner run in Supabase.',
    });
    return;
  }

  const run = res.data;
  activeRunId = run.runId;
  activeUserLoaded = auth.userId;
  activeProjectLoaded = projectId;
  lastCoreDecisionsSeen = new Set();
  recordedPhaseAnswerKeys.clear();
  sentStructuredOutputs.clear();
  dirtyPhases.clear();
  coreDirty = false;

  isHydrating = true;
  try {
    // 1. Hydrate core store from DB while honoring explicit URL route screen ('intro' vs 'office')
    const defaults = getInitialCoreSnapshot(projectId);
    const urlRoute =
      typeof window !== 'undefined'
        ? parseSimRoute(window.location.pathname, window.location.search)
        : null;
    const currentScreen = useSimulationStore.getState().screen;
    const resolvedScreen = urlRoute?.screen ?? currentScreen ?? 'intro';
    const mergedCore: Record<string, unknown> = {
      ...defaults,
      ...(run.simState && Object.keys(run.simState).length > 0 ? run.simState : {}),
      activeProject: projectId,
      screen: resolvedScreen,
      runMode: run.runMode,
      playerPath: [],
      pendingInteractionChar: null,
      activeDialogueNodeId: null,
    };

    const existingCust =
      (mergedCore.playerCustomization as Record<string, unknown> | undefined) ??
      useSimulationStore.getState().playerCustomization;
    mergedCore.playerCustomization = {
      ...existingCust,
      displayName: auth.fullName || (existingCust as { displayName?: string }).displayName || 'Learner',
    };
    if (auth.cohort) {
      mergedCore.learnerTeam = auth.cohort;
    }

    useSimulationStore.setState(mergedCore);
    const pos = useSimulationStore.getState().playerPos ?? PM_DESK_SEAT;
    playerPositionRef.x = pos[0];
    playerPositionRef.z = pos[2];
    playerPositionRef.facing = useSimulationStore.getState().playerFacing || 0;

    for (const d of useSimulationStore.getState().decisionLog) {
      lastCoreDecisionsSeen.add(d.id);
    }

    // 2. Hydrate Phase 1–8 stores from sr_outputs ('phase_store')
    const phaseStoreMap = new Map<number, Record<string, unknown>>();
    for (const o of run.outputs) {
      if (o.outputKey === 'phase_store') {
        phaseStoreMap.set(o.phase, o.content);
      } else {
        sentStructuredOutputs.set(o.outputKey, JSON.stringify(o.content));
      }
    }

    for (const ps of PHASE_STORES) {
      const saved = phaseStoreMap.get(ps.phase);
      const baseline = structuredClone(INITIAL_PHASE_BASELINES[ps.phase]);
      const hydrated = saved ? { ...baseline, ...saved } : baseline;
      ps.setState(hydrated);
      const dataOnly = extractDataFields(ps.getState());
      lastPhaseHashes[ps.phase] = JSON.stringify(dataOnly);
      for (const ans of collectPhaseAnswerRecords(ps.phase, dataOnly)) {
        recordedPhaseAnswerKeys.add(`${ans.key}:${ans.optionKey}`);
      }
    }

    for (const d of run.decisions) {
      recordedPhaseAnswerKeys.add(`${d.decisionKey}:${d.optionKey}`);
    }

    lastCoreHash = JSON.stringify({
      currentPhase: resolveEffectiveNorthstarPhase(),
      kpis: buildKpiPayload(),
      simState: buildCoreSimStatePayload(),
      status: run.status,
    });
  } finally {
    isHydrating = false;
  }

  armStoreListeners();
  updateSyncStatus({
    phase: 'synced',
    runId: run.runId,
    runMode: run.runMode,
    error: null,
    phaseLockedError: null,
  });
}

export async function startPracticeReplayRun(projectId?: ProjectId): Promise<void> {
  const proj = projectId ?? useSimulationStore.getState().activeProject;
  await bootstrapProjectSession(proj, true);
}

async function handlePostMortemAndReplay(notes: string): Promise<void> {
  if (!isSupabaseSyncActive() || !activeRunId) return;
  const trimmed = notes.trim();
  if (trimmed) {
    await saveOutputRecord({
      runId: activeRunId,
      phase: resolveEffectiveNorthstarPhase(),
      outputKey: 'post_mortem',
      content: { notes: trimmed, halted: true },
    });
  }
  await updateLearnerRunProgress({
    runId: activeRunId,
    currentPhase: resolveEffectiveNorthstarPhase(),
    kpis: buildKpiPayload(),
    simState: { ...buildCoreSimStatePayload(), pilotHalted: true, postMortemNotes: trimmed },
    status: 'halted',
    localRecord: buildLocalRecordFromState(),
  });

  // Start a new practice run seeded with the current checkpoint-restored store state
  const proj = useSimulationStore.getState().activeProject;
  const res = await ensureLearnerRun({
    projectId: proj,
    currentPhase: resolveEffectiveNorthstarPhase(),
    kpis: buildKpiPayload(),
    simState: buildCoreSimStatePayload(),
    forceNewRun: true,
    createIfMissing: true,
  });
  if (res.ok && res.data) {
    activeRunId = res.data.runId;
    useSimulationStore.setState({ runMode: res.data.runMode });
    lastCoreHash = JSON.stringify({
      currentPhase: resolveEffectiveNorthstarPhase(),
      kpis: buildKpiPayload(),
      simState: buildCoreSimStatePayload(),
      status: 'in_progress',
    });
    updateSyncStatus({
      phase: 'synced',
      runId: res.data.runId,
      runMode: res.data.runMode,
      error: null,
      phaseLockedError: null,
    });
  }
}

export function initRemotePersistence(): () => void {
  if (initialized) return () => {};
  initialized = true;

  setRemoteSimulationHooks({
    onProjectSelected: (project) => {
      void bootstrapProjectSession(project, false);
    },
    onStartPracticeRun: (project) => {
      void bootstrapProjectSession(project, true);
    },
    onPostMortemAndReplay: (notes) => {
      void handlePostMortemAndReplay(notes);
    },
  });

  const unsubAuth = subscribeAuthSession((auth) => {
    if (auth.status === 'authenticated' && auth.userId) {
      const currStore = useSimulationStore.getState();
      if (
        (auth.fullName && currStore.playerCustomization.displayName !== auth.fullName) ||
        (auth.cohort && currStore.learnerTeam !== auth.cohort)
      ) {
        useSimulationStore.setState({
          ...(auth.fullName
            ? {
                playerCustomization: {
                  ...currStore.playerCustomization,
                  displayName: auth.fullName,
                },
              }
            : {}),
          ...(auth.cohort ? { learnerTeam: auth.cohort } : {}),
        });
      }
      const proj = useSimulationStore.getState().activeProject;
      void bootstrapProjectSession(proj, false);
    } else if (auth.status === 'unauthenticated') {
      if (activeAbort) {
        activeAbort.abort();
        activeAbort = null;
      }
      if (cohortUnsub) {
        cohortUnsub();
        cohortUnsub = null;
      }
      if (posCheckpointTimer) {
        clearInterval(posCheckpointTimer);
        posCheckpointTimer = null;
      }
      for (const unsub of storeUnsubs) unsub();
      storeUnsubs = [];
      activeRunId = null;
      activeUserLoaded = null;
      activeProjectLoaded = null;
      resetAllStoresToCleanBaseline();
      updateSyncStatus({ phase: 'idle', runId: null, error: null, phaseLockedError: null });
    } else if (auth.status === 'local_fallback') {
      const proj = useSimulationStore.getState().activeProject;
      if (cohortUnsub) cohortUnsub();
      cohortUnsub = subscribeCohortPhaseLock(proj, null, () => {});
    }
  });

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      void flushRemoteStateNow();
    }
  };
  const onPageHide = () => {
    void flushRemoteStateNow();
  };

  if (typeof window !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
  }

  return () => {
    unsubAuth();
    if (cohortUnsub) cohortUnsub();
    if (posCheckpointTimer) {
      clearInterval(posCheckpointTimer);
      posCheckpointTimer = null;
    }
    for (const unsub of storeUnsubs) unsub();
    if (typeof window !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    }
    initialized = false;
  };
}
