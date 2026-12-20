/* Deterministic Rule-Based Health Status Brief Engine (No AI / LLM)
 * Evaluates real stored telemetry (health-<uid>.json) and app state (state-<uid>.json)
 * into a structured physiological readiness state, concise Persian/English copy, and metric chips.
 */

import { localDateKey } from './metrics.js';

function toFaDigits(value) {
  const map = '۰۱۲۳۴۵۶۷۸۹';
  return String(value).replace(/\d/g, d => map[Number(d)]);
}

function getRecentDateKeys(anchorDate, days = 7) {
  const keys = [];
  const base = new Date(`${anchorDate}T12:00:00`);
  if (Number.isNaN(base.getTime())) return [anchorDate];
  for (let i = 0; i < days; i++) {
    const d = new Date(base.getTime() - i * 86400000);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    keys.push(`${yyyy}-${mm}-${dd}`);
  }
  return keys;
}

function avgOf(values) {
  const nums = values.filter(v => v != null && Number.isFinite(Number(v))).map(Number);
  if (!nums.length) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

/**
 * Computes a deterministic physiological status brief for `date` and `period` ('daily' | 'weekly').
 */
export function buildHealthStatusBrief({
  store = null,
  state = null,
  date = localDateKey(Date.now()),
  period = 'daily'
} = {}) {
  const isWeekly = period === 'weekly';
  const summaries = store?.dailySummaries || {};
  const dateKeys = isWeekly ? getRecentDateKeys(date, 7) : [date];
  const rows = dateKeys.map(k => summaries[k]).filter(Boolean);

  // Pull latest sleep session fallback for daily view
  const sleepSessions = Array.isArray(store?.sessions?.sleep) ? store.sessions.sleep : [];
  const latestSleep = sleepSessions.find(s => localDateKey(s.end ?? s.endTime) === date) || null;

  const sleepMinutes = isWeekly
    ? avgOf(rows.map(r => r.sleepMinutes))
    : (rows[0]?.sleepMinutes ?? latestSleep?.durationMinutes ?? null);

  const sleepScore = isWeekly
    ? avgOf(rows.map(r => r.sleepScore))
    : (rows[0]?.sleepScore ?? null);

  const steps = isWeekly
    ? avgOf(rows.map(r => r.steps))
    : (rows[0]?.steps ?? null);

  const restingHr = isWeekly
    ? avgOf(rows.map(r => r.restingHeartRate))
    : (rows[0]?.restingHeartRate ?? null);

  const hrv = isWeekly
    ? avgOf(rows.map(r => r.hrvRmssd))
    : (rows[0]?.hrvRmssd ?? null);

  const spo2 = isWeekly
    ? avgOf(rows.map(r => r.oxygenSaturation))
    : (rows[0]?.oxygenSaturation ?? null);

  const tempDelta = isWeekly
    ? avgOf(rows.map(r => r.skinTemperature))
    : (rows[0]?.skinTemperature ?? null);

  const stepsGoal = Number(state?.goals?.activity?.steps ?? state?.goals?.steps) || 10000;
  const priorHrv = getRecentDateKeys(date, 29).filter(key => key < date)
    .map(key => summaries[key]?.hrvRmssd).filter(value => Number.isFinite(value) && value > 0).sort((a, b) => a - b);
  const mid = Math.floor(priorHrv.length / 2);
  const hrvBaseline = priorHrv.length >= 7 ? (priorHrv.length % 2 ? priorHrv[mid] : (priorHrv[mid - 1] + priorHrv[mid]) / 2) : null;

  // Build transparent metric chips from real values only
  const chips = [];
  if (sleepMinutes != null) {
    const mins = Math.round(sleepMinutes);
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    const labelTimeFa = `${toFaDigits(hrs)}:${toFaDigits(String(rem).padStart(2, '0'))}`;
    const labelTimeEn = `${hrs}:${String(rem).padStart(2, '0')}`;
    chips.push({
      id: 'sleep',
      labelFa: isWeekly ? `میانگین خواب: ${labelTimeFa}` : `خواب: ${labelTimeFa}`,
      labelEn: isWeekly ? `Avg sleep: ${labelTimeEn}` : `Sleep: ${labelTimeEn}`,
      tone: mins >= 420 ? 'good' : mins >= 360 ? 'warning' : 'alert'
    });
  }
  if (steps != null) {
    const s = Math.round(steps);
    chips.push({
      id: 'steps',
      labelFa: isWeekly ? `میانگین گام: ${toFaDigits(s.toLocaleString())}` : `گام: ${toFaDigits(s.toLocaleString())}`,
      labelEn: isWeekly ? `Avg steps: ${s.toLocaleString()}` : `Steps: ${s.toLocaleString()}`,
      tone: s >= stepsGoal ? 'good' : s >= stepsGoal * 0.6 ? 'info' : 'neutral'
    });
  }
  if (hrv != null) {
    const h = Math.round(hrv);
    chips.push({
      id: 'hrv',
      labelFa: `HRV: ${toFaDigits(h)} ms`,
      labelEn: `HRV: ${h} ms`,
      tone: hrvBaseline == null ? 'neutral' : h >= hrvBaseline ? 'good' : h >= hrvBaseline * 0.85 ? 'info' : 'warning'
    });
  } else if (restingHr != null) {
    const r = Math.round(restingHr);
    chips.push({
      id: 'rhr',
      labelFa: `ضربان استراحت: ${toFaDigits(r)}`,
      labelEn: `RHR: ${r} bpm`,
      tone: r <= 65 ? 'good' : r <= 80 ? 'info' : 'warning'
    });
  }

  const hasAnyVital =
    sleepMinutes != null ||
    steps != null ||
    restingHr != null ||
    hrv != null ||
    spo2 != null ||
    tempDelta != null;

  let stateKey = 'no_data';
  let tone = 'neutral';
  let badgeFa = 'در انتظار داده';
  let badgeEn = 'Awaiting data';
  let headlineFa = 'هنوز داده‌ای برای این بازه ثبت نشده است';
  let headlineEn = 'No readings recorded for this period yet';
  let descriptionFa = 'با همگام‌سازی ساعت هوشمند یا ثبت فعالیت‌های روزانه، وضعیت آمادگی و شاخص‌های بدنت اینجا محاسبه می‌شود.';
  let descriptionEn = 'Sync your wearable or log daily activity to compute your readiness and vital summary here.';

  if (hasAnyVital) {
    const lowSpo2 = spo2 != null && spo2 < 95;
    const highTemp = tempDelta != null && Math.abs(tempDelta) >= 0.6;
    const veryShortSleep = sleepMinutes != null && sleepMinutes < 330;
    const lowHrv = hrv != null && hrvBaseline != null && hrv < hrvBaseline * 0.8;
    const moderateSleep = sleepMinutes != null && sleepMinutes < 405;
    const goodSleep = sleepMinutes != null && sleepMinutes >= 420;
    const goodScore = sleepScore != null && sleepScore >= 80;
    const metSteps = steps != null && steps >= stepsGoal;

    if (lowSpo2 || highTemp || veryShortSleep) {
      stateKey = 'attention';
      tone = 'alert';
      badgeFa = 'نیازمند توجه';
      badgeEn = 'Needs attention';
      headlineFa = isWeekly
        ? 'در روند این هفته نشانه‌هایی از فشار یا کم‌خوابی دیده می‌شود'
        : 'امروز بدنت به استراحت و ریکاوری بیشتری نیاز دارد';
      headlineEn = isWeekly
        ? 'Weekly readings show signs of strain or reduced recovery'
        : 'Your body signals a need for extra rest and recovery today';
      descriptionFa = lowSpo2
        ? 'اشباع اکسیژن خون پایین‌تر از آستانه ۹۵٪ ثبت شده؛ تهویه محیط خواب و فشار تمرین امروز را سبک‌تر نگه دار.'
        : highTemp
          ? 'انحراف دمای پوست نسبت به خط پایه افزایش داشته؛ امروز تمرین سبک و آب‌رسانی کافی پیشنهاد می‌شود.'
          : 'مدت خواب کمتر از ۵ ساعت و نیم بوده؛ برای جلوگیری از افت عملکرد، فشار تمرین امروز را کاهش بده.';
      descriptionEn = lowSpo2
        ? 'Blood oxygen dipped below 95%; keep today’s training light and check sleep ventilation.'
        : highTemp
          ? 'Skin temperature deviated noticeably from baseline; prioritize hydration and lighter intensity.'
          : 'Sleep duration was under 5.5 hours; reduce training intensity today to support recovery.';
    } else if (lowHrv || moderateSleep || (sleepScore != null && sleepScore < 65)) {
      stateKey = 'recovery_needed';
      tone = 'warning';
      badgeFa = 'ریکاوری متوسط';
      badgeEn = 'Moderate recovery';
      headlineFa = isWeekly
        ? 'روند این هفته نشان می‌دهد تعادل خواب و فشار تمرین نیاز به تنظیم دارد'
        : 'آمادگی بدنت متوسط است؛ تمرین با شدت کنترل‌شده مناسب‌تر است';
      headlineEn = isWeekly
        ? 'Weekly balance between sleep and strain could be steadier'
        : 'Moderate readiness today — controlled training intensity fits best';
      descriptionFa = lowHrv
        ? 'تغییرپذیری ضربان قلب (HRV) پایین‌تر از خط پایه فردی است؛ ریکاوری فعال یا خواب زودتر امشب کمک‌کننده است.'
        : 'مدت یا کیفیت خواب کمی کمتر از حد معمول بوده؛ با گرم‌کردن کامل و شدت متوسط پیش برو.';
      descriptionEn = lowHrv
        ? 'HRV is below your personal baseline; active recovery and an earlier bedtime will help.'
        : 'Sleep was slightly below your target; stick to moderate effort with a thorough warm-up.';
    } else if (goodSleep || goodScore || (hrv != null && hrvBaseline != null && hrv >= hrvBaseline)) {
      stateKey = 'optimal';
      tone = 'good';
      badgeFa = 'آماده فعالیت';
      badgeEn = 'Ready to train';
      headlineFa = isWeekly
        ? 'این هفته روند خواب و ریکاوری‌ات پایدار و رو به جلو بوده'
        : 'امروز بدنت ریکاوری خوبی داشته و آماده تمرین باکیفیت است';
      headlineEn = isWeekly
        ? 'Strong weekly sleep and recovery consistency'
        : 'Strong overnight recovery — ready for quality training today';
      if (sleepMinutes != null) {
        const mins = Math.round(sleepMinutes);
        const hrs = Math.floor(mins / 60);
        const rem = mins % 60;
        descriptionFa = isWeekly
          ? `میانگین خواب این هفته ${toFaDigits(hrs)} ساعت و ${toFaDigits(rem)} دقیقه بوده و شاخص‌های زیستی در محدوده مطلوب ثبت شده‌اند.`
          : `دیشب ${toFaDigits(hrs)} ساعت و ${toFaDigits(rem)} دقیقه خواب داشتی و شاخص‌های حیاتی‌ات در تعادل کامل هستند.`;
        descriptionEn = isWeekly
          ? `Weekly sleep averaged ${hrs}h ${rem}m with vitals tracking in an optimal zone.`
          : `You logged ${hrs}h ${rem}m of sleep with balanced vital signs for today.`;
      } else {
        descriptionFa = 'توازن ضربان استراحت و HRV در وضعیت مطلوب است؛ می‌توانی طبق برنامه تمرین کنی.';
        descriptionEn = 'Resting heart rate and HRV are in an optimal zone for your planned session.';
      }
    } else {
      stateKey = 'on_track';
      tone = 'info';
      badgeFa = metSteps ? 'هدف محقق شد' : 'در مسیر خوب';
      badgeEn = metSteps ? 'Goal reached' : 'On track';
      headlineFa = metSteps
        ? 'هدف تحرک روزانه تکمیل شده و روندت عالی است'
        : 'شاخص‌های ثبت‌شده تا این لحظه در محدوده طبیعی هستند';
      headlineEn = metSteps
        ? 'Daily activity goal reached with steady metrics'
        : 'Recorded metrics so far are within your normal range';
      descriptionFa = steps != null
        ? `تا اینجا ${toFaDigits(Math.round(steps).toLocaleString())} گام ثبت شده است. برای تحلیل دقیق‌تر روی هر کارت ضربه بزن.`
        : 'داده‌های دریافت‌شده پایدارند؛ برای مشاهده جزئیات نمودارها روی کارت هر شاخص ضربه بزن.';
      descriptionEn = steps != null
        ? `${Math.round(steps).toLocaleString()} steps recorded so far. Tap any card below for detailed charts.`
        : 'Received vitals look steady; tap any metric card below to inspect detailed charts.';
    }
  }

  return {
    ok: true,
    date,
    period: isWeekly ? 'weekly' : 'daily',
    stateKey,
    tone,
    badgeFa,
    badgeEn,
    headlineFa,
    headlineEn,
    descriptionFa,
    descriptionEn,
    updatedAt: store?.lastSyncAt || null,
    chips: chips.slice(0, 3)
  };
}
