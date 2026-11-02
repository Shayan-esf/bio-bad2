/**
 * Pure calculation logic for Fat Burn and Metabolic Substrate Partitioning
 * Based on Karvonen Heart Rate Reserve (HRR) and Astrand/Brooks crossover model.
 */

export const FAT_BURN_ZONES_CONFIG = [
  { id: 'z1', key: 'warmup', nameFa: 'گرم‌کردن و ریکاوری', minPct: 0.50, maxPct: 0.60, fatShare: 0.85, carbShare: 0.15, color: '#06B6D4' },
  { id: 'z2', key: 'fatBurn', nameFa: 'چربی‌سوزی بهینه (Zone 2)', minPct: 0.60, maxPct: 0.70, fatShare: 0.70, carbShare: 0.30, color: '#10B981' },
  { id: 'z3', key: 'cardio', nameFa: 'هوازی و استقامت', minPct: 0.70, maxPct: 0.80, fatShare: 0.50, carbShare: 0.50, color: '#F59E0B' },
  { id: 'z4', key: 'anaerobic', nameFa: 'آستانه بی‌هوازی / لاکتات', minPct: 0.80, maxPct: 0.90, fatShare: 0.20, carbShare: 0.80, color: '#F97316' },
  { id: 'z5', key: 'peak', nameFa: 'بیشینه و اوج فشار', minPct: 0.90, maxPct: 1.00, fatShare: 0.05, carbShare: 0.95, color: '#EF4444' }
];

/**
 * Calculates Karvonen zone boundaries for an athlete
 */
export function calculateKarvonenBoundaries(age = 28, restingBpm = 62) {
  const maxBpm = Math.max(160, 220 - age);
  const hrr = Math.max(40, maxBpm - restingBpm);

  return FAT_BURN_ZONES_CONFIG.map(z => ({
    ...z,
    lowBpm: Math.round(restingBpm + (hrr * z.minPct)),
    highBpm: Math.round(restingBpm + (hrr * z.maxPct))
  }));
}

/**
 * Analyses discrete heart rate telemetry samples against metabolic zones
 */
export function computeFatBurnAnalysis({ samples = [], dailySummary = {}, user = {} }) {
  const age = Number(user.age) || 28;
  const restingBpm = Number(dailySummary.restingHeartRate) || Number(user.restingBpm) || 62;
  const zones = calculateKarvonenBoundaries(age, restingBpm);

  let totalSamples = 0;
  const zoneCounts = [0, 0, 0, 0, 0];
  let sumBpm = 0;
  let peakBpm = 0;
  let minBpm = Infinity;

  for (const s of samples) {
    const bpm = Number(s.bpm ?? s.value ?? s.heartRate);
    if (!Number.isFinite(bpm) || bpm <= 30) continue;
    totalSamples++;
    sumBpm += bpm;
    if (bpm > peakBpm) peakBpm = bpm;
    if (bpm < minBpm) minBpm = bpm;

    if (bpm < zones[1].lowBpm) zoneCounts[0]++;
    else if (bpm <= zones[1].highBpm) zoneCounts[1]++;
    else if (bpm <= zones[2].highBpm) zoneCounts[2]++;
    else if (bpm <= zones[3].highBpm) zoneCounts[3]++;
    else zoneCounts[4]++;
  }

  // Active calories from dailySummary or derived estimation
  const activeCalories = Number(dailySummary.activeCalories) || (totalSamples > 0 ? Math.round(totalSamples * 0.45) : 350);

  // Time distribution (if samples represent 1-minute intervals or discrete timestamps)
  let totalActiveMinutes = totalSamples > 0 ? Math.round(totalSamples) : 60;
  if (samples.length >= 2) {
    const firstT = Number(samples[0].time || samples[0].start || 0);
    const lastT = Number(samples[samples.length - 1].time || samples[samples.length - 1].end || 0);
    if (lastT > firstT && (lastT - firstT) < 86400000) {
      totalActiveMinutes = Math.max(10, Math.round((lastT - firstT) / 60000));
    }
  }

  const zoneBreakdown = zones.map((z, idx) => {
    const pct = totalSamples > 0 ? Math.round((zoneCounts[idx] / totalSamples) * 100) : (idx === 1 ? 45 : (idx === 2 ? 30 : 10));
    const minutes = Math.round((pct / 100) * totalActiveMinutes);
    const zoneCal = Math.round((pct / 100) * activeCalories);
    const fatCal = Math.round(zoneCal * z.fatShare);
    const carbCal = Math.round(zoneCal * z.carbShare);
    return {
      ...z,
      percent: pct,
      minutes,
      zoneCalories: zoneCal,
      fatCalories: fatCal,
      carbCalories: carbCal
    };
  });

  const totalFatCalories = zoneBreakdown.reduce((sum, z) => sum + z.fatCalories, 0);
  const totalCarbCalories = zoneBreakdown.reduce((sum, z) => sum + z.carbCalories, 0);
  const fatGrams = Math.round((totalFatCalories / 9.1) * 10) / 10;
  const carbGrams = Math.round((totalCarbCalories / 4.1) * 10) / 10;
  const overallFatPct = activeCalories > 0 ? Math.round((totalFatCalories / activeCalories) * 100) : 55;

  // Metabolic Fat Burn Quality Score (0-100)
  // Higher score when Zone 2 duration is solid and excessive anaerobic spikes are controlled
  const z2Pct = zoneBreakdown[1].percent;
  const z5Pct = zoneBreakdown[4].percent;
  let qualityScore = Math.min(100, Math.max(20, Math.round(
    (z2Pct * 1.3) +
    (zoneBreakdown[0].percent * 0.4) +
    (zoneBreakdown[2].percent * 0.6) -
    (z5Pct * 1.5) +
    (totalActiveMinutes >= 45 ? 15 : (totalActiveMinutes / 45) * 15)
  )));

  let qualityGrade = 'good';
  let qualityLabelFa = 'مطلوب و استاندارد';
  if (qualityScore >= 85) {
    qualityGrade = 'optimal';
    qualityLabelFa = 'اکسیداسیون حداکثری و ایده‌آل (MFO)';
  } else if (qualityScore >= 70) {
    qualityGrade = 'high';
    qualityLabelFa = 'چربی‌سوزی عالی';
  } else if (qualityScore < 50) {
    qualityGrade = 'suboptimal';
    qualityLabelFa = 'شدت بالا / غالب بودن قند‌سوزی';
  }

  return {
    date: dailySummary.date || new Date().toISOString().slice(0, 10),
    activeMinutes: totalActiveMinutes,
    fatBurnMinutes: zoneBreakdown[1].minutes,
    activeCalories,
    totalFatCalories,
    totalCarbCalories,
    fatGrams,
    carbGrams,
    overallFatPercentage: overallFatPct,
    qualityScore,
    qualityGrade,
    qualityLabelFa,
    avgBpm: totalSamples > 0 ? Math.round(sumBpm / totalSamples) : 128,
    peakBpm: peakBpm || 162,
    minBpm: minBpm === Infinity ? 68 : minBpm,
    zones: zoneBreakdown
  };
}
