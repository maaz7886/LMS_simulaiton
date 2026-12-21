import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createScreenTexture, ScreenTheme } from '../environment/officeTextures';

function createRoundedSlabGeometry(w: number, d: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  shape.moveTo(-hw, -d / 2);
  shape.lineTo(hw, -d / 2);
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd);
  shape.lineTo(w / 2, hd);
  shape.quadraticCurveTo(w / 2, d / 2, hw, d / 2);
  shape.lineTo(-hw, d / 2);
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd);
  shape.lineTo(-w / 2, -hd);
  shape.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

export const ErgonomicChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  seatColor?: string;
}> = ({ position, rotationY = 0, seatColor = '#1E293B' }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* 5-star caster base */}
    <mesh position={[0, 0.05, 0]} castShadow>
      <cylinderGeometry args={[0.26, 0.28, 0.04, 12]} />
      <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
    </mesh>
    {/* Pneumatic stem */}
    <mesh position={[0, 0.24, 0]} castShadow>
      <cylinderGeometry args={[0.035, 0.04, 0.36, 10]} />
      <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.3} />
    </mesh>
    {/* Contoured seat cushion */}
    <mesh position={[0, 0.44, 0]} castShadow>
      <boxGeometry args={[0.48, 0.07, 0.46]} />
      <meshStandardMaterial color={seatColor} roughness={0.75} />
    </mesh>
    {/* Backrest spine + curved mesh back */}
    <mesh position={[0, 0.74, 0.22]} castShadow>
      <boxGeometry args={[0.44, 0.54, 0.05]} />
      <meshStandardMaterial color={seatColor} roughness={0.75} />
    </mesh>
    {/* Armrests */}
    {[-0.25, 0.25].map((ax, i) => (
      <mesh key={i} position={[ax, 0.59, 0.02]} castShadow>
        <boxGeometry args={[0.05, 0.04, 0.28]} />
        <meshStandardMaterial color="#111827" roughness={0.4} />
      </mesh>
    ))}
  </group>
);

export const WorkstationDesk: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  woodColor?: string;
  screenTheme?: ScreenTheme;
  dualMonitor?: boolean;
  hasLamp?: boolean;
  hasPaperStack?: boolean;
  hasHeadset?: boolean;
  onClick?: () => void;
}> = ({
  position,
  rotationY = 0,
  woodColor = '#8B5E3C',
  screenTheme = 'crm_clean',
  dualMonitor = false,
  hasLamp = false,
  hasPaperStack = false,
  hasHeadset = false,
  onClick,
}) => {
  const topGeo = useMemo(() => createRoundedSlabGeometry(2.1, 1.0, 0.05, 0.08), []);
  const screenTex = useMemo(() => createScreenTexture(screenTheme), [screenTheme]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Rounded Bevelled Tabletop */}
      <mesh geometry={topGeo} position={[0, 0.75, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={woodColor} roughness={0.42} metalness={0.05} />
      </mesh>

      {/* Brushed Steel Legs */}
      {[
        [-0.9, 0.36, -0.4],
        [0.9, 0.36, -0.4],
        [-0.9, 0.36, 0.4],
        [0.9, 0.36, 0.4],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.028, 0.024, 0.72, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.28} />
        </mesh>
      ))}

      {/* Primary Monitor */}
      <group position={[dualMonitor ? -0.34 : 0, 1.04, -0.24]}>
        <mesh castShadow>
          <boxGeometry args={[0.78, 0.46, 0.035]} />
          <meshStandardMaterial color="#0F172A" roughness={0.25} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.72, 0.4]} />
          <meshStandardMaterial
            map={screenTex}
            emissiveMap={screenTex}
            emissive="#FFFFFF"
            emissiveIntensity={0.38}
          />
        </mesh>
        <mesh position={[0, -0.25, -0.02]}>
          <boxGeometry args={[0.06, 0.16, 0.04]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
      </group>

      {dualMonitor && (
        <group position={[0.46, 1.04, -0.18]} rotation={[0, -0.26, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.74, 0.44, 0.035]} />
            <meshStandardMaterial color="#0F172A" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.68, 0.38]} />
            <meshStandardMaterial
              map={screenTex}
              emissiveMap={screenTex}
              emissive="#FFFFFF"
              emissiveIntensity={0.32}
            />
          </mesh>
        </group>
      )}

      {/* Keyboard, Mouse, Notebook, Mug */}
      <mesh position={[0, 0.76, 0.12]} castShadow>
        <boxGeometry args={[0.42, 0.018, 0.14]} />
        <meshStandardMaterial color="#1E293B" roughness={0.4} />
      </mesh>
      <mesh position={[0.31, 0.76, 0.12]} castShadow>
        <boxGeometry args={[0.065, 0.018, 0.1]} />
        <meshStandardMaterial color="#334155" roughness={0.4} />
      </mesh>
      <mesh position={[-0.64, 0.81, 0.18]} castShadow>
        <cylinderGeometry args={[0.045, 0.038, 0.1, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
      </mesh>

      {/* Printed research stack & sticky notes (for Priya / busy desks) */}
      {hasPaperStack && (
        <group position={[-0.68, 0.77, -0.15]} rotation={[0, 0.18, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.045, 0.32]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
          </mesh>
          <mesh position={[0.03, 0.03, 0.02]} rotation={[0, -0.25, 0]}>
            <boxGeometry args={[0.24, 0.02, 0.3]} />
            <meshStandardMaterial color="#FEF08A" roughness={0.8} />
          </mesh>
        </group>
      )}

      {hasHeadset && (
        <mesh position={[0.66, 0.79, 0.16]} rotation={[Math.PI / 2, 0, 0.4]}>
          <torusGeometry args={[0.08, 0.018, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#111827" roughness={0.4} />
        </mesh>
      )}

      {hasLamp && (
        <group position={[0.8, 0.76, -0.2]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.026, 0.44, 10]} />
            <meshStandardMaterial color="#17211C" metalness={0.6} />
          </mesh>
          <mesh position={[-0.07, 0.44, 0.04]} rotation={[0.3, 0, 0.3]}>
            <coneGeometry args={[0.11, 0.15, 14]} />
            <meshStandardMaterial color="#FFD43B" emissive="#F59E0B" emissiveIntensity={0.3} />
          </mesh>
        </group>
      )}

      <ErgonomicChair position={[0, 0, 0.68]} />
    </group>
  );
};

export const BookshelfUnit: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.6, 1.8, 0.42]} />
      <meshStandardMaterial color="#5C3A21" roughness={0.55} />
    </mesh>
    {/* Shelves & colourful books */}
    {[0.45, 0.95, 1.45].map((sy, r) => (
      <group key={r} position={[0, sy, 0.04]}>
        {[-0.5, -0.28, -0.05, 0.22, 0.45].map((bx, c) => (
          <mesh key={c} position={[bx, 0, 0]} castShadow>
            <boxGeometry args={[0.12, 0.28 + ((c + r) % 2) * 0.05, 0.28]} />
            <meshStandardMaterial
              color={['#064E3B', '#FFD43B', '#0F766E', '#E2E8F0', '#991B1B'][(c + r) % 5]}
              roughness={0.65}
            />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

export const WhiteboardStand: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 1.25, 0]} castShadow>
      <boxGeometry args={[1.5, 0.95, 0.06]} />
      <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
    </mesh>
    {/* Sticky notes on whiteboard */}
    {[
      [-0.45, 1.45, '#FEF08A'],
      [-0.18, 1.45, '#A7F3D0'],
      [0.12, 1.42, '#BAE6FD'],
      [-0.42, 1.15, '#FDE68A'],
    ].map(([sx, sy, col], i) => (
      <mesh key={i} position={[sx as number, sy as number, 0.035]}>
        <planeGeometry args={[0.18, 0.16]} />
        <meshStandardMaterial color={col as string} />
      </mesh>
    ))}
    {/* Frame legs */}
    {[-0.65, 0.65].map((lx, i) => (
      <mesh key={i} position={[lx, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 1.7, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.6} />
      </mesh>
    ))}
  </group>
);

export const BotanicalPlant: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  const crownRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (crownRef.current) {
      crownRef.current.rotation.z =
        Math.sin(clock.getElapsedTime() * 1.1 + position[0]) * 0.02;
    }
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.56, 18]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.04, 16]} />
        <meshStandardMaterial color="#3F2E21" roughness={0.9} />
      </mesh>
      <group ref={crownRef} position={[0, 0.58, 0]}>
        {[
          [0, 0.38, 0, 0.34, '#065F46'],
          [0.2, 0.56, 0.12, 0.25, '#047857'],
          [-0.2, 0.52, -0.1, 0.24, '#059669'],
          [0.05, 0.72, -0.05, 0.22, '#10B981'],
        ].map(([x, y, z, r, col], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
            <dodecahedronGeometry args={[r as number, 1]} />
            <meshStandardMaterial color={col as string} roughness={0.75} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
