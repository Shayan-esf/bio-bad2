/* Women's Health & Physiological Cycle Telemetry Store
 * Manages per-user cycle data stored in DATA_DIR/womens-<uid>.json.
 * Uses createDocumentStore from store/document.js.
 */

import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';

const DATA = dataDir();

export const DEFAULT_WOMENS_MODULES = {
  womens_hero: true,
  womens_ring: true,
  womens_phase: true,
  womens_calendar: true,
  womens_quick_log: true,
  womens_mode_selector: true,
  womens_body_signals: true,
  womens_conception: true,
  womens_protection: true,
  womens_period_flow: true,
  womens_fertility: true,
  womens_luteal_prep: true,
  womens_pms: true,
  womens_ovulation: true,
  cycle_adaptation: true,
  womens_training_load: true,
  cycle_protocol: true,
  cycle_readiness: true,
  cycle_advice: true,
  womens_protocol: true,
  womens_readiness: true,
  womens_predictions: true,
  womens_advice: true,
  womens_video: true,
  womens_supplements: true,
  womens_care: true,
  womens_red_flags: true,
  womens_log_history: true,
  womens_sharing: true,
  womens_regularity: true,
  pregnancy_tracker: true,
  pregnancy_brief: true,
  pregnancy_temp: true,
  pregnancy_details: true,
  pregnancy_temperature: true
};

export const DEFAULT_WOMENS_DOC = uid => ({
  version: 1,
  uid: String(uid || ''),
  updatedAt: Date.now(),
  cycle: {
    day: 2,
    cycleLength: 28,
    periodLength: 5,
    mode: 'track',
    lastPeriodDate: new Date().toISOString().slice(0, 10)
  },
  pregnancy: {
    week: 22,
    day: 4,
    dueDate: '۲۲ مرداد ۱۴۰۵',
    tags: ['پرانرژی', 'آفتاب عصرگاهی']
  },
  todayLog: {
    flow: 'heavy',
    symptoms: ['cramps'],
    load: 'normal',
    relief: [],
    prep: ['painkiller'],
    pmsIntensity: 2
  },
  supplements: {
    taken: []
  },
  conception: {
    cyclesTrying: 4,
    attemptDays: [13, 15]
  },
  protection: {
    method: 'condom',
    missedMornings: 3
  },
  modulesConfig: { ...DEFAULT_WOMENS_MODULES },
  logs: [
    {
      id: 'log_seed_1',
      day: 1,
      date: new Date(Date.now() - 86400000).toISOString(),
      dateStr: 'دیروز',
      answers: {
        bleeding: ['high'],
        color: ['dark'],
        physical: ['cramps', 'fatigue'],
        mood: ['low'],
        pain: ['3']
      },
      bleeding: 'heavy',
      symptoms: ['درد شکم', 'خستگی'],
      note: 'شروع دوره با گرفتگی عضلات',
      notes: 'شروع دوره با گرفتگی عضلات',
      symptomCount: 4
    }
  ],
  companions: [
    {
      id: 'comp_1',
      name: 'سارا',
      relation: 'همراه ورزشی',
      avatar: 'flower',
      scopes: ['phase', 'prediction', 'symptoms'],
      pending: false,
      status: 'active'
    },
    {
      id: 'comp_2',
      name: 'امیر',
      relation: 'همسر',
      avatar: 'heart',
      scopes: ['phase', 'prediction'],
      pending: false,
      status: 'active'
    }
  ],
  friends: [
    {
      id: 'friend_1',
      name: 'مریم',
      day: 14,
      cycleLength: 28,
      phase: 'تخمک‌گذاری',
      symptoms: ['پرانرژی', 'سرحال'],
      lastNudge: null
    },
    {
      id: 'friend_2',
      name: 'زهرا',
      day: 25,
      cycleLength: 29,
      phase: 'PMS',
      symptoms: ['خستگی', 'کمردرد'],
      lastNudge: null
    }
  ],
  nudges: []
});

const womensStore = createDocumentStore({
  dataDir: DATA,
  prefix: 'womens',
  tag: 'womens-store',
  log: 'warn',
  indent: 2,
  shape: (value, uid) => {
    if (!value || typeof value !== 'object') {
      return DEFAULT_WOMENS_DOC(uid);
    }
    const def = DEFAULT_WOMENS_DOC(uid);
    return {
      ...def,
      ...value,
      version: 1,
      uid: String(uid || ''),
      updatedAt: value.updatedAt || Date.now(),
      cycle: { ...def.cycle, ...(value.cycle || {}) },
      pregnancy: { ...def.pregnancy, ...(value.pregnancy || {}) },
      todayLog: { ...def.todayLog, ...(value.todayLog || {}) },
      supplements: { ...def.supplements, ...(value.supplements || {}) },
      conception: { ...def.conception, ...(value.conception || {}) },
      protection: { ...def.protection, ...(value.protection || {}) },
      modulesConfig: { ...def.modulesConfig, ...(value.modulesConfig || {}) },
      logs: Array.isArray(value.logs) ? value.logs : def.logs,
      companions: Array.isArray(value.companions) ? value.companions : def.companions,
      friends: Array.isArray(value.friends) ? value.friends : def.friends,
      nudges: Array.isArray(value.nudges) ? value.nudges : []
    };
  }
});

export function loadWomensStore(uid) {
  return womensStore.load(uid);
}

export function saveWomensStore(uid, doc) {
  return womensStore.save(uid, {
    ...doc,
    updatedAt: Date.now()
  });
}

export function patchWomensState(uid, patch) {
  const current = loadWomensStore(uid);
  const nextCycle = patch.cycle ? { ...current.cycle, ...patch.cycle } : current.cycle;
  if (patch.cycle) {
    if (nextCycle.cycleLength != null) {
      nextCycle.cycleLength = Math.max(21, Math.min(45, Math.round(Number(nextCycle.cycleLength) || 28)));
    }
    if (nextCycle.periodLength != null) {
      nextCycle.periodLength = Math.max(2, Math.min(10, Math.round(Number(nextCycle.periodLength) || 5)));
    }
    if (nextCycle.day != null) {
      nextCycle.day = Math.max(1, Math.min(nextCycle.cycleLength || 28, Math.round(Number(nextCycle.day) || 1)));
    }
  }
  const nextPregnancy = patch.pregnancy ? { ...current.pregnancy, ...patch.pregnancy } : current.pregnancy;
  if (patch.pregnancy) {
    if (nextPregnancy.week != null) {
      nextPregnancy.week = Math.max(1, Math.min(42, Math.round(Number(nextPregnancy.week) || 22)));
    }
    if (nextPregnancy.day != null) {
      nextPregnancy.day = Math.max(0, Math.min(6, Math.round(Number(nextPregnancy.day) || 0)));
    }
  }
  const next = {
    ...current,
    cycle: nextCycle,
    pregnancy: nextPregnancy,
    todayLog: patch.todayLog ? { ...current.todayLog, ...patch.todayLog } : current.todayLog,
    supplements: patch.supplements ? { ...current.supplements, ...patch.supplements } : current.supplements,
    conception: patch.conception ? { ...current.conception, ...patch.conception } : current.conception,
    protection: patch.protection ? { ...current.protection, ...patch.protection } : current.protection,
    modulesConfig: patch.modulesConfig ? { ...current.modulesConfig, ...patch.modulesConfig } : current.modulesConfig,
    updatedAt: Date.now()
  };
  return saveWomensStore(uid, next);
}

export function addOrUpdateLog(uid, logEntry) {
  const current = loadWomensStore(uid);
  const logs = [...(current.logs || [])];
  const idx = logs.findIndex(l => l.id === logEntry.id || (logEntry.day && l.day === logEntry.day));

  const answers = logEntry.answers || {};
  const totalCount = Object.values(answers).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
  const noteText = logEntry.note ?? logEntry.notes ?? '';

  const formatted = {
    id: logEntry.id || `log_${Date.now()}`,
    day: logEntry.day || current.cycle.day,
    date: logEntry.date || new Date().toISOString(),
    dateStr: logEntry.dateStr || 'امروز',
    answers,
    bleeding: logEntry.bleeding || answers.bleeding?.[0] || 'none',
    symptoms: logEntry.symptoms || Object.values(answers).flat(),
    note: noteText,
    notes: noteText,
    symptomCount: logEntry.symptomCount ?? totalCount
  };

  if (idx >= 0) {
    logs[idx] = { ...logs[idx], ...formatted };
  } else {
    logs.unshift(formatted);
  }

  // Update todayLog if log is for current cycle day
  let todayLog = { ...current.todayLog };
  if (formatted.day === current.cycle.day) {
    todayLog = {
      ...todayLog,
      flow: formatted.bleeding,
      symptoms: formatted.symptoms
    };
  }

  const updated = {
    ...current,
    logs,
    todayLog,
    updatedAt: Date.now()
  };
  return saveWomensStore(uid, updated);
}

export function deleteLog(uid, logId) {
  const current = loadWomensStore(uid);
  const logs = (current.logs || []).filter(l => l.id !== logId && String(l.day) !== String(logId));
  const updated = {
    ...current,
    logs,
    updatedAt: Date.now()
  };
  return saveWomensStore(uid, updated);
}

export function startPeriodToday(uid) {
  const current = loadWomensStore(uid);
  const updated = {
    ...current,
    cycle: {
      ...current.cycle,
      day: 1,
      lastPeriodDate: new Date().toISOString().slice(0, 10)
    },
    todayLog: {
      ...current.todayLog,
      flow: 'medium'
    },
    updatedAt: Date.now()
  };
  return saveWomensStore(uid, updated);
}

export function updateCompanions(uid, { companionId, scopes, remove = false, newCompanion = null, companions: nextList = null }) {
  const current = loadWomensStore(uid);
  let companions = [...(current.companions || [])];

  if (Array.isArray(nextList)) {
    companions = nextList.map(c => {
      const isPending = Boolean(c?.pending || c?.status === 'pending');
      return {
        id: String(c?.id || `comp_${Date.now()}`),
        name: String(c?.name || 'همراه'),
        relation: String(c?.relation || 'همراه'),
        avatar: c?.avatar || 'flower',
        scopes: Array.isArray(c?.scopes) ? c.scopes.map(s => (s === 'forecast' ? 'prediction' : s)) : ['phase', 'prediction'],
        pending: isPending,
        status: isPending ? 'pending' : 'active'
      };
    });
  } else if (remove && companionId) {
    companions = companions.filter(c => c.id !== companionId);
  } else if (newCompanion) {
    companions.push({
      id: newCompanion.id || `comp_${Date.now()}`,
      name: newCompanion.name || 'همراه تازه',
      relation: newCompanion.relation || 'همراه',
      avatar: newCompanion.avatar || 'flower',
      scopes: newCompanion.scopes || ['phase', 'prediction', 'symptoms'],
      pending: true,
      status: 'pending'
    });
  } else if (companionId && Array.isArray(scopes)) {
    companions = companions.map(c => c.id === companionId ? { ...c, scopes } : c);
  }

  const updated = {
    ...current,
    companions,
    updatedAt: Date.now()
  };
  return saveWomensStore(uid, updated);
}

export function recordNudge(uid, { to, message }) {
  const current = loadWomensStore(uid);
  const nudges = [...(current.nudges || [])];
  nudges.push({
    id: `nudge_${Date.now()}`,
    to: String(to || ''),
    message: String(message || ''),
    timestamp: Date.now()
  });

  const updated = {
    ...current,
    nudges: nudges.slice(-50),
    updatedAt: Date.now()
  };
  return saveWomensStore(uid, updated);
}

/** Remove the profile document on permanent account deletion. */
export function removeWomensStore(uid) {
  return womensStore.remove(uid, { strict: true });
}

export function resetWomensStore(uid) {
  const def = DEFAULT_WOMENS_DOC(uid);
  return saveWomensStore(uid, def);
}
