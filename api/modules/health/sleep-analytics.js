/**
 * Pure, deterministic sleep analytics engine for the backend.
 * Single source of truth for web, mobile, and Telegram clients.
 * No req/res, no fs — directly unit-testable.
 */

function toMinutes(record) {
  const direct = Number(record?.durationMinutes ?? record?.totalMinutes ?? record?.minutes);
  if (Number.isFinite(direct) && direct > 0) return direct;
  const hours = Number(record?.durationHours ?? record?.hours);
  if (Number.isFinite(hours) && hours > 0) return Math.round(hours * 60);
  if (record?.startTime && record?.endTime) {
    const start = new Date(record.startTime).getTime();
    const end = new Date(record.endTime).getTime();
    if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
      return Math.round((end - start) / 60000);
    }
  }
  return 0;
}

function stageMinutes(record, key) {
  const v = Number(record?.stages?.[key] ?? record?.[key] ?? 0);
  return Number.isFinite(v) && v >= 0 ? v : 0;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

/**
 * Compute authoritative sleep analytics from sleep session records.
 * @param {Array<object>} records
 * @param {{ targetHours?: number, days?: number }} [opts]
 */
export function computeSleepAnalytics(records = [], opts = {}) {
  const targetHours = Number.isFinite(Number(opts.targetHours)) && Number(opts.targetHours) > 0
    ? clamp(Number(opts.targetHours), 4, 12)
    : 8;
  const targetMinutes = Math.round(targetHours * 60);
  const windowDays = clamp(Math.round(Number(opts.days) || 30), 1, 180);

  const valid = (Array.isArray(records) ? records : [])
    .map(r => ({
      date: typeof r?.date === 'string' ? r.date.slice(0, 10) : (typeof r?.endTime === 'string' ? r.endTime.slice(0, 10) : null),
      minutes: toMinutes(r),
      deep: stageMinutes(r, 'deep') || stageMinutes(r, 'deepMinutes'),
      rem: stageMinutes(r, 'rem') || stageMinutes(r, 'remMinutes'),
      light: stageMinutes(r, 'light') || stageMinutes(r, 'lightMinutes'),
      awake: stageMinutes(r, 'awake') || stageMinutes(r, 'awakeMinutes'),
    }))
    .filter(r => r.minutes > 0)
    .slice(0, windowDays);

  if (valid.length === 0) {
    return {
      hasData: false,
      daysAnalyzed: 0,
      targetHours,
      avgDurationMinutes: 0,
      avgDurationHours: 0,
      minDurationMinutes: 0,
      maxDurationMinutes: 0,
      sleepDebtMinutes: 0,
      sleepDebtHours: 0,
      consistencyScore: 0,
      qualityScore: 0,
      trend: 'neutral',
      stagesAvgMinutes: { deep: 0, rem: 0, light: 0, awake: 0 },
    };
  }

  const totalMinutes = valid.reduce((sum, r) => sum + r.minutes, 0);
  const avgDurationMinutes = Math.round(totalMinutes / valid.length);
  const minDurationMinutes = Math.min(...valid.map(r => r.minutes));
  const maxDurationMinutes = Math.max(...valid.map(r => r.minutes));

  const sleepDebtMinutes = Math.max(0, valid.length * targetMinutes - totalMinutes);

  const variance = valid.reduce((sum, r) => sum + Math.pow(r.minutes - avgDurationMinutes, 2), 0) / valid.length;
  const stdDevMinutes = Math.sqrt(variance);
  const consistencyScore = Math.round(clamp(100 - (stdDevMinutes / 120) * 100, 0, 100));

  const durationRatio = clamp(avgDurationMinutes / targetMinutes, 0, 1.15);
  const qualityScore = Math.round(clamp(durationRatio * 70 + (consistencyScore / 100) * 30, 0, 100));

  let trend = 'neutral';
  if (valid.length >= 4) {
    const mid = Math.floor(valid.length / 2);
    const recentAvg = valid.slice(0, mid).reduce((s, r) => s + r.minutes, 0) / mid;
    const olderAvg = valid.slice(mid).reduce((s, r) => s + r.minutes, 0) / (valid.length - mid);
    if (recentAvg - olderAvg >= 15) trend = 'improving';
    else if (olderAvg - recentAvg >= 15) trend = 'declining';
  }

  const stagesAvgMinutes = {
    deep: Math.round(valid.reduce((s, r) => s + r.deep, 0) / valid.length),
    rem: Math.round(valid.reduce((s, r) => s + r.rem, 0) / valid.length),
    light: Math.round(valid.reduce((s, r) => s + r.light, 0) / valid.length),
    awake: Math.round(valid.reduce((s, r) => s + r.awake, 0) / valid.length),
  };

  return {
    hasData: true,
    daysAnalyzed: valid.length,
    targetHours,
    avgDurationMinutes,
    avgDurationHours: round1(avgDurationMinutes / 60),
    minDurationMinutes,
    maxDurationMinutes,
    sleepDebtMinutes,
    sleepDebtHours: round1(sleepDebtMinutes / 60),
    consistencyScore,
    qualityScore,
    trend,
    stagesAvgMinutes,
  };
}
