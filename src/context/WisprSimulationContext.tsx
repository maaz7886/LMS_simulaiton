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
  IndividualRoundResponse,
  LearnerProjectVerdict,
  RoundNumber,
  SimulationSessionState,
  TeamCommitment,
  VerdictStatus,
} from '@/types/wisprSimulation';
import { INITIAL_SIMULATION_STATE } from '@/data/wisprSimulationSeed';
import { useSituationRoom } from './SituationRoomContext';

const KEYS = {
  SESSION: 'wispr_sim_session_v2',
  RESPONSES: 'wispr_sim_responses_v2',
  TEAMS: 'wispr_sim_teams_v2',
  VERDICTS: 'wispr_sim_verdicts_v2',
};

const CHANNEL = 'wispr-flow-situation-room-v2';

interface WisprSimulationContextValue {
  sessionState: SimulationSessionState;
  individualResponses: IndividualRoundResponse[];
  teamCommitments: Record<TeamNumber, TeamCommitment>;
  projectVerdicts: Record<string, LearnerProjectVerdict>;
  // Learner & Team Actions
  submitIndividualResponse: (input: {
    round: RoundNumber;
    initialChoice: string;
    initialEvidence: string;
    needToKnow?: string;
  }) => { ok: boolean; error?: string };
  submitReflection: (input: {
    round: RoundNumber;
    action: 'kept' | 'revised';
    callGoalChoice?: string;
    revisedChoice?: string;
    reflectionReason: string;
  }) => { ok: boolean; error?: string };
  savePreRevealReflection: (round: RoundNumber, text: string) => void;
  revealInterviewQuestion: (questionId: string) => void;
  saveTeamCommitment: (team: TeamNumber, patch: Partial<TeamCommitment>) => void;
  // Instructor Controls
  openRound: (round?: RoundNumber) => void;
  lockResponses: () => void;
  toggleAnonymousSplit: (show: boolean) => void;
  revealConsequence: () => void;
  advanceToRound: (nextRound: RoundNumber) => void;
  startTimer: (seconds?: number) => void;
  clearTimer: () => void;
  resetSimulation: () => void;
  updateCriterionWeights: (
    weights: Record<CertificationCriterionKey, number>
  ) => void;
  setWeightsApproved: (approved: boolean) => void;
  setDecisionVerdict: (
    responseId: string,
    instructorNote: string,
    reasonableRetentionRewarded: boolean
  ) => void;
  setProjectVerdict: (
    learnerEmail: string,
    criteria: Record<CertificationCriterionKey, VerdictStatus>,
    mentorSummary: string
  ) => void;
}

const WisprSimulationContext = createContext<
  WisprSimulationContextValue | undefined
>(undefined);

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const EMPTY_TEAMS: Record<TeamNumber, TeamCommitment> = {
  'Team 1': { team: 'Team 1', updatedAt: '' },
  'Team 2': { team: 'Team 2', updatedAt: '' },
  'Team 3': { team: 'Team 3', updatedAt: '' },
  'Team 4': { team: 'Team 4', updatedAt: '' },
  'Team 5': { team: 'Team 5', updatedAt: '' },
  'Team 6': { team: 'Team 6', updatedAt: '' },
};

export const WisprSimulationProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { learnerProfile } = useSituationRoom();

  const [sessionState, setSessionState] = useState<SimulationSessionState>(
    INITIAL_SIMULATION_STATE
  );
  const [individualResponses, setIndividualResponses] = useState<
    IndividualRoundResponse[]
  >([]);
  const [teamCommitments, setTeamCommitments] =
    useState<Record<TeamNumber, TeamCommitment>>(EMPTY_TEAMS);
  const [projectVerdicts, setProjectVerdicts] = useState<
    Record<string, LearnerProjectVerdict>
  >({});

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
      safeParse(localStorage.getItem(KEYS.SESSION), INITIAL_SIMULATION_STATE)
    );
    setIndividualResponses(
      safeParse(localStorage.getItem(KEYS.RESPONSES), [])
    );
    setTeamCommitments(
      safeParse(localStorage.getItem(KEYS.TEAMS), EMPTY_TEAMS)
    );
    setProjectVerdicts(safeParse(localStorage.getItem(KEYS.VERDICTS), {}));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    loadAll();

    const onStorage = (e: StorageEvent) => {
      if (Object.values(KEYS).includes(e.key || '')) {
        loadAll();
      }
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

  const persistSession = useCallback(
    (next: SimulationSessionState) => {
      setSessionState(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEYS.SESSION, JSON.stringify(next));
        broadcast();
      }
    },
    [broadcast]
  );

  const persistResponses = useCallback(
    (next: IndividualRoundResponse[]) => {
      setIndividualResponses(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEYS.RESPONSES, JSON.stringify(next));
        broadcast();
      }
    },
    [broadcast]
  );

  const persistTeams = useCallback(
    (next: Record<TeamNumber, TeamCommitment>) => {
      setTeamCommitments(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEYS.TEAMS, JSON.stringify(next));
        broadcast();
      }
    },
    [broadcast]
  );

  const persistVerdicts = useCallback(
    (next: Record<string, LearnerProjectVerdict>) => {
      setProjectVerdicts(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEYS.VERDICTS, JSON.stringify(next));
        broadcast();
      }
    },
    [broadcast]
  );

  const submitIndividualResponse = useCallback(
    (input: {
      round: RoundNumber;
      initialChoice: string;
      initialEvidence: string;
      needToKnow?: string;
    }) => {
      if (!learnerProfile) {
        return { ok: false, error: 'Please complete learner onboarding first.' };
      }
      if (sessionState.roundPhase !== 'OPEN') {
        return {
          ok: false,
          error: 'Responses are locked for this round.',
        };
      }
      const existing = individualResponses.find(
        (r) =>
          r.round === input.round &&
          r.learnerEmail.toLowerCase() === learnerProfile.email.toLowerCase()
      );
      if (existing) {
        return {
          ok: false,
          error: 'Your initial answer for this round is already recorded.',
        };
      }

      const record: IndividualRoundResponse = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `resp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        round: input.round,
        learnerName: learnerProfile.fullName,
        learnerEmail: learnerProfile.email.toLowerCase(),
        team: learnerProfile.team,
        track: learnerProfile.track,
        initialChoice: input.initialChoice.trim(),
        initialEvidence: input.initialEvidence.trim(),
        needToKnow: input.needToKnow?.trim() || undefined,
        submittedAt: new Date().toISOString(),
      };

      persistResponses([record, ...individualResponses]);
      return { ok: true };
    },
    [individualResponses, learnerProfile, persistResponses, sessionState.roundPhase]
  );

  const submitReflection = useCallback(
    (input: {
      round: RoundNumber;
      action: 'kept' | 'revised';
      callGoalChoice?: string;
      revisedChoice?: string;
      reflectionReason: string;
    }) => {
      if (!learnerProfile) {
        return { ok: false, error: 'Please complete learner onboarding first.' };
      }
      if (sessionState.roundPhase !== 'REVEALED') {
        return {
          ok: false,
          error: 'Reflection opens once the instructor reveals consequences.',
        };
      }
      const idx = individualResponses.findIndex(
        (r) =>
          r.round === input.round &&
          r.learnerEmail.toLowerCase() === learnerProfile.email.toLowerCase()
      );
      if (idx === -1) {
        return {
          ok: false,
          error: 'No initial response found for this round.',
        };
      }

      const next = [...individualResponses];
      next[idx] = {
        ...next[idx],
        callGoalChoice: input.callGoalChoice || next[idx].callGoalChoice,
        reflectionAction: input.action,
        revisedChoice:
          input.action === 'revised'
            ? input.revisedChoice?.trim() || next[idx].initialChoice
            : next[idx].initialChoice,
        reflectionReason: input.reflectionReason.trim(),
        reflectedAt: new Date().toISOString(),
      };
      persistResponses(next);
      return { ok: true };
    },
    [individualResponses, learnerProfile, persistResponses, sessionState.roundPhase]
  );

  const savePreRevealReflection = useCallback(
    (round: RoundNumber, text: string) => {
      if (!learnerProfile) return;
      const idx = individualResponses.findIndex(
        (r) =>
          r.round === round &&
          r.learnerEmail.toLowerCase() === learnerProfile.email.toLowerCase()
      );
      if (idx === -1) return;
      const next = [...individualResponses];
      next[idx] = {
        ...next[idx],
        preRevealChangeMind: text,
      };
      persistResponses(next);
    },
    [individualResponses, learnerProfile, persistResponses]
  );

  const revealInterviewQuestion = useCallback(
    (questionId: string) => {
      if (sessionState.revealedInterviewIds.includes(questionId)) return;
      persistSession({
        ...sessionState,
        revealedInterviewIds: [...sessionState.revealedInterviewIds, questionId],
      });
    },
    [persistSession, sessionState]
  );

  const saveTeamCommitment = useCallback(
    (team: TeamNumber, patch: Partial<TeamCommitment>) => {
      const current = teamCommitments[team] || { team, updatedAt: '' };
      persistTeams({
        ...teamCommitments,
        [team]: {
          ...current,
          ...patch,
          team,
          updatedAt: new Date().toISOString(),
        },
      });
    },
    [persistTeams, teamCommitments]
  );

  // Instructor Controls
  const openRound = useCallback(
    (round?: RoundNumber) => {
      persistSession({
        ...sessionState,
        currentRound: round ?? sessionState.currentRound,
        roundPhase: 'OPEN',
        showAnonymousSplit: false,
      });
    },
    [persistSession, sessionState]
  );

  const lockResponses = useCallback(() => {
    persistSession({
      ...sessionState,
      roundPhase: 'LOCKED',
      timerEndsAt: null,
    });
  }, [persistSession, sessionState]);

  const toggleAnonymousSplit = useCallback(
    (show: boolean) => {
      persistSession({
        ...sessionState,
        showAnonymousSplit: show,
      });
    },
    [persistSession, sessionState]
  );

  const revealConsequence = useCallback(() => {
    persistSession({
      ...sessionState,
      roundPhase: 'REVEALED',
      timerEndsAt: null,
    });
  }, [persistSession, sessionState]);

  const advanceToRound = useCallback(
    (nextRound: RoundNumber) => {
      persistSession({
        ...sessionState,
        currentRound: nextRound,
        roundPhase: 'OPEN',
        showAnonymousSplit: false,
        timerEndsAt: null,
      });
    },
    [persistSession, sessionState]
  );

  const startTimer = useCallback(
    (seconds = 300) => {
      persistSession({
        ...sessionState,
        timerEndsAt: new Date(Date.now() + seconds * 1000).toISOString(),
      });
    },
    [persistSession, sessionState]
  );

  const clearTimer = useCallback(() => {
    persistSession({
      ...sessionState,
      timerEndsAt: null,
    });
  }, [persistSession, sessionState]);

  const resetSimulation = useCallback(() => {
    persistSession(INITIAL_SIMULATION_STATE);
    persistResponses([]);
    persistTeams(EMPTY_TEAMS);
    persistVerdicts({});
  }, [persistResponses, persistSession, persistTeams, persistVerdicts]);

  const updateCriterionWeights = useCallback(
    (weights: Record<CertificationCriterionKey, number>) => {
      persistSession({
        ...sessionState,
        criterionWeights: weights,
      });
    },
    [persistSession, sessionState]
  );

  const setWeightsApproved = useCallback(
    (approved: boolean) => {
      persistSession({
        ...sessionState,
        weightsApproved: approved,
      });
    },
    [persistSession, sessionState]
  );

  const setDecisionVerdict = useCallback(
    (
      responseId: string,
      instructorNote: string,
      reasonableRetentionRewarded: boolean
    ) => {
      persistResponses(
        individualResponses.map((r) =>
          r.id === responseId
            ? { ...r, instructorNote, reasonableRetentionRewarded }
            : r
        )
      );
    },
    [individualResponses, persistResponses]
  );

  const setProjectVerdict = useCallback(
    (
      learnerEmail: string,
      criteria: Record<CertificationCriterionKey, VerdictStatus>,
      mentorSummary: string
    ) => {
      const key = learnerEmail.toLowerCase();
      persistVerdicts({
        ...projectVerdicts,
        [key]: {
          learnerEmail: key,
          criteria,
          mentorSummary,
          updatedAt: new Date().toISOString(),
        },
      });
    },
    [persistVerdicts, projectVerdicts]
  );

  const value = useMemo<WisprSimulationContextValue>(
    () => ({
      sessionState,
      individualResponses,
      teamCommitments,
      projectVerdicts,
      submitIndividualResponse,
      submitReflection,
      savePreRevealReflection,
      revealInterviewQuestion,
      saveTeamCommitment,
      openRound,
      lockResponses,
      toggleAnonymousSplit,
      revealConsequence,
      advanceToRound,
      startTimer,
      clearTimer,
      resetSimulation,
      updateCriterionWeights,
      setWeightsApproved,
      setDecisionVerdict,
      setProjectVerdict,
    }),
    [
      advanceToRound,
      clearTimer,
      individualResponses,
      lockResponses,
      openRound,
      projectVerdicts,
      resetSimulation,
      revealConsequence,
      revealInterviewQuestion,
      savePreRevealReflection,
      saveTeamCommitment,
      sessionState,
      setDecisionVerdict,
      setProjectVerdict,
      setWeightsApproved,
      startTimer,
      submitIndividualResponse,
      submitReflection,
      teamCommitments,
      toggleAnonymousSplit,
      updateCriterionWeights,
    ]
  );

  return (
    <WisprSimulationContext.Provider value={value}>
      {children}
    </WisprSimulationContext.Provider>
  );
};

export function useWisprSimulation(): WisprSimulationContextValue {
  const ctx = useContext(WisprSimulationContext);
  if (!ctx) {
    throw new Error(
      'useWisprSimulation must be used within a WisprSimulationProvider'
    );
  }
  return ctx;
}
