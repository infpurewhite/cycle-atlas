export type Locale = 'en' | 'es';

export type ScenarioId = 'standard' | 'fertilization';

export type PhaseId = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export type ViewMode = 'cutaway' | 'exterior' | 'xray';

export type OrganId =
  | 'uterus'
  | 'endometrium'
  | 'ovary'
  | 'fallopian'
  | 'cervix';

export type HormoneId = 'estrogen' | 'progesterone' | 'fsh' | 'lh';

export type MucusStage =
  | 'menstrual'
  | 'dry'
  | 'creamy'
  | 'eggwhite'
  | 'thick';

export type HormoneTrend = 'low' | 'rising' | 'peak' | 'steady' | 'falling';

export interface CycleLandmarks {
  cycleLength: number;
  menstrualEnd: number;
  ovulationDay: number;
  ovulationPhaseStart: number;
  ovulationPhaseEnd: number;
  fertileStart: number;
  fertileEnd: number;
  implantationDay: number;
}

export interface CycleSnapshot {
  day: number;
  cycleLength: number;
  scenario: ScenarioId;
  phase: PhaseId;
  menstrualEnd: number;
  ovulationDay: number;
  fertileStart: number;
  fertileEnd: number;
  isFertileWindow: boolean;
  implantationDay: number;
  isImplanted: boolean;
  hormones: Record<HormoneId, number>;
  hormoneTrends: Record<HormoneId, HormoneTrend>;
  bbtC: number;
  bbtF: number;
  isBbtElevated: boolean;
  endometrialThicknessMm: number;
  endometrialVascularity: number;
  sheddingIntensity: number;
  follicleGrowth: number;
  follicleDiameterMm: number;
  ovulationReleaseProgress: number;
  eggTubeProgress: number;
  eggVisibility: number;
  isFertilizedCluster: boolean;
  corpusLuteumVitality: number;
  corpusAlbicansProgress: number;
  mucusStage: MucusStage;
  cervixOpenness: number;
}

export interface CycleSamplePoint {
  day: number;
  estrogen: number;
  progesterone: number;
  fsh: number;
  lh: number;
  bbtC: number;
}
