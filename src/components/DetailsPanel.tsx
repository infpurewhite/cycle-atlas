import { Droplets, HeartPulse, Sparkles, Thermometer } from 'lucide-react';
import type { CycleSnapshot, Locale, OrganId } from '../types/cycle';
import { TRANSLATIONS } from '../i18n/translations';

interface DetailsPanelProps {
  locale: Locale;
  snapshot: CycleSnapshot;
  selectedOrgan: OrganId | null;
  onSelectOrgan: (organ: OrganId | null) => void;
}

const ORGAN_TABS: (OrganId | 'overview')[] = [
  'overview',
  'uterus',
  'endometrium',
  'ovary',
  'fallopian',
  'cervix',
];

const PHASE_BADGE_COLORS = {
  menstrual: 'bg-estrogen/12 text-estrogen border-estrogen/25',
  follicular: 'bg-fsh/12 text-fsh border-fsh/25',
  ovulation: 'bg-lh/15 text-amber-800 border-lh/30',
  luteal: 'bg-progesterone/12 text-progesterone border-progesterone/25',
};

const MUCUS_SWATCHES = {
  menstrual: 'bg-[#A73545]',
  dry: 'bg-[#D6C7BE]',
  creamy: 'bg-[#F3E9D8] ring-1 ring-espresso/15',
  eggwhite: 'bg-sky-100 ring-1 ring-sky-400/50',
  thick: 'bg-[#E5D3BA] ring-1 ring-espresso/15',
};

export function DetailsPanel({
  locale,
  snapshot,
  selectedOrgan,
  onSelectOrgan,
}: DetailsPanelProps) {
  const t = TRANSLATIONS[locale];
  const { phase, scenario, isFertileWindow, isImplanted } = snapshot;

  const isFertLuteal = scenario === 'fertilization' && phase === 'luteal';
  const phaseInfo = t.phases[phase];

  const getOvaryStatusLine = () => {
    if (isFertLuteal && isImplanted) {
      return t.cues.corpusLuteumSustained;
    }
    if (phase === 'ovulation') {
      return t.cues.ovulationNow.replace(
        '{mm}',
        snapshot.follicleDiameterMm.toFixed(0)
      );
    }
    if (phase === 'luteal') {
      return snapshot.corpusAlbicansProgress > 0.45
        ? t.cues.corpusAlbicansFading
        : t.cues.corpusLuteumActive;
    }
    return t.cues.follicleGrowing.replace(
      '{mm}',
      snapshot.follicleDiameterMm.toFixed(0)
    );
  };

  const bbtNote = isFertLuteal
    ? t.bbt.fertilizationNote
    : snapshot.isBbtElevated
      ? t.bbt.elevatedNote
      : t.bbt.baselineNote;

  const bodyCues = isFertLuteal
    ? t.cues.fertilizationLuteal
    : t.cues.byPhase[phase];

  const mucusInfo = t.mucus[snapshot.mucusStage];

  return (
    <div className="flex flex-col gap-3">
      {/* Phase Overview Banner */}
      <section className="rounded-2xl border border-espresso/10 bg-cream p-3.5 shadow-card sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${PHASE_BADGE_COLORS[phase]}`}
            >
              {phaseInfo.name}
            </span>
            <span className="text-xs font-medium text-cocoa">
              {phaseInfo.badge}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isFertileWindow && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-400/40">
                {t.app.fertileWindow}
              </span>
            )}
            {isImplanted && (
              <span className="rounded-full bg-progesterone/15 px-2.5 py-0.5 text-[11px] font-bold text-progesterone ring-1 ring-progesterone/30">
                {t.app.implantedBadge}
              </span>
            )}
          </div>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-espresso/90 sm:text-[13px]">
          {isFertLuteal && isImplanted
            ? t.fertilizationLutealSummary
            : phaseInfo.summary}
        </p>

        {phase === 'menstrual' && phaseInfo.overlapNote && (
          <p className="mt-1.5 rounded-xl bg-fsh/10 px-2.5 py-1.5 text-[11px] font-medium text-fsh">
            {phaseInfo.overlapNote}
          </p>
        )}
      </section>

      {/* Organ Focus Selector & Contextual Card */}
      <section className="rounded-2xl border border-espresso/10 bg-cream p-3.5 shadow-card sm:p-4">
        <div className="flex flex-wrap gap-1.5">
          {ORGAN_TABS.map((tab) => {
            const active =
              tab === 'overview' ? selectedOrgan === null : selectedOrgan === tab;
            const label =
              tab === 'overview' ? t.app.overview : t.organs[tab].name;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectOrgan(tab === 'overview' ? null : tab)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  active
                    ? 'border-espresso bg-espresso text-cream shadow-sm'
                    : 'border-espresso/12 bg-alabaster text-cocoa hover:border-espresso/30 hover:text-espresso'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {selectedOrgan ? (
          <div className="mt-3 rounded-xl border border-espresso/10 bg-alabaster/80 p-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="font-serif text-sm font-semibold text-espresso">
                {t.organs[selectedOrgan].name}
              </h3>
              <span className="text-[11px] font-medium text-taupe">
                ({t.organs[selectedOrgan].medicalTerm})
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-cocoa sm:text-[13px]">
              {isFertLuteal
                ? t.organs[selectedOrgan].fertilizationLuteal
                : t.organs[selectedOrgan].phases[phase]}
            </p>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(['uterus', 'ovary', 'fallopian', 'cervix'] as OrganId[]).map(
              (org) => (
                <button
                  key={org}
                  type="button"
                  onClick={() => onSelectOrgan(org)}
                  className="rounded-xl border border-espresso/10 bg-alabaster/70 p-2.5 text-left transition-colors hover:border-espresso/25 hover:bg-linen/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-espresso">
                      {t.organs[org].name}
                    </span>
                    <span className="text-[10px] text-taupe">
                      {t.organs[org].medicalTerm.split(' ')[0]}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-cocoa">
                    {isFertLuteal
                      ? t.organs[org].fertilizationLuteal
                      : t.organs[org].phases[phase]}
                  </p>
                </button>
              )
            )}
          </div>
        )}
      </section>

      {/* Body Literacy Signals Grid */}
      <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {/* Cervical Fluid */}
        <div className="rounded-2xl border border-espresso/10 bg-cream p-3 shadow-card">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-cocoa">
            <Droplets className="h-3.5 w-3.5 text-estrogen" />
            <span>{t.cues.mucusTitle}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`h-3.5 w-3.5 shrink-0 rounded-full ${MUCUS_SWATCHES[snapshot.mucusStage]}`}
            />
            <span className="text-xs font-bold text-espresso">
              {mucusInfo.title}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-cocoa">
            {mucusInfo.fertilityCue}
          </p>
        </div>

        {/* Basal Body Temperature */}
        <div className="rounded-2xl border border-espresso/10 bg-cream p-3 shadow-card">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-cocoa">
            <Thermometer className="h-3.5 w-3.5 text-bbt" />
            <span>{t.cues.bbtTitle}</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-espresso">
              {snapshot.bbtC.toFixed(2)} °C
            </span>
            <span className="text-[11px] font-medium text-taupe">
              / {snapshot.bbtF.toFixed(1)} °F
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-cocoa">{bbtNote}</p>
        </div>

        {/* Ovary & Egg Status */}
        <div className="rounded-2xl border border-espresso/10 bg-cream p-3 shadow-card">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-cocoa">
            <Sparkles className="h-3.5 w-3.5 text-lh" />
            <span>{t.cues.ovaryStatusTitle}</span>
          </div>
          <p className="mt-1.5 text-xs font-bold text-espresso">
            {getOvaryStatusLine()}
          </p>
          <p className="mt-1 text-[11px] leading-snug text-cocoa">
            {t.app.ovulationShort}
            {snapshot.ovulationDay}
          </p>
        </div>
      </section>

      {/* What You Might Notice */}
      <section className="rounded-2xl border border-espresso/10 bg-cream p-3.5 shadow-card sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <HeartPulse className="h-4 w-4 text-estrogen" />
            <h3 className="font-serif text-sm font-semibold text-espresso">
              {t.cues.sectionTitle}
            </h3>
          </div>
          <span className="text-[10.5px] font-medium text-taupe">
            {t.cues.disclaimerNote}
          </span>
        </div>

        <ul className="mt-2 space-y-1.5">
          {bodyCues.map((cue, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs leading-relaxed text-cocoa"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-estrogen/70" />
              <span>{cue}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
