import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer } from '@react-three/drei';
import { Lock, LogIn, RefreshCw, ShieldAlert } from 'lucide-react';
import * as THREE from 'three';
import {
  isAivalyticsProdDomain,
  isSupabaseConfigured,
  resolveLmsPortalUrl,
  usesDirectLmsLogin,
} from './lib/supabaseClient';
import { buildSimPath, parseSimRoute } from './lib/simRouter';
import {
  getAuthSession,
  initLmsSession,
  isAuthenticatedAdmin,
  isLocalPasscodeLoginAvailable,
  LmsAuthProfile,
  signOutLmsSession,
  subscribeAuthSession,
  syncCookieSessionOnFocus,
} from './store/authSession';
import {
  CohortSharedState,
  getCohortState,
  isCohortPhaseUnlocked,
  subscribeCohortState,
} from './store/cohortSync';
import {
  clearRemoteSyncError,
  getRemoteSyncStatus,
  initRemotePersistence,
  RemoteSyncStatus,
  subscribeRemoteSyncStatus,
} from './store/remotePersistence';
import { useSimulationStore } from './store/useSimulationStore';
import { LmsLoginScreen } from './screens/LmsLoginScreen';
import { CompanyIntroScreen } from './screens/CompanyIntroScreen';
import { InstructorScreen } from './screens/InstructorScreen';
import { IsometricOffice } from './environment/IsometricOffice';
import { IsometricCamera } from './environment/IsometricCamera';
import { OfficeCharacters } from './characters/OfficeCharacters';
import { GameHud } from './components/GameHud';
import { NorthstarPhase1Overlay } from './components/NorthstarPhase1Overlay';
import { NorthstarPhase2Overlay } from './components/NorthstarPhase2Overlay';
import { NorthstarPhase3Overlay } from './components/NorthstarPhase3Overlay';
import { NorthstarPhase4Overlay } from './components/NorthstarPhase4Overlay';
import { NorthstarPhase5Overlay } from './components/NorthstarPhase5Overlay';
import { NorthstarPhase6Overlay } from './components/NorthstarPhase6Overlay';
import { NorthstarPhase7Overlay } from './components/NorthstarPhase7Overlay';
import { NorthstarPhase8Overlay } from './components/NorthstarPhase8Overlay';
import { PhaseGame } from './components/game/PhaseGame';
import { OpeningCrawl } from './screens/OpeningCrawl';
import { Phase1Intro } from './screens/Phase1Intro';
import { useNorthstarPhase1Store } from './store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from './store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from './store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from './store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from './store/useNorthstarPhase5Store';
import { useNorthstarPhase6Store } from './store/useNorthstarPhase6Store';
import { useNorthstarPhase7Store } from './store/useNorthstarPhase7Store';
import { useNorthstarPhase8Store } from './store/useNorthstarPhase8Store';

function getTimeOfDayLighting(simulatedTime: string) {
  const lower = simulatedTime.toLowerCase();
  const isPm = lower.includes('pm');
  const hourMatch = lower.match(/^(\d+)/);
  const rawHour = hourMatch ? parseInt(hourMatch[1], 10) : 9;
  const hour24 = isPm && rawHour !== 12 ? rawHour + 12 : !isPm && rawHour === 12 ? 0 : rawHour;

  if (hour24 >= 19) {
    // 8 PM: Illuminated skyline & warm interior lighting
    return {
      sky: '#1E293B',
      fog: '#1E293B',
      sunColor: '#FDE68A',
      sunIntensity: 0.75,
      sunPos: [-12, 16, 10] as [number, number, number],
      ambientIntensity: 0.65,
      hemiSky: '#64748B',
      hemiGround: '#D97706',
    };
  }
  if (hour24 >= 17) {
    // 6 PM: Golden-hour lighting
    return {
      sky: '#FDE68A',
      fog: '#FDE68A',
      sunColor: '#FDBA74',
      sunIntensity: 1.45,
      sunPos: [-16, 14, 10] as [number, number, number],
      ambientIntensity: 0.5,
      hemiSky: '#FEF3C7',
      hemiGround: '#C99E72',
    };
  }
  if (hour24 >= 15) {
    // 4 PM: Warm afternoon lighting
    return {
      sky: '#E0F2FE',
      fog: '#E0F2FE',
      sunColor: '#FED7AA',
      sunIntensity: 1.55,
      sunPos: [-10, 19, 12] as [number, number, number],
      ambientIntensity: 0.48,
      hemiSky: '#E0F2FE',
      hemiGround: '#C99E72',
    };
  }
  if (hour24 >= 11) {
    // 12 PM: Bright neutral daylight
    return {
      sky: '#DCE8F2',
      fog: '#DCE8F2',
      sunColor: '#FFFFFF',
      sunIntensity: 1.65,
      sunPos: [4, 24, 10] as [number, number, number],
      ambientIntensity: 0.5,
      hemiSky: '#E0F2FE',
      hemiGround: '#C99E72',
    };
  }
  // 9:30 AM default: Fresh morning sunlight
  return {
    sky: '#DCE8F2',
    fog: '#DCE8F2',
    sunColor: '#FFF7ED',
    sunIntensity: 1.55,
    sunPos: [15, 22, 11] as [number, number, number],
    ambientIntensity: 0.45,
    hemiSky: '#E0F2FE',
    hemiGround: '#C99E72',
  };
}

export const App: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const screen = useSimulationStore((s) => s.screen);
  const qualityPreset = useSimulationStore((s) => s.qualityPreset);
  const simulatedTime = useSimulationStore((s) => s.simulatedTime);
  const [workspaceOpenNonce, setWorkspaceOpenNonce] = useState(0);
  const [auth, setAuth] = useState<LmsAuthProfile>(() => getAuthSession());
  const [entered, setEntered] = useState(false);
  const [syncStatus, setSyncStatus] = useState<RemoteSyncStatus>(() => getRemoteSyncStatus());
  const [cohortState, setCohortState] = useState<CohortSharedState>(() => getCohortState());

  const p2Active = useNorthstarPhase2Store((s) => s.phase2Active);
  const p3Active = useNorthstarPhase3Store((s) => s.phase3Active);
  const p4Active = useNorthstarPhase4Store((s) => s.phase4Active);
  const p5Active = useNorthstarPhase5Store((s) => s.phase5Active);
  const p6Active = useNorthstarPhase6Store((s) => s.phase6Active);
  const p7Active = useNorthstarPhase7Store((s) => s.phase7Active);
  const p8Active = useNorthstarPhase8Store((s) => s.phase8Active);

  const [showInstructor, setShowInstructor] = useState(() => {
    if (typeof window === 'undefined') return false;
    const parsed = parseSimRoute(window.location.pathname, window.location.search);
    if (!parsed.instructor) {
      const storePatch: Partial<ReturnType<typeof useSimulationStore.getState>> = {};
      if (parsed.project) storePatch.activeProject = parsed.project;
      if (parsed.screen) storePatch.screen = parsed.screen;
      if (Object.keys(storePatch).length > 0) {
        useSimulationStore.setState(storePatch);
      }
    }
    return parsed.instructor;
  });
  const applyingPopstateRef = useRef(false);
  const hasCanonicalizedUrlRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseSimRoute(window.location.pathname, window.location.search);
      setShowInstructor(parsed.instructor);
      if (!parsed.instructor && (parsed.project || parsed.screen)) {
        const patch: Partial<ReturnType<typeof useSimulationStore.getState>> = {};
        if (parsed.project) patch.activeProject = parsed.project;
        if (parsed.screen) patch.screen = parsed.screen;
        useSimulationStore.setState(patch);
      }
    }

    const unsubPersistence = initRemotePersistence();
    const unsubAuth = subscribeAuthSession(setAuth);
    const unsubSync = subscribeRemoteSyncStatus(setSyncStatus);
    const unsubCohort = subscribeCohortState(setCohortState);

    void initLmsSession();

    const onPopState = () => {
      const parsed = parseSimRoute(window.location.pathname, window.location.search);
      applyingPopstateRef.current = true;
      setShowInstructor(parsed.instructor);
      if (!parsed.instructor) {
        const patch: Partial<ReturnType<typeof useSimulationStore.getState>> = {};
        if (parsed.project) patch.activeProject = parsed.project;
        if (parsed.screen) patch.screen = parsed.screen;
        if (Object.keys(patch).length > 0) {
          useSimulationStore.setState(patch);
        }
      }
    };

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void syncCookieSessionOnFocus();
      }
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      unsubPersistence();
      unsubAuth();
      unsubSync();
      unsubCohort();
    };
  }, []);

  const requireLmsSso = isSupabaseConfigured || isAivalyticsProdDomain();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      window.location.pathname.toLowerCase() === '/auth/callback' ||
      window.location.hash.includes('access_token') ||
      window.location.search.includes('token_handoff') ||
      window.location.search.includes('code=')
    ) {
      return;
    }
    if (
      requireLmsSso &&
      (auth.status === 'loading' ||
        auth.status === 'unauthenticated' ||
        (!showInstructor &&
          auth.status === 'authenticated' &&
          (syncStatus.phase === 'idle' || syncStatus.phase === 'hydrating')))
    ) {
      return;
    }
    const desired = buildSimPath(activeProject, screen, showInstructor);
    const wasPopstate = applyingPopstateRef.current;
    applyingPopstateRef.current = false;

    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (
      currentFull !== desired &&
      !window.location.search.includes('instructor') &&
      !window.location.search.includes('admin')
    ) {
      if (!hasCanonicalizedUrlRef.current || wasPopstate) {
        window.history.replaceState({}, document.title, desired);
      } else {
        window.history.pushState({}, document.title, desired);
      }
    }
    hasCanonicalizedUrlRef.current = true;
  }, [activeProject, screen, showInstructor, requireLmsSso, auth.status, syncStatus.phase]);

  const lighting = useMemo(() => getTimeOfDayLighting(simulatedTime), [simulatedTime]);

  const dpr: [number, number] | number =
    qualityPreset === 'performance' ? 1 : qualityPreset === 'balanced' ? [1, 1.5] : [1, 2];
  const shadowSize =
    qualityPreset === 'performance' ? 1024 : qualityPreset === 'balanced' ? 1536 : 2048;

  if (requireLmsSso && auth.status === 'loading') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-[#F5F7F6] text-[#064E3B]">
        <div className="w-8 h-8 rounded-full border-3 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
        <p className="text-xs font-semibold tracking-wide">
          Verifying AIvalytics LMS session...
        </p>
      </div>
    );
  }

  if (usesDirectLmsLogin() && auth.status === 'unauthenticated') {
    return <LmsLoginScreen notice={auth.error} />;
  }

  if (requireLmsSso && auth.status === 'unauthenticated') {
    const returnUrl =
      typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : '';
    const lmsLoginUrl = returnUrl
      ? `${resolveLmsPortalUrl()}/login?redirect=${returnUrl}`
      : `${resolveLmsPortalUrl()}/login`;
    return (
      <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#064E3B]/15 shadow-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#064E3B] text-[#FFD43B] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
                LMS Single Sign-On Required
              </p>
              <h1 className="text-lg font-bold text-[#064E3B]">
                Launch from AIvalytics LMS
              </h1>
            </div>
          </div>
          <p className="text-xs text-[#17211C]/75 leading-relaxed">
            {auth.error ||
              'Sign in through the AIvalytics LMS portal first so your cohort, progress, and character profile sync securely via your shared LMS session.'}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => void initLmsSession()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#064E3B]/20 text-xs font-semibold text-[#064E3B] hover:bg-[#F5F7F6] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Session
            </button>
            <a
              href={lmsLoginUrl}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#064E3B] text-[#FFD43B] text-xs font-bold hover:bg-[#0F766E] transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              Open LMS Sign In
            </a>
          </div>
        </div>
      </div>
    );
  }

  const openInstructorPanel = () => {
    if (!isAuthenticatedAdmin(auth) && !isLocalPasscodeLoginAvailable()) return;
    setShowInstructor(true);
  };

  const exitInstructor = () => {
    const latest = useSimulationStore.getState();
    setShowInstructor(false);
    if (typeof window !== 'undefined') {
      const cleanPath = buildSimPath(latest.activeProject, latest.screen, false);
      window.history.pushState({}, document.title, cleanPath);
    }
  };

  if (showInstructor) {
    if (!isAuthenticatedAdmin(auth) && !isLocalPasscodeLoginAvailable()) {
      return (
        <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-red-200 shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-red-900">
                  Instructor Access Denied
                </h1>
                <p className="text-xs text-[#17211C]/70">
                  Only authenticated LMS accounts with the ADMIN role can open Instructor Control Room.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={exitInstructor}
              className="w-full py-2 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
            >
              Return to Simulation
            </button>
          </div>
        </div>
      );
    }
    return <InstructorScreen onExit={exitInstructor} />;
  }

  if (requireLmsSso && auth.status === 'authenticated' && (syncStatus.phase === 'idle' || syncStatus.phase === 'hydrating')) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-[#F5F7F6] text-[#064E3B]">
        <div className="w-8 h-8 rounded-full border-3 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
        <p className="text-xs font-semibold tracking-wide">
          Loading {auth.fullName ? `${auth.fullName}’s` : 'your'} isolated simulation workspace...
        </p>
      </div>
    );
  }

  if (requireLmsSso && auth.status === 'authenticated' && syncStatus.phase === 'error' && !syncStatus.runId) {
    return (
      <div className="w-full h-full bg-[#F5F7F6] text-[#17211C] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-200 shadow-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-red-700 font-bold">
                LMS Profile Verification Failed
              </p>
              <h1 className="text-lg font-bold text-red-950">
                Could Not Isolate User Session
              </h1>
            </div>
          </div>
          <p className="text-xs text-[#17211C]/75 leading-relaxed">
            {syncStatus.error || 'Unable to load your personal simulation run from Supabase.'}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => void signOutLmsSession()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={() => void initLmsSession()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#064E3B] text-[#FFD43B] text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Load
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'intro') {
    if (activeProject !== 'northstar') return <CompanyIntroScreen onOpenAdmin={openInstructorPanel} />;
    return entered ? <Phase1Intro onOpenAdmin={openInstructorPanel} /> : <OpeningCrawl onEnter={() => setEntered(true)} />;
  }

  const effectiveNorthstarPhase = p8Active
    ? 8
    : p7Active
      ? 7
      : p6Active
        ? 6
        : p5Active
          ? 5
          : p4Active
            ? 4
            : p3Active
              ? 3
              : p2Active
                ? 2
                : 1;
  const isNorthstarPhaseLocked =
    activeProject === 'northstar' &&
    !isAuthenticatedAdmin(auth) &&
    cohortState.phaseLockEnabled &&
    effectiveNorthstarPhase > cohortState.unlockedPhase;

  return (
    <div className="relative w-full h-full bg-[#DCE8F2]">
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-[#DCE8F2] text-[#064E3B]">
            <div className="w-8 h-8 rounded-full border-3 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
            <p className="text-xs font-semibold tracking-wide">Loading 3D Office...</p>
          </div>
        }
      >
        <Canvas
          shadows
          dpr={dpr}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          camera={{ position: [10.2, 10.5, 11.2], fov: 36, near: 0.1, far: 140 }}
          className="w-full h-full"
        >
          <color attach="background" args={[lighting.sky]} />
          <fog attach="fog" args={[lighting.fog, 28, 56]} />
          <ambientLight intensity={lighting.ambientIntensity} color="#FFFBEB" />
          <hemisphereLight args={[lighting.hemiSky, lighting.hemiGround, 0.65]} />
          <directionalLight
            position={lighting.sunPos}
            intensity={lighting.sunIntensity}
            color={lighting.sunColor}
            castShadow
            shadow-mapSize-width={shadowSize}
            shadow-mapSize-height={shadowSize}
            shadow-bias={-0.0004}
            shadow-camera-left={-16}
            shadow-camera-right={16}
            shadow-camera-top={16}
            shadow-camera-bottom={-16}
          />
          <Environment resolution={qualityPreset === 'performance' ? 64 : 128}>
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#FFFBEB"
              position={[0, 10, -5]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[18, 12, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#E0F2FE"
              position={[-12, 4, 0]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[14, 6, 1]}
            />
          </Environment>
          <Suspense
            fallback={
              <Html center>
                <div className="px-4 py-2.5 rounded-xl bg-white/95 border border-[#064E3B]/15 shadow-md flex items-center gap-2.5 text-xs font-semibold text-[#064E3B] whitespace-nowrap">
                  <div className="w-4 h-4 rounded-full border-2 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
                  Loading 3D Office...
                </div>
              </Html>
            }
          >
            <IsometricOffice
              onOpenWorkspace={() => {
                if (useSimulationStore.getState().activeProject === 'northstar') {
                  const p5 = useNorthstarPhase5Store.getState();
                  const p6 = useNorthstarPhase6Store.getState();
                  const p7 = useNorthstarPhase7Store.getState();
                  const p8 = useNorthstarPhase8Store.getState();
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
                    useSimulationStore.setState({
                      lastConsequence: `Waiting for your instructor to unlock Phase ${targetPhase}.`,
                    });
                    return;
                  }
                  if (p8.phase8Active) {
                    p8.openDrawer(p8.scene >= 9 ? 'final_completion' : 'exec_presentation');
                  } else if (p7.phase7Active) {
                    p7.openDrawer(p7.scene >= 9 ? 'optimization_scorecard' : 'backlog_rice');
                  } else if (p6.phase6Active) {
                    p6.openDrawer(p6.scene >= 8 ? 'pilot_scorecard' : 'deploy_strategy');
                  } else if (p5.phase5Active) {
                    p5.openDrawer(p5.scene >= 10 ? 'uat_demo' : p5.scene === 8 ? 'testing_lab' : 'intake_build');
                  } else if (p4.phase4Active) {
                    p4.openDrawer(
                      p4.scene === 6
                        ? 'wbs_builder'
                        : p4.scene >= 8
                          ? 'risk_plan_builder'
                          : 'risk_plan_builder'
                    );
                  } else if (p3.phase3Active) {
                    p3.openDrawer(
                      p3.scene === 3
                        ? 'opportunity_matrix'
                        : p3.scene === 7 || p3.scene === 8
                          ? 'feasibility_report'
                          : 'feasibility_report'
                    );
                  } else if (p2.phase2Active) {
                    p2.openDrawer(
                      p2.scene === 4
                        ? 'problem_statement'
                        : p2.scene === 5
                          ? 'goals_scope_metrics'
                          : 'charter_builder'
                    );
                  } else {
                    useNorthstarPhase1Store.getState().openDrawer('pm_workstation');
                  }
                } else {
                  setWorkspaceOpenNonce((n) => n + 1);
                }
              }}
            />
            <OfficeCharacters />
            {qualityPreset !== 'performance' && (
              <ContactShadows
                position={[0, 0.005, 0]}
                opacity={0.34}
                scale={28}
                blur={1.8}
                far={4}
                frames={1}
                resolution={qualityPreset === 'high' ? 512 : 256}
              />
            )}
            <IsometricCamera />
          </Suspense>
        </Canvas>
      </Suspense>
      <GameHud workspaceOpenNonce={workspaceOpenNonce} onOpenAdmin={openInstructorPanel} />
      {syncStatus.phaseLockedError && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-md bg-red-600 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-3 text-xs font-semibold">
          <Lock className="w-4 h-4 shrink-0" />
          <span className="flex-1">{syncStatus.phaseLockedError}</span>
          <button
            type="button"
            onClick={clearRemoteSyncError}
            className="underline text-white/90 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
      {isNorthstarPhaseLocked ? (
        <div className="fixed inset-x-0 bottom-20 z-30 flex justify-center px-4 pointer-events-none">
          <div className="pointer-events-auto max-w-md bg-amber-50 border border-amber-300 text-amber-950 px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs">
            <Lock className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="flex-1">
              <p className="font-bold">Waiting for your instructor</p>
              <p className="text-[11px] text-amber-900/80">
                Phase {effectiveNorthstarPhase} is currently locked for{' '}
                {auth.cohort || 'your cohort'} (unlocked up to Phase {cohortState.unlockedPhase}).
              </p>
            </div>
            {effectiveNorthstarPhase > 1 && (
              <button
                type="button"
                onClick={() => {
                  clearRemoteSyncError();
                  if (p8Active) useNorthstarPhase8Store.getState().exitToPhase7();
                  else if (p7Active) useNorthstarPhase7Store.getState().exitToPhase6();
                  else if (p6Active) useNorthstarPhase6Store.getState().exitToPhase5();
                  else if (p5Active) useNorthstarPhase5Store.getState().exitToPhase4();
                  else if (p4Active) useNorthstarPhase4Store.getState().exitToPhase3();
                  else if (p3Active) useNorthstarPhase3Store.getState().exitToPhase2();
                  else if (p2Active) useNorthstarPhase2Store.getState().exitToPhase1();
                }}
                className="px-2.5 py-1.5 rounded-lg bg-amber-200/80 hover:bg-amber-300 text-amber-950 font-bold text-[11px] shrink-0 cursor-pointer"
              >
                Back to Phase {effectiveNorthstarPhase - 1}
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <NorthstarPhase1Overlay />
          <NorthstarPhase2Overlay />
          <NorthstarPhase3Overlay />
          <NorthstarPhase4Overlay />
          <NorthstarPhase5Overlay />
          <NorthstarPhase6Overlay />
          <NorthstarPhase7Overlay />
          <NorthstarPhase8Overlay />
          <PhaseGame />
        </>
      )}
    </div>
  );
};

export default App;
