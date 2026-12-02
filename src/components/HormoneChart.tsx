import { useMemo, useRef, type PointerEvent } from 'react';
import { Thermometer } from 'lucide-react';
import type {
  CycleSnapshot,
  HormoneId,
  Locale,
  ScenarioId,
} from '../types/cycle';
import {
  HORMONE_META,
  getCycleLandmarks,
  sampleCycleSeries,
} from '../data/cycleModel';
import { TRANSLATIONS } from '../i18n/translations';

interface HormoneChartProps {
  locale: Locale;
  snapshot: CycleSnapshot;
  scenario: ScenarioId;
  showBbt: boolean;
  hoveredHormone: HormoneId | null;
  pinnedHormone: HormoneId | null;
  onToggleBbt: () => void;
  onHoverHormone: (hormone: HormoneId | null) => void;
  onTogglePinHormone: (hormone: HormoneId) => void;
  onScrubDay: (day: number) => void;
}

const CHART_W = 640;
const CHART_H = 178;
const PAD_L = 18;
const PAD_R = 14;
const PAD_T = 22;
const PAD_B = 22;
const PLOT_W = CHART_W - PAD_L - PAD_R;
const PLOT_H = CHART_H - PAD_T - PAD_B;

function buildPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const mx = ((prev.x + curr.x) / 2).toFixed(1);
    const my = ((prev.y + curr.y) / 2).toFixed(1);
    d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

const HORMONE_LIST: HormoneId[] = ['estrogen', 'progesterone', 'fsh', 'lh'];

export function HormoneChart({
  locale,
  snapshot,
  scenario,
  showBbt,
  hoveredHormone,
  pinnedHormone,
  onToggleBbt,
  onHoverHormone,
  onTogglePinHormone,
  onScrubDay,
}: HormoneChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const t = TRANSLATIONS[locale];
  const activeHighlight = hoveredHormone ?? pinnedHormone;

  const landmarks = useMemo(
    () => getCycleLandmarks(snapshot.cycleLength),
    [snapshot.cycleLength]
  );

  const series = useMemo(
    () => sampleCycleSeries(snapshot.cycleLength, scenario, 110),
    [snapshot.cycleLength, scenario]
  );

  const xForDay = (d: number) =>
    PAD_L + ((d - 1) / (snapshot.cycleLength - 1)) * PLOT_W;

  const yForHormone = (val: number) => PAD_T + (1 - val / 100) * PLOT_H;

  // Map BBT 36.18 .. 36.92 °C into top-ish plot band cleanly
  const yForBbt = (c: number) => {
    const norm = Math.max(0, Math.min(1, (c - 36.18) / (36.92 - 36.18)));
    return PAD_T + (1 - norm) * PLOT_H;
  };

  const paths = useMemo(() => {
    const result: Record<HormoneId, string> & { bbt: string } = {
      estrogen: '',
      progesterone: '',
      fsh: '',
      lh: '',
      bbt: '',
    };
    for (const h of HORMONE_LIST) {
      result[h] = buildPath(
        series.map((p) => ({
          x: xForDay(p.day),
          y: yForHormone(p[h]),
        }))
      );
    }
    result.bbt = buildPath(
      series.map((p) => ({
        x: xForDay(p.day),
        y: yForBbt(p.bbtC),
      }))
    );
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series, snapshot.cycleLength]);

  const scrubFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * CHART_W;
    const norm = Math.max(0, Math.min(1, (relX - PAD_L) / PLOT_W));
    const day = 1 + norm * (snapshot.cycleLength - 1);
    onScrubDay(Math.round(day * 10) / 10);
  };

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (e.buttons === 0) return;
    scrubFromClientX(e.clientX);
  };

  const playheadX = xForDay(snapshot.day);
  const ovX = xForDay(landmarks.ovulationDay);
  const mensEndX = xForDay(landmarks.menstrualEnd);
  const fertileStartX = xForDay(landmarks.fertileStart);
  const fertileEndX = xForDay(landmarks.fertileEnd);
  const implantX = xForDay(landmarks.implantationDay);

  const dayTicks = useMemo(() => {
    const ticks: number[] = [1];
    for (let d = 5; d <= snapshot.cycleLength - 3; d += 5) {
      if (Math.abs(d - landmarks.ovulationDay) > 1.5) ticks.push(d);
    }
    ticks.push(landmarks.ovulationDay);
    ticks.push(snapshot.cycleLength);
    return Array.from(new Set(ticks)).sort((a, b) => a - b);
  }, [snapshot.cycleLength, landmarks.ovulationDay]);

  return (
    <section className="rounded-2xl border border-espresso/10 bg-cream p-3.5 shadow-card sm:p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-serif text-sm font-semibold text-espresso sm:text-base">
            {t.chart.title}
          </h2>
          <p className="text-[11px] text-cocoa">{t.chart.hint}</p>
        </div>

        <button
          type="button"
          onClick={onToggleBbt}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            showBbt
              ? 'border-bbt/50 bg-bbt/15 text-bbt'
              : 'border-espresso/15 bg-linen/60 text-cocoa hover:text-espresso'
          }`}
        >
          <Thermometer className="h-3 w-3" />
          <span>{t.bbt.toggleLabel}</span>
        </button>
      </div>

      {/* Scrubbable SVG Chart */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${CHART_W} ${CHART_H}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className="w-full cursor-ew-resize touch-none select-none overflow-visible"
        role="img"
        aria-label={t.chart.title}
      >
        {/* Phase background bands */}
        <rect
          x={PAD_L}
          y={PAD_T}
          width={Math.max(0, mensEndX - PAD_L)}
          height={PLOT_H}
          fill="#D95F69"
          opacity={0.07}
          rx={4}
        />
        <rect
          x={fertileStartX}
          y={PAD_T}
          width={Math.max(0, fertileEndX - fertileStartX)}
          height={PLOT_H}
          fill="#D48A2A"
          opacity={0.08}
        />

        {/* Horizontal soft guide lines */}
        {[0.25, 0.5, 0.75].map((frac) => (
          <line
            key={frac}
            x1={PAD_L}
            x2={CHART_W - PAD_R}
            y1={PAD_T + frac * PLOT_H}
            y2={PAD_T + frac * PLOT_H}
            stroke="#2D2322"
            strokeOpacity={0.06}
            strokeDasharray="3 4"
          />
        ))}

        {/* Baseline axis */}
        <line
          x1={PAD_L}
          x2={CHART_W - PAD_R}
          y1={PAD_T + PLOT_H}
          y2={PAD_T + PLOT_H}
          stroke="#2D2322"
          strokeOpacity={0.14}
        />

        {/* Ovulation vertical marker */}
        <line
          x1={ovX}
          x2={ovX}
          y1={PAD_T - 4}
          y2={PAD_T + PLOT_H}
          stroke="#D48A2A"
          strokeWidth={1.25}
          strokeDasharray="3 3"
          strokeOpacity={0.7}
        />
        <text
          x={ovX}
          y={PAD_T - 8}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="600"
          fill="#B67118"
        >
          {t.chart.ovulationMarker}
        </text>

        {/* Implantation marker in fertilization scenario */}
        {scenario === 'fertilization' &&
          landmarks.implantationDay <= snapshot.cycleLength && (
            <>
              <line
                x1={implantX}
                x2={implantX}
                y1={PAD_T - 4}
                y2={PAD_T + PLOT_H}
                stroke="#8C5383"
                strokeWidth={1.2}
                strokeDasharray="2 3"
                strokeOpacity={0.65}
              />
              <text
                x={Math.min(CHART_W - 42, implantX)}
                y={PAD_T - 8}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#8C5383"
              >
                {t.chart.implantationMarker}
              </text>
            </>
          )}

        {/* BBT Curve (Optional) */}
        {showBbt && (
          <path
            d={paths.bbt}
            fill="none"
            stroke="#C97A4A"
            strokeWidth={1.8}
            strokeDasharray="4 4"
            opacity={activeHighlight ? 0.35 : 0.85}
          />
        )}

        {/* Hormone Curves */}
        {HORMONE_LIST.map((h) => {
          const meta = HORMONE_META[h];
          const isFocused = activeHighlight === h;
          const dimmed = activeHighlight !== null && !isFocused;
          return (
            <path
              key={h}
              d={paths[h]}
              fill="none"
              stroke={meta.color}
              strokeWidth={isFocused ? 3.2 : 2.3}
              strokeDasharray={meta.strokeDash}
              strokeLinecap="round"
              opacity={dimmed ? 0.22 : 0.95}
              className="transition-opacity duration-200"
            />
          );
        })}

        {/* Active Day Playhead */}
        <line
          x1={playheadX}
          x2={playheadX}
          y1={PAD_T - 2}
          y2={PAD_T + PLOT_H}
          stroke="#2D2322"
          strokeWidth={1.6}
          strokeOpacity={0.85}
        />
        <circle
          cx={playheadX}
          cy={PAD_T + PLOT_H}
          r={3.2}
          fill="#2D2322"
        />

        {/* Active dots along each curve */}
        {HORMONE_LIST.map((h) => {
          const meta = HORMONE_META[h];
          const isFocused = activeHighlight === h;
          const dimmed = activeHighlight !== null && !isFocused;
          const cy = yForHormone(snapshot.hormones[h]);
          return (
            <circle
              key={h}
              cx={playheadX}
              cy={cy}
              r={isFocused ? 5.2 : 3.8}
              fill={meta.color}
              stroke="#FFFDF9"
              strokeWidth={1.5}
              opacity={dimmed ? 0.25 : 1}
            />
          );
        })}

        {showBbt && (
          <circle
            cx={playheadX}
            cy={yForBbt(snapshot.bbtC)}
            r={3.5}
            fill="#C97A4A"
            stroke="#FFFDF9"
            strokeWidth={1.4}
          />
        )}

        {/* Day axis labels */}
        {dayTicks.map((d) => (
          <text
            key={d}
            x={xForDay(d)}
            y={CHART_H - 5}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight={d === landmarks.ovulationDay ? '700' : '500'}
            fill={d === landmarks.ovulationDay ? '#B67118' : '#685957'}
          >
            D{d}
          </text>
        ))}
      </svg>

      {/* Interactive Legend Chips */}
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {HORMONE_LIST.map((h) => {
          const meta = HORMONE_META[h];
          const trend = snapshot.hormoneTrends[h];
          const isPinned = pinnedHormone === h;
          const isHovered = hoveredHormone === h;
          const active = isPinned || isHovered;

          return (
            <button
              key={h}
              type="button"
              onMouseEnter={() => onHoverHormone(h)}
              onMouseLeave={() => onHoverHormone(null)}
              onFocus={() => onHoverHormone(h)}
              onBlur={() => onHoverHormone(null)}
              onClick={() => onTogglePinHormone(h)}
              title={t.hormones[h].role}
              className={`flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-1.5 text-left transition-all ${
                active
                  ? 'border-espresso/30 bg-linen shadow-sm ring-1 ring-espresso/15'
                  : 'border-espresso/10 bg-alabaster/70 hover:border-espresso/25'
              }`}
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                <span className="truncate text-[11px] font-semibold text-espresso">
                  {t.hormones[h].shortName}
                </span>
              </div>
              <span
                className="shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold"
                style={{ backgroundColor: meta.bgSoft, color: meta.color }}
              >
                {t.trends[trend]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
