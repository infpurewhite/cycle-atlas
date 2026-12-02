import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrganId, ViewMode } from '../../types/cycle';
import {
  buildThickShellGeometry,
  getEndometriumInnerSample,
  getEndometriumOuterSample,
  updateThickShellGeometry,
} from './anatomyGeometry';

interface EndometriumMeshProps {
  viewMode: ViewMode;
  thicknessMm: number;
  vascularity: number;
  sheddingIntensity: number;
  isImplanted: boolean;
  isSelected: boolean;
  isHighlighted: boolean;
  onSelect: (organ: OrganId) => void;
}

const THIN_COLOR = new THREE.Color('#E8ABA4');
const MID_COLOR = new THREE.Color('#C85D66');
const PLUSH_COLOR = new THREE.Color('#9A394C');

const SHED_DROPLETS = [
  { x: -0.26, phase: 0.0, speed: 0.55, r: 0.032 },
  { x: 0.22, phase: 0.18, speed: 0.48, r: 0.028 },
  { x: -0.1, phase: 0.36, speed: 0.62, r: 0.036 },
  { x: 0.08, phase: 0.54, speed: 0.52, r: 0.03 },
  { x: -0.18, phase: 0.72, speed: 0.58, r: 0.026 },
  { x: 0.16, phase: 0.88, speed: 0.46, r: 0.033 },
  { x: 0.0, phase: 0.27, speed: 0.66, r: 0.034 },
  { x: -0.05, phase: 0.64, speed: 0.5, r: 0.025 },
];

export function EndometriumMesh({
  viewMode,
  thicknessMm,
  vascularity,
  sheddingIntensity,
  isImplanted,
  isSelected,
  isHighlighted,
  onSelect,
}: EndometriumMeshProps) {
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const smoothedThicknessRef = useRef(thicknessMm);
  const dropletRefs = useRef<(THREE.Mesh | null)[]>([]);
  const blastocystRef = useRef<THREE.Group>(null);

  const isCutaway = viewMode === 'cutaway';
  const isExterior = viewMode === 'exterior';
  const isXray = viewMode === 'xray';

  const cutawayGeo = useMemo(
    () =>
      buildThickShellGeometry({
        rows: 34,
        cols: 24,
        cutaway: true,
        getOuter: getEndometriumOuterSample,
        getInner: (t) => getEndometriumInnerSample(t, thicknessMm),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const fullGeo = useMemo(
    () =>
      buildThickShellGeometry({
        rows: 34,
        cols: 36,
        cutaway: false,
        getOuter: getEndometriumOuterSample,
        getInner: (t) => getEndometriumInnerSample(t, thicknessMm),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Delicate spiral capillary geometry along the posterior wall
  const vesselGeometries = useMemo(() => {
    const paths = [
      [-0.28, -0.08, 0.78],
      [-0.14, -0.25, 0.92],
      [0.14, -0.25, 0.92],
      [0.28, -0.08, 0.78],
    ];
    return paths.map(([xBase, yStart, yEnd], idx) => {
      const pts: THREE.Vector3[] = [];
      const steps = 22;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const y = THREE.MathUtils.lerp(yStart, yEnd, u);
        const x =
          xBase * (0.55 + u * 0.65) +
          Math.sin(u * Math.PI * 5 + idx) * 0.032;
        const z = -0.14 - Math.sin(u * Math.PI) * 0.1 + Math.cos(u * Math.PI * 5) * 0.014;
        pts.push(new THREE.Vector3(x, y, z));
      }
      return new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts),
        28,
        0.011,
        6,
        false
      );
    });
  }, []);

  useEffect(() => {
    return () => {
      cutawayGeo.dispose();
      fullGeo.dispose();
      vesselGeometries.forEach((g) => g.dispose());
    };
  }, [cutawayGeo, fullGeo, vesselGeometries]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Smoothly morph endometrial thickness in-place without buffer reallocation
    const diff = thicknessMm - smoothedThicknessRef.current;
    if (Math.abs(diff) > 0.008) {
      smoothedThicknessRef.current += diff * 0.22;
      const activeGeo = isCutaway ? cutawayGeo : fullGeo;
      updateThickShellGeometry(activeGeo, {
        rows: 34,
        cols: isCutaway ? 24 : 36,
        cutaway: isCutaway,
        getOuter: getEndometriumOuterSample,
        getInner: (s) =>
          getEndometriumInnerSample(s, smoothedThicknessRef.current),
      });
    }

    if (matRef.current) {
      // Smoothly transition blush-coral -> rose -> velvety berry
      const norm = THREE.MathUtils.clamp((thicknessMm - 2.3) / 12.0, 0, 1);
      if (norm < 0.5) {
        matRef.current.color.lerpColors(THIN_COLOR, MID_COLOR, norm * 2);
      } else {
        matRef.current.color.lerpColors(
          MID_COLOR,
          PLUSH_COLOR,
          (norm - 0.5) * 2
        );
      }

      const activeGlow = isSelected || isHighlighted;
      const targetEmissive = activeGlow
        ? 0.16 + 0.09 * Math.sin(t * 3.1)
        : 0;
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity,
        targetEmissive,
        0.14
      );
    }

    // Animate menstrual shedding droplets drifting through cervix
    if (sheddingIntensity > 0.04) {
      SHED_DROPLETS.forEach((d, idx) => {
        const mesh = dropletRefs.current[idx];
        if (!mesh) return;
        const progress = (t * d.speed + d.phase) % 1;
        const y = THREE.MathUtils.lerp(0.85, -1.78, progress);
        const taper = progress > 0.45 ? 0.35 : 1 - progress * 0.7;
        mesh.position.set(d.x * taper, y, -0.05 + Math.sin(progress * 6) * 0.02);
        const s =
          Math.sin(progress * Math.PI) *
          (0.6 + sheddingIntensity * 0.7);
        mesh.scale.setScalar(Math.max(0.001, s));
      });
    }

    if (blastocystRef.current && isImplanted) {
      const pulse = 1 + Math.sin(t * 2.5) * 0.08;
      blastocystRef.current.scale.setScalar(pulse);
    }
  });

  if (isExterior) return null;

  const activeGeo = isCutaway ? cutawayGeo : fullGeo;

  return (
    <group>
      {/* Dynamic Endometrial Lining */}
      <mesh
        geometry={activeGeo}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('endometrium');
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
          color="#C85D66"
          emissive="#D95F69"
          emissiveIntensity={0}
          roughness={0.62}
          metalness={0}
          clearcoat={0.14}
          clearcoatRoughness={0.5}
          transparent={isXray}
          opacity={isXray ? 0.62 : 1}
          depthWrite={!isXray}
        />
      </mesh>

      {/* Spiral Vascular Capillaries */}
      {vesselGeometries.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            color="#9F2C3F"
            roughness={0.5}
            transparent
            opacity={THREE.MathUtils.clamp(vascularity * (isXray ? 0.55 : 0.75), 0.1, 0.85)}
          />
        </mesh>
      ))}

      {/* Menstrual Shedding Droplets */}
      {sheddingIntensity > 0.04 &&
        SHED_DROPLETS.map((d, i) => (
          <mesh
            key={i}
            ref={(el) => {
              dropletRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[d.r, 10, 10]} />
            <meshStandardMaterial
              color="#A73545"
              roughness={0.45}
              transparent
              opacity={0.85}
            />
          </mesh>
        ))}

      {/* Implanting Blastocyst Cluster */}
      {isImplanted && (
        <group ref={blastocystRef} position={[0.25, 0.72, -0.06]}>
          <mesh>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial
              color="#F8E2A6"
              emissive="#E5A93B"
              emissiveIntensity={0.45}
              roughness={0.35}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.135, 16, 16]} />
            <meshStandardMaterial
              color="#FCECC2"
              emissive="#E5A93B"
              emissiveIntensity={0.22}
              transparent
              opacity={0.32}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
