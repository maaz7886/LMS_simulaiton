'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { TeamNumber } from '@/types/situationRoom';
import {
  CertificationCriterionKey,
  VerdictStatus,
} from '@/types/wisprSimulation';
import {
  ChatMessage,
  GateDecision,
  LearnerCertificationAssessment,
  PrivatePollResponse,
  ProgressionOverrideRecord,
  StakeholderPersonaId,
  TeamBuildArtifacts,
  WorkspaceSessionState,
  WorkspaceStageId,
} from '@/types/wisprWorkspace';
import {
  createEmptyTeamBuild,
  FOUNDER_OPENING_MESSAGE,
  INITIAL_WORKSPACE_STATE,
  STAKEHOLDER_PERSONAS,
} from '@/data/wisprWorkspaceSeed';
import { useSituationRoom } from './SituationRoomContext';

const STORAGE = {
  STATE: 'wispr_ws_state_v1',
  MESSAGES: 'wispr_ws_messages_v1',
  BUILDS: 'wispr_ws_builds_v1',
  ROLE_ACCEPTED: 'wispr_ws_role_accepted_v1',
  POLLS: 'wispr_ws_polls_v1',
  OVERRIDES: 'wispr_ws_overrides_v1',
  ASSESSMENTS: 'wispr_ws_assessments_v1',
};

const CHANNEL = 'wispr-workspace-realtime-v1';

interface WisprWorkspaceContextValue {
  sessionState: WorkspaceSessionState;
  messages: ChatMessage[];
  teamBuilds: Record<TeamNumber, TeamBuildArtifacts>;
  roleAcceptedMap: Record<string, boolean>;
  pollResponses: PrivatePollResponse[];
  overrides: ProgressionOverrideRecord[];
  assessments: Record<string, LearnerCertificationAssessment>;
  isSendingReply: boolean;
  // Entry & Role
  acceptPmRole: (email: string) => void;
  ensureFounderOpeningMessage: () => void;
  // Conversation
  sendStakeholderMessage: (
    personaId: StakeholderPersonaId,
    question: string
  ) => Promise<void>;
  // Team Build & Gates
  updateTeamBuild: (team: TeamNumber, patch: Partial<TeamBuildArtifacts>) => void;
  submitReviewGate: (input: {
    team: TeamNumber;
    stageId: 'review_v1' | 'review_v2';
    decision: GateDecision;
    feedback: string;
    carriedForward: string;
    owner: string;
  }) => void;
  // Private Poll
  submitPrivatePoll: (choice: string, reason: string) => { ok: boolean; error?: string };
  // Instructor Controls
  setActiveStage: (stageId: WorkspaceStageId) => void;
  releaseMidProjectStaleConstraint: () => void;
  openPrivatePoll: (prompt?: string) => void;
  lockPrivatePoll: () => void;
  toggleAnonymousPollSummary: (show: boolean) => void;
  overrideTeamProgression: (
    team: TeamNumber,
    toStage: WorkspaceStageId,
    reason: string
  ) => void;
  updateWeights: (
    weights: Record<CertificationCriterionKey, number>,
    approved: boolean
  ) => void;
  setLearnerAssessment: (
    learnerEmail: string,
    criterion: CertificationCriterionKey,
    patch: {
      evidenceSubmitted?: string;
      evidenceReviewed?: string;
      creditEarned?: VerdictStatus;
    }
  ) => void;
  resetWorkspace: () => void;
}

const WisprWorkspaceContext = createContext<
  WisprWorkspaceContextValue | undefined
>(undefined);

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const INITIAL_BUILDS: Record<TeamNumber, TeamBuildArtifacts> = {
  'Team 1': createEmptyTeamBuild('Team 1'),
  'Team 2': createEmptyTeamBuild('Team 2'),
  'Team 3': createEmptyTeamBuild('Team 3'),
  'Team 4': createEmptyTeamBuild('Team 4'),
  'Team 5': createEmptyTeamBuild('Team 5'),
  'Team 6': createEmptyTeamBuild('Team 6'),
};

export const WisprWorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { learnerProfile } = useSituationRoom();

  const [sessionState, setSessionState] = useState<WorkspaceSessionState>(
    INITIAL_WORKSPACE_STATE
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [teamBuilds, setTeamBuilds] =
    useState<Record<TeamNumber, TeamBuildArtifacts>>(INITIAL_BUILDS);
  const [roleAcceptedMap, setRoleAcceptedMap] = useState<Record<string, boolean>>({});
  const [pollResponses, setPollResponses] = useState<PrivatePollResponse[]>([]);
  const [overrides, setOverrides] = useState<ProgressionOverrideRecord[]>([]);
  const [assessments, setAssessments] = useState<
    Record<string, LearnerCertificationAssessment>
  >({});
  const [isSendingReply, setIsSendingReply] = useState(false);

  const broadcast = useCallback(() => {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
      return;
    }
    try {
      const ch = new BroadcastChannel(CHANNEL);
      ch.postMessage({ at: Date.now() });
      ch.close();
    } catch {
      // ignore
    }
  }, []);

  const loadAll = useCallback(() => {
    if (typeof window === 'undefined') return;
    setSessionState(
      safeParse(localStorage.getItem(STORAGE.STATE), INITIAL_WORKSPACE_STATE)
    );
    setMessages(safeParse(localStorage.getItem(STORAGE.MESSAGES), []));
    setTeamBuilds(safeParse(localStorage.getItem(STORAGE.BUILDS), INITIAL_BUILDS));
    setRoleAcceptedMap(
      safeParse(localStorage.getItem(STORAGE.ROLE_ACCEPTED), {})
    );
    setPollResponses(safeParse(localStorage.getItem(STORAGE.POLLS), []));
    setOverrides(safeParse(localStorage.getItem(STORAGE.OVERRIDES), []));
    setAssessments(safeParse(localStorage.getItem(STORAGE.ASSESSMENTS), {}));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    loadAll();
    const onStorage = (e: StorageEvent) => {
      if (Object.values(STORAGE).includes(e.key || '')) loadAll();
    };
    window.addEventListener('storage', onStorage);
    let ch: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(CHANNEL);
      ch.onmessage = () => loadAll();
    }
    return () => {
      window.removeEventListener('storage', onStorage);
      if (ch) ch.close();
    };
  }, [loadAll]);

  const persistState = useCallback(
    (next: WorkspaceSessionState) => {
      setSessionState(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.STATE, JSON.stringify(next));
        broadcast();
      }
    },
    [broadcast]
  );

  const persistMessages = useCallback(
    (next: ChatMessage[]) => {
      setMessages(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.MESSAGES, JSON.stringify(next));
        broadcast();
      }
    },
    [broadcast]
  );

  const persistBuilds = useCallback(
    (next: Record<TeamNumber, TeamBuildArtifacts>) => {
      setTeamBuilds(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.BUILDS, JSON.stringify(next));
        broadcast();
      }
    },
    [broadcast]
  );

  const acceptPmRole = useCallback(
    (email: string) => {
      const key = email.trim().toLowerCase();
      const next = { ...roleAcceptedMap, [key]: true };
      setRoleAcceptedMap(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.ROLE_ACCEPTED, JSON.stringify(next));
        broadcast();
      }
    },
    [broadcast, roleAcceptedMap]
  );

  const ensureFounderOpeningMessage = useCallback(() => {
    const alreadyExists = messages.some((m) => m.id === 'founder-opening-msg');
    if (alreadyExists) return;
    const opening: ChatMessage = {
      id: 'founder-opening-msg',
      senderType: 'stakeholder',
      senderId: 'founder',
      senderName: 'Founder',
      senderRole: 'Sponsor',
      stageId: 'discovery',
      text: FOUNDER_OPENING_MESSAGE,
      createdAt: new Date().toISOString(),
    };
    persistMessages([opening, ...messages]);
  }, [messages, persistMessages]);

  const sendStakeholderMessage = useCallback(
    async (personaId: StakeholderPersonaId, question: string) => {
      const trimmed = question.trim();
      if (!trimmed || !learnerProfile) return;
      const persona = STAKEHOLDER_PERSONAS.find((p) => p.id === personaId);
      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}-u`,
        senderType: 'learner',
        senderId: 'learner',
        senderName: learnerProfile.fullName,
        senderRole: `PM · ${learnerProfile.team}`,
        targetPersona: personaId,
        stageId: sessionState.activeStage,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };

      const withUser = [...messages, userMsg];
      persistMessages(withUser);
      setIsSendingReply(true);

      try {
        const res = await fetch('/api/situation-room/reply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            personaId,
            question: trimmed,
            stageId: sessionState.activeStage,
            teamBuild: teamBuilds[learnerProfile.team],
            releasedEvents: sessionState.releasedEvents,
          }),
        });
        const data = (await res.json()) as {
          reply?: string;
          artifactTag?: string;
        };
        const replyMsg: ChatMessage = {
          id: `msg-${Date.now()}-s`,
          senderType: 'stakeholder',
          senderId: personaId,
          senderName: persona?.name || 'Stakeholder',
          senderRole: persona?.role || '',
          stageId: sessionState.activeStage,
          text:
            data.reply ||
            'Let’s verify that against the approved sample records.',
          artifactTag: data.artifactTag,
          createdAt: new Date().toISOString(),
        };
        persistMessages([...withUser, replyMsg]);
      } finally {
        setIsSendingReply(false);
      }
    },
    [
      learnerProfile,
      messages,
      persistMessages,
      sessionState.activeStage,
      sessionState.releasedEvents,
      teamBuilds,
    ]
  );

  const updateTeamBuild = useCallback(
    (team: TeamNumber, patch: Partial<TeamBuildArtifacts>) => {
      const current = teamBuilds[team] || createEmptyTeamBuild(team);
      persistBuilds({
        ...teamBuilds,
        [team]: {
          ...current,
          ...patch,
          team,
          updatedAt: new Date().toISOString(),
        },
      });
    },
    [persistBuilds, teamBuilds]
  );

  const submitReviewGate = useCallback(
    (input: {
      team: TeamNumber;
      stageId: 'review_v1' | 'review_v2';
      decision: GateDecision;
      feedback: string;
      carriedForward: string;
      owner: string;
    }) => {
      const current = teamBuilds[input.team] || createEmptyTeamBuild(input.team);
      if (input.stageId === 'review_v1') {
        persistBuilds({
          ...teamBuilds,
          [input.team]: {
            ...current,
            v1ReviewDecision: input.decision,
            v1ReviewFeedback: input.feedback,
            v1CarriedForwardReq: input.carriedForward,
            v1RevisionOwner: input.owner,
            updatedAt: new Date().toISOString(),
          },
        });
      } else {
        persistBuilds({
          ...teamBuilds,
          [input.team]: {
            ...current,
            v2ReviewDecision: input.decision,
            v2ReviewRationale: input.feedback,
            v2AgreedV3Fixes: input.carriedForward,
            v2ReviewOwner: input.owner,
            updatedAt: new Date().toISOString(),
          },
        });
      }

      const gateMsg: ChatMessage = {
        id: `gate-${input.stageId}-${Date.now()}`,
        senderType: 'system',
        senderId: 'system',
        senderName: `${input.team} Gate Decision`,
        senderRole: input.stageId === 'review_v1' ? 'Review V1' : 'Review V2',
        stageId: input.stageId,
        text: `Decision: ${input.decision} · Owner: ${input.owner || 'Unassigned'} · Carried forward: ${input.carriedForward || input.feedback}`,
        artifactTag: `${input.decision} Gate`,
        createdAt: new Date().toISOString(),
      };
      persistMessages([...messages, gateMsg]);

      if (input.decision === 'Go') {
        persistState({
          ...sessionState,
          activeStage: input.stageId === 'review_v1' ? 'mid_change' : 'build_v3',
        });
      } else if (input.decision === 'Stop') {
        persistState({
          ...sessionState,
          activeStage: 'final_demo',
        });
      }
    },
    [messages, persistBuilds, persistMessages, persistState, sessionState, teamBuilds]
  );

  const submitPrivatePoll = useCallback(
    (choice: string, reason: string) => {
      if (!learnerProfile) {
        return { ok: false, error: 'Complete onboarding first.' };
      }
      if (!sessionState.privatePollOpen || sessionState.privatePollLocked) {
        return { ok: false, error: 'Private decision poll is currently closed.' };
      }
      const dup = pollResponses.some(
        (p) =>
          p.stageId === sessionState.activeStage &&
          p.learnerEmail.toLowerCase() === learnerProfile.email.toLowerCase()
      );
      if (dup) {
        return { ok: false, error: 'Your private response is already saved.' };
      }
      const rec: PrivatePollResponse = {
        id: `poll-${Date.now()}`,
        stageId: sessionState.activeStage,
        learnerName: learnerProfile.fullName,
        learnerEmail: learnerProfile.email.toLowerCase(),
        team: learnerProfile.team,
        track: learnerProfile.track,
        choice,
        reason: reason.trim(),
        submittedAt: new Date().toISOString(),
      };
      const next = [rec, ...pollResponses];
      setPollResponses(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.POLLS, JSON.stringify(next));
        broadcast();
      }
      return { ok: true };
    },
    [
      broadcast,
      learnerProfile,
      pollResponses,
      sessionState.activeStage,
      sessionState.privatePollLocked,
      sessionState.privatePollOpen,
    ]
  );

  const setActiveStage = useCallback(
    (stageId: WorkspaceStageId) => {
      persistState({ ...sessionState, activeStage: stageId });
    },
    [persistState, sessionState]
  );

  const releaseMidProjectStaleConstraint = useCallback(() => {
    if (sessionState.releasedEvents.includes('mid_stale_constraint')) return;
    const constraintMsg: ChatMessage = {
      id: 'mid-project-stale-constraint',
      senderType: 'stakeholder',
      senderId: 'arjun',
      senderName: 'Arjun',
      senderRole: 'Engineering',
      stageId: 'mid_change',
      text: 'Mid-project constraint: A key account source is stale or missing dates. What changes in scope, timing, or workflow, and what will you tell the Founder?',
      artifactTag: 'Mid-Project Constraint',
      createdAt: new Date().toISOString(),
    };
    persistMessages([...messages, constraintMsg]);
    persistState({
      ...sessionState,
      activeStage: 'mid_change',
      releasedEvents: [...sessionState.releasedEvents, 'mid_stale_constraint'],
    });
  }, [messages, persistMessages, persistState, sessionState]);

  const openPrivatePoll = useCallback(
    (prompt?: string) => {
      persistState({
        ...sessionState,
        privatePollOpen: true,
        privatePollLocked: false,
        showAnonymousPollSummary: false,
        privatePollPrompt: prompt || sessionState.privatePollPrompt,
      });
    },
    [persistState, sessionState]
  );

  const lockPrivatePoll = useCallback(() => {
    persistState({
      ...sessionState,
      privatePollLocked: true,
    });
  }, [persistState, sessionState]);

  const toggleAnonymousPollSummary = useCallback(
    (show: boolean) => {
      persistState({
        ...sessionState,
        showAnonymousPollSummary: show,
      });
    },
    [persistState, sessionState]
  );

  const overrideTeamProgression = useCallback(
    (team: TeamNumber, toStage: WorkspaceStageId, reason: string) => {
      const rec: ProgressionOverrideRecord = {
        id: `ovr-${Date.now()}`,
        team,
        fromStage: sessionState.activeStage,
        toStage,
        reason: reason.trim(),
        createdAt: new Date().toISOString(),
      };
      const next = [rec, ...overrides];
      setOverrides(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.OVERRIDES, JSON.stringify(next));
      }
      persistState({ ...sessionState, activeStage: toStage });
    },
    [overrides, persistState, sessionState]
  );

  const updateWeights = useCallback(
    (weights: Record<CertificationCriterionKey, number>, approved: boolean) => {
      persistState({
        ...sessionState,
        criterionWeights: weights,
        weightsApproved: approved,
      });
    },
    [persistState, sessionState]
  );

  const setLearnerAssessment = useCallback(
    (
      learnerEmail: string,
      criterion: CertificationCriterionKey,
      patch: {
        evidenceSubmitted?: string;
        evidenceReviewed?: string;
        creditEarned?: VerdictStatus;
      }
    ) => {
      const key = learnerEmail.toLowerCase();
      const existing = assessments[key] || {
        learnerEmail: key,
        criteria: {
          ai_foundation: {
            evidenceSubmitted: '',
            evidenceReviewed: '',
            creditEarned: 'Awaiting evidence' as VerdictStatus,
          },
          ai_agents: {
            evidenceSubmitted: '',
            evidenceReviewed: '',
            creditEarned: 'Awaiting evidence' as VerdictStatus,
          },
          ai_pm_project: {
            evidenceSubmitted: '',
            evidenceReviewed: '',
            creditEarned: 'Awaiting evidence' as VerdictStatus,
          },
          ai_pm_product: {
            evidenceSubmitted: '',
            evidenceReviewed: '',
            creditEarned: 'Awaiting evidence' as VerdictStatus,
          },
        },
        updatedAt: '',
      };

      const next: Record<string, LearnerCertificationAssessment> = {
        ...assessments,
        [key]: {
          ...existing,
          criteria: {
            ...existing.criteria,
            [criterion]: {
              ...existing.criteria[criterion],
              ...patch,
            },
          },
          updatedAt: new Date().toISOString(),
        },
      };
      setAssessments(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE.ASSESSMENTS, JSON.stringify(next));
        broadcast();
      }
    },
    [assessments, broadcast]
  );

  const resetWorkspace = useCallback(() => {
    persistState(INITIAL_WORKSPACE_STATE);
    persistMessages([]);
    persistBuilds(INITIAL_BUILDS);
    setRoleAcceptedMap({});
    setPollResponses([]);
    setOverrides([]);
    setAssessments({});
    if (typeof window !== 'undefined') {
      Object.values(STORAGE).forEach((k) => localStorage.removeItem(k));
      broadcast();
    }
  }, [broadcast, persistBuilds, persistMessages, persistState]);

  const value = useMemo<WisprWorkspaceContextValue>(
    () => ({
      sessionState,
      messages,
      teamBuilds,
      roleAcceptedMap,
      pollResponses,
      overrides,
      assessments,
      isSendingReply,
      acceptPmRole,
      ensureFounderOpeningMessage,
      sendStakeholderMessage,
      updateTeamBuild,
      submitReviewGate,
      submitPrivatePoll,
      setActiveStage,
      releaseMidProjectStaleConstraint,
      openPrivatePoll,
      lockPrivatePoll,
      toggleAnonymousPollSummary,
      overrideTeamProgression,
      updateWeights,
      setLearnerAssessment,
      resetWorkspace,
    }),
    [
      acceptPmRole,
      assessments,
      ensureFounderOpeningMessage,
      isSendingReply,
      lockPrivatePoll,
      messages,
      openPrivatePoll,
      overrideTeamProgression,
      overrides,
      pollResponses,
      releaseMidProjectStaleConstraint,
      resetWorkspace,
      roleAcceptedMap,
      sendStakeholderMessage,
      sessionState,
      setActiveStage,
      setLearnerAssessment,
      submitPrivatePoll,
      submitReviewGate,
      teamBuilds,
      toggleAnonymousPollSummary,
      updateTeamBuild,
      updateWeights,
    ]
  );

  return (
    <WisprWorkspaceContext.Provider value={value}>
      {children}
    </WisprWorkspaceContext.Provider>
  );
};

export function useWisprWorkspace(): WisprWorkspaceContextValue {
  const ctx = useContext(WisprWorkspaceContext);
  if (!ctx) {
    throw new Error(
      'useWisprWorkspace must be used within a WisprWorkspaceProvider'
    );
  }
  return ctx;
}
