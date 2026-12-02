import { Html } from '@react-three/drei';
import type { Locale, OrganId } from '../../types/cycle';
import { TRANSLATIONS } from '../../i18n/translations';

interface OrganHotspotsProps {
  locale: Locale;
  showLabels: boolean;
  selectedOrgan: OrganId | null;
  highlightedOrgans: OrganId[];
  onSelectOrgan: (organ: OrganId) => void;
}

const HOTSPOT_COORDS: Record<OrganId, [number, number, number]> = {
  uterus: [-1.08, 0.86, 0.35],
  endometrium: [0.02, 0.42, 0.22],
  ovary: [2.15, -0.32, 0.36],
  fallopian: [2.02, 1.54, 0.16],
  cervix: [0.68, -1.36, 0.36],
};

const ORGAN_ORDER: OrganId[] = [
  'uterus',
  'endometrium',
  'fallopian',
  'ovary',
  'cervix',
];

export function OrganHotspots({
  locale,
  showLabels,
  selectedOrgan,
  highlightedOrgans,
  onSelectOrgan,
}: OrganHotspotsProps) {
  if (!showLabels) return null;

  const t = TRANSLATIONS[locale];

  return (
    <>
      {ORGAN_ORDER.map((organId) => {
        const isSelected = selectedOrgan === organId;
        const isHighlighted = highlightedOrgans.includes(organId);
        const pos = HOTSPOT_COORDS[organId];
        return (
          <Html
            key={organId}
            position={pos}
            center
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'auto' }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectOrgan(organId);
              }}
              className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-tight shadow-sm backdrop-blur-md transition-all duration-200 ${
                isSelected
                  ? 'border-espresso bg-espresso text-cream shadow-md scale-105'
                  : isHighlighted
                    ? 'border-estrogen bg-cream/95 text-espresso ring-2 ring-estrogen/30'
                    : 'border-espresso/15 bg-cream/90 text-espresso hover:border-espresso/40 hover:bg-cream'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full transition-colors ${
                  isSelected
                    ? 'bg-amber-300'
                    : isHighlighted
                      ? 'bg-estrogen'
                      : 'bg-estrogen/60 group-hover:bg-estrogen'
                }`}
              />
              <span>{t.organs[organId].name}</span>
            </button>
          </Html>
        );
      })}
    </>
  );
}
