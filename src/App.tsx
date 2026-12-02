import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import type {
  HormoneId,
  Locale,
  OrganId,
  PhaseId,
  ScenarioId,
  ViewMode,
} from './types/cycle';
import {
  HORMONE_META,
  getCycleSnapshot,
  getPhaseJumpDay,
} from './data/cycleModel';
import { TOUR_STEPS } from './data/tourSteps';
import { TRANSLATIONS } from './i18n/translations';
import { Header } from './components/Header';
import { AnatomyScene } from './components/scene/AnatomyScene';
import { HormoneChart } from './components/HormoneChart';
import { EndometriumCloseup } from './components/EndometriumCloseup';
import { DetailsPanel } from './components/DetailsPanel';
import { TimelineDock } from './components/TimelineDock';
import { TourOverlay } from './components/TourOverlay';
import { DisclaimerModal } from './components/DisclaimerModal';

const SPEEDS = [0.5, 1, 2];

function readInitialParams(): {
  locale: Locale;
  cycleLength: number;
  day: number;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawLang = params.get('lang');
    const locale: Locale = rawLang === 'es' || rawLang === 'en' ? rawLang : 'en';
    const rawLength = Number(params.get('length'));
    const cycleLength =
      Number.isFinite(rawLength) && rawLength >= 21 && rawLength <= 35
        ? Math.round(rawLength)
        : 28;
    const rawDay = Number(params.get('day'));
    const day =
      Number.isFinite(rawDay) && rawDay >= 1
        ? Math.min(cycleLength, Math.max(1, rawDay))
        : Math.min(cycleLength, 14);
    return { locale, cycleLength, day };
  } catch {
    return { locale: 'en', cycleLength: 28, day: 14 };
  }
}

export function App() {
  const initialParams = useMemo(() => readInitialParams(), []);
  const [locale, setLocale] = useState<Locale>(initialParams.locale);
  const [cycleLength, setCycleLength] = useState(initialParams.cycleLength);
  const [day, setDay] = useState(initialParams.day);
  const [scenario, setScenario] = useState<ScenarioId>('standard');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>('cutaway');
  const [showLabels, setShowLabels] = useState(true);
  const [selectedOrgan, setSelectedOrgan] = useState<OrganId | null>(null);
  const [hoveredHormone, setHoveredHormone] = useState<HormoneId | null>(null);
  const [pinnedHormone, setPinnedHormone] = useState<HormoneId | null>(null);
  const [showBbt, setShowBbt] = useState(true);
  const [tourStepIndex, setTourStepIndex] = useState<number | null>(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [resetCounter, setResetCounter] = useState(0);

  const playbackSpeed = SPEEDS[speedIndex];
  const t = TRANSLATIONS[locale];
  const activeHormone = hoveredHormone ?? pinnedHormone;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = `${t.app.title} — ${t.app.subtitle}`;
  }, [locale, t.app.title, t.app.subtitle]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object' || data.type !== 'inphase-sync') {
        return;
      }
      if (data.lang === 'en' || data.lang === 'es') {
        setLocale(data.lang);
      }
      const nextLength =
        typeof data.cycleLength === 'number' &&
        data.cycleLength >= 21 &&
        data.cycleLength <= 35
          ? Math.round(data.cycleLength)
          : null;
      if (nextLength !== null) {
        setCycleLength(nextLength);
        setDay((prev) => Math.min(nextLength, prev));
      }
      if (data.syncDay === true && typeof data.day === 'number') {
        const limit = nextLength ?? cycleLength;
        const clampedDay = Math.min(limit, Math.max(1, data.day));
        setIsPlaying(false);
        setDay(clampedDay);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [cycleLength]);

  const snapshot = useMemo(
    () => getCycleSnapshot(day, cycleLength, scenario),
    [day, cycleLength, scenario]
  );

  // Smooth requestAnimationFrame timeline playback
  const lastFrameRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dtSec = Math.min(0.1, (now - lastFrameRef.current) / 1000);
        setDay((prev) => {
          const next = prev + dtSec * 1.6 * playbackSpeed;
          if (next > cycleLength) {
            if (scenario === 'fertilization') {
              setIsPlaying(false);
              return cycleLength;
            }
            return 1 + (next - cycleLength);
          }
          return next;
        });
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, playbackSpeed, cycleLength, scenario]);

  // Apply guided tour step state
  const applyTourStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, index));
      const step = TOUR_STEPS[clamped];
      setIsPlaying(false);
      setTourStepIndex(clamped);
      setScenario(step.scenario);
      setDay(step.getDay(cycleLength));
      setSelectedOrgan(step.focusOrgan);
      setPinnedHormone(step.highlightHormone);
      setViewMode(step.viewMode);
    },
    [cycleLength]
  );

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && scenario === 'fertilization' && day >= cycleLength - 0.15) {
        setDay(1);
      }
      return !prev;
    });
  }, [scenario, day, cycleLength]);

  // Keyboard shortcuts: Space (play/pause), Left/Right arrows (scrub day)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      if (showDisclaimer) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setDay((d) => Math.min(cycleLength, Math.round((d + (e.shiftKey ? 1 : 0.5)) * 10) / 10));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setDay((d) => Math.max(1, Math.round((d - (e.shiftKey ? 1 : 0.5)) * 10) / 10));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cycleLength, handleTogglePlay, showDisclaimer]);

  const handleChangeCycleLength = (nextLen: number) => {
    const clamped = Math.max(21, Math.min(35, nextLen));
    setCycleLength(clamped);
    setDay((prev) => Math.min(clamped, prev));
  };

  const handleScrubDay = (nextDay: number) => {
    setIsPlaying(false);
    setDay(Math.max(1, Math.min(cycleLength, nextDay)));
  };

  const handleJumpPhase = (phase: PhaseId) => {
    setIsPlaying(false);
    setDay(getPhaseJumpDay(phase, cycleLength));
  };

  const handleChangeScenario = (nextScenario: ScenarioId) => {
    setScenario(nextScenario);
    if (
      nextScenario === 'fertilization' &&
      snapshot.phase !== 'luteal' &&
      day < snapshot.ovulationDay
    ) {
      // Gently stay on current day or let user play/scrub; no abrupt jump unless requested
    }
  };

  const handleResetView = () => {
    setSelectedOrgan(null);
    setPinnedHormone(null);
    setResetCounter((c) => c + 1);
  };

  const hormoneCallout = activeHormone
    ? scenario === 'fertilization' && snapshot.phase === 'luteal'
      ? t.hormones[activeHormone].fertilizationCallout
      : t.hormones[activeHormone].phaseCallouts[snapshot.phase]
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-alabaster text-espresso lg:h-screen lg:overflow-hidden">
      <Header
        locale={locale}
        scenario={scenario}
        isTourOpen={tourStepIndex !== null}
        onChangeLocale={setLocale}
        onChangeScenario={handleChangeScenario}
        onStartTour={() =>
          tourStepIndex !== null
            ? setTourStepIndex(null)
            : applyTourStep(0)
        }
        onOpenDisclaimer={() => setShowDisclaimer(true)}
      />

      {/* Main Responsive Split Workspace */}
      <main className="flex flex-1 flex-col gap-3 p-3 lg:min-h-0 lg:flex-row lg:gap-4 lg:p-4">
        {/* Left: Interactive 3D Anatomy Viewport */}
        <div className="relative h-[430px] shrink-0 overflow-hidden rounded-3xl border border-espresso/10 bg-alabaster shadow-card sm:h-[500px] lg:h-full lg:w-[54%]">
          <AnatomyScene
            locale={locale}
            snapshot={snapshot}
            viewMode={viewMode}
            showLabels={showLabels}
            selectedOrgan={selectedOrgan}
            activeHormone={activeHormone}
            resetCounter={resetCounter}
            onSelectOrgan={setSelectedOrgan}
          />

          {/* Top-Left 3D View Toolbar */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-start justify-between gap-2">
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
              {/* View Modes */}
              <div
                role="group"
                aria-label="3D view mode"
                className="flex items-center rounded-full border border-espresso/12 bg-cream/90 p-0.5 shadow-sm backdrop-blur-md"
              >
                {(['cutaway', 'exterior', 'xray'] as ViewMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      viewMode === mode
                        ? 'bg-espresso text-cream'
                        : 'text-cocoa hover:text-espresso'
                    }`}
                  >
                    {t.viewModes[mode]}
                  </button>
                ))}
              </div>

              {/* Labels Toggle */}
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className="flex items-center gap-1 rounded-full border border-espresso/12 bg-cream/90 px-2.5 py-1 text-[11px] font-semibold text-cocoa shadow-sm backdrop-blur-md transition-colors hover:text-espresso"
              >
                {showLabels ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">
                  {showLabels ? t.app.labelsOn : t.app.labelsOff}
                </span>
              </button>

              {/* Reset Camera */}
              <button
                type="button"
                onClick={handleResetView}
                title={t.app.resetView}
                className="flex items-center gap-1 rounded-full border border-espresso/12 bg-cream/90 px-2.5 py-1 text-[11px] font-semibold text-cocoa shadow-sm backdrop-blur-md transition-colors hover:text-espresso"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.app.resetView}</span>
              </button>
            </div>

            {/* Hormone-to-Organ Spotlight Callout */}
            {activeHormone && hormoneCallout && (
              <div className="pointer-events-auto max-w-xs rounded-2xl border border-espresso/12 bg-cream/95 px-3 py-2 shadow-soft backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="flex items-center gap-1.5 text-[11px] font-bold"
                    style={{ color: HORMONE_META[activeHormone].color }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: HORMONE_META[activeHormone].color,
                      }}
                    />
                    {t.chart.hormoneHighlightPrefix}{' '}
                    {t.hormones[activeHormone].shortName}
                  </span>
                  {pinnedHormone && (
                    <button
                      type="button"
                      onClick={() => setPinnedHormone(null)}
                      className="text-[10px] font-semibold text-taupe hover:text-espresso"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-cocoa">
                  {hormoneCallout}
                </p>
              </div>
            )}
          </div>

          {/* Guided Tour Overlay */}
          {tourStepIndex !== null && (
            <TourOverlay
              locale={locale}
              stepIndex={tourStepIndex}
              onSelectStep={applyTourStep}
              onClose={() => {
                setTourStepIndex(null);
                setPinnedHormone(null);
              }}
            />
          )}
        </div>

        {/* Right: Synchronized Charts, Endometrial Close-Up & Body Cues */}
        <div className="editorial-scroll flex flex-1 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto lg:pr-1">
          <HormoneChart
            locale={locale}
            snapshot={snapshot}
            scenario={scenario}
            showBbt={showBbt}
            hoveredHormone={hoveredHormone}
            pinnedHormone={pinnedHormone}
            onToggleBbt={() => setShowBbt((v) => !v)}
            onHoverHormone={setHoveredHormone}
            onTogglePinHormone={(h) =>
              setPinnedHormone((prev) => (prev === h ? null : h))
            }
            onScrubDay={handleScrubDay}
          />

          <EndometriumCloseup locale={locale} snapshot={snapshot} />

          <DetailsPanel
            locale={locale}
            snapshot={snapshot}
            selectedOrgan={selectedOrgan}
            onSelectOrgan={setSelectedOrgan}
          />
        </div>
      </main>

      <TimelineDock
        locale={locale}
        snapshot={snapshot}
        isPlaying={isPlaying}
        playbackSpeed={playbackSpeed}
        onTogglePlay={handleTogglePlay}
        onCycleSpeed={() => setSpeedIndex((i) => (i + 1) % SPEEDS.length)}
        onScrubDay={handleScrubDay}
        onJumpPhase={handleJumpPhase}
        onChangeCycleLength={handleChangeCycleLength}
      />

      <DisclaimerModal
        locale={locale}
        isOpen={showDisclaimer}
        onClose={() => setShowDisclaimer(false)}
      />
    </div>
  );
}

export default App;
