import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { CHARACTERS } from '../company-data/officeLayout';
import { NORTHSTAR_CHARACTERS } from '../company-data/northstarLayout';
import { getDialogueNode, useSimulationStore } from '../store/useSimulationStore';
import { playerPositionRef } from '../store/playerPositionRef';

export const IsometricCamera: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const activeProject = useSimulationStore((s) => s.activeProject);
  const activeDialogueNodeId = useSimulationStore((s) => s.activeDialogueNodeId);
  const playerPath = useSimulationStore((s) => s.playerPath);
  const cameraOverviewNonce = useSimulationStore((s) => s.cameraOverviewNonce);
  const cameraResetNonce = useSimulationStore((s) => s.cameraResetNonce);

  const desiredTarget = useRef(new THREE.Vector3(0, 0.8, 0));
  const desiredCamOffset = useRef(new THREE.Vector3(10.2, 10.5, 11.2));
  const panOffsetRef = useRef(new THREE.Vector3(0, 0, 0));
  const keysPressedRef = useRef<Set<string>>(new Set());
  const overviewModeRef = useRef(false);
  const userControllingRef = useRef(false);

  const lastOverviewNonce = useRef(cameraOverviewNonce);
  const lastResetNonce = useRef(cameraResetNonce);

  useEffect(() => {
    if (cameraOverviewNonce !== lastOverviewNonce.current) {
      lastOverviewNonce.current = cameraOverviewNonce;
      overviewModeRef.current = !overviewModeRef.current;
      panOffsetRef.current.set(0, 0, 0);
      userControllingRef.current = false;
    }
  }, [cameraOverviewNonce]);

  useEffect(() => {
    if (cameraResetNonce !== lastResetNonce.current) {
      lastResetNonce.current = cameraResetNonce;
      overviewModeRef.current = false;
      panOffsetRef.current.set(0, 0, 0);
      userControllingRef.current = false;
    }
  }, [cameraResetNonce]);

  useEffect(() => {
    if (playerPath.length > 0 || activeDialogueNodeId) {
      overviewModeRef.current = false;
      panOffsetRef.current.set(0, 0, 0);
      userControllingRef.current = false;
    }
  }, [playerPath.length, activeDialogueNodeId]);

  // Keyboard shortcuts: WASD / Arrows to pan, R to reset, O for full office overview
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        keysPressedRef.current.add(key);
        userControllingRef.current = false;
      } else if (key === 'r') {
        overviewModeRef.current = false;
        panOffsetRef.current.set(0, 0, 0);
        userControllingRef.current = false;
      } else if (key === 'o') {
        overviewModeRef.current = !overviewModeRef.current;
        panOffsetRef.current.set(0, 0, 0);
        userControllingRef.current = false;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const smooth = 1 - Math.exp(-4.8 * dt);

    // Keyboard panning along isometric XZ plane
    const keys = keysPressedRef.current;
    if (keys.size > 0 && !activeDialogueNodeId) {
      const panSpeed = 9 * dt;
      if (keys.has('w') || keys.has('arrowup')) {
        panOffsetRef.current.x -= panSpeed;
        panOffsetRef.current.z -= panSpeed;
      }
      if (keys.has('s') || keys.has('arrowdown')) {
        panOffsetRef.current.x += panSpeed;
        panOffsetRef.current.z += panSpeed;
      }
      if (keys.has('a') || keys.has('arrowleft')) {
        panOffsetRef.current.x -= panSpeed;
        panOffsetRef.current.z += panSpeed;
      }
      if (keys.has('d') || keys.has('arrowright')) {
        panOffsetRef.current.x += panSpeed;
        panOffsetRef.current.z -= panSpeed;
      }
      panOffsetRef.current.x = THREE.MathUtils.clamp(panOffsetRef.current.x, -10, 10);
      panOffsetRef.current.z = THREE.MathUtils.clamp(panOffsetRef.current.z, -8, 8);
    }

    if (activeDialogueNodeId) {
      const speakerId = getDialogueNode(activeProject, activeDialogueNodeId)?.speakerId;
      const chars = activeProject === 'northstar' ? NORTHSTAR_CHARACTERS : CHARACTERS;
      const speaker = chars.find((c) => c.id === speakerId);
      if (speaker) {
        // Lower Y target slightly so both characters sit comfortably above the bottom conversation bar
        desiredTarget.current.set(
          (playerPositionRef.x + speaker.position[0]) / 2,
          0.74,
          (playerPositionRef.z + speaker.position[2]) / 2
        );
      } else {
        desiredTarget.current.set(playerPositionRef.x, 0.74, playerPositionRef.z);
      }
      desiredCamOffset.current.set(4.1, 3.4, 4.9);
    } else if (overviewModeRef.current) {
      desiredTarget.current.set(0 + panOffsetRef.current.x, 0.4, 0 + panOffsetRef.current.z);
      desiredCamOffset.current.set(13.5, 13.8, 14.5);
    } else {
      desiredTarget.current.set(
        playerPositionRef.x + panOffsetRef.current.x,
        0.82,
        playerPositionRef.z + panOffsetRef.current.z
      );
      desiredCamOffset.current.set(10.2, 10.5, 11.2);
    }

    if (controlsRef.current) {
      if (!userControllingRef.current) {
        controlsRef.current.target.lerp(desiredTarget.current, smooth);
        const goalCam = desiredTarget.current.clone().add(desiredCamOffset.current);
        camera.position.lerp(goalCam, smooth * 0.75);
      }
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      minDistance={4.2}
      maxDistance={28}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.45}
      onStart={() => {
        userControllingRef.current = true;
      }}
    />
  );
};
