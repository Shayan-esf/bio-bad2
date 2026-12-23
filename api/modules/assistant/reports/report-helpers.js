/* Shared helpers and Markdown exporter for the AI Assistant Report Engine. */

export const BP_LABELS = {
  chest: 'سینه',
  back: 'پشت و زیربغل',
  shoulders: 'سرشانه',
  'upper legs': 'پا و ران',
  'lower legs': 'ساق پا',
  'upper arms': 'بازو',
  'lower arms': 'ساعد',
  waist: 'شکم و میان‌تنه',
  cardio: 'هوازی'
};

export function workoutIso(w) {
  const raw = w?.d || w?.date || (w?.start ? new Date(w.start).toISOString() : null) || (w?.ts ? new Date(w.ts).toISOString() : null);
  return raw ? String(raw).slice(0, 10) : '';
}

export function dayDiff(todayIsoOrMs, iso) {
  const t = typeof todayIsoOrMs === 'number' ? todayIsoOrMs : Date.parse(`${todayIsoOrMs}T12:00:00Z`);
  const d = Date.parse(`${iso}T12:00:00Z`);
  if (!Number.isFinite(t) || !Number.isFinite(d)) return Infinity;
  return Math.round((t - d) / 86400000);
}

export function detectReportType(message) {
  const q = String(message || '').replace(/\u200C/g, ' ').toLowerCase();
  if (/(?:کالری|تغذیه|پروتئین|رژیم|غذا|وعده|calorie|nutrition|protein|macro)/i.test(q)) return 'energy-nutrition';
  if (/(?:خواب|ریکاوری|باتری|استرس|hrv|sleep|recovery|readiness)/i.test(q)) return 'sleep-recovery';
  if (/(?:امروز|brief|today)/i.test(q) && !/(?:هفتگ|هفته|ماه|week|month)/i.test(q)) return 'today-brief';
  if (/(?:پیشرفت|وزن|روند|ماهانه|progress|weight|trend)/i.test(q)) return 'progress-summary';
  return 'weekly-training';
}

export function detectPeriodDays(message, explicitDays = null) {
  if (Number.isFinite(Number(explicitDays)) && Number(explicitDays) >= 1) {
    return Math.min(90, Math.round(Number(explicitDays)));
  }
  const q = String(message || '');
  if (/(?:ماهانه|۳۰\s*روز|30\s*روز|این ماه|monthly)/i.test(q)) return 30;
  if (/(?:۱۴\s*روز|14\s*روز|دو هفته)/i.test(q)) return 14;
  return 7;
}

export function toMarkdown(title, summary, kpis = [], findings = [], checklist = []) {
  const lines = [`## ${title}`, '', summary, ''];
  if (kpis.length) {
    lines.push('| شاخص | مقدار | تغییر |', '| --- | --- | --- |');
    for (const k of kpis) lines.push(`| ${k.label} | ${k.value} | ${k.delta || '—'} |`);
    lines.push('');
  }
  if (findings.length) {
    lines.push('### یافته‌های کلیدی');
    for (const f of findings) lines.push(`- ${f}`);
    lines.push('');
  }
  if (checklist.length) {
    lines.push('### اقدامات پیشنهادی');
    for (const c of checklist) lines.push(`- [ ] ${c.text || c}`);
  }
  return lines.join('\n').trim();
}
