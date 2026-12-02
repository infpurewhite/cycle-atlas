import assert from 'node:assert/strict';
import { getCycleLandmarks, getCycleSnapshot, sampleCycleSeries } from '../src/data/cycleModel.ts';

for (const cycleLength of [21, 28, 35]) {
  const landmarks = getCycleLandmarks(cycleLength);
  assert.equal(
    landmarks.ovulationDay,
    cycleLength - 14,
    `Ovulation day should be cycleLength - 14 for ${cycleLength}d cycle`
  );

  for (const scenario of ['standard', 'fertilization'] as const) {
    let lhPeakVal = -1;
    let lhPeakDay = -1;
    let maxProgPreOv = -1;
    let maxProgLuteal = -1;
    let minBbtPreOv = 99;
    let maxBbtLuteal = -99;

    for (let d = 1; d <= cycleLength; d += 0.25) {
      const snap = getCycleSnapshot(d, cycleLength, scenario);

      // Ensure finite values and valid ranges
      for (const [key, val] of Object.entries(snap.hormones)) {
        assert.ok(Number.isFinite(val), `${key} must be finite at day ${d}`);
        assert.ok(val >= 0 && val <= 100, `${key} out of 0..100 range: ${val}`);
      }
      assert.ok(Number.isFinite(snap.bbtC) && snap.bbtC > 35 && snap.bbtC < 38);
      assert.ok(
        Number.isFinite(snap.endometrialThicknessMm) &&
          snap.endometrialThicknessMm >= 2 &&
          snap.endometrialThicknessMm <= 16
      );

      if (snap.hormones.lh > lhPeakVal) {
        lhPeakVal = snap.hormones.lh;
        lhPeakDay = d;
      }
      if (d < landmarks.ovulationDay - 0.6) {
        maxProgPreOv = Math.max(maxProgPreOv, snap.hormones.progesterone);
        minBbtPreOv = Math.min(minBbtPreOv, snap.bbtC);
      }
      if (d >= landmarks.ovulationDay + 2) {
        maxProgLuteal = Math.max(maxProgLuteal, snap.hormones.progesterone);
        maxBbtLuteal = Math.max(maxBbtLuteal, snap.bbtC);
      }
    }

    assert.ok(
      lhPeakDay >= landmarks.ovulationDay - 1.2 && lhPeakDay <= landmarks.ovulationDay,
      `LH peak day ${lhPeakDay} outside window for ${cycleLength}d`
    );
    assert.ok(lhPeakVal > 85, `LH peak ${lhPeakVal} too low for ${cycleLength}d`);
    assert.ok(maxProgPreOv < 15, `Pre-ov progesterone ${maxProgPreOv} too high`);
    assert.ok(maxProgLuteal > 80, `Luteal progesterone ${maxProgLuteal} too low`);
    assert.ok(
      maxBbtLuteal - minBbtPreOv >= 0.35,
      `BBT rise ${maxBbtLuteal - minBbtPreOv} too small for ${cycleLength}d`
    );

    const day1 = getCycleSnapshot(1, cycleLength, scenario);
    const day5 = getCycleSnapshot(landmarks.menstrualEnd, cycleLength, scenario);
    const midLuteal = getCycleSnapshot(landmarks.ovulationDay + 7.5, cycleLength, scenario);
    const lastDay = getCycleSnapshot(cycleLength, cycleLength, scenario);

    assert.ok(day1.endometrialThicknessMm > 9, `Day 1 thickness ${day1.endometrialThicknessMm} <= 9`);
    assert.ok(day5.endometrialThicknessMm < 3, `Menstrual end thickness ${day5.endometrialThicknessMm} >= 3`);
    assert.ok(midLuteal.endometrialThicknessMm > 12, `Mid-luteal thickness ${midLuteal.endometrialThicknessMm} <= 12`);

    if (scenario === 'standard') {
      assert.ok(
        lastDay.hormones.progesterone < 20,
        `Standard end progesterone ${lastDay.hormones.progesterone} >= 20`
      );
    } else {
      assert.ok(
        lastDay.hormones.progesterone > 85,
        `Fertilization end progesterone ${lastDay.hormones.progesterone} <= 85`
      );
      assert.ok(
        lastDay.endometrialThicknessMm > 14,
        `Fertilization end thickness ${lastDay.endometrialThicknessMm} <= 14`
      );
      assert.ok(lastDay.isImplanted, 'Should be implanted at cycle end in fertilization mode');
    }

    const series = sampleCycleSeries(cycleLength, scenario, 80);
    assert.equal(series.length, 80);
  }
}

console.log('PASS: All cycle physiology model assertions succeeded for 21d, 28d, and 35d cycles.');
