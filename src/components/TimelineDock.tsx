import { Minus, Pause, Play, Plus } from 'lucide-react';
import type { CycleSnapshot, Locale, PhaseId } from '../types/cycle';
import { getCycleLandmarks, getPhaseJumpDay } from '../data/cycleModel';
import { TRANSLATIONS } from '../i18n/translations';

interface TimelineDockProps {
  locale: Locale;
  snapshot: CycleSnapshot;
  isPlaying: boolean;
  playbackSpeed: number;
  onTogglePlay: () => void;
  onCycleSpeed: () => void;
  onScrubDay: (day: number) => void;
  onJumpPhase: (phase: PhaseId) => void;
  onChangeCycleLength: (length: number) => void;
}

const PHASE_ORDER: PhaseId[] = [
  'menstrual',
  'follicular',
  'ovulation',
  'luteal',
];

export function TimelineDock({
  locale,
  snapshot,
  isPlaying,
  playbackSpeed,
  onTogglePlay,
  onCycleSpeed,
  onScrubDay,
  onJumpPhase,
  onChangeCycleLength,
}: TimelineDockProps) {
  const t = TRANSLATIONS[locale];
  const { day, cycleLength, phase, ovulationDay } = snapshot;
  const landmarks = getCycleLandmarks(cycleLength);

  const pct = (d: number) =>
    Math.max(0, Math.min(100, ((d - 1) / (cycleLength - 1)) * 100));

  const mensPct = pct(landmarks.menstrualEnd);
  const ovStartPct = pct(landmarks.ovulationPhaseStart);
  const ovEndPct = pct(landmarks.ovulationPhaseEnd);
  const ovCenterPct = pct(ovulationDay);
  const fertileStartPct = pct(landmarks.fertileStart);
  const fertileEndPct = pct(landmarks.fertileEnd);

  return (
    <footer className="border-t border-espresso/10 bg-cream/95 px-4 py-2.5 backdrop-blur-md lg:px-6">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-5">
        {/* Left: Playback + Day Readout */}
        <div className="flex items-center justify-between gap-3 lg:justify-start">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? t.app.pause : t.app.play}
              title={isPlaying ? t.app.pause : t.app.play}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-cream shadow-sm transition-transform hover:scale-105 active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="ml-0.5 h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onCycleSpeed}
              title={t.app.speed}
              className="rounded-full border border-espresso/15 bg-alabaster px-2 py-1 text-[11px] font-bold text-cocoa transition-colors hover:border-espresso/30 hover:text-espresso"
            >
              {playbackSpeed}×
            </button>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-base font-semibold tabular-nums text-espresso">
              {t.app.dayPrefix} {Math.round(day)}
            </span>
            <span className="text-xs font-medium text-taupe">
              {t.app.dayOf} {cycleLength}
            </span>
          </div>

          {/* Mobile Cycle Length Compact Control */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => onChangeCycleLength(Math.max(21, cycleLength - 1))}
              disabled={cycleLength <= 21}
              aria-label={t.app.decreaseCycleLength}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-espresso/15 bg-alabaster text-espresso disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[46px] text-center text-xs font-bold tabular-nums text-espresso">
              {cycleLength}d
            </span>
            <button
              type="button"
              onClick={() => onChangeCycleLength(Math.min(35, cycleLength + 1))}
              disabled={cycleLength >= 35}
              aria-label={t.app.increaseCycleLength}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-espresso/15 bg-alabaster text-espresso disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Center: Proportional Phase Scrubber */}
        <div className="relative flex-1 pt-2 pb-1">
          {/* Proportional Color Track */}
          <div className="pointer-events-none relative h-2.5 w-full overflow-hidden rounded-full bg-linen">
            {/* Menstrual segment */}
            <div
              className="absolute inset-y-0 left-0 bg-estrogen/45"
              style={{ width: `${mensPct}%` }}
            />
            {/* Follicular segment */}
            <div
              className="absolute inset-y-0 bg-fsh/30"
              style={{
                left: `${mensPct}%`,
                width: `${Math.max(0, ovStartPct - mensPct)}%`,
              }}
            />
            {/* Fertile Window highlight */}
            <div
              className="absolute inset-y-0 bg-lh/35"
              style={{
                left: `${fertileStartPct}%`,
                width: `${Math.max(0, fertileEndPct - fertileStartPct)}%`,
              }}
            />
            {/* Ovulation marker band */}
            <div
              className="absolute inset-y-0 bg-lh/70"
              style={{
                left: `${ovStartPct}%`,
                width: `${Math.max(1.5, ovEndPct - ovStartPct)}%`,
              }}
            />
            {/* Luteal segment */}
            <div
              className="absolute inset-y-0 right-0 bg-progesterone/30"
              style={{ left: `${ovEndPct}%` }}
            />
          </div>

          {/* Ovulation badge tick */}
          <div
            className="pointer-events-none absolute -top-0.5 -translate-x-1/2 text-[9px] font-bold text-amber-800"
            style={{ left: `${ovCenterPct}%` }}
          >
            ●
          </div>

          {/* Accessible Range Input */}
          <input
            type="range"
            min={1}
            max={cycleLength}
            step={0.1}
            value={day}
            onChange={(e) => onScrubDay(parseFloat(e.target.value))}
            aria-label={`${t.app.dayPrefix} ${Math.round(day)} ${t.app.dayOf} ${cycleLength}`}
            className="cycle-slider relative -mt-3.5 block w-full"
          />
        </div>

        {/* Right: Phase Jump Pills & Desktop Cycle Length Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
          <div className="flex items-center gap-1 rounded-full border border-espresso/10 bg-alabaster p-0.5">
            {PHASE_ORDER.map((p) => {
              const active = phase === p;
              const jumpDay = getPhaseJumpDay(p, cycleLength);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onJumpPhase(p)}
                  title={`${t.phases[p].name} (${t.app.dayPrefix} ${Math.round(jumpDay)})`}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-espresso text-cream shadow-sm'
                      : 'text-cocoa hover:text-espresso'
                  }`}
                >
                  {t.phases[p].shortName}
                </button>
              );
            })}
          </div>

          {/* Desktop Cycle Length Stepper */}
          <div className="hidden items-center gap-1.5 rounded-full border border-espresso/12 bg-alabaster px-2.5 py-1 lg:flex">
            <span className="text-[11px] font-medium text-cocoa">
              {t.app.cycleLengthLabel}:
            </span>
            <button
              type="button"
              onClick={() => onChangeCycleLength(Math.max(21, cycleLength - 1))}
              disabled={cycleLength <= 21}
              aria-label={t.app.decreaseCycleLength}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-cream text-espresso ring-1 ring-espresso/15 transition-colors hover:bg-linen disabled:opacity-40"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[54px] text-center text-xs font-bold tabular-nums text-espresso">
              {cycleLength} {t.app.daysUnit}
            </span>
            <button
              type="button"
              onClick={() => onChangeCycleLength(Math.min(35, cycleLength + 1))}
              disabled={cycleLength >= 35}
              aria-label={t.app.increaseCycleLength}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-cream text-espresso ring-1 ring-espresso/15 transition-colors hover:bg-linen disabled:opacity-40"
            >
              <Plus className="h-3 w-3" />
            </button>
            <span className="border-l border-espresso/15 pl-1.5 text-[10.5px] font-semibold text-amber-800">
              {t.app.ovulationShort}
              {ovulationDay}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
