const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export function selectDays(dates, message = '', limit = 14) {
  const sorted = [...new Set(dates)].filter(date => ISO_DAY.test(date)).sort();
  const normalized = message.replace(/[۰-۹٠-٩]/g, digit => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(digit) % 10));
  const requested = normalized.match(/\b\d{4}-\d{2}-\d{2}\b/g)?.sort() || [];
  if (!requested.length) return sorted.slice(-limit);
  return sorted.filter(date => date >= requested[0] && date <= requested.at(-1)).slice(-31);
}

function numericFields(row, keys) {
  return Object.fromEntries(keys.filter(key => Number.isFinite(row?.[key])).map(key => [key, row[key]]));
}

function datedRows(dates, message, readRow) {
  return selectDays(dates, message).flatMap(date => {
    const row = readRow(date);
    return Object.keys(row).length ? [{ date, ...row }] : [];
  });
}

const HEALTH_FIELDS = [
  'steps', 'stepsCadence', 'activeMinutes', 'activeCalories', 'totalCalories',
  'basalMetabolicRateKcal', 'distanceMeters', 'elevationGainedMeters', 'floorsClimbed',
  'wheelchairPushes', 'speedMps', 'cyclingCadenceRpm', 'powerWatts', 'sleepMinutes',
  'sleepScore', 'deepSleepMinutes', 'remSleepMinutes', 'lightSleepMinutes',
  'awakeMinutes', 'inBedMinutes', 'sleepEfficiency', 'restingHeartRate', 'hrvRmssd',
  'vo2Max', 'oxygenSaturation', 'respiratoryRate', 'bloodPressureSystolic',
  'bloodPressureDiastolic', 'bloodGlucose', 'bodyTemperature', 'skinTemperature',
  'basalBodyTemperature', 'hydrationLiters', 'weightKg', 'heightMeters',
  'bodyFatPercent', 'boneMassKg', 'bodyWaterMassKg', 'leanBodyMassKg',
];

const RECORD_FIELDS = {
  weight: ['kg', 'fat'],
  blood_pressure: ['systolic', 'diastolic'],
  oxygen_saturation: ['percentage'],
  skin_temperature: ['delta', 'baseline'],
  vo2_max: ['vo2'],
  blood_glucose: ['mgDl'],
  respiratory_rate: ['rate'],
};

function measurementDate(time, offset = 0) {
  const date = new Date(Number(time) + (Number(offset) || 0) * 1000);
  return Number(time) > 0 && Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
}

function sessionSummary(list = [], message) {
  const byDay = new Map();
  for (const session of list) {
    if (!session) continue;
    const date = measurementDate(session.start, session.startZoneOffsetSeconds ?? session.zoneOffsetSeconds);
    if (!date) continue;
    const day = byDay.get(date) || new Map();
    const durationMinutes = session.durationMinutes ?? Math.round((session.end - session.start) / 60000);
    day.set(session.id || `${session.start}:${session.end}`, {
      ...numericFields({ durationMinutes }, ['durationMinutes']),
      type: String(session.exerciseType ?? session.sessionType ?? session.type ?? '').slice(0, 60) || undefined,
    });
    byDay.set(date, day);
  }
  return datedRows(byDay.keys(), message, date => ({
    count: byDay.get(date).size,
    sessions: [...byDay.get(date).values()].slice(-8),
  }));
}

export function summarizeConnectedHealth(store, message) {
  if (!store) return '';
  const summaries = store.dailySummaries || {};
  const daily = datedRows(Object.keys(summaries), message, date => numericFields(summaries[date], HEALTH_FIELDS));
  const samples = new Map();
  for (const sample of store.samples?.heartRate || []) {
    const date = measurementDate(sample?.t);
    if (!date || !Number.isFinite(sample.bpm)) continue;
    const day = samples.get(date) || [];
    day.push(sample.bpm);
    samples.set(date, day);
  }
  const heartRateBpm = datedRows(samples.keys(), message, date => {
    const values = samples.get(date);
    return {
      samples: values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      mean: Math.round(values.reduce((total, value) => total + value, 0) / values.length),
    };
  });
  const records = {};
  for (const [type, fields] of Object.entries(RECORD_FIELDS)) {
    const list = (store.records?.[type] || []).filter(record => record?.time)
      .sort((a, b) => Number(b.time) - Number(a.time));
    const latestByDay = new Map();
    for (const record of list) {
      const date = measurementDate(record.time, record.zoneOffsetSeconds);
      const values = numericFields(record, fields);
      if (!latestByDay.has(date) && Object.keys(values).length) latestByDay.set(date, values);
    }
    const rows = datedRows(latestByDay.keys(), message, date => latestByDay.get(date));
    if (rows.length) records[type] = rows;
  }
  const exercise = sessionSummary(store.sessions?.exercise, message);
  const plannedExercise = sessionSummary(store.sessions?.plannedExercise, message);
  const mindfulness = sessionSummary(store.sessions?.mindfulness, message);
  const sleepByWakeDay = new Map();
  for (const session of store.sessions?.sleep || []) {
    const date = session?.wakeDate || measurementDate(session?.end, session?.endZoneOffsetSeconds);
    if (!date) continue;
    const sessions = sleepByWakeDay.get(date) || [];
    sessions.push(numericFields(session, [
      'start', 'end', 'durationMinutes', 'deepMinutes', 'remMinutes', 'lightMinutes', 'awakeMinutes',
    ]));
    sleepByWakeDay.set(date, sessions);
  }
  const sleepSessions = datedRows(sleepByWakeDay.keys(), message, date => ({
    sessions: sleepByWakeDay.get(date).slice(0, 4),
  }));
  const sections = Object.fromEntries(Object.entries({
    daily, heartRateBpm, sleepSessions, exercise, plannedExercise, mindfulness,
  }).filter(([, rows]) => rows.length));
  if (Object.keys(records).length) sections.latestRecordByDay = records;
  if (!Object.keys(sections).length) return '';
  const lastSyncAt = new Date(store.lastSyncAt || 0);
  const data = {
    lastSyncAt: store.lastSyncAt > 0 && Number.isFinite(lastSyncAt.getTime()) ? lastSyncAt.toISOString() : undefined,
    ...sections,
  };
  return `[Synced health telemetry (Health Connect and BioPad uploads); heart-rate sample dates are UTC]\n${JSON.stringify(data)}`;
}

export function summarizeDailyLogs(state, message) {
  if (!state) return '';
  const { sleep, readiness, calories, caffeine, nutrition, dayPlan, measurements, bodyweight } = state;
  const dates = [sleep, readiness, calories?.days, caffeine?.logs, nutrition?.logs, dayPlan]
    .flatMap(log => Object.keys(log || {}));
  const rows = datedRows(dates, message, date => {
    const row = {};
    const sleepLog = sleep?.[date];
    if (sleepLog && sleepLog.recorded !== false) {
      row.sleep = { ...numericFields(sleepLog, ['mainMinutes', 'napMinutes', 'totalMinutes', 'quality']),
        bedTime: sleepLog.bedTime, wakeTime: sleepLog.wakeTime };
    }
    const checkIn = readiness?.[date];
    if (checkIn && checkIn.recorded !== false) {
      row.readiness = numericFields(checkIn, ['stress', 'mood', 'energy', 'hrvRmssd', 'restingHeartRate']);
    }
    const foodDay = calories?.days?.[date];
    const food = numericFields(foodDay, ['totalCalories', 'totalProtein', 'totalCarbs', 'totalFat', 'waterMl']);
    const meals = ['breakfast', 'lunch', 'dinner', 'snack']
      .flatMap(slot => Array.isArray(foodDay?.[slot]) ? foodDay[slot] : [])
      .filter(item => item && item.consumed !== false);
    for (const [key, field] of Object.entries({
      totalCalories: 'kcal', totalProtein: 'protein', totalCarbs: 'carbs', totalFat: 'fat',
    })) {
      const values = meals.map(item => item[field]).filter(Number.isFinite);
      if (values.length) food[key] = Math.round(values.reduce((sum, value) => sum + value, 0));
    }
    if (food.waterMl == null && Number.isFinite(foodDay?.water)) food.waterMl = foodDay.water * 250;
    if (Object.keys(food).length) row.foodAndWater = food;
    const caffeineLogs = caffeine?.logs?.[date];
    if (Array.isArray(caffeineLogs) && caffeineLogs.length) {
      row.caffeineMg = caffeineLogs.reduce((sum, log) => sum + (Number(log?.amount) || 0), 0);
    }
    const nutritionLogs = nutrition?.logs?.[date];
    if (Array.isArray(nutritionLogs) && nutritionLogs.length) {
      row.nutrition = nutritionLogs.slice(-12).map(log => ({
        type: String(log?.type || '').slice(0, 60), ...numericFields(log, ['amount']),
      }));
    }
    const plan = dayPlan?.[date];
    if (Array.isArray(plan)) row.plannedRoutineIds = plan.slice(0, 8);
    else if (typeof plan === 'string') row.plannedRoutineIds = [plan];
    return row;
  });
  const weighIns = Array.isArray(bodyweight) ? bodyweight : [];
  const weightsByDay = new Map(weighIns.filter(entry => Number.isFinite(entry?.w)).map(entry => [entry.d, entry.w]));
  const weighInHistory = datedRows(weightsByDay.keys(), message, date => ({ weight: weightsByDay.get(date) }));
  const bodyMeasures = Array.isArray(measurements) ? measurements : [];
  const measuresByDay = new Map(bodyMeasures.filter(Boolean).map(entry => [entry.d, entry]));
  const measurementsCm = datedRows(measuresByDay.keys(), message, date => {
    const { d, _ts, ...entry } = measuresByDay.get(date);
    const values = entry.values || entry;
    return numericFields(values, Object.keys(values).filter(key => key !== 'id'));
  });
  const goalTargets = numericFields(state.goals, ['targetWeightKg', 'weeklyPaceKg']);
  const habitTargets = numericFields(state.goals?.habits, [
    'workoutDaysPerWeek', 'dailyWaterMl', 'dailyCalories', 'dailyProteinG', 'dailySleepHours',
  ]);
  const nutritionTargets = numericFields(nutrition?.targets, ['protein', 'calories', 'creatine']);
  const rotation = Array.isArray(state.rotation?.sequence) && state.rotation.sequence.length
    ? { mode: state.scheduleMode, routineIds: state.rotation.sequence.slice(0, 24) } : undefined;
  const hasTargets = [goalTargets, habitTargets, nutritionTargets].some(target => Object.keys(target).length);
  if (!rows.length && !weighInHistory.length && !measurementsCm.length && !hasTargets && !rotation) return '';
  return `[BioPad recorded daily logs and date-specific plans]\n${JSON.stringify({
    days: rows, weightUnit: state.unit || 'kg', weighIns: weighInHistory, measurementsCm,
    targets: hasTargets ? { ...goalTargets, habits: habitTargets, nutrition: nutritionTargets } : undefined,
    rotation,
  })}`;
}
