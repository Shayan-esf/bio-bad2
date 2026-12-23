/* Deterministic Server-Side Report Engine for AI Assistant.
 * Computes structured, auditable reports directly from real user state and health data
 * (zero hallucinated numbers), returning a full Response Envelope with KPIs, comparison bars,
 * tables, callouts, staged coaching sections, and exportable Markdown.
 */

import { loadUserState } from '../rag/reader-state.js';
import { estimateWorkoutBurn } from '../../workouts/mets-engine.js';
import { buildResponseEnvelope } from '../response-schema.js';
import { LIB_BY_ID } from '../../exercises/library.js';
import { BP_LABELS, workoutIso, dayDiff, detectReportType, detectPeriodDays, toMarkdown } from './report-helpers.js';

function buildWeeklyTrainingReport(state, clientContext, today, periodDays) {
  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];
  const profile = {
    weightKg: clientContext?.userProfile?.currentWeightKg || state?.profile?.weightKg || null,
    heightCm: clientContext?.userProfile?.heightCm || state?.profile?.heightCm || null,
    age: clientContext?.userProfile?.age || state?.profile?.age || null,
    sex: clientContext?.userProfile?.gender || state?.profile?.gender || null
  };

  const current = [];
  const previous = [];
  const muscleSets = new Map();
  let totalSets = 0;
  let totalNetKcal = 0;
  let totalMinutes = 0;

  const todayMs = Date.parse(`${today}T12:00:00Z`);
  for (const w of workouts) {
    const iso = workoutIso(w);
    const diff = dayDiff(todayMs, iso);
    if (diff < 0) continue;
    if (diff < periodDays) {
      current.push(w);
      const burn = estimateWorkoutBurn(w, profile);
      if (burn) {
        totalNetKcal += burn.netActiveKcal || 0;
        totalMinutes += burn.durationMin || 0;
      }
      for (const ex of Array.isArray(w?.exercises) ? w.exercises : []) {
        const setsCount = Array.isArray(ex?.sets) ? ex.sets.filter(s => s?.done !== false).length : (Number(ex?.sets) || 0);
        totalSets += setsCount;
        const meta = LIB_BY_ID.get(String(ex?.id || ''));
        const bpKey = meta?.bp || ex?.bodyPart || 'other';
        const label = BP_LABELS[bpKey] || (bpKey === 'other' ? 'سایر' : bpKey);
        muscleSets.set(label, (muscleSets.get(label) || 0) + setsCount);
      }
    } else if (diff < periodDays * 2) {
      previous.push(w);
    }
  }

  const deltaSessions = current.length - previous.length;
  const deltaStr = previous.length > 0 || deltaSessions !== 0
    ? `${deltaSessions >= 0 ? '+' : ''}${deltaSessions}`
    : null;

  const dataGaps = [];
  if (current.length === 0) dataGaps.push(`در ${periodDays} روز اخیر هیچ جلسه تمرینی ثبت نشده است.`);
  if (totalMinutes === 0 && current.length > 0) dataGaps.push('مدت دقیق بعضی جلسات ثبت نشده و کالری‌سوزی تخمینی است.');

  const kpis = [
    { label: 'جلسات تمرینی', value: String(current.length), delta: deltaStr },
    { label: 'مجموع ست‌ها', value: String(totalSets) },
    { label: 'زمان کل (دقیقه)', value: String(Math.round(totalMinutes)) },
    { label: 'کالری فعال (METs)', value: `${Math.round(totalNetKcal)}` }
  ];

  const barItems = [...muscleSets.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value]) => ({ label, value }));

  const findings = current.length > 0
    ? [
        `در ${periodDays} روز اخیر ${current.length} جلسه تمرین با مجموع ${totalSets} ست ثبت شده است.`,
        previous.length > 0
          ? `تعداد جلسات نسبت به ${periodDays} روز قبل ${deltaSessions >= 0 ? `${deltaSessions} جلسه بیشتر` : `${Math.abs(deltaSessions)} جلسه کمتر`} بوده است.`
          : 'برای مقایسه روند با دوره قبل، ثبت مداوم جلسات در هفته آینده مفید است.',
        barItems.length > 0 ? `بیشترین حجم ثبت‌شده مربوط به «${barItems[0].label}» (${barItems[0].value} ست) است.` : 'گروه عضلانی حرکات هنوز کامل ثبت نشده است.'
      ]
    : ['داده‌ای برای محاسبه حجم تمرینی در این بازه وجود ندارد.'];

  const checklist = current.length > 0
    ? [
        { text: 'در جلسه بعدی یک حرکت اصلی را با قاعده پیشرفت دوگانه (+۱ تکرار یا +۲.۵٪ وزنه) بررسی کنید.', done: false },
        { text: barItems.length > 1 ? `به تعادل حجم گروه عضلانی «${barItems[barItems.length - 1].label}» توجه کنید.` : 'گروه عضلانی کم‌حجم‌تر را به برنامه هفته بعد اضافه کنید.', done: false },
        { text: 'ثبت کیفیت خواب و سطح انرژی پیش از تمرین را کامل کنید.', done: false }
      ]
    : [{ text: 'اولین جلسه تمرینی خود را ثبت کنید تا گزارش هفتگی فعال شود.', done: false }];

  const title = `گزارش تمرینی ${periodDays} روز اخیر`;
  const summary = current.length > 0
    ? `در ${periodDays} روز اخیر ${current.length} جلسه تمرین (${totalSets} ست و حدود ${Math.round(totalNetKcal)} کیلوکالری فعال) ثبت کرده‌اید.`
    : `در ${periodDays} روز اخیر هنوز جلسه تمرینی ثبت نشده است.`;

  return buildResponseEnvelope({
    kind: 'report',
    summary,
    confidence: { level: dataGaps.length === 0 ? 'high' : current.length > 0 ? 'medium' : 'low', dataGaps },
    sources: [{ type: 'workouts', label: `سوابق تمرین (${periodDays} روز)`, updatedAt: new Date().toISOString() }],
    blocks: [
      { type: 'kpi_grid', title: 'شاخص‌های کلیدی دوره', items: kpis },
      ...(barItems.length ? [{ type: 'comparison_bars', title: 'توزیع حجم بر اساس گروه عضلانی', unit: 'ست', items: barItems }] : []),
      ...(dataGaps.length ? [{ type: 'callout', tone: 'data_gap', title: 'شکاف داده', text: dataGaps.join(' ') }] : [])
    ],
    stages: [
      { id: 'observe', title: '۱. آمار ثبت‌شده', status: 'done', blocks: [{ type: 'kpi_grid', items: kpis }] },
      { id: 'analyze', title: '۲. تحلیل و مقایسه', status: 'done', blocks: findings.map(text => ({ type: 'text', text })) },
      { id: 'act', title: '۳. برنامه اقدام بعدی', status: 'done', blocks: [{ type: 'checklist', items: checklist }] }
    ],
    report: {
      id: `rep_${Date.now()}`,
      type: 'weekly-training',
      title,
      periodDays,
      generatedAt: new Date().toISOString(),
      markdown: toMarkdown(title, summary, kpis, findings, checklist)
    },
    actions: [{ label: 'مشاهده برنامه تمرینی', route: '/plan' }],
    suggestions: ['گزارش تغذیه و کالری', 'گزارش خواب و ریکاوری', 'برنامه امروز من چیه؟']
  });
}

function buildEnergyNutritionReport(state, clientContext, today, periodDays) {
  const days = state?.calories?.days && typeof state.calories.days === 'object' ? state.calories.days : {};
  let loggedDays = 0;
  let totalKcal = 0;
  let totalProtein = 0;
  let todayKcal = 0;

  const todayMs = Date.parse(`${today}T12:00:00Z`);
  for (const [iso, log] of Object.entries(days)) {
    const diff = dayDiff(todayMs, String(iso).slice(0, 10));
    if (diff < 0 || diff >= periodDays) continue;
    let dayKcal = 0;
    let dayProtein = 0;
    for (const slot of ['breakfast', 'lunch', 'dinner', 'snack']) {
      for (const item of Array.isArray(log?.[slot]) ? log[slot] : []) {
        if (item && item.consumed !== false) {
          dayKcal += Number(item.kcal) || 0;
          dayProtein += Number(item.protein) || 0;
        }
      }
    }
    if (dayKcal > 0) {
      loggedDays++;
      totalKcal += dayKcal;
      totalProtein += dayProtein;
      if (iso === today) todayKcal = dayKcal;
    }
  }

  const avgKcal = loggedDays ? Math.round(totalKcal / loggedDays) : 0;
  const avgProtein = loggedDays ? Math.round(totalProtein / loggedDays) : 0;
  const targetKcal = Number(state?.calories?.goals?.targetKcal || state?.nutrition?.targets?.calories) || 0;
  const dataGaps = [];
  if (loggedDays < Math.min(periodDays, 3)) dataGaps.push(`فقط ${loggedDays} روز از ${periodDays} روز گذشته ثبت غذا داشته است.`);

  const kpis = [
    { label: 'میانگین کالری/روز', value: loggedDays ? String(avgKcal) : 'ثبت نشده' },
    { label: 'میانگین پروتئین/روز', value: loggedDays ? `${avgProtein}g` : 'ثبت نشده' },
    { label: 'روزهای ثبت‌شده', value: `${loggedDays}/${periodDays}` },
    { label: 'هدف پایه روزانه', value: targetKcal ? String(targetKcal) : 'تنظیم نشده' }
  ];

  const findings = loggedDays > 0
    ? [
        `میانگین دریافتی در ${loggedDays} روز ثبت‌شده برابر ${avgKcal} کیلوکالری و ${avgProtein} گرم پروتئین بوده است.`,
        todayKcal > 0 ? `دریافتی ثبت‌شدهٔ امروز تا این لحظه ${Math.round(todayKcal)} کیلوکالری است.` : 'برای امروز هنوز وعده مصرف‌شده‌ای ثبت نشده است.'
      ]
    : ['در این بازه غذایی ثبت نشده است؛ برای محاسبه تراز انرژی ابتدا وعده‌های روزانه را وارد کنید.'];

  const checklist = [
    { text: 'وعده بعدی را با ثبت مقدار پروتئین وارد کنید تا گزارش دقیق‌تر شود.', done: false },
    { text: 'در صورت تمرین امروز، دریافتی آب و کربوهیدرات پس از تمرین را بررسی کنید.', done: false }
  ];

  const title = `گزارش تغذیه و انرژی (${periodDays} روز اخیر)`;
  const summary = loggedDays > 0
    ? `میانگین دریافتی شما ${avgKcal} کیلوکالری و ${avgProtein} گرم پروتئین در ${loggedDays} روز ثبت‌شده بوده است.`
    : `در ${periodDays} روز اخیر وعده‌ای برای محاسبه تراز انرژی ثبت نشده است.`;

  return buildResponseEnvelope({
    kind: 'report',
    summary,
    confidence: { level: loggedDays >= 4 ? 'high' : loggedDays >= 1 ? 'medium' : 'low', dataGaps },
    sources: [{ type: 'calories', label: `ثبت غذا (${periodDays} روز)`, updatedAt: new Date().toISOString() }],
    blocks: [
      { type: 'kpi_grid', title: 'خلاصه دریافتی تغذیه', items: kpis },
      ...(dataGaps.length ? [{ type: 'callout', tone: 'data_gap', title: 'شکاف داده', text: dataGaps.join(' ') }] : [])
    ],
    stages: [
      { id: 'observe', title: '۱. داده‌های ثبت‌شده', status: 'done', blocks: [{ type: 'kpi_grid', items: kpis }] },
      { id: 'analyze', title: '۲. تحلیل تغذیه', status: 'done', blocks: findings.map(text => ({ type: 'text', text })) },
      { id: 'act', title: '۳. اقدام بعدی', status: 'done', blocks: [{ type: 'checklist', items: checklist }] }
    ],
    report: {
      id: `rep_${Date.now()}`,
      type: 'energy-nutrition',
      title,
      periodDays,
      generatedAt: new Date().toISOString(),
      markdown: toMarkdown(title, summary, kpis, findings, checklist)
    },
    actions: [{ label: 'باز کردن ثبت غذا', route: '/calories' }],
    suggestions: ['گزارش هفتگی تمرین', 'گزارش خواب و ریکاوری', 'برنامه امروز من چیه؟']
  });
}

function buildSleepRecoveryReport(state, clientContext, today, periodDays) {
  const sleepHours = clientContext?.sleepHours ?? null;
  const battery = clientContext?.battery ?? null;
  const sleepDebt = clientContext?.sleepDebtMinutes ?? null;
  const restingHr = clientContext?.restingHr ?? null;
  const dataGaps = [];
  if (sleepHours == null) dataGaps.push('ساعت خواب دیشب ثبت نشده است.');
  if (battery == null) dataGaps.push('شاخص باتری ریکاوری در دسترس نیست.');

  const kpis = [
    { label: 'باتری ریکاوری', value: battery != null ? `${battery}٪` : 'نامشخص' },
    { label: 'خواب دیشب', value: sleepHours != null ? `${sleepHours} ساعت` : 'نامشخص' },
    { label: 'کسری خواب', value: sleepDebt != null ? `${sleepDebt} دقیقه` : 'نامشخص' },
    { label: 'ضربان استراحت', value: restingHr != null ? `${restingHr}` : 'نامشخص' }
  ];

  const advice = battery != null && battery < 45
    ? 'آمادگی امروز پایین‌تر از حد مطلوب است؛ شدت تمرین را کنترل کنید (RIR 2-3) و روی خواب امشب تمرکز کنید.'
    : sleepHours != null && sleepHours < 6
      ? 'خواب دیشب کوتاه بوده است؛ حجم تمرین را کمی سبک‌تر کنید و از کافئین دیروقت پرهیز کنید.'
      : 'بر اساس داده‌های موجود، می‌توانید تمرین معمول را با توجه به حس بدنی اجرا کنید.';

  const checklist = [
    { text: 'زمان قطع کافئین را حداقل ۸ ساعت قبل از خواب تنظیم کنید.', done: false },
    { text: 'اگر احساس خستگی داشتید، ۱ تا ۲ ست از حجم حرکات کمکی کم کنید.', done: false }
  ];

  const title = 'گزارش خواب و ریکاوری';
  return buildResponseEnvelope({
    kind: 'report',
    summary: advice,
    confidence: { level: dataGaps.length === 0 ? 'high' : dataGaps.length === 1 ? 'medium' : 'low', dataGaps },
    sources: [{ type: 'recovery', label: 'شاخص‌های خواب و ریکاوری', updatedAt: new Date().toISOString() }],
    blocks: [
      { type: 'kpi_grid', title: 'وضعیت ریکاوری امروز', items: kpis },
      ...(dataGaps.length ? [{ type: 'callout', tone: 'data_gap', title: 'شکاف داده', text: dataGaps.join(' ') }] : [])
    ],
    stages: [
      { id: 'observe', title: '۱. شاخص‌های زیستی', status: 'done', blocks: [{ type: 'kpi_grid', items: kpis }] },
      { id: 'analyze', title: '۲. جمع‌بندی آمادگی', status: 'done', blocks: [{ type: 'text', text: advice }] },
      { id: 'act', title: '۳. توصیه‌های اجرایی', status: 'done', blocks: [{ type: 'checklist', items: checklist }] }
    ],
    report: {
      id: `rep_${Date.now()}`,
      type: 'sleep-recovery',
      title,
      periodDays,
      generatedAt: new Date().toISOString(),
      markdown: toMarkdown(title, advice, kpis, [advice], checklist)
    },
    actions: [{ label: 'باز کردن داده‌های سلامت', route: '/health' }],
    suggestions: ['گزارش هفتگی تمرین', 'گزارش تغذیه و کالری', 'برنامه امروز من چیه؟']
  });
}

function buildProgressReport(state, clientContext, today, periodDays) {
  const bw = Array.isArray(state?.bodyweight)
    ? state.bodyweight.filter(e => e && Number.isFinite(Number(e.w))).sort((a, b) => String(a.d || '').localeCompare(String(b.d || '')))
    : [];
  const todayMs = Date.parse(`${today}T12:00:00Z`);
  const inRange = bw.filter(e => {
    const diff = dayDiff(todayMs, String(e.d || '').slice(0, 10));
    return diff >= 0 && diff < periodDays;
  });
  const latest = bw.length ? Number(bw[bw.length - 1].w) : null;
  const firstInRange = inRange.length ? Number(inRange[0].w) : null;
  const diffW = latest != null && firstInRange != null ? Math.round((latest - firstInRange) * 10) / 10 : null;
  const training = buildWeeklyTrainingReport(state, clientContext, today, periodDays);

  const dataGaps = [...(training.confidence?.dataGaps || [])];
  if (inRange.length < 2) dataGaps.push(`برای تحلیل دقیق روند وزن در ${periodDays} روز، حداقل ۲ ثبت وزن لازم است.`);

  const kpis = [
    { label: 'آخرین وزن ثبت‌شده', value: latest != null ? `${latest} ${state?.unit || 'kg'}` : 'ثبت نشده' },
    { label: 'تغییر دوره', value: diffW != null ? `${diffW > 0 ? '+' : ''}${diffW} ${state?.unit || 'kg'}` : 'نامشخص' },
    ...(training.blocks?.[0]?.items?.slice(0, 2) || [])
  ];

  const title = `گزارش پیشرفت ${periodDays} روز اخیر`;
  const summary = diffW != null
    ? `تغییر وزن در ${periodDays} روز اخیر ${diffW > 0 ? `+${diffW}` : diffW} ${state?.unit || 'kg'} بوده و وضعیت تمرین‌ها در جدول زیر آمده است.`
    : training.summary;

  return buildResponseEnvelope({
    kind: 'report',
    summary,
    confidence: { level: dataGaps.length === 0 ? 'high' : 'medium', dataGaps },
    sources: [
      { type: 'bodyweight', label: 'ثبت وزن' },
      { type: 'workouts', label: `سوابق تمرین (${periodDays} روز)` }
    ],
    blocks: [
      { type: 'kpi_grid', title: 'روند وزن و تمرین', items: kpis },
      ...(training.blocks?.slice(1) || [])
    ],
    stages: training.stages,
    report: {
      id: `rep_${Date.now()}`,
      type: 'progress-summary',
      title,
      periodDays,
      generatedAt: new Date().toISOString(),
      markdown: toMarkdown(title, summary, kpis, [summary], [])
    },
    actions: [{ label: 'مشاهده برنامه تمرینی', route: '/plan' }],
    suggestions: ['گزارش تغذیه و کالری', 'گزارش خواب و ریکاوری', 'گزارش هفتگی تمرین']
  });
}

/**
 * Generates a deterministic structured report envelope from real user state.
 */
export function generateStructuredReport({ uid = null, clientContext = null, reportType = null, periodDays = null, message = '' }) {
  const state = loadUserState(uid, clientContext) || {};
  const today = /^\d{4}-\d{2}-\d{2}$/.test(clientContext?.date)
    ? clientContext.date
    : new Date().toISOString().slice(0, 10);
  const type = reportType || detectReportType(message);
  const days = detectPeriodDays(message, periodDays);

  if (type === 'energy-nutrition') return buildEnergyNutritionReport(state, clientContext, today, days);
  if (type === 'sleep-recovery') return buildSleepRecoveryReport(state, clientContext, today, days);
  if (type === 'progress-summary') return buildProgressReport(state, clientContext, today, days);
  if (type === 'today-brief') return buildSleepRecoveryReport(state, clientContext, today, 1);
  return buildWeeklyTrainingReport(state, clientContext, today, days);
}

/**
 * Returns true if the message explicitly asks for a structured report.
 */
export function isExplicitReportRequest(message) {
  const q = String(message || '').replace(/\u200C/g, ' ').trim();
  return /(?:گزارش|جمع ?بندی هفتگی|جمع ?بندی ماهانه|خلاصه هفتگی|خلاصه ماهانه|weekly report|monthly report|progress report)/i.test(q);
}
