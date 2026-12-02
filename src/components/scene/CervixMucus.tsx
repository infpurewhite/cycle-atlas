import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MucusStage, OrganId, ViewMode } from '../../types/cycle';

interface CervixMucusProps {
  viewMode: ViewMode;
  mucusStage: MucusStage;
  isSelected: boolean;
  isHighlighted: boolean;
  onSelect: (organ: OrganId) => void;
}

const MUCUS_STRANDS = [
  { x: -0.025, z: -0.02, offset: 0 },
  { x: 0.022, z: -0.015, offset: 0.8 },
  { x: 0.0, z: -0.03, offset: 1.6 },
];

export function CervixMucus({
  viewMode,
  mucusStage,
  isSelected,
  isHighlighted,
  onSelect,
}: CervixMucusProps) {
  const glowRef = useRef<THREE.MeshStandardMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);

  const isVisibleInCut = viewMode !== 'exterior';

  const strandGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.34, 0),
      new THREE.Vector3(0.015, 0.08, 0.01),
      new THREE.Vector3(-0.012, -0.2, 0.015),
      new THREE.Vector3(0.006, -0.48, 0.02),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.016, 8, false);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (glowRef.current) {
      const activeGlow = isSelected || isHighlighted;
      glowRef.current.emissiveIntensity = activeGlow
        ? 0.25 + 0.12 * Math.sin(t * 3.1)
        : 0.04;
    }
    if (groupRef.current && mucusStage === 'eggwhite') {
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.02;
    }
  });

  return (
    <group
      position={[0, -1.25, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('cervix');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Subtle interactive hit/highlight zone around lower cervix */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.38, 0.44, 0.9, 20]} />
        <meshStandardMaterial
          ref={glowRef}
          color="#E5A29B"
          emissive="#D95F69"
          emissiveIntensity={0.04}
          transparent
          opacity={isSelected || isHighlighted ? 0.16 : 0.001}
          depthWrite={false}
        />
      </mesh>

      {/* Mucus stage cue inside cervical canal */}
      {isVisibleInCut && (
        <group ref={groupRef}>
          {mucusStage === 'eggwhite' &&
            MUCUS_STRANDS.map((s, idx) => (
              <mesh
                key={idx}
                geometry={strandGeo}
                position={[s.x, 0, s.z]}
                rotation={[0, s.offset, 0]}
              >
                <meshPhysicalMaterial
                  color="#F5FBFF"
                  roughness={0.12}
                  clearcoat={0.7}
                  transparent
                  opacity={0.76}
                />
              </mesh>
            ))}

          {mucusStage === 'creamy' &&
            [-0.1, 0.08, 0.24].map((y, idx) => (
              <mesh key={idx} position={[(idx - 1) * 0.02, y, -0.02]}>
                <sphereGeometry args={[0.042, 12, 12]} />
                <meshStandardMaterial
                  color="#FAF4EA"
                  roughness={0.42}
                  transparent
                  opacity={0.86}
                />
              </mesh>
            ))}

          {mucusStage === 'thick' && (
            <mesh position={[0, -0.04, -0.02]} scale={[1.0, 1.85, 0.9]}>
              <sphereGeometry args={[0.072, 16, 16]} />
              <meshStandardMaterial
                color="#F2E7D8"
                roughness={0.58}
                transparent
                opacity={0.94}
              />
            </mesh>
          )}

          {mucusStage === 'menstrual' && (
            <mesh position={[0, 0.04, -0.02]} scale={[0.7, 2.6, 0.6]}>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshStandardMaterial
                color="#A63443"
                roughness={0.5}
                transparent
                opacity={0.62}
              />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
}
