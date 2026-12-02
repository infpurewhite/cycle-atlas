import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Locale } from '../types/cycle';
import { TRANSLATIONS } from '../i18n/translations';

interface DisclaimerModalProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
}

export function DisclaimerModal({
  locale,
  isOpen,
  onClose,
}: DisclaimerModalProps) {
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-espresso/15 bg-cream p-6 shadow-soft"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="disclaimer-title"
            className="font-serif text-xl font-semibold text-espresso"
          >
            {t.disclaimer.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.disclaimer.close}
            className="rounded-full p-1.5 text-cocoa transition-colors hover:bg-linen hover:text-espresso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-cocoa">
          {t.disclaimer.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-espresso/10 bg-alabaster p-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-espresso">
            {t.disclaimer.variationTitle}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-cocoa">
            {t.disclaimer.variationBody}
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-espresso px-5 py-2 text-xs font-semibold text-cream transition-colors hover:bg-espresso/90"
          >
            {t.disclaimer.close}
          </button>
        </div>
      </div>
    </div>
  );
}
