import { Component, type ReactNode, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type {
  CycleSnapshot,
  HormoneId,
  Locale,
  OrganId,
  ViewMode,
} from '../../types/cycle';
import { HORMONE_TARGET_ORGANS } from '../../data/cycleModel';
import { TRANSLATIONS } from '../../i18n/translations';
import { UterusMesh } from './UterusMesh';
import { EndometriumMesh } from './EndometriumMesh';
import { FallopianTubes } from './FallopianTubes';
import { OvariesMesh } from './OvariesMesh';
import { CervixMucus } from './CervixMucus';
import { OrganHotspots } from './OrganHotspots';
import { CameraRig, type CameraFocusId } from './CameraRig';

interface AnatomySceneProps {
  locale: Locale;
  snapshot: CycleSnapshot;
  viewMode: ViewMode;
  showLabels: boolean;
  selectedOrgan: OrganId | null;
  activeHormone: HormoneId | null;
  resetCounter: number;
  onSelectOrgan: (organ: OrganId | null) => void;
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function AnatomyScene({
  locale,
  snapshot,
  viewMode,
  showLabels,
  selectedOrgan,
  activeHormone,
  resetCounter,
  onSelectOrgan,
}: AnatomySceneProps) {
  const t = TRANSLATIONS[locale];
  const highlightedOrgans: OrganId[] = activeHormone
    ? HORMONE_TARGET_ORGANS[activeHormone]
    : [];

  const focusTarget: CameraFocusId = selectedOrgan ?? 'overview';

  const fallbackUI = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-espresso/10 bg-cream/80 p-8 text-center">
      <div className="mb-3 rounded-full bg-estrogen/15 px-3 py-1 text-xs font-semibold text-estrogen">
        3D
      </div>
      <h3 className="font-serif text-lg font-medium text-espresso">
        {t.app.webglFallbackTitle}
      </h3>
      <p className="mt-2 max-w-md text-sm text-cocoa">
        {t.app.webglFallbackBody}
      </p>
    </div>
  );

  return (
    <SceneErrorBoundary fallback={fallbackUI}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.22, 9.6], fov: 40, near: 0.1, far: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => onSelectOrgan(null)}
        className="h-full w-full touch-none select-none"
      >
        <color attach="background" args={['#FAF6F1']} />

        {/* Soft Studio Daylight Rig */}
        <hemisphereLight args={['#FFFDF9', '#E6D6CC', 0.92]} />
        <directionalLight
          position={[4.5, 6.5, 6.0]}
          intensity={1.25}
          color="#FFF7EE"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-5.2, 2.4, -3.5]}
          intensity={0.55}
          color="#FCEAE6"
        />

        {/* Procedural offline-safe studio environment lightformers */}
        <Suspense fallback={null}>
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 0]}>
              <Lightformer
                form="ring"
                intensity={1.6}
                color="#FFF8EE"
                position={[0, 4, 3]}
                scale={[6, 6, 1]}
              />
              <Lightformer
                form="rect"
                intensity={0.9}
                color="#FDECE8"
                position={[-5, 1, 2]}
                scale={[4, 4, 1]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={0.75}
                color="#FFFDF9"
                position={[5, 0, 2]}
                scale={[4, 4, 1]}
                target={[0, 0, 0]}
              />
            </group>
          </Environment>
        </Suspense>

        {/* Sculptural Reproductive Anatomy */}
        <group position={[0, 0.12, 0]}>
          <UterusMesh
            viewMode={viewMode}
            cervixOpenness={snapshot.cervixOpenness}
            sheddingIntensity={snapshot.sheddingIntensity}
            isSelected={selectedOrgan === 'uterus'}
            isHighlighted={highlightedOrgans.includes('uterus')}
            onSelect={(org) => onSelectOrgan(org)}
          />

          <EndometriumMesh
            viewMode={viewMode}
            thicknessMm={snapshot.endometrialThicknessMm}
            vascularity={snapshot.endometrialVascularity}
            sheddingIntensity={snapshot.sheddingIntensity}
            isImplanted={snapshot.isImplanted}
            isSelected={selectedOrgan === 'endometrium'}
            isHighlighted={highlightedOrgans.includes('endometrium')}
            onSelect={(org) => onSelectOrgan(org)}
          />

          <FallopianTubes
            viewMode={viewMode}
            ovulationReleaseProgress={snapshot.ovulationReleaseProgress}
            eggTubeProgress={snapshot.eggTubeProgress}
            eggVisibility={snapshot.eggVisibility}
            isFertilizedCluster={snapshot.isFertilizedCluster}
            isSelected={selectedOrgan === 'fallopian'}
            isHighlighted={highlightedOrgans.includes('fallopian')}
            onSelect={(org) => onSelectOrgan(org)}
          />

          <OvariesMesh
            viewMode={viewMode}
            follicleGrowth={snapshot.follicleGrowth}
            ovulationReleaseProgress={snapshot.ovulationReleaseProgress}
            corpusLuteumVitality={snapshot.corpusLuteumVitality}
            corpusAlbicansProgress={snapshot.corpusAlbicansProgress}
            fshLevel={snapshot.hormones.fsh}
            isSelected={selectedOrgan === 'ovary'}
            isHighlighted={highlightedOrgans.includes('ovary')}
            onSelect={(org) => onSelectOrgan(org)}
          />

          <CervixMucus
            viewMode={viewMode}
            mucusStage={snapshot.mucusStage}
            isSelected={selectedOrgan === 'cervix'}
            isHighlighted={highlightedOrgans.includes('cervix')}
            onSelect={(org) => onSelectOrgan(org)}
          />

          <OrganHotspots
            locale={locale}
            showLabels={showLabels}
            selectedOrgan={selectedOrgan}
            highlightedOrgans={highlightedOrgans}
            onSelectOrgan={(org) =>
              onSelectOrgan(selectedOrgan === org ? null : org)
            }
          />
        </group>

        <ContactShadows
          position={[0, -2.18, 0]}
          opacity={0.28}
          scale={11}
          blur={2.6}
          far={4.5}
          color="#8C6D68"
        />

        <CameraRig focusTarget={focusTarget} resetCounter={resetCounter} />
      </Canvas>
    </SceneErrorBoundary>
  );
}
