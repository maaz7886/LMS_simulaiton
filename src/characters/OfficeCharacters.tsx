import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterDef, CHARACTERS } from '../company-data/officeLayout';
import { NORTHSTAR_CHARACTERS } from '../company-data/northstarLayout';
import { getDialogueNode, useSimulationStore } from '../store/useSimulationStore';
import { playerPositionRef } from '../store/playerPositionRef';

function hashSeed(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) % 1000;
  }
  return (h / 1000) * Math.PI * 2;
}

const HairMesh: React.FC<{
  style: CharacterDef['hairStyle'];
  color: string;
}> = ({ style, color }) => {
  if (style === 'ponytail') {
    return (
      <group>
        <mesh position={[0, 0.06, -0.01]} castShadow>
          <sphereGeometry args={[0.142, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.03, -0.15]} rotation={[0.5, 0, 0]} castShadow>
          <capsuleGeometry args={[0.042, 0.14, 6, 10]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.065, -0.125]}>
          <torusGeometry args={[0.036, 0.01, 6, 12]} />
          <meshStandardMaterial color="#FFD43B" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  if (style === 'bob') {
    return (
      <group>
        <mesh position={[0, 0.05, -0.015]} castShadow>
          <sphereGeometry args={[0.148, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
          <meshStandardMaterial color={color} roughness={0.76} />
        </mesh>
        <mesh position={[-0.105, -0.03, -0.02]} rotation={[0.1, 0, 0.12]} castShadow>
          <capsuleGeometry args={[0.045, 0.12, 6, 10]} />
          <meshStandardMaterial color={color} roughness={0.76} />
        </mesh>
        <mesh position={[0.105, -0.03, -0.02]} rotation={[0.1, 0, -0.12]} castShadow>
          <capsuleGeometry args={[0.045, 0.12, 6, 10]} />
          <meshStandardMaterial color={color} roughness={0.76} />
        </mesh>
        <mesh position={[0, -0.02, -0.095]} castShadow>
          <boxGeometry args={[0.2, 0.16, 0.07]} />
          <meshStandardMaterial color={color} roughness={0.76} />
        </mesh>
      </group>
    );
  }

  if (style === 'parted') {
    return (
      <group>
        <mesh position={[0, 0.065, -0.01]} castShadow>
          <sphereGeometry args={[0.142, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color={color} roughness={0.74} />
        </mesh>
        <mesh position={[0.035, 0.115, 0.065]} rotation={[0.25, 0.2, -0.15]} castShadow>
          <boxGeometry args={[0.16, 0.055, 0.09]} />
          <meshStandardMaterial color={color} roughness={0.74} />
        </mesh>
      </group>
    );
  }

  // 'short'
  return (
    <group>
      <mesh position={[0, 0.065, -0.015]} castShadow>
        <sphereGeometry args={[0.14, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.11, 0.06]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.18, 0.045, 0.08]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    </group>
  );
};

const SculptedHuman: React.FC<{
  char: CharacterDef;
  isPlayer?: boolean;
}> = ({ char, isPlayer = false }) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);

  const [hovered, setHovered] = useState(false);

  const playerPath = useSimulationStore((s) => s.playerPath);
  const completeWalkPath = useSimulationStore((s) => s.completeWalkPath);
  const interactWithCharacter = useSimulationStore((s) => s.interactWithCharacter);
  const availableMissionChar = useSimulationStore((s) => s.availableMissionChar);
  const completedCharacters = useSimulationStore((s) => s.completedCharacters);
  const activeDialogueNodeId = useSimulationStore((s) => s.activeDialogueNodeId);
  const progress = useSimulationStore((s) => s.progress);
  const agentSpawned = useSimulationStore((s) => s.agentSpawned);
  const playerCustomization = useSimulationStore((s) => s.playerCustomization);

  const pathIndexRef = useRef(0);
  const prevPathRef = useRef(playerPath);
  if (prevPathRef.current !== playerPath) {
    prevPathRef.current = playerPath;
    pathIndexRef.current = 0;
  }

  const seed = useMemo(() => hashSeed(char.id), [char.id]);

  const skinColor = isPlayer ? playerCustomization.skinColor : char.skinColor;
  const hairColor = isPlayer ? playerCustomization.hairColor : char.hairColor;
  const hairStyle = isPlayer ? playerCustomization.hairStyle : char.hairStyle;
  const outfitColor = isPlayer ? playerCustomization.shirtColor : char.shirtColor;
  const displayName = isPlayer ? playerCustomization.displayName : char.name;

  const activeProject = useSimulationStore((s) => s.activeProject);
  const activeSpeakerId = getDialogueNode(activeProject, activeDialogueNodeId)?.speakerId ?? null;
  const isTalking = !isPlayer && activeSpeakerId === char.id;
  const isMissionTarget = !isPlayer && availableMissionChar === char.id;
  const isCompleted = !isPlayer && completedCharacters.includes(char.id);
  const isSeated = char.activity === 'sitting' || char.activity === 'typing';
  const isCelebrating = progress >= 95;
  const isPriyaOverwhelmed = char.id === 'priya' && !agentSpawned;

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    // Blinking every ~3.8s with per-character phase offset
    const blinkCycle = (t + seed) % 3.8;
    const blinkScale = blinkCycle > 3.68 ? 0.12 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = blinkScale;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = blinkScale;

    if (isPlayer && groupRef.current) {
      const isWalking = playerPath.length > 0 && pathIndexRef.current < playerPath.length;
      const isAtDeskSeated =
        !isWalking &&
        !activeSpeakerId &&
        Math.hypot(playerPositionRef.x - -2.3, playerPositionRef.z - -0.48) < 0.35;

      if (isWalking) {
        const target = playerPath[pathIndexRef.current];
        const dx = target[0] - playerPositionRef.x;
        const dz = target[2] - playerPositionRef.z;
        const dist = Math.hypot(dx, dz);
        const speed = 4.6;
        const step = speed * dt;

        const facing = Math.atan2(dx, dz);
        playerPositionRef.facing = facing;

        if (dist <= step) {
          playerPositionRef.x = target[0];
          playerPositionRef.z = target[2];
          pathIndexRef.current += 1;
          if (pathIndexRef.current >= playerPath.length) {
            completeWalkPath([target[0], 0, target[2]], facing);
          }
        } else {
          playerPositionRef.x += (dx / dist) * step;
          playerPositionRef.z += (dz / dist) * step;
        }

        const swing = Math.sin(t * 11.5) * 0.58;
        if (bodyRootRef.current) bodyRootRef.current.position.y = 0;
        if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
        if (leftKneeRef.current) leftKneeRef.current.rotation.x = Math.max(0, -swing * 0.45);
        if (rightKneeRef.current) rightKneeRef.current.rotation.x = Math.max(0, swing * 0.45);
        if (leftArmRef.current) {
          leftArmRef.current.rotation.x = -swing * 0.65;
          leftArmRef.current.rotation.z = 0;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.x = swing * 0.65;
          rightArmRef.current.rotation.z = 0;
        }
        if (torsoRef.current) torsoRef.current.position.y = Math.abs(Math.sin(t * 11.5)) * 0.032;
        if (headRef.current) headRef.current.rotation.y = Math.sin(t * 2.4) * 0.05;
      } else if (isAtDeskSeated) {
        if (bodyRootRef.current) bodyRootRef.current.position.y = -0.21;
        if (leftLegRef.current) leftLegRef.current.rotation.x = -1.35;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -1.35;
        if (leftKneeRef.current) leftKneeRef.current.rotation.x = 1.35;
        if (rightKneeRef.current) rightKneeRef.current.rotation.x = 1.35;
        if (leftArmRef.current) {
          leftArmRef.current.rotation.x = -0.95 + Math.sin(t * 9.5 + seed) * 0.07;
          leftArmRef.current.rotation.z = 0.08;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.x = -0.95 + Math.cos(t * 8.8 + seed) * 0.07;
          rightArmRef.current.rotation.z = -0.08;
        }
        if (torsoRef.current) torsoRef.current.position.y = 0;
        if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.85 + seed) * 0.14;
      } else {
        if (bodyRootRef.current) bodyRootRef.current.position.y = 0;
        if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 0.2);
        if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, 0.2);
        if (leftKneeRef.current) leftKneeRef.current.rotation.x = THREE.MathUtils.lerp(leftKneeRef.current.rotation.x, 0, 0.2);
        if (rightKneeRef.current) rightKneeRef.current.rotation.x = THREE.MathUtils.lerp(rightKneeRef.current.rotation.x, 0, 0.2);
        if (leftArmRef.current) {
          leftArmRef.current.rotation.x = Math.sin(t * 1.7 + seed) * 0.05;
          leftArmRef.current.rotation.z = 0;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.x = -Math.sin(t * 1.7 + seed) * 0.05;
          rightArmRef.current.rotation.z = 0;
        }
        if (torsoRef.current) torsoRef.current.position.y = Math.sin(t * 2.1 + seed) * 0.01;
        if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.9 + seed) * 0.1;
      }

      // Face active speaker smoothly during conversation, or monitors when seated at desk
      let targetFacing = isAtDeskSeated ? 0 : playerPositionRef.facing;
      if (activeSpeakerId) {
        const sp = CHARACTERS.find((c) => c.id === activeSpeakerId);
        if (sp) {
          targetFacing = Math.atan2(
            sp.position[0] - playerPositionRef.x,
            sp.position[2] - playerPositionRef.z
          );
        }
      }

      groupRef.current.position.set(playerPositionRef.x, 0, playerPositionRef.z);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetFacing,
        0.18
      );
    } else if (groupRef.current) {
      if (isTalking) {
        // Turn toward learner & animate expressive speaking gestures
        const angleToPlayer = Math.atan2(
          playerPositionRef.x - char.position[0],
          playerPositionRef.z - char.position[2]
        );
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          angleToPlayer,
          0.12
        );
        if (bodyRootRef.current) {
          bodyRootRef.current.position.y = isSeated ? -0.21 : 0;
        }
        if (leftArmRef.current) {
          leftArmRef.current.rotation.x = -0.58 + Math.sin(t * 5.2) * 0.26;
          leftArmRef.current.rotation.z = 0.14;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.x = -0.44 + Math.cos(t * 4.5) * 0.22;
          rightArmRef.current.rotation.z = -0.14;
        }
        if (headRef.current) {
          headRef.current.rotation.x = Math.sin(t * 3.8) * 0.07;
          headRef.current.rotation.y = Math.sin(t * 1.9) * 0.08;
        }
        if (mouthRef.current) {
          mouthRef.current.scale.y = 1 + Math.abs(Math.sin(t * 11)) * 1.6;
        }
      } else {
        // Return smoothly to default desk/standing orientation
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          char.rotationY,
          0.08
        );
        if (mouthRef.current) mouthRef.current.scale.y = 1;

        if (isCelebrating) {
          if (bodyRootRef.current) {
            bodyRootRef.current.position.y = (isSeated ? -0.21 : 0) + Math.abs(Math.sin(t * 5 + seed)) * 0.06;
          }
          if (leftArmRef.current) leftArmRef.current.rotation.x = -2.3 + Math.sin(t * 6 + seed) * 0.2;
          if (rightArmRef.current) rightArmRef.current.rotation.x = -2.3 - Math.sin(t * 6 + seed) * 0.2;
        } else if (isSeated) {
          // Seated pose with natural typing, monitor glances, and occasional stretch
          if (bodyRootRef.current) bodyRootRef.current.position.y = -0.21;
          if (leftLegRef.current) leftLegRef.current.rotation.x = -1.35;
          if (rightLegRef.current) rightLegRef.current.rotation.x = -1.35;
          if (leftKneeRef.current) leftKneeRef.current.rotation.x = 1.35;
          if (rightKneeRef.current) rightKneeRef.current.rotation.x = 1.35;

          const stretchPhase = (t + seed * 3) % 14;
          const isStretching = stretchPhase > 12.6;

          if (isStretching) {
            if (leftArmRef.current) leftArmRef.current.rotation.x = -1.65;
            if (rightArmRef.current) rightArmRef.current.rotation.x = -1.65;
            if (torsoRef.current) torsoRef.current.rotation.x = -0.12;
          } else {
            if (torsoRef.current) {
              torsoRef.current.rotation.x = isPriyaOverwhelmed
                ? 0.08 + Math.sin(t * 1.5) * 0.04
                : 0.04;
            }
            if (leftArmRef.current) {
              leftArmRef.current.rotation.x = -0.95 + Math.sin(t * 9.5 + seed) * 0.07;
              leftArmRef.current.rotation.z = 0.08;
            }
            if (rightArmRef.current) {
              rightArmRef.current.rotation.x = -0.95 + Math.cos(t * 8.8 + seed) * 0.07;
              rightArmRef.current.rotation.z = -0.08;
            }
          }

          if (headRef.current) {
            headRef.current.rotation.y = Math.sin(t * 0.85 + seed) * 0.22;
            headRef.current.rotation.x = isPriyaOverwhelmed
              ? 0.1 + Math.sin(t * 2.2) * 0.04
              : 0.06;
          }
        } else {
          // Standing idle + mission wave if calling learner
          if (bodyRootRef.current) bodyRootRef.current.position.y = 0;
          if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
          if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
          if (leftKneeRef.current) leftKneeRef.current.rotation.x = 0;
          if (rightKneeRef.current) rightKneeRef.current.rotation.x = 0;

          if (isMissionTarget && ((t + seed) % 6 > 4.2)) {
            if (rightArmRef.current) {
              rightArmRef.current.rotation.x = -2.0;
              rightArmRef.current.rotation.z = -0.35 + Math.sin(t * 8) * 0.18;
            }
          } else {
            if (leftArmRef.current) {
              leftArmRef.current.rotation.x = Math.sin(t * 1.4 + seed) * 0.06;
              leftArmRef.current.rotation.z = 0.05;
            }
            if (rightArmRef.current) {
              rightArmRef.current.rotation.x = -Math.sin(t * 1.4 + seed) * 0.06;
              rightArmRef.current.rotation.z = -0.05;
            }
          }
          if (headRef.current) {
            headRef.current.rotation.y = Math.sin(t * 0.75 + seed) * 0.18;
            headRef.current.rotation.x = 0;
          }
        }
      }
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (!isPlayer) {
      interactWithCharacter(char.id);
    }
  };

  return (
    <group
      ref={groupRef}
      position={[char.position[0], 0, char.position[2]]}
      rotation={[0, char.rotationY, 0]}
      onClick={handleClick}
      onPointerOver={(e) => {
        if (!isPlayer) {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        if (!isPlayer) {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }
      }}
    >
      {/* Ground selection / player ring */}
      {(isPlayer || hovered || isMissionTarget) && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.38, 28]} />
          <meshBasicMaterial
            color={isPlayer ? '#0F766E' : isMissionTarget ? '#FFD43B' : '#064E3B'}
            transparent
            opacity={0.78}
          />
        </mesh>
      )}

      <group ref={bodyRootRef}>
        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.085, 0.74, 0]}>
          <mesh position={[0, -0.185, 0]} castShadow>
            <capsuleGeometry args={[0.058, 0.27, 6, 10]} />
            <meshStandardMaterial color={char.pantsColor} roughness={0.85} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.37, 0]}>
            <mesh position={[0, -0.175, 0]} castShadow>
              <capsuleGeometry args={[0.048, 0.25, 6, 10]} />
              <meshStandardMaterial color={char.pantsColor} roughness={0.85} />
            </mesh>
            {/* Shoe */}
            <mesh position={[0, -0.35, 0.035]} castShadow>
              <boxGeometry args={[0.095, 0.06, 0.17]} />
              <meshStandardMaterial color={isPlayer ? '#f8fafc' : '#1e293b'} roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.085, 0.74, 0]}>
          <mesh position={[0, -0.185, 0]} castShadow>
            <capsuleGeometry args={[0.058, 0.27, 6, 10]} />
            <meshStandardMaterial color={char.pantsColor} roughness={0.85} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.37, 0]}>
            <mesh position={[0, -0.175, 0]} castShadow>
              <capsuleGeometry args={[0.048, 0.25, 6, 10]} />
              <meshStandardMaterial color={char.pantsColor} roughness={0.85} />
            </mesh>
            {/* Shoe */}
            <mesh position={[0, -0.35, 0.035]} castShadow>
              <boxGeometry args={[0.095, 0.06, 0.17]} />
              <meshStandardMaterial color={isPlayer ? '#f8fafc' : '#1e293b'} roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Upper Body / Torso */}
        <group ref={torsoRef} position={[0, 0.74, 0]}>
          {/* Pelvis / Belt */}
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.145, 0.15, 0.1, 14]} />
            <meshStandardMaterial color="#1f2937" roughness={0.7} />
          </mesh>

          {/* Torso / Shirt */}
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.175, 0.142, 0.4, 16]} />
            <meshStandardMaterial color={outfitColor} roughness={0.72} />
          </mesh>

          {/* Collar / Shirt Detail */}
          <mesh position={[0, 0.44, 0.02]} castShadow>
            <torusGeometry args={[0.078, 0.02, 8, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.6} />
          </mesh>

          {/* Employee ID Badge for Learner */}
          {isPlayer && (
            <group position={[0.075, 0.28, 0.145]}>
              <mesh>
                <boxGeometry args={[0.055, 0.075, 0.012]} />
                <meshStandardMaterial color="#ffffff" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.015, 0.007]}>
                <boxGeometry args={[0.04, 0.015, 0.004]} />
                <meshStandardMaterial color="#064E3B" />
              </mesh>
            </group>
          )}

          {/* Left Arm + Hand + Smartwatch */}
          <group ref={leftArmRef} position={[-0.215, 0.41, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.048, 0.16, 6, 10]} />
              <meshStandardMaterial color={outfitColor} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.27, 0]} castShadow>
              <capsuleGeometry args={[0.038, 0.15, 6, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
            <mesh position={[0, -0.37, 0.01]} castShadow>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
            {char.hasWatch && (
              <mesh position={[0, -0.32, 0]}>
                <cylinderGeometry args={[0.043, 0.043, 0.028, 12]} />
                <meshStandardMaterial color="#111827" roughness={0.3} metalness={0.5} />
              </mesh>
            )}
          </group>

          {/* Right Arm + Hand */}
          <group ref={rightArmRef} position={[0.215, 0.41, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.048, 0.16, 6, 10]} />
              <meshStandardMaterial color={outfitColor} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.27, 0]} castShadow>
              <capsuleGeometry args={[0.038, 0.15, 6, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
            <mesh position={[0, -0.37, 0.01]} castShadow>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
          </group>

          {/* Neck */}
          <mesh position={[0, 0.49, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.06, 0.09, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.62} />
          </mesh>

          {/* Sculpted Head */}
          <group ref={headRef} position={[0, 0.64, 0]}>
            <mesh scale={[0.92, 1.06, 0.96]} castShadow>
              <sphereGeometry args={[0.138, 20, 18]} />
              <meshStandardMaterial color={skinColor} roughness={0.6} />
            </mesh>

            {/* Ears */}
            <mesh position={[-0.128, -0.005, 0]}>
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>
            <mesh position={[0.128, -0.005, 0]}>
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>

            {/* Eyebrows */}
            <mesh position={[-0.044, 0.042, 0.122]} rotation={[0, 0, 0.08]}>
              <boxGeometry args={[0.036, 0.01, 0.01]} />
              <meshStandardMaterial color={hairColor} roughness={0.8} />
            </mesh>
            <mesh position={[0.044, 0.042, 0.122]} rotation={[0, 0, -0.08]}>
              <boxGeometry args={[0.036, 0.01, 0.01]} />
              <meshStandardMaterial color={hairColor} roughness={0.8} />
            </mesh>

            {/* Eyes */}
            <mesh ref={leftEyeRef} position={[-0.044, 0.015, 0.124]}>
              <sphereGeometry args={[0.016, 10, 10]} />
              <meshStandardMaterial color="#111827" roughness={0.2} />
            </mesh>
            <mesh ref={rightEyeRef} position={[0.044, 0.015, 0.124]}>
              <sphereGeometry args={[0.016, 10, 10]} />
              <meshStandardMaterial color="#111827" roughness={0.2} />
            </mesh>

            {/* Nose */}
            <mesh position={[0, -0.012, 0.135]} rotation={[0.25, 0, 0]}>
              <capsuleGeometry args={[0.012, 0.022, 4, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>

            {/* Mouth */}
            <mesh ref={mouthRef} position={[0, -0.052, 0.124]}>
              <boxGeometry args={[0.042, 0.01, 0.01]} />
              <meshStandardMaterial color="#9a3412" roughness={0.65} />
            </mesh>

            {/* Hair */}
            <HairMesh style={hairStyle} color={hairColor} />

            {/* Glasses */}
            {char.hasGlasses && (
              <group position={[0, 0.015, 0.136]}>
                <mesh position={[-0.045, 0, 0]}>
                  <torusGeometry args={[0.028, 0.0045, 6, 16]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
                </mesh>
                <mesh position={[0.045, 0, 0]}>
                  <torusGeometry args={[0.028, 0.0045, 6, 16]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0.004, 0]}>
                  <boxGeometry args={[0.032, 0.005, 0.005]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
                </mesh>
              </group>
            )}

            {/* Over-ear Headphones */}
            {char.hasHeadphones && (
              <group>
                <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.148, 0.012, 8, 20, Math.PI]} />
                  <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.4} />
                </mesh>
                <mesh position={[-0.145, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.042, 0.042, 0.028, 14]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.45} />
                </mesh>
                <mesh position={[0.145, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.042, 0.042, 0.028, 14]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.45} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>

      {/* Minimal Indicator & Player Name Badge (Hidden during conversation to keep scene clean) */}
      {!activeDialogueNodeId && (isPlayer || isMissionTarget || isCompleted || hovered) && (
        <Html position={[0, 1.98, 0]} center distanceFactor={15} zIndexRange={[10, 0]}>
          <div className="flex flex-col items-center gap-0.5 pointer-events-none select-none">
            {isPlayer && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#064E3B] text-[#FFD43B] text-[10px] font-bold whitespace-nowrap shadow border border-[#FFD43B]/40">
                {displayName}
              </span>
            )}
            {isMissionTarget && (
              <span className="w-6 h-6 rounded-full bg-[#FFD43B] text-[#17211C] font-black text-xs flex items-center justify-center shadow-md animate-bounce border border-[#17211C]/20">
                !
              </span>
            )}
            {!isMissionTarget && isCompleted && (
              <span className="w-5 h-5 rounded-full bg-[#064E3B] text-white font-bold text-[10px] flex items-center justify-center shadow">
                ✓
              </span>
            )}
            {hovered && !isPlayer && (
              <span className="px-2 py-0.5 rounded-full bg-[#17211C]/90 text-white text-[10px] font-semibold whitespace-nowrap shadow">
                {displayName} · {char.role}
              </span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
};

export const OfficeCharacters: React.FC = () => {
  const activeProject = useSimulationStore((s) => s.activeProject);
  const chars = activeProject === 'northstar' ? NORTHSTAR_CHARACTERS : CHARACTERS;
  return (
    <group>
      {chars.map((char) => (
        <SculptedHuman
          key={`${activeProject}-${char.id}`}
          char={char}
          isPlayer={char.id === 'learner'}
        />
      ))}
    </group>
  );
};
