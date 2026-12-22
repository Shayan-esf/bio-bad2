/* Shared blood-pressure classification and record filtering helpers (pure). */
export function classifyBp(sys, dia) {
  if (sys == null || dia == null) return 'unknown';
  if (sys >= 140 || dia >= 90) return 'stage2';
  if (sys >= 130 || dia >= 80) return 'stage1';
  if (sys >= 120 && dia < 80) return 'elevated';
  if (sys < 90 || dia < 60) return 'low';
  return 'optimal';
}

/**
 * Returns raw records or processed timeseries with card-specific statistics.
 */

export function createRangeContext(store, { fromTime, toTime }) {
  const from = fromTime ? Number(fromTime) : 0;
  const to = toTime ? Number(toTime) : Infinity;
  const dailyDates = Object.keys(store.dailySummaries || {}).sort();
  const isTimeInRange = time => {
    const t = Number(time || 0);
    return t >= from && t <= to;
  };
  const isDateInRange = dateStr => {
    if (!fromTime && !toTime) return true;
    const epoch = new Date(`${dateStr}T12:00:00Z`).getTime();
    return epoch >= from && epoch <= to;
  };
  return { from, to, dailyDates, isTimeInRange, isDateInRange };
}
