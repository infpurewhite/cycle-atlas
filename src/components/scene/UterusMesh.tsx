import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrganId, ViewMode } from '../../types/cycle';
import {
  buildThickShellGeometry,
  getMyometriumInnerSample,
  getUterusOuterSample,
  updateThickShellGeometry,
} from './anatomyGeometry';

interface UterusMeshProps {
  viewMode: ViewMode;
  cervixOpenness: number;
  sheddingIntensity: number;
  isSelected: boolean;
  isHighlighted: boolean;
  onSelect: (organ: OrganId) => void;
}

export function UterusMesh({
  viewMode,
  cervixOpenness,
  sheddingIntensity,
  isSelected,
  isHighlighted,
  onSelect,
}: UterusMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const isCutaway = viewMode === 'cutaway';
  const isXray = viewMode === 'xray';

  const cutawayGeo = useMemo(
    () =>
      buildThickShellGeometry({
        rows: 42,
        cols: 28,
        cutaway: true,
        getOuter: getUterusOuterSample,
        getInner: (t) => getMyometriumInnerSample(t, 0.35),
      }),
    []
  );

  const fullGeo = useMemo(
    () =>
      buildThickShellGeometry({
        rows: 42,
        cols: 44,
        cutaway: false,
        getOuter: getUterusOuterSample,
        getInner: (t) => getMyometriumInnerSample(t, 0.35),
      }),
    []
  );

  // Ovarian ligaments anchoring uterus horns to medial edge of ovaries
  const { leftLigamentGeo, rightLigamentGeo } = useMemo(() => {
    const makeLigament = (side: 1 | -1) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.94, 0.88, -0.02),
        new THREE.Vector3(side * 1.42, 0.58, 0.03),
        new THREE.Vector3(side * 1.86, 0.32, 0.06),
      ]);
      return new THREE.TubeGeometry(curve, 20, 0.042, 10, false);
    };
    return {
      leftLigamentGeo: makeLigament(-1),
      rightLigamentGeo: makeLigament(1),
    };
  }, []);

  useEffect(() => {
    const activeGeo = isCutaway ? cutawayGeo : fullGeo;
    updateThickShellGeometry(activeGeo, {
      rows: 42,
      cols: isCutaway ? 28 : 44,
      cutaway: isCutaway,
      getOuter: getUterusOuterSample,
      getInner: (t) => getMyometriumInnerSample(t, cervixOpenness),
    });
  }, [isCutaway, cervixOpenness, cutawayGeo, fullGeo]);

  useEffect(() => {
    return () => {
      cutawayGeo.dispose();
      fullGeo.dispose();
      leftLigamentGeo.dispose();
      rightLigamentGeo.dispose();
    };
  }, [cutawayGeo, fullGeo, leftLigamentGeo, rightLigamentGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      // Gentle menstrual muscular wave during shedding, otherwise soft calm stillness
      const waveAmp = 0.004 + sheddingIntensity * 0.015;
      const pulse = Math.sin(t * (sheddingIntensity > 0.1 ? 2.1 : 0.9)) * waveAmp;
      groupRef.current.scale.set(1 + pulse, 1 - pulse * 0.55, 1 + pulse * 0.5);
    }

    if (matRef.current) {
      const activeGlow = isSelected || isHighlighted;
      const targetEmissive = activeGlow
        ? 0.14 + 0.09 * Math.sin(t * 3.0)
        : 0.0;
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity,
        targetEmissive,
        0.12
      );
    }
  });

  const activeGeo = isCutaway ? cutawayGeo : fullGeo;

  return (
    <group ref={groupRef}>
      {/* Main Myometrium Shell */}
      <mesh
        geometry={activeGeo}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect('uterus');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <meshPhysicalMaterial
          ref={matRef}
          color={isCutaway ? '#D99993' : '#DF9E98'}
          emissive="#D95F69"
          emissiveIntensity={0}
          roughness={isXray ? 0.35 : 0.56}
          metalness={0.0}
          clearcoat={isXray ? 0.25 : 0.1}
          clearcoatRoughness={0.45}
          transparent={isXray}
          opacity={isXray ? 0.26 : 1}
          depthWrite={!isXray}
        />
      </mesh>

      {/* Subtle Ovarian Ligaments */}
      <mesh geometry={leftLigamentGeo}>
        <meshStandardMaterial
          color="#E7C2BC"
          roughness={0.62}
          transparent={isXray}
          opacity={isXray ? 0.45 : 1}
        />
      </mesh>
      <mesh geometry={rightLigamentGeo}>
        <meshStandardMaterial
          color="#E7C2BC"
          roughness={0.62}
          transparent={isXray}
          opacity={isXray ? 0.45 : 1}
        />
      </mesh>

      {/* Soft translucent broad ligament backdrop */}
      <mesh position={[0, -0.1, -0.32]} scale={[2.6, 1.5, 0.08]}>
        <sphereGeometry args={[0.92, 24, 16]} />
        <meshStandardMaterial
          color="#EDD8D2"
          transparent
          opacity={isXray ? 0.08 : 0.18}
          roughness={0.85}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
