import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { OrganId } from '../../types/cycle';

export type CameraFocusId = OrganId | 'overview';

interface CameraPreset {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS: Record<CameraFocusId, CameraPreset> = {
  overview: {
    position: new THREE.Vector3(0, 0.22, 9.6),
    target: new THREE.Vector3(0, -0.08, 0),
  },
  uterus: {
    position: new THREE.Vector3(-0.25, 0.32, 6.2),
    target: new THREE.Vector3(0, 0.22, 0),
  },
  endometrium: {
    position: new THREE.Vector3(0.15, 0.32, 3.85),
    target: new THREE.Vector3(0.0, 0.28, -0.05),
  },
  ovary: {
    position: new THREE.Vector3(2.35, 0.32, 3.1),
    target: new THREE.Vector3(2.34, 0.26, 0.08),
  },
  fallopian: {
    position: new THREE.Vector3(1.85, 1.35, 4.1),
    target: new THREE.Vector3(2.05, 0.92, 0.06),
  },
  cervix: {
    position: new THREE.Vector3(0.25, -1.15, 3.65),
    target: new THREE.Vector3(0, -1.25, 0),
  },
};

interface CameraRigProps {
  focusTarget: CameraFocusId;
  resetCounter: number;
}

export function CameraRig({ focusTarget, resetCounter }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const isTransitioningRef = useRef(false);
  const desiredPosRef = useRef(CAMERA_PRESETS.overview.position.clone());
  const desiredTargetRef = useRef(CAMERA_PRESETS.overview.target.clone());
  const { camera } = useThree();

  useEffect(() => {
    const preset = CAMERA_PRESETS[focusTarget] ?? CAMERA_PRESETS.overview;
    desiredPosRef.current.copy(preset.position);
    desiredTargetRef.current.copy(preset.target);
    isTransitioningRef.current = true;
  }, [focusTarget, resetCounter]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current || !controlsRef.current) return;

    const alpha = Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPosRef.current, alpha);
    controlsRef.current.target.lerp(desiredTargetRef.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.025 &&
      controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.025
    ) {
      isTransitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={2.4}
      maxDistance={11.5}
      minPolarAngle={Math.PI * 0.22}
      maxPolarAngle={Math.PI * 0.78}
      minAzimuthAngle={-Math.PI * 0.55}
      maxAzimuthAngle={Math.PI * 0.55}
      onStart={() => {
        // Cancel automated camera glide immediately when the user grabs the scene
        isTransitioningRef.current = false;
      }}
    />
  );
}
