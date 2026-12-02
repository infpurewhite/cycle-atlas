import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrganId, ViewMode } from '../../types/cycle';
import { createFallopianCurve } from './anatomyGeometry';

interface FallopianTubesProps {
  viewMode: ViewMode;
  ovulationReleaseProgress: number;
  eggTubeProgress: number;
  eggVisibility: number;
  isFertilizedCluster: boolean;
  isSelected: boolean;
  isHighlighted: boolean;
  onSelect: (organ: OrganId) => void;
}

/**
 * Builds a tapered organic tube geometry along a curve (narrow isthmus -> wide ampulla).
 */
function buildTaperedTube(
  curve: THREE.CatmullRomCurve3,
  segments = 42,
  radialSegments = 16
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(segments, false);
  const points = curve.getSpacedPoints(segments);
  const vertsPerRing = radialSegments + 1;
  const positions = new Float32Array((segments + 1) * vertsPerRing * 3);
  const uvs = new Float32Array((segments + 1) * vertsPerRing * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    // Radius tapers gently: narrow near uterine horn (u=0, r=0.095), swells in ampulla (u=0.72, r=0.175), flares at infundibulum (u=1, r=0.20)
    const r =
      0.092 +
      0.082 * Math.sin(Math.pow(u, 0.85) * Math.PI * 0.88) +
      0.045 * Math.pow(u, 3.2);

    const p = points[i];
    const N = frames.normals[i];
    const B = frames.binormals[i];

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const angle = v * Math.PI * 2;
      const sin = Math.sin(angle);
      const cos = -Math.cos(angle);

      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;

      const idx = i * vertsPerRing + j;
      positions[idx * 3] = p.x + r * nx;
      positions[idx * 3 + 1] = p.y + r * ny;
      positions[idx * 3 + 2] = p.z + r * nz;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * vertsPerRing + j;
      const b = (i + 1) * vertsPerRing + j;
      const c = (i + 1) * vertsPerRing + (j + 1);
      const d = i * vertsPerRing + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

const FIMBRIA_ANGLES = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

const CLUSTER_OFFSETS: [number, number, number][] = [
  [0, 0, 0],
  [0.032, 0.022, 0.01],
  [-0.03, 0.018, -0.015],
  [0.018, -0.028, 0.02],
  [-0.022, -0.024, -0.01],
  [0.0, 0.01, -0.032],
];

export function FallopianTubes({
  viewMode,
  ovulationReleaseProgress,
  eggTubeProgress,
  eggVisibility,
  isFertilizedCluster,
  isSelected,
  isHighlighted,
  onSelect,
}: FallopianTubesProps) {
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const rightFimbriaeRef = useRef<THREE.Group>(null);
  const eggGroupRef = useRef<THREE.Group>(null);

  const isXray = viewMode === 'xray';

  const { leftCurve, rightCurve, leftGeo, rightGeo, fimbriaGeo } = useMemo(() => {
    const lc = createFallopianCurve(-1);
    const rc = createFallopianCurve(1);
    const petalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.06, -0.1, 0.02),
      new THREE.Vector3(0.03, -0.22, -0.01),
    ]);
    return {
      leftCurve: lc,
      rightCurve: rc,
      leftGeo: buildTaperedTube(lc),
      rightGeo: buildTaperedTube(rc),
      fimbriaGeo: new THREE.TubeGeometry(petalCurve, 10, 0.026, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      leftGeo.dispose();
      rightGeo.dispose();
      fimbriaGeo.dispose();
    };
  }, [leftGeo, rightGeo, fimbriaGeo]);

  const leftEnd = useMemo(() => leftCurve.getPoint(1), [leftCurve]);
  const rightEnd = useMemo(() => rightCurve.getPoint(1), [rightCurve]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (matRef.current) {
      const activeGlow = isSelected || isHighlighted;
      const target = activeGlow ? 0.16 + 0.09 * Math.sin(t * 3) : 0;
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity,
        target,
        0.12
      );
    }

    // Gentle sweeping motion of right fimbriae around ovulation
    if (rightFimbriaeRef.current) {
      const sweepBoost = 1 + ovulationReleaseProgress * 1.4;
      rightFimbriaeRef.current.rotation.z =
        0.12 + Math.sin(t * 1.6) * 0.08 * sweepBoost;
      rightFimbriaeRef.current.rotation.x =
        Math.cos(t * 1.3) * 0.06 * sweepBoost;
    }

    // Position the ovum / blastocyst along the right fallopian curve
    if (eggGroupRef.current && eggTubeProgress >= 0 && eggVisibility > 0.01) {
      // Curve t=1 is fimbriae tip, t=0 is uterine horn
      const curveT = THREE.MathUtils.clamp(1 - eggTubeProgress, 0.02, 0.99);
      const pos = rightCurve.getPointAt(curveT);
      eggGroupRef.current.position.copy(pos);
      if (!isXray && viewMode === 'cutaway') {
        // Nudge slightly forward in cutaway so the traveling egg remains clearly legible
        eggGroupRef.current.position.z += 0.18;
      }
      eggGroupRef.current.rotation.y = t * 0.8;
    }
  });

  const sharedMaterialProps = {
    color: '#E0A39C',
    emissive: '#D95F69',
    emissiveIntensity: 0,
    roughness: isXray ? 0.34 : 0.54,
    metalness: 0,
    clearcoat: 0.12,
    transparent: isXray,
    opacity: isXray ? 0.36 : 1,
    depthWrite: !isXray,
  };

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelect('fallopian');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh geometry={leftGeo} castShadow>
        <meshPhysicalMaterial {...sharedMaterialProps} />
      </mesh>
      <mesh geometry={rightGeo} castShadow>
        <meshPhysicalMaterial ref={matRef} {...sharedMaterialProps} />
      </mesh>

      {/* Left Fimbriae */}
      <group position={leftEnd} rotation={[0, 0, -0.24]}>
        {FIMBRIA_ANGLES.map((angle, i) => (
          <mesh
            key={i}
            geometry={fimbriaGeo}
            position={[Math.cos(angle) * 0.13, 0, Math.sin(angle) * 0.13]}
            rotation={[Math.sin(angle) * 0.32, angle, -Math.cos(angle) * 0.25]}
          >
            <meshPhysicalMaterial {...sharedMaterialProps} color="#DDA098" />
          </mesh>
        ))}
      </group>

      {/* Right Fimbriae (sweeping toward active ovary) */}
      <group ref={rightFimbriaeRef} position={rightEnd} rotation={[0, 0, 0.24]}>
        {FIMBRIA_ANGLES.map((angle, i) => (
          <mesh
            key={i}
            geometry={fimbriaGeo}
            position={[Math.cos(angle) * 0.13, 0, Math.sin(angle) * 0.13]}
            rotation={[Math.sin(angle) * 0.32, angle, -Math.cos(angle) * 0.25]}
          >
            <meshPhysicalMaterial {...sharedMaterialProps} color="#DDA098" />
          </mesh>
        ))}
      </group>

      {/* Traveling Ovum / Blastocyst */}
      {eggTubeProgress >= 0 && eggVisibility > 0.02 && (
        <group ref={eggGroupRef} scale={eggVisibility}>
          {isFertilizedCluster ? (
            <>
              {CLUSTER_OFFSETS.map((offset, idx) => (
                <mesh key={idx} position={offset}>
                  <sphereGeometry args={[0.036, 12, 12]} />
                  <meshStandardMaterial
                    color="#FCE5A2"
                    emissive="#E3A334"
                    emissiveIntensity={0.45}
                    roughness={0.32}
                  />
                </mesh>
              ))}
              <mesh>
                <sphereGeometry args={[0.105, 16, 16]} />
                <meshStandardMaterial
                  color="#FFF4D1"
                  transparent
                  opacity={0.28}
                  depthWrite={false}
                />
              </mesh>
            </>
          ) : (
            <>
              <mesh>
                <sphereGeometry args={[0.055, 16, 16]} />
                <meshStandardMaterial
                  color="#FFF9ED"
                  emissive="#F4C76B"
                  emissiveIntensity={0.42}
                  roughness={0.28}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.095, 16, 16]} />
                <meshStandardMaterial
                  color="#FCECC2"
                  transparent
                  opacity={0.34}
                  depthWrite={false}
                />
              </mesh>
            </>
          )}
        </group>
      )}
    </group>
  );
}
