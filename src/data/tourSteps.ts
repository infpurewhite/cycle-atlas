import type { HormoneId, OrganId, ScenarioId, ViewMode } from '../types/cycle';
import { getCycleLandmarks } from './cycleModel';

export type TourStepId =
  | 'menstrualReset'
  | 'fshRecruits'
  | 'estrogenBuilds'
  | 'lhOvulation'
  | 'progesteroneLuteal'
  | 'theFork';

export interface TourStepConfig {
  id: TourStepId;
  getDay: (cycleLength: number) => number;
  scenario: ScenarioId;
  focusOrgan: OrganId;
  highlightHormone: HormoneId;
  viewMode: ViewMode;
}

export const TOUR_STEPS: TourStepConfig[] = [
  {
    id: 'menstrualReset',
    getDay: () => 2.5,
    scenario: 'standard',
    focusOrgan: 'endometrium',
    highlightHormone: 'progesterone',
    viewMode: 'cutaway',
  },
  {
    id: 'fshRecruits',
    getDay: (cycleLength) => {
      const { menstrualEnd, ovulationDay } = getCycleLandmarks(cycleLength);
      return Math.min(ovulationDay - 2, Math.max(3.2, menstrualEnd + 1.2));
    },
    scenario: 'standard',
    focusOrgan: 'ovary',
    highlightHormone: 'fsh',
    viewMode: 'cutaway',
  },
  {
    id: 'estrogenBuilds',
    getDay: (cycleLength) => {
      const { ovulationDay } = getCycleLandmarks(cycleLength);
      return Math.max(4.5, ovulationDay - 2.3);
    },
    scenario: 'standard',
    focusOrgan: 'endometrium',
    highlightHormone: 'estrogen',
    viewMode: 'cutaway',
  },
  {
    id: 'lhOvulation',
    getDay: (cycleLength) => getCycleLandmarks(cycleLength).ovulationDay,
    scenario: 'standard',
    focusOrgan: 'ovary',
    highlightHormone: 'lh',
    viewMode: 'cutaway',
  },
  {
    id: 'progesteroneLuteal',
    getDay: (cycleLength) => getCycleLandmarks(cycleLength).ovulationDay + 6,
    scenario: 'standard',
    focusOrgan: 'endometrium',
    highlightHormone: 'progesterone',
    viewMode: 'cutaway',
  },
  {
    id: 'theFork',
    getDay: (cycleLength) => getCycleLandmarks(cycleLength).ovulationDay + 9,
    scenario: 'fertilization',
    focusOrgan: 'uterus',
    highlightHormone: 'progesterone',
    viewMode: 'cutaway',
  },
];
