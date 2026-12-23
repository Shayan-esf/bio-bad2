/**
 * Pure, deterministic menstrual cycle analytics engine for the backend.
 * Single source of truth for web, mobile, and Telegram clients.
 * No req/res, no fs — directly unit-testable.
 */

const DAY_MS = 86400000;

function parseIsoDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value)) return null;
  const d = new Date(value.slice(0, 10) + 'T00:00:00.000Z');
  return Number.isFinite(d.getTime()) ? d : null;
}

function addDaysIso(baseDate, days) {
  const next = new Date(baseDate.getTime() + days * DAY_MS);
  return next.toISOString().slice(0, 10);
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function phaseOf(cycleDay, periodLength, cycleLength) {
  const ovulationDay = Math.max(periodLength + 2, cycleLength - 14);
  if (cycleDay <= periodLength) return 'menstrual';
  if (cycleDay < ovulationDay - 1) return 'follicular';
  if (cycleDay <= ovulationDay + 1) return 'ovulatory';
  return 'luteal';
}

/**
 * Compute authoritative cycle phase and predictions from a user's womens store document.
 * @param {object|null} womensState
 * @param {{ now?: Date|string }} [opts]
 */
export function computeCycleAnalytics(womensState, opts = {}) {
  const state = womensState && typeof womensState === 'object' ? womensState : {};
  const todayRaw = opts.now ? new Date(opts.now) : new Date();
  const today = parseIsoDay(todayRaw.toISOString()) || new Date();

  const cycleLength = clamp(Math.round(Number(state.cycleLength ?? state.avgCycleLength) || 28), 21, 45);
  const periodLength = clamp(Math.round(Number(state.periodLength ?? state.avgPeriodLength) || 5), 2, 10);

  const lastStart = parseIsoDay(
    state.lastPeriodStart || state.lastPeriodDate || state.currentCycleStart ||
    (Array.isArray(state.periods) && state.periods[0]?.start)
  );

  const logs = Array.isArray(state.logs) ? state.logs : [];
  const symptomCounts = {};
  for (const entry of logs) {
    for (const sym of Array.isArray(entry?.symptoms) ? entry.symptoms : []) {
      const key = String(sym || '').trim();
      if (key) symptomCounts[key] = (symptomCounts[key] || 0) + 1;
    }
  }

  if (!lastStart) {
    return {
      hasData: false,
      cycleLength,
      periodLength,
      cycleDay: null,
      phase: 'unknown',
      daysUntilNextPeriod: null,
      nextPeriodDate: null,
      ovulationDate: null,
      fertileWindow: null,
      symptomCounts,
    };
  }

  const diffDays = Math.floor((today.getTime() - lastStart.getTime()) / DAY_MS);
  const normalizedDiff = diffDays >= 0 ? diffDays : 0;
  const cycleDay = (normalizedDiff % cycleLength) + 1;
  const cyclesElapsed = Math.floor(normalizedDiff / cycleLength);
  const activeStart = new Date(lastStart.getTime() + cyclesElapsed * cycleLength * DAY_MS);

  const ovulationOffset = Math.max(periodLength + 2, cycleLength - 14) - 1;
  const ovulationDate = addDaysIso(activeStart, ovulationOffset);
  const fertileWindow = {
    start: addDaysIso(activeStart, Math.max(0, ovulationOffset - 4)),
    end: addDaysIso(activeStart, ovulationOffset + 1),
  };
  const nextPeriodDate = addDaysIso(activeStart, cycleLength);
  const daysUntilNextPeriod = Math.max(0, cycleLength - cycleDay + 1);
  const phase = phaseOf(cycleDay, periodLength, cycleLength);

  return {
    hasData: true,
    cycleLength,
    periodLength,
    cycleDay,
    phase,
    daysUntilNextPeriod,
    nextPeriodDate,
    ovulationDate,
    fertileWindow,
    symptomCounts,
  };
}
