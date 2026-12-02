import type {
  CycleLandmarks,
  CycleSamplePoint,
  CycleSnapshot,
  HormoneId,
  HormoneTrend,
  MucusStage,
  OrganId,
  PhaseId,
  ScenarioId,
} from '../types/cycle';

export const HORMONE_TARGET_ORGANS: Record<HormoneId, OrganId[]> = {
  fsh: ['ovary'],
  lh: ['ovary', 'fallopian'],
  estrogen: ['endometrium', 'uterus', 'cervix', 'ovary'],
  progesterone: ['endometrium', 'uterus', 'ovary', 'cervix'],
};

export const HORMONE_META: Record<
  HormoneId,
  { color: string; bgSoft: string; strokeDash?: string }
> = {
  estrogen: { color: '#D95F69', bgSoft: 'rgba(217, 95, 105, 0.12)' },
  progesterone: {
    color: '#8C5383',
    bgSoft: 'rgba(140, 83, 131, 0.12)',
    strokeDash: '6 3',
  },
  fsh: {
    color: '#5B8A72',
    bgSoft: 'rgba(91, 138, 114, 0.12)',
    strokeDash: '2 3',
  },
  lh: { color: '#D48A2A', bgSoft: 'rgba(212, 138, 42, 0.14)' },
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function gaussian(x: number, center: number, sigma: number): number {
  const z = (x - center) / sigma;
  return Math.exp(-0.5 * z * z);
}

export function getCycleLandmarks(cycleLength: number): CycleLandmarks {
  const clampedLength = clamp(Math.round(cycleLength), 21, 35);
  const menstrualEnd = clampedLength <= 22 ? 4.5 : 5;
  const ovulationDay = clampedLength - 14;
  return {
    cycleLength: clampedLength,
    menstrualEnd,
    ovulationDay,
    ovulationPhaseStart: ovulationDay - 0.85,
    ovulationPhaseEnd: ovulationDay + 0.85,
    fertileStart: Math.max(1, ovulationDay - 4),
    fertileEnd: Math.min(clampedLength, ovulationDay + 1),
    implantationDay: ovulationDay + 7,
  };
}

function computeRawHormones(
  day: number,
  landmarks: CycleLandmarks,
  scenario: ScenarioId
): {
  estrogen: number;
  progesterone: number;
  fsh: number;
  lh: number;
  bbtShift: number;
} {
  const { cycleLength, menstrualEnd, ovulationDay } = landmarks;
  const ovPeakDay = ovulationDay - 1.15;
  const lhPeakDay = ovulationDay - 0.6;

  // Estrogen: low during menses, dramatic pre-ovulatory peak, dip, luteal dome
  const estRiseSigma = Math.max(1.35, (ovPeakDay - menstrualEnd * 0.45) * 0.36);
  const estPreOvPeak =
    day <= ovPeakDay
      ? 78 * gaussian(day, ovPeakDay, estRiseSigma)
      : 78 * gaussian(day, ovPeakDay, 1.35);

  // Secondary luteal dome centered around ov + 7
  const lutealMid = ovulationDay + 7;
  const estLutealStandard =
    44 *
    gaussian(day, lutealMid, 3.3) *
    smoothstep(ovulationDay + 0.4, ovulationDay + 2.5, day) *
    (1 - 0.72 * smoothstep(ovulationDay + 10.5, cycleLength, day));

  const estLutealFert =
    44 *
      gaussian(day, lutealMid, 3.6) *
      smoothstep(ovulationDay + 0.4, ovulationDay + 2.5, day) +
    64 * smoothstep(ovulationDay + 6.5, cycleLength, day);

  const estPostDropSuppression =
    day > ovPeakDay && day < ovulationDay + 2
      ? 1 - 0.18 * gaussian(day, ovulationDay + 0.8, 0.75)
      : 1;

  const estrogen = clamp(
    (14 +
      estPreOvPeak +
      (scenario === 'fertilization' ? estLutealFert : estLutealStandard)) *
      estPostDropSuppression,
    8,
    98
  );

  // LH: calm baseline with sharp mid-cycle surge triggering ovulation
  const lh = clamp(10 + 86 * gaussian(day, lhPeakDay, 0.58), 6, 98);

  // FSH: early follicular recruitment rise, co-surge at ovulation, gentle end-of-cycle rise in standard
  const earlyFshCenter = Math.min(3.3, menstrualEnd - 1.3);
  const earlyFshRise =
    28 * gaussian(day, earlyFshCenter, 1.45) * smoothstep(0.8, 2.0, day);
  const ovFshSurge = 50 * gaussian(day, lhPeakDay, 0.68);
  const endFshNudge =
    scenario === 'standard'
      ? 13 * smoothstep(cycleLength - 3.2, cycleLength, day)
      : -3 * smoothstep(ovulationDay + 5, cycleLength, day);
  const fsh = clamp(14 + earlyFshRise + ovFshSurge + endFshNudge, 8, 90);

  // Progesterone: flat low pre-ovulation, climbs steeply post-ovulation
  const postOvRamp = smoothstep(ovulationDay - 0.2, ovulationDay + 4.8, day);
  const lutealDome = 82 * postOvRamp;
  let progesteroneRaw = 6 + lutealDome;

  if (scenario === 'standard') {
    const preMenstrualDrop = smoothstep(ovulationDay + 8.5, cycleLength, day);
    progesteroneRaw = 6 + lutealDome * (1 - 0.975 * preMenstrualDrop);
  } else {
    const hcgSupport = 8 * smoothstep(ovulationDay + 6.5, cycleLength, day);
    progesteroneRaw = 6 + lutealDome + hcgSupport;
  }
  const progesterone = clamp(progesteroneRaw, 4, 98);

  // BBT shift (0..1): slight pre-ov dip then sustained progesterone-driven elevation
  const preOvDip = -0.18 * gaussian(day, ovulationDay - 0.5, 0.55);
  const thermogenicRise = smoothstep(ovulationDay - 0.15, ovulationDay + 1.8, day);
  const bbtDrop =
    scenario === 'standard'
      ? 1 - 0.85 * smoothstep(ovulationDay + 10.5, cycleLength, day)
      : 1 + 0.14 * smoothstep(ovulationDay + 7.5, cycleLength, day);
  const bbtShift = clamp(preOvDip + thermogenicRise * bbtDrop, -0.22, 1.15);

  return { estrogen, progesterone, fsh, lh, bbtShift };
}

function getTrend(current: number, previous: number): HormoneTrend {
  const delta = current - previous;
  if (current >= 74 && Math.abs(delta) < 8) return 'peak';
  if (delta >= 2.2) return 'rising';
  if (delta <= -2.2) return 'falling';
  if (current >= 42) return 'steady';
  return 'low';
}

export function getCycleSnapshot(
  rawDay: number,
  rawCycleLength: number,
  scenario: ScenarioId
): CycleSnapshot {
  const landmarks = getCycleLandmarks(rawCycleLength);
  const {
    cycleLength,
    menstrualEnd,
    ovulationDay,
    ovulationPhaseStart,
    ovulationPhaseEnd,
    fertileStart,
    fertileEnd,
    implantationDay,
  } = landmarks;

  const day = clamp(rawDay, 1, cycleLength);

  // Phase determination (in fertilization mode, post-ovulation stays luteal/implanted without shedding)
  let phase: PhaseId = 'follicular';
  if (day <= menstrualEnd) {
    phase = 'menstrual';
  } else if (day < ovulationPhaseStart) {
    phase = 'follicular';
  } else if (day <= ovulationPhaseEnd) {
    phase = 'ovulation';
  } else {
    phase = 'luteal';
  }

  const curr = computeRawHormones(day, landmarks, scenario);
  const prev = computeRawHormones(Math.max(1, day - 0.65), landmarks, scenario);

  const hormones: Record<HormoneId, number> = {
    estrogen: Math.round(curr.estrogen * 10) / 10,
    progesterone: Math.round(curr.progesterone * 10) / 10,
    fsh: Math.round(curr.fsh * 10) / 10,
    lh: Math.round(curr.lh * 10) / 10,
  };

  const hormoneTrends: Record<HormoneId, HormoneTrend> = {
    estrogen: getTrend(curr.estrogen, prev.estrogen),
    progesterone: getTrend(curr.progesterone, prev.progesterone),
    fsh: getTrend(curr.fsh, prev.fsh),
    lh: getTrend(curr.lh, prev.lh),
  };

  const bbtC = Math.round((36.35 + 0.43 * curr.bbtShift) * 100) / 100;
  const bbtF = Math.round(((bbtC * 9) / 5 + 32) * 10) / 10;
  const isBbtElevated = bbtC >= 36.62;

  // Endometrial thickness (2.2 mm -> 14.6 mm)
  let endometrialThicknessMm = 2.3;
  if (day <= menstrualEnd) {
    const shedProgress = smoothstep(1, menstrualEnd, day);
    endometrialThicknessMm = lerp(10.2, 2.3, shedProgress);
  } else if (day <= ovulationDay) {
    const prolifProgress = smoothstep(menstrualEnd, ovulationDay, day);
    endometrialThicknessMm = lerp(2.3, 10.2, prolifProgress);
  } else if (day <= ovulationDay + 8) {
    const secProgress = smoothstep(ovulationDay, ovulationDay + 8, day);
    endometrialThicknessMm = lerp(10.2, 13.2, secProgress);
  } else if (scenario === 'standard') {
    const compactProgress = smoothstep(ovulationDay + 8, cycleLength, day);
    endometrialThicknessMm = lerp(13.2, 11.4, compactProgress);
  } else {
    const deciduaProgress = smoothstep(ovulationDay + 8, cycleLength, day);
    endometrialThicknessMm = lerp(13.2, 14.6, deciduaProgress);
  }
  endometrialThicknessMm = Math.round(endometrialThicknessMm * 10) / 10;

  const endometrialVascularity = clamp(
    day <= menstrualEnd
      ? lerp(0.55, 0.14, smoothstep(1, menstrualEnd, day))
      : day <= ovulationDay
        ? lerp(0.14, 0.62, smoothstep(menstrualEnd, ovulationDay, day))
        : scenario === 'standard'
          ? lerp(0.62, 0.92, smoothstep(ovulationDay, ovulationDay + 8, day)) *
            (1 - 0.15 * smoothstep(ovulationDay + 11, cycleLength, day))
          : lerp(0.62, 1.0, smoothstep(ovulationDay, cycleLength, day)),
    0.1,
    1
  );

  const sheddingIntensity =
    day <= menstrualEnd + 0.3
      ? clamp(
          Math.sin(clamp((day - 1) / (menstrualEnd - 0.6), 0, 1) * Math.PI) *
            1.15,
          0,
          1
        )
      : 0;

  // Follicle & Corpus Luteum dynamics
  const follicleGrowth =
    day <= ovulationDay
      ? lerp(0.14, 1.0, smoothstep(1, ovulationDay, day))
      : clamp(1 - smoothstep(ovulationDay, ovulationDay + 0.75, day), 0, 1);

  const follicleDiameterMm = Math.round((4 + 18 * follicleGrowth) * 10) / 10;

  const ovulationReleaseProgress =
    day >= ovulationDay - 0.55 && day <= ovulationDay + 1.2
      ? smoothstep(ovulationDay - 0.45, ovulationDay + 0.45, day)
      : day > ovulationDay + 1.2
        ? 1
        : 0;

  // Egg / blastocyst travel along fallopian tube
  let eggTubeProgress = -1;
  let eggVisibility = 0;
  let isFertilizedCluster = false;

  if (scenario === 'standard') {
    if (day >= ovulationDay - 0.1 && day <= ovulationDay + 2.8) {
      eggTubeProgress = clamp((day - ovulationDay + 0.1) / 2.9, 0, 1) * 0.55;
      eggVisibility =
        smoothstep(ovulationDay - 0.1, ovulationDay + 0.25, day) *
        (1 - smoothstep(ovulationDay + 1.9, ovulationDay + 2.8, day));
    }
  } else {
    if (day >= ovulationDay - 0.1 && day <= ovulationDay + 7.2) {
      eggTubeProgress = smoothstep(ovulationDay - 0.1, ovulationDay + 6.5, day);
      eggVisibility =
        smoothstep(ovulationDay - 0.1, ovulationDay + 0.25, day) *
        (1 - smoothstep(ovulationDay + 6.7, ovulationDay + 7.2, day));
      isFertilizedCluster = day >= ovulationDay + 0.6;
    }
  }

  const isImplanted = scenario === 'fertilization' && day >= implantationDay;

  // Corpus luteum blooms after ovulation; regresses into corpus albicans in standard late luteal
  let corpusLuteumVitality = 0;
  let corpusAlbicansProgress = 0;
  if (day >= ovulationDay + 0.3) {
    const bloom = smoothstep(ovulationDay + 0.3, ovulationDay + 3.0, day);
    if (scenario === 'standard') {
      const regress = smoothstep(ovulationDay + 8.5, cycleLength, day);
      corpusLuteumVitality = bloom * (1 - 0.85 * regress);
      corpusAlbicansProgress = regress;
    } else {
      corpusLuteumVitality = bloom * (0.9 + 0.1 * smoothstep(ovulationDay + 7, cycleLength, day));
      corpusAlbicansProgress = 0;
    }
  }

  // Cervical mucus & openness
  let mucusStage: MucusStage = 'dry';
  if (day <= menstrualEnd) {
    mucusStage = 'menstrual';
  } else if (day < ovulationDay - 4.5) {
    mucusStage = 'dry';
  } else if (day < ovulationDay - 2.3) {
    mucusStage = 'creamy';
  } else if (day <= ovulationDay + 1.1) {
    mucusStage = 'eggwhite';
  } else {
    mucusStage = 'thick';
  }

  const cervixOpenness = clamp(
    0.18 +
      0.78 * gaussian(day, ovulationDay - 0.2, 1.55) +
      0.22 * gaussian(day, 2.5, 1.3),
    0.12,
    1
  );

  const isFertileWindow = day >= fertileStart && day <= fertileEnd;

  return {
    day: Math.round(day * 10) / 10,
    cycleLength,
    scenario,
    phase,
    menstrualEnd,
    ovulationDay,
    fertileStart,
    fertileEnd,
    isFertileWindow,
    implantationDay,
    isImplanted,
    hormones,
    hormoneTrends,
    bbtC,
    bbtF,
    isBbtElevated,
    endometrialThicknessMm,
    endometrialVascularity,
    sheddingIntensity,
    follicleGrowth,
    follicleDiameterMm,
    ovulationReleaseProgress,
    eggTubeProgress,
    eggVisibility,
    isFertilizedCluster,
    corpusLuteumVitality,
    corpusAlbicansProgress,
    mucusStage,
    cervixOpenness,
  };
}

export function sampleCycleSeries(
  cycleLength: number,
  scenario: ScenarioId,
  sampleCount = 112
): CycleSamplePoint[] {
  const landmarks = getCycleLandmarks(cycleLength);
  const points: CycleSamplePoint[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const day = 1 + (i / (sampleCount - 1)) * (landmarks.cycleLength - 1);
    const raw = computeRawHormones(day, landmarks, scenario);
    points.push({
      day,
      estrogen: raw.estrogen,
      progesterone: raw.progesterone,
      fsh: raw.fsh,
      lh: raw.lh,
      bbtC: 36.35 + 0.43 * raw.bbtShift,
    });
  }
  return points;
}

export function getPhaseJumpDay(phase: PhaseId, cycleLength: number): number {
  const landmarks = getCycleLandmarks(cycleLength);
  switch (phase) {
    case 'menstrual':
      return 2.5;
    case 'follicular':
      return Math.round(((landmarks.menstrualEnd + landmarks.ovulationDay - 1) / 2) * 10) / 10;
    case 'ovulation':
      return landmarks.ovulationDay;
    case 'luteal':
      return Math.min(landmarks.cycleLength, landmarks.ovulationDay + 7);
  }
}
