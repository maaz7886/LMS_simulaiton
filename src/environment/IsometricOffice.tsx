import React, { useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationStore } from '../store/useSimulationStore';
import { playerPositionRef } from '../store/playerPositionRef';
import {
  createDaytimeSkyscraperTexture,
  createLightOakWoodMaps,
  createNorthstarLogoBoardTexture,
  createScreenTexture,
  createWisprLogoBoardTexture,
} from './officeTextures';
import {
  BookshelfUnit,
  BotanicalPlant,
  ErgonomicChair,
  WhiteboardStand,
  WorkstationDesk,
} from '../furniture/OfficeFurniture';

const GlassPartition: React.FC<{
  position: [number, number, number];
  length: number;
  height?: number;
  rotationY?: number;
  autoFade?: boolean;
}> = ({ position, length, height = 2.9, rotationY = 0, autoFade = false }) => {
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame(() => {
    if (!autoFade || !matRef.current) return;
    // Fade partition slightly when learner is behind it (in CEO cabin or meeting room)
    const behind = playerPositionRef.z < position[2] + 0.4;
    const targetOpacity = behind ? 0.1 : 0.24;
    matRef.current.opacity = THREE.MathUtils.lerp(
      matRef.current.opacity,
      targetOpacity,
      0.1
    );
  });

  const mullions = Math.max(2, Math.round(length / 2.6));
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[length, height, 0.04]} />
        <meshPhysicalMaterial
          ref={matRef}
          color="#E0F2FE"
          transparent
          opacity={0.24}
          roughness={0.08}
          metalness={0.05}
        />
      </mesh>
      {/* Thin brushed aluminium top/bottom rail */}
      <mesh position={[0, height, 0]}>
        <boxGeometry args={[length, 0.045, 0.06]} />
        <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[length, 0.045, 0.06]} />
        <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
      </mesh>
      {Array.from({ length: mullions + 1 }).map((_, i) => {
        const x = -length / 2 + (i * length) / mullions;
        return (
          <mesh key={i} position={[x, height / 2, 0]}>
            <boxGeometry args={[0.035, height, 0.055]} />
            <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
          </mesh>
        );
      })}
    </group>
  );
};

const ResearchAgentAssistant: React.FC<{ active: boolean }> = ({ active }) => {
  const orbRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (orbRef.current) {
      orbRef.current.position.y = 1.42 + Math.sin(t * 2.1) * 0.09;
      orbRef.current.rotation.y = t * 0.9;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.2;
    }
  });

  if (!active) return null;

  return (
    <group position={[8.6, 0, 5.2]}>
      <mesh ref={orbRef} castShadow>
        <octahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial
          color="#FFD43B"
          emissive="#10B981"
          emissiveIntensity={0.65}
          roughness={0.25}
          metalness={0.4}
        />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.02, 12, 32]} />
        <meshStandardMaterial
          color="#0F766E"
          emissive="#34D399"
          emissiveIntensity={0.45}
        />
      </mesh>
      <Html position={[0, 2.05, 0]} center distanceFactor={15} zIndexRange={[10, 0]}>
        <div className="px-2 py-0.5 rounded-full bg-[#064E3B] text-[#FFD43B] text-[10px] font-semibold whitespace-nowrap shadow border border-[#FFD43B]/35">
          AI Triage Agent · Ready
        </div>
      </Html>
    </group>
  );
};

export const IsometricOffice: React.FC<{ onOpenWorkspace?: () => void }> = ({
  onOpenWorkspace,
}) => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const walkToPoint = useSimulationStore((s) => s.walkToPoint);
  const playerPath = useSimulationStore((s) => s.playerPath);
  const agentSpawned = useSimulationStore((s) => s.agentSpawned);
  const simulatedTime = useSimulationStore((s) => s.simulatedTime);
  const activeDialogueNodeId = useSimulationStore((s) => s.activeDialogueNodeId);
  const [hoverPoint, setHoverPoint] = useState<[number, number, number] | null>(
    null
  );

  const woodMaps = useMemo(() => createLightOakWoodMaps(), []);
  const skyTexLight = useMemo(
    () => createDaytimeSkyscraperTexture('#94A3B8'),
    []
  );
  const skyTexSoft = useMemo(
    () => createDaytimeSkyscraperTexture('#B0C4D8'),
    []
  );
  const presentationScreen = useMemo(
    () => createScreenTexture('presentation'),
    []
  );
  const wisprLogoBoard = useMemo(
    () =>
      activeProject === 'northstar'
        ? createNorthstarLogoBoardTexture()
        : createWisprLogoBoardTexture(),
    [activeProject]
  );

  const isNight = simulatedTime.includes('8:00 PM');

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    walkToPoint([e.point.x, 0, e.point.z]);
  };

  const targetMarker =
    playerPath.length > 0 ? playerPath[playerPath.length - 1] : null;

  return (
    <group>
      {/* Distant Daytime Metropolitan Skyline (Soft Blue-Grey Atmospheric Perspective) */}
      <group position={[0, -3.5, -23]}>
        {[
          [-22, 6, -4, 4.5, 16, 4, true],
          [-16, 9, -2, 4.8, 22, 4.2, false],
          [-10, 5.5, -5, 4.2, 15, 3.8, true],
          [-4, 10.5, -3, 5.0, 25, 4.5, false],
          [3, 7.5, -6, 4.4, 19, 4.0, true],
          [9, 11, -2, 5.2, 26, 4.4, false],
          [16, 6.5, -4, 4.5, 17, 4.0, true],
          [22, 8.5, -3, 4.8, 21, 4.2, false],
        ].map(([x, y, z, w, h, d, soft], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]}>
            <boxGeometry args={[w as number, h as number, d as number]} />
            <meshStandardMaterial
              map={soft ? skyTexSoft : skyTexLight}
              emissive={isNight ? '#FEF3C7' : '#000000'}
              emissiveIntensity={isNight ? 0.18 : 0}
              roughness={0.5}
              metalness={0.15}
            />
          </mesh>
        ))}
      </group>

      {/* Architectural Diorama Base Slab */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[24.4, 0.42, 18.4]} />
        <meshStandardMaterial color="#1E293B" roughness={0.65} />
      </mesh>

      {/* Light Oak Hardwood Plank Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.001, 0]}
        receiveShadow
        onClick={handleFloorClick}
        onPointerMove={(e) => setHoverPoint([e.point.x, 0.02, e.point.z])}
        onPointerOut={() => setHoverPoint(null)}
      >
        <planeGeometry args={[24, 18]} />
        <meshStandardMaterial
          map={woodMaps.map}
          bumpMap={woodMaps.bumpMap}
          bumpScale={0.012}
          roughness={0.55}
          metalness={0.04}
        />
      </mesh>

      {/* Department Rugs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8.5, 0.01, -6.2]} receiveShadow>
        <planeGeometry args={[5.4, 4.4]} />
        <meshStandardMaterial color="#064E3B" roughness={0.94} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -5.9]} receiveShadow>
        <planeGeometry args={[6.4, 4.4]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.94} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.8, 0.01, 6.6]} receiveShadow>
        <planeGeometry args={[5.6, 3.8]} />
        <meshStandardMaterial color="#0F766E" roughness={0.94} />
      </mesh>

      {/* Floor-to-Ceiling Perimeter Glass Windows with Thin Mullions */}
      <GlassPartition position={[0, 0, -9]} length={24} height={3.8} />
      <GlassPartition
        position={[-12, 0, 0]}
        length={18}
        height={3.8}
        rotationY={Math.PI / 2}
      />

      {/* Interior Glass Partitions (Auto-fade when learner walks behind) */}
      <GlassPartition
        position={[-4.9, 0, -6.0]}
        length={5.2}
        height={2.8}
        rotationY={Math.PI / 2}
        autoFade
      />
      <GlassPartition
        position={[-10.1, 0, -3.4]}
        length={3.4}
        height={2.8}
        autoFade
      />
      <GlassPartition
        position={[4.6, 0, -6.0]}
        length={5.2}
        height={2.8}
        rotationY={Math.PI / 2}
        autoFade
      />

      {/* CEO CABIN */}
      <mesh position={[-8.6, 2.35, -8.86]} castShadow>
        <boxGeometry args={[2.9, 1.08, 0.08]} />
        <meshStandardMaterial
          map={wisprLogoBoard}
          emissiveMap={wisprLogoBoard}
          emissive="#FFFFFF"
          emissiveIntensity={0.22}
          roughness={0.35}
        />
      </mesh>
      <WorkstationDesk
        position={[-8.6, 0, -6.3]}
        rotationY={Math.PI}
        woodColor="#5C3A21"
        screenTheme="presentation"
        dualMonitor
        hasLamp
      />
      <ErgonomicChair position={[-9.3, 0, -4.8]} rotationY={Math.PI * 0.85} seatColor="#064E3B" />
      <ErgonomicChair position={[-7.9, 0, -4.8]} rotationY={-Math.PI * 0.85} seatColor="#064E3B" />
      <BookshelfUnit position={[-11.3, 0, -6.5]} rotationY={Math.PI / 2} />

      {/* MEETING ROOM (6 Ergonomic Chairs + Wall Display + Whiteboard) */}
      <group position={[0, 0, -5.9]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.7, 0.07, 1.65]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
        </mesh>
        {[-1.15, 0, 1.15].map((cx) => (
          <React.Fragment key={cx}>
            <ErgonomicChair position={[cx, 0, -1.05]} rotationY={0} />
            <ErgonomicChair position={[cx, 0, 1.05]} rotationY={Math.PI} />
          </React.Fragment>
        ))}
        <mesh position={[0, 1.9, -2.85]} castShadow>
          <boxGeometry args={[3.5, 1.7, 0.07]} />
          <meshStandardMaterial
            map={presentationScreen}
            emissiveMap={presentationScreen}
            emissive="#FFFFFF"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>

      {/* PRESENTATION ROOM */}
      <mesh position={[8.5, 2.35, -8.86]} castShadow>
        <boxGeometry args={[2.9, 1.08, 0.08]} />
        <meshStandardMaterial
          map={wisprLogoBoard}
          emissiveMap={wisprLogoBoard}
          emissive="#FFFFFF"
          emissiveIntensity={0.22}
          roughness={0.35}
        />
      </mesh>
      <WorkstationDesk
        position={[8.5, 0, -6.4]}
        rotationY={activeProject === 'northstar' ? Math.PI : 0}
        woodColor="#334155"
        screenTheme="presentation"
        hasLamp
      />
      <WhiteboardStand position={[10.8, 0, -5.5]} rotationY={-Math.PI / 3} />

      {/* SALES DEPARTMENT (Priya's cluttered -> clean transformation) */}
      <WorkstationDesk
        position={[-8.8, 0, 1.0]}
        rotationY={-Math.PI / 2}
        screenTheme={agentSpawned ? 'crm_clean' : 'crm_cluttered'}
        dualMonitor
        hasPaperStack={!agentSpawned}
        hasHeadset
      />
      <WorkstationDesk
        position={[-8.8, 0, 3.5]}
        rotationY={-Math.PI / 2}
        screenTheme="crm_clean"
      />
      <WhiteboardStand position={[-11.2, 0, 2.2]} rotationY={Math.PI / 2} />

      {/* LEARNER PM CABIN (Click desk/pill to open workspace) & PRODUCT (Riya) */}
      <GlassPartition position={[-4.2, 0, 0.4]} length={3.2} height={2.8} rotationY={Math.PI / 2} autoFade />
      <GlassPartition position={[-0.4, 0, 0.4]} length={3.2} height={2.8} rotationY={Math.PI / 2} autoFade />
      <GlassPartition position={[-2.3, 0, -1.2]} length={3.8} height={2.8} autoFade />
      <GlassPartition position={[-3.75, 0, 2.0]} length={0.9} height={2.8} autoFade />
      <GlassPartition position={[-0.85, 0, 2.0]} length={0.9} height={2.8} autoFade />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.3, 0.01, 0.45]} receiveShadow>
        <planeGeometry args={[2.7, 2.1]} />
        <meshStandardMaterial color="#064E3B" transparent opacity={0.18} roughness={0.94} />
      </mesh>
      <WorkstationDesk
        position={[-2.3, 0, 0.2]}
        rotationY={Math.PI}
        woodColor="#064E3B"
        screenTheme="presentation"
        dualMonitor
        hasLamp
        onClick={onOpenWorkspace}
      />
      <ErgonomicChair position={[-1.15, 0, 1.15]} rotationY={-Math.PI * 0.8} seatColor="#064E3B" />
      <BotanicalPlant position={[-3.75, 0, -0.75]} scale={0.85} />
      {!activeDialogueNodeId && (
        <Html position={[-2.3, 2.0, 0.2]} center distanceFactor={15} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenWorkspace?.();
            }}
            className="px-2.5 py-1 rounded-full bg-[#064E3B] hover:bg-[#0F766E] text-white text-[10px] font-semibold whitespace-nowrap shadow-md border border-emerald-300/40 cursor-pointer transition-colors"
          >
            Your PM Desk · Build V1 / V2 / V3
          </button>
        </Html>
      )}
      <WorkstationDesk
        position={[2.3, 0, 0.2]}
        rotationY={Math.PI}
        woodColor="#4C1D95"
        screenTheme="design"
        dualMonitor
      />
      <WhiteboardStand position={[4.2, 0, 0.2]} rotationY={-Math.PI / 4} />

      {/* ENGINEERING (Arjun) & AI WORKSPACE (Karan) */}
      <WorkstationDesk
        position={[8.8, 0, 1.0]}
        rotationY={-Math.PI / 2}
        screenTheme="code"
        dualMonitor
        hasHeadset
      />
      <WorkstationDesk
        position={[8.9, 0, 5.3]}
        rotationY={-Math.PI / 2}
        woodColor="#1E293B"
        screenTheme="code"
        dualMonitor
        hasHeadset
      />

      {/* SECURITY DESK (Neha) */}
      <WorkstationDesk
        position={[0.1, 0, 7.0]}
        rotationY={0}
        woodColor="#064E3B"
        screenTheme="security"
      />

      {/* COFFEE & RELAXATION AREA (Espresso Bar + Green Sofa + Round Table) */}
      <group position={[-8.6, 0, 7.0]}>
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 1.0, 1.0]} />
          <meshStandardMaterial color="#5C3A21" roughness={0.5} />
        </mesh>
        <mesh position={[-0.5, 1.2, 0]} castShadow>
          <boxGeometry args={[0.48, 0.45, 0.45]} />
          <meshStandardMaterial color="#1F2937" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
      <group position={[-5.6, 0, 7.2]}>
        <mesh position={[0, 0.24, 0.6]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.46, 0.75]} />
          <meshStandardMaterial color="#065F46" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.54, 0.92]} castShadow>
          <boxGeometry args={[2.0, 0.5, 0.16]} />
          <meshStandardMaterial color="#065F46" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.22, -0.35]} castShadow receiveShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.4, 20]} />
          <meshStandardMaterial color="#8B5E3C" roughness={0.45} />
        </mesh>
      </group>

      {/* Botanical Plants */}
      <BotanicalPlant position={[-11.1, 0, -8.1]} scale={1.2} />
      <BotanicalPlant position={[11.1, 0, -8.1]} scale={1.15} />
      <BotanicalPlant position={[-3.6, 0, 7.8]} scale={0.95} />
      <BotanicalPlant position={[4.5, 0, 7.8]} scale={1.05} />
      <BotanicalPlant position={[0, 0, 2.5]} scale={0.9} />

      {/* Research Agent Assistant */}
      <ResearchAgentAssistant active={agentSpawned} />

      {/* Floor Walk Indicators */}
      {hoverPoint && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={hoverPoint}>
          <ringGeometry args={[0.2, 0.28, 24]} />
          <meshBasicMaterial color="#0F766E" transparent opacity={0.45} />
        </mesh>
      )}
      {targetMarker && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[targetMarker[0], 0.03, targetMarker[2]]}
        >
          <ringGeometry args={[0.24, 0.36, 24]} />
          <meshBasicMaterial color="#FFD43B" />
        </mesh>
      )}
    </group>
  );
};
