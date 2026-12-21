import React, { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationStore } from './store/useSimulationStore';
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
  const screen = useSimulationStore((s) => s.screen);
  const qualityPreset = useSimulationStore((s) => s.qualityPreset);
  const simulatedTime = useSimulationStore((s) => s.simulatedTime);
  const [workspaceOpenNonce, setWorkspaceOpenNonce] = useState(0);
  const [showInstructor, setShowInstructor] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('instructor') === '1' || params.get('admin') === '1';
  });

  const lighting = useMemo(() => getTimeOfDayLighting(simulatedTime), [simulatedTime]);

  const dpr: [number, number] | number =
    qualityPreset === 'performance' ? 1 : qualityPreset === 'balanced' ? [1, 1.5] : [1, 2];
  const shadowSize =
    qualityPreset === 'performance' ? 1024 : qualityPreset === 'balanced' ? 1536 : 2048;

  if (showInstructor) {
    return <InstructorScreen onExit={() => setShowInstructor(false)} />;
  }

  if (screen === 'intro') {
    return <CompanyIntroScreen onOpenAdmin={() => setShowInstructor(true)} />;
  }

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
      <GameHud workspaceOpenNonce={workspaceOpenNonce} />
      <NorthstarPhase1Overlay />
      <NorthstarPhase2Overlay />
      <NorthstarPhase3Overlay />
      <NorthstarPhase4Overlay />
      <NorthstarPhase5Overlay />
      <NorthstarPhase6Overlay />
      <NorthstarPhase7Overlay />
      <NorthstarPhase8Overlay />
    </div>
  );
};

export default App;
