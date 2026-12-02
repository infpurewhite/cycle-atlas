import type { CycleSnapshot, Locale } from '../types/cycle';
import { TRANSLATIONS } from '../i18n/translations';

interface EndometriumCloseupProps {
  locale: Locale;
  snapshot: CycleSnapshot;
}

export function EndometriumCloseup({
  locale,
  snapshot,
}: EndometriumCloseupProps) {
  const t = TRANSLATIONS[locale];
  const {
    endometrialThicknessMm,
    endometrialVascularity,
    sheddingIntensity,
    phase,
    scenario,
    isImplanted,
  } = snapshot;

  // Map 2.2 .. 14.6 mm -> 16 .. 84 px height inside the 144px SVG
  const norm = Math.max(0, Math.min(1, (endometrialThicknessMm - 2.2) / 12.4));
  const functionalHeight = 16 + norm * 68;
  const myoHeight = 20;
  const basalHeight = 11;
  const baseY = 144 - myoHeight - basalHeight;
  const topY = baseY - functionalHeight;

  // Blend warm blush -> rich rose -> deep berry
  const functionalColor =
    norm < 0.45 ? '#E39A94' : norm < 0.78 ? '#C65963' : '#9E3A4C';

  const isLutealSecretory = phase === 'luteal' || phase === 'ovulation';
  const caption =
    scenario === 'fertilization' && phase === 'luteal' && isImplanted
      ? t.endometriumCloseup.fertilizationCaption
      : t.endometriumCloseup.captions[phase];

  const spiralColumns = [-96, -20, 56, 132, 210, 288, 364, 440, 516];
  const glandColumns = [-58, 18, 94, 171, 249, 326, 402, 478];

  return (
    <section className="rounded-2xl border border-espresso/10 bg-cream p-3.5 shadow-card sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-serif text-sm font-semibold text-espresso sm:text-base">
          {t.endometriumCloseup.title}
        </h2>
        <div className="flex items-center gap-1.5 rounded-full bg-estrogen/10 px-2.5 py-0.5 text-xs font-bold text-estrogen">
          <span className="font-medium text-cocoa">
            {t.endometriumCloseup.thicknessLabel}:
          </span>
          <span>{endometrialThicknessMm.toFixed(1)} mm</span>
        </div>
      </div>

      {/* Animated Histological Cross-Section */}
      <div className="overflow-hidden rounded-xl border border-espresso/10 bg-[#FAF4EE]">
        <svg
          viewBox="0 0 420 144"
          className="h-32 w-full overflow-visible sm:h-36"
          role="img"
          aria-label={t.endometriumCloseup.title}
        >
          {/* Uterine lumen background */}
          <rect x="-220" y="0" width="860" height="144" fill="#FAF4EE" />

          {/* Functional layer with gentle wavy luminal top edge */}
          <path
            d={`M -210 ${topY.toFixed(1)}
                Q -157.5 ${(topY + 3).toFixed(1)} -105 ${topY.toFixed(1)}
                T 0 ${topY.toFixed(1)}
                T 105 ${topY.toFixed(1)}
                T 210 ${topY.toFixed(1)}
                T 315 ${topY.toFixed(1)}
                T 420 ${topY.toFixed(1)}
                T 525 ${topY.toFixed(1)}
                T 630 ${topY.toFixed(1)}
                L 630 ${baseY} L -210 ${baseY} Z`}
            fill={functionalColor}
            opacity={0.9}
          />

          {/* Uterine Nutrient Glands */}
          {glandColumns.map((gx, i) => {
            const gTop = topY + 6;
            const gBot = baseY - 2;
            const wave = isLutealSecretory ? 7.5 : 2;
            const midY = (gTop + gBot) / 2;
            return (
              <path
                key={i}
                d={`M ${gx} ${gTop.toFixed(1)}
                    Q ${(gx + wave).toFixed(1)} ${((gTop + midY) / 2).toFixed(1)} ${gx} ${midY.toFixed(1)}
                    Q ${(gx - wave).toFixed(1)} ${((midY + gBot) / 2).toFixed(1)} ${gx} ${gBot.toFixed(1)}`}
                fill="none"
                stroke="#FDF3F0"
                strokeWidth={isLutealSecretory ? 3.2 : 2.1}
                strokeLinecap="round"
                opacity={0.55 + norm * 0.35}
              />
            );
          })}

          {/* Coiling Spiral Arteries */}
          {spiralColumns.map((vx, i) => {
            const vTop = topY + 10;
            const vBot = baseY + basalHeight;
            const span = vBot - vTop;
            const amp = 2.5 + endometrialVascularity * 6.2;
            const steps = 6;
            let d = `M ${vx} ${vBot}`;
            for (let s = 1; s <= steps; s++) {
              const frac = s / steps;
              const y = vBot - frac * span;
              const xOff = (s % 2 === 0 ? 1 : -1) * amp;
              const cy = vBot - ((s - 0.5) / steps) * span;
              d += ` Q ${vx + xOff} ${cy.toFixed(1)} ${vx} ${y.toFixed(1)}`;
            }
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="#7D1F30"
                strokeWidth={1.6 + endometrialVascularity * 0.9}
                strokeLinecap="round"
                opacity={0.35 + endometrialVascularity * 0.55}
              />
            );
          })}

          {/* Menstrual Shedding Fragments */}
          {sheddingIntensity > 0.08 &&
            [68, 148, 232, 314, 376].map((sx, idx) => (
              <circle
                key={idx}
                cx={sx}
                cy={Math.max(10, topY - 8 - (idx % 2) * 7)}
                r={3 + sheddingIntensity * 2.5}
                fill="#A73545"
                opacity={0.75 * sheddingIntensity}
              />
            ))}

          {/* Implanting Blastocyst in Fertilization Scenario */}
          {isImplanted && (
            <g transform={`translate(256, ${Math.max(18, topY + 6)})`}>
              <circle r={14} fill="#FCECC2" opacity={0.45} />
              <circle
                r={9}
                fill="#F6D57A"
                stroke="#B87A14"
                strokeWidth={1.4}
              />
              <circle cx={-3} cy={-2} r={2.2} fill="#FFF9E6" />
              <circle cx={3} cy={1} r={2.4} fill="#FFF9E6" />
              <circle cx={-1} cy={3} r={2} fill="#FFF9E6" />
              <rect
                x={14}
                y={-9}
                width={132}
                height={18}
                rx={9}
                fill="#FFFDF9"
                fillOpacity={0.94}
                stroke="#B87A14"
                strokeOpacity={0.35}
                strokeWidth={0.9}
              />
              <text
                x={21}
                y={3}
                fontSize="9.2"
                fontWeight="700"
                fill="#6B4506"
              >
                {t.endometriumCloseup.layers.blastocyst}
              </text>
            </g>
          )}

          {/* Permanent Basal Layer */}
          <rect
            x="-220"
            y={baseY}
            width="860"
            height={basalHeight}
            fill="#BA6A6C"
          />

          {/* Muscular Myometrium */}
          <rect
            x="-220"
            y={baseY + basalHeight}
            width="860"
            height={myoHeight}
            fill="#D89A94"
          />

          {/* Compact Layer Labels */}
          <text
            x="10"
            y={baseY + 8.5}
            fontSize="8.5"
            fontWeight="600"
            fill="#FFFDF9"
          >
            {t.endometriumCloseup.layers.basal}
          </text>
          <text
            x="10"
            y={baseY + basalHeight + 13}
            fontSize="8.5"
            fontWeight="600"
            fill="#4A2726"
          >
            {t.endometriumCloseup.layers.myometrium}
          </text>
        </svg>
      </div>

      {/* Caption & Mini Legend */}
      <p className="mt-2 text-xs leading-relaxed text-cocoa">{caption}</p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10.5px] font-medium text-cocoa">
        <span className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: functionalColor }}
          />
          {t.endometriumCloseup.layers.functional}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#7D1F30]" />
          {t.endometriumCloseup.layers.vessels}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-cocoa/30 bg-[#FDF3F0]" />
          {t.endometriumCloseup.layers.glands}
        </span>
      </div>
    </section>
  );
}
