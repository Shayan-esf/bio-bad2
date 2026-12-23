/**
 * Pure, deterministic solar session stats & recommendation helpers.
 * Zero req/res, zero fs — directly unit-testable.
 */

export const SOLAR_SPF_THRESHOLD = 15;

export const SOLAR_PACKAGES = Object.freeze([
  { id: 'starter', sessions: 6, perWeek: 2 },
  { id: 'steady', sessions: 10, perWeek: 3 },
  { id: 'intensive', sessions: 16, perWeek: 4 },
]);

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function shiftIso(iso, days) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function sum(list) {
  return list.reduce((total, value) => total + (Number(value) || 0), 0);
}

/**
 * Recommended exposure duration (minutes) for a given UV index and SPF rating.
 * @param {number} uv
 * @param {number} spf
 * @returns {number}
 */
export function solarRecommendedMinutes(uv, spf) {
  const safeSpf = Number(spf) || 0;
  const safeUv = Number(uv) || 0;
  let base = safeSpf >= 30 ? 15 : safeSpf >= SOLAR_SPF_THRESHOLD ? 10 : 6;
  if (safeUv >= 8) base -= 4;
  else if (safeUv >= 6) base -= 2;
  return Math.max(4, base);
}

/**
 * Evaluate authoritative solar summary from persisted user state.
 * @param {object|null} state
 * @param {string} [today]
 * @returns {object}
 */
export function evaluateSolarSummary(state, today = todayIso()) {
  const raw = state?.solar && typeof state.solar === 'object' ? state.solar : {};
  const packageId = raw.packageId || 'steady';
  const pkg = SOLAR_PACKAGES.find(p => p.id === packageId) || SOLAR_PACKAGES[1];
  const visits = (Array.isArray(raw.visits) ? raw.visits : [])
    .filter(v => v && typeof v.d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v.d))
    .map(v => ({ ...v, d: v.d.slice(0, 10) }))
    .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));

  const weekStart = shiftIso(today, -6);
  const monthKey = today.slice(0, 7);
  const week = visits.filter(v => v.d >= weekStart && v.d <= today);
  const month = visits.filter(v => v.d.slice(0, 7) === monthKey);
  const protectedVisits = month.filter(v => (Number(v.spf) || 0) >= SOLAR_SPF_THRESHOLD);

  let streakWeeks = 0;
  for (let w = 0; w < 12; w += 1) {
    const end = shiftIso(today, -7 * w);
    const start = shiftIso(end, -6);
    if (visits.some(v => v.d >= start && v.d <= end)) streakWeeks += 1;
    else break;
  }

  return {
    date: today,
    packageId: pkg.id,
    perWeek: pkg.perWeek,
    sessionsInPackage: pkg.sessions,
    weekVisits: week.length,
    weekMinutes: sum(week.map(v => v.minutes)),
    monthVisits: month.length,
    monthMinutes: sum(month.map(v => v.minutes)),
    totalVisits: visits.length,
    avgUv: month.length ? Math.round((sum(month.map(v => v.uv)) / month.length) * 10) / 10 : 0,
    protectedPct: month.length ? Math.round((protectedVisits.length / month.length) * 100) : 0,
    streakWeeks,
    usedInPackage: month.length,
    remaining: Math.max(0, pkg.sessions - month.length),
    lastVisit: visits[0] || null,
  };
}
