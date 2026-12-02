import { Compass, Info, Sparkles } from 'lucide-react';
import type { Locale, ScenarioId } from '../types/cycle';
import { TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  locale: Locale;
  scenario: ScenarioId;
  isTourOpen: boolean;
  onChangeLocale: (locale: Locale) => void;
  onChangeScenario: (scenario: ScenarioId) => void;
  onStartTour: () => void;
  onOpenDisclaimer: () => void;
}

export function Header({
  locale,
  scenario,
  isTourOpen,
  onChangeLocale,
  onChangeScenario,
  onStartTour,
  onOpenDisclaimer,
}: HeaderProps) {
  const t = TRANSLATIONS[locale];

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-espresso/10 bg-cream/90 px-4 py-2.5 backdrop-blur-md lg:px-6">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-estrogen/20 via-amber-200/40 to-progesterone/20 text-estrogen ring-1 ring-estrogen/20"
        >
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h1 className="font-serif text-lg font-semibold leading-tight tracking-tight text-espresso sm:text-xl">
            {t.app.title}
          </h1>
          <p className="hidden text-[11px] font-medium text-cocoa sm:block">
            {t.app.subtitle}
          </p>
        </div>
      </div>

      {/* Center Scenario Switch */}
      <div
        role="group"
        aria-label="Cycle scenario"
        className="flex items-center rounded-full border border-espresso/10 bg-linen/80 p-0.5"
      >
        {(['standard', 'fertilization'] as const).map((id) => {
          const active = scenario === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeScenario(id)}
              title={t.scenarios[id].description}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                active
                  ? id === 'fertilization'
                    ? 'bg-amber-600 text-cream shadow-sm'
                    : 'bg-espresso text-cream shadow-sm'
                  : 'text-cocoa hover:text-espresso'
              }`}
            >
              <span className="hidden sm:inline">{t.scenarios[id].label}</span>
              <span className="sm:hidden">{t.scenarios[id].shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Right Actions: Tour, EN/ES, About */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onStartTour}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
            isTourOpen
              ? 'border-estrogen bg-estrogen text-cream shadow-sm'
              : 'border-estrogen/35 bg-estrogen/10 text-estrogen hover:bg-estrogen/15'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.app.tourButton}</span>
          <span className="sm:hidden">{t.app.resumeTour}</span>
        </button>

        {/* Bilingual EN / ES Toggle */}
        <div
          role="group"
          aria-label="Language"
          className="flex items-center rounded-full border border-espresso/15 bg-cream p-0.5"
        >
          {(['en', 'es'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onChangeLocale(lang)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                locale === lang
                  ? 'bg-espresso text-cream'
                  : 'text-cocoa hover:text-espresso'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenDisclaimer}
          aria-label={t.app.aboutButton}
          title={t.app.aboutButton}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-espresso/15 bg-cream text-cocoa transition-colors hover:border-espresso/30 hover:text-espresso"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
