import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Locale } from '../types/cycle';
import { TOUR_STEPS } from '../data/tourSteps';
import { TRANSLATIONS } from '../i18n/translations';

interface TourOverlayProps {
  locale: Locale;
  stepIndex: number;
  onSelectStep: (index: number) => void;
  onClose: () => void;
}

export function TourOverlay({
  locale,
  stepIndex,
  onSelectStep,
  onClose,
}: TourOverlayProps) {
  const t = TRANSLATIONS[locale];
  const stepConfig = TOUR_STEPS[stepIndex];
  const stepText = t.tour.steps[stepConfig.id];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  return (
    <div className="pointer-events-auto absolute inset-x-3 bottom-3 z-20 mx-auto max-w-md rounded-2xl border border-espresso/15 bg-cream/95 p-3.5 shadow-soft backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full bg-estrogen/12 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-estrogen">
          {t.tour.stepLabel} {stepIndex + 1} / {TOUR_STEPS.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.tour.close}
          className="rounded-full p-1 text-cocoa transition-colors hover:bg-linen hover:text-espresso"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <h3 className="mt-1.5 font-serif text-base font-semibold text-espresso">
        {stepText.title}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-cocoa sm:text-[13px]">
        {stepText.body}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2">
        {/* Progress Dots */}
        <div className="flex items-center gap-1.5">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectStep(idx)}
              aria-label={`${t.tour.stepLabel} ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === stepIndex
                  ? 'w-5 bg-estrogen'
                  : 'w-2 bg-espresso/20 hover:bg-espresso/40'
              }`}
            />
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-1.5">
          {!isFirst && (
            <button
              type="button"
              onClick={() => onSelectStep(stepIndex - 1)}
              className="flex items-center gap-1 rounded-full border border-espresso/15 bg-alabaster px-2.5 py-1 text-xs font-semibold text-espresso transition-colors hover:bg-linen"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>{t.tour.back}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => (isLast ? onClose() : onSelectStep(stepIndex + 1))}
            className="flex items-center gap-1 rounded-full bg-espresso px-3 py-1 text-xs font-semibold text-cream shadow-sm transition-colors hover:bg-espresso/90"
          >
            <span>{isLast ? t.tour.finish : t.tour.next}</span>
            {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
