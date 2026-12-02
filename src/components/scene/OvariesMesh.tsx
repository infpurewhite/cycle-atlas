import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrganId, ViewMode } from '../../types/cycle';

interface OvariesMeshProps {
  viewMode: ViewMode;
  follicleGrowth: number;
  ovulationReleaseProgress: number;
  corpusLuteumVitality: number;
  corpusAlbicansProgress: number;
  fshLevel: number;
  isSelected: boolean;
  isHighlighted: boolean;
  onSelect: (organ: OrganId) => void;
}

const SMALL_FOLLICLES: [number, number, number, number][] = [
  [-0.24, 0.08, 0.04, 0.042],
  [-0.12, -0.14, 0.05, 0.048],
  [0.02, 0.16, 0.03, 0.045],
  [-0.28, -0.06, 0.02, 0.038],
  [0.06, -0.15, 0.04, 0.044],
];

const CORPUS_LUTEUM_LOBES: [number, number, number, number][] = [
  [0, 0, 0, 0.135],
  [0.075, 0.04, 0.02, 0.072],
  [-0.07, 0.05, 0.01, 0.068],
  [0.04, -0.075, 0.02, 0.07],
  [-0.055, -0.06, 0.015, 0.065],
  [0.0, 0.08, 0.015, 0.066],
];

const CL_GOLD = new THREE.Color('#E2A43B');
const CL_ALBICANS = new THREE.Color('#EFE2D5');

export function OvariesMesh({
  viewMode,
  follicleGrowth,
  ovulationReleaseProgress,
  corpusLuteumVitality,
  corpusAlbicansProgress,
  fshLevel,
  isSelected,
  isHighlighted,
  onSelect,
}: OvariesMeshProps) {
  const rightMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const clMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const follicleGroupRef = useRef<THREE.Group>(null);
  const clGroupRef = useRef<THREE.Group>(null);

  const isCutaway = viewMode === 'cutaway';
  const isXray = viewMode === 'xray';

  // Posterior half ellipsoid shell for cutaway right ovary + full ellipsoid for left/exterior
  const { fullEllipsoidGeo, halfEllipsoidGeo, cutFaceGeo } = useMemo(() => {
    const full = new THREE.SphereGeometry(1, 32, 24);
    const half = new THREE.SphereGeometry(1, 32, 24, Math.PI, Math.PI);
    const disc = new THREE.CircleGeometry(1, 32);
    return {
      fullEllipsoidGeo: full,
      halfEllipsoidGeo: half,
      cutFaceGeo: disc,
    };
  }, []);

  useEffect(() => {
    return () => {
      fullEllipsoidGeo.dispose();
      halfEllipsoidGeo.dispose();
      cutFaceGeo.dispose();
    };
  }, [fullEllipsoidGeo, halfEllipsoidGeo, cutFaceGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (rightMatRef.current) {
      const activeGlow = isSelected || isHighlighted;
      const target = activeGlow ? 0.16 + 0.09 * Math.sin(t * 3.2) : 0;
      rightMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        rightMatRef.current.emissiveIntensity,
        target,
        0.12
      );
    }

    if (follicleGroupRef.current) {
      // Gently swell and burst-fade across ovulation
      const fshPulse = 1 + (fshLevel / 100) * 0.04 * Math.sin(t * 2.4);
      const baseScale = THREE.MathUtils.lerp(0.28, 1.05, follicleGrowth);
      const shrinkAfterOv = 1 - ovulationReleaseProgress * 0.78;
      follicleGroupRef.current.scale.setScalar(
        Math.max(0.001, baseScale * shrinkAfterOv * fshPulse)
      );
    }

    if (clGroupRef.current) {
      const clScale =
        corpusLuteumVitality > 0.02
          ? THREE.MathUtils.lerp(0.25, 1.0, corpusLuteumVitality) *
            (1 - corpusAlbicansProgress * 0.42)
          : 0.001;
      clGroupRef.current.scale.setScalar(clScale);
    }

    clMatRefs.current.forEach((mat) => {
      if (!mat) return;
      mat.color.lerpColors(CL_GOLD, CL_ALBICANS, corpusAlbicansProgress);
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        0.24,
        0.02,
        corpusAlbicansProgress
      );
    });
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect('ovary');
  };

  return (
    <group
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Left Resting Ovary */}
      <group position={[-2.34, 0.26, 0.08]} rotation={[0.06, 0.12, -0.22]}>
        <mesh geometry={fullEllipsoidGeo} scale={[0.56, 0.36, 0.34]} castShadow>
          <meshPhysicalMaterial
            color="#EFE0D2"
            roughness={isXray ? 0.34 : 0.56}
            clearcoat={0.1}
            transparent={isXray}
            opacity={isXray ? 0.34 : 1}
            depthWrite={!isXray}
          />
        </mesh>
      </group>

      {/* Right Active Ovary */}
      <group position={[2.34, 0.26, 0.08]} rotation={[0.06, -0.1, 0.22]}>
        {/* Outer Cortex Shell (cut open on front face in cutaway mode) */}
        <mesh
          geometry={isCutaway ? halfEllipsoidGeo : fullEllipsoidGeo}
          scale={[0.58, 0.38, 0.36]}
          castShadow
        >
          <meshPhysicalMaterial
            ref={rightMatRef}
            color="#EFE0D2"
            emissive="#D48A2A"
            emissiveIntensity={0}
            roughness={isXray ? 0.34 : 0.54}
            clearcoat={0.12}
            transparent={isXray}
            opacity={isXray ? 0.3 : 1}
            depthWrite={!isXray}
            side={isCutaway ? THREE.DoubleSide : THREE.FrontSide}
          />
        </mesh>

        {/* Ovarian Stroma Cross-Section Face in Cutaway Mode */}
        {isCutaway && (
          <mesh geometry={cutFaceGeo} scale={[0.575, 0.375, 1]} position={[0, 0, 0.002]}>
            <meshPhysicalMaterial
              color="#F5E5D9"
              roughness={0.68}
              clearcoat={0.05}
            />
          </mesh>
        )}

        {/* Recruiting Primordial Follicles */}
        {(isCutaway || isXray) &&
          SMALL_FOLLICLES.map(([fx, fy, fz, fr], i) => (
            <mesh key={i} position={[fx, fy, fz]}>
              <sphereGeometry
                args={[fr * (0.85 + (fshLevel / 100) * 0.35), 12, 12]}
              />
              <meshStandardMaterial
                color="#B8D4C5"
                emissive="#5B8A72"
                emissiveIntensity={fshLevel > 32 ? 0.25 : 0.05}
                roughness={0.4}
                transparent
                opacity={0.85}
              />
            </mesh>
          ))}

        {/* Dominant Graafian Follicle */}
        {follicleGrowth > 0.05 && ovulationReleaseProgress < 0.95 && (
          <group ref={follicleGroupRef} position={[0.24, 0.06, 0.05]}>
            {/* Fluid-filled antrum */}
            <mesh>
              <sphereGeometry args={[0.23, 20, 20]} />
              <meshPhysicalMaterial
                color="#F9D5A7"
                emissive="#E2A43B"
                emissiveIntensity={0.14}
                roughness={0.28}
                transparent
                opacity={0.78}
              />
            </mesh>
            {/* Microscopic Oocyte inside */}
            <mesh position={[0.06, 0.02, 0.04]}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial
                color="#FFF8EC"
                emissive="#F3C15A"
                emissiveIntensity={0.45}
              />
            </mesh>
          </group>
        )}

        {/* Golden Corpus Luteum -> Corpus Albicans */}
        {corpusLuteumVitality > 0.02 && (
          <group ref={clGroupRef} position={[0.2, 0.02, 0.06]}>
            {CORPUS_LUTEUM_LOBES.map(([lx, ly, lz, lr], idx) => (
              <mesh key={idx} position={[lx, ly, lz]}>
                <sphereGeometry args={[lr, 16, 16]} />
                <meshStandardMaterial
                  ref={(el) => {
                    clMatRefs.current[idx] = el;
                  }}
                  color="#E2A43B"
                  emissive="#D48A2A"
                  emissiveIntensity={0.22}
                  roughness={0.5}
                />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
}
