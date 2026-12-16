/* Lightweight, zero-overhead supplement & food absorption/timing hints.
 *
 * Non-medical wellness guidance only (e.g. separating iron from tea/calcium,
 * taking fat-soluble vitamins with a meal). Uses a tiny static rule table (~2 KB)
 * instead of loading large external CSVs.
 */

const TIMING_RULES = [
  {
    id: 'iron_absorption',
    re: /(?:آهن|فروس|فولیک|هماتینیک|\biron\b|ferrous|folic)/i,
    pairConflictRe: /(?:کلسیم|لبنیات|شیر|زینک|روی|منیزیم|کافئین|قهوه|چای|\bcalcium\b|\bzinc\b|\bcaffeine\b)/i,
    tipFa: 'جذب بهتر با ویتامین C (مثل آب‌لیمو یا پرتقال)؛ ۱ تا ۲ ساعت با چای، قهوه، لبنیات و کلسیم فاصله بگذارید.',
    slotHint: 'lunch',
  },
  {
    id: 'calcium_competition',
    re: /(?:کلسیم|\bcalcium\b)/i,
    pairConflictRe: /(?:آهن|زینک|روی|\biron\b|\bzinc\b)/i,
    tipFa: 'برای جذب بهتر، هم‌زمان با مکمل آهن یا زینک مصرف نشود (حداقل ۲ ساعت فاصله).',
    slotHint: 'dinner',
  },
  {
    id: 'zinc_timing',
    re: /(?:زینک|روی|\bzinc\b)/i,
    pairConflictRe: /(?:آهن|کلسیم|\biron\b|\bcalcium\b)/i,
    tipFa: 'همراه یا بلافاصله بعد از غذا برای جلوگیری از ناراحتی معده، و با فاصله از آهن و کلسیم.',
    slotHint: 'lunch',
  },
  {
    id: 'magnesium_timing',
    re: /(?:منیزیم|\bmagnesium\b)/i,
    tipFa: 'مصرف عصر یا شب همراه وعدهٔ سبک به ریکاوری و آرامش کمک می‌کند.',
    slotHint: 'dinner',
  },
  {
    id: 'fat_soluble',
    re: /(?:ویتامین\s*[adek]\b|امگا\s*3|امگا\s*۳|روغن\s*ماهی|کوکیوتن|\bvitamin\s*[adek]\b|\bomega[\s-]?3\b|coq10)/i,
    tipFa: 'محلول در چربی است؛ همراه وعدهٔ اصلی حاوی چربی سالم جذب بسیار بهتری دارد.',
    slotHint: 'lunch',
  },
  {
    id: 'b_vitamins',
    re: /(?:ویتامین\s*b|ب[\s-]?کمپلکس|\bb12\b|\bb6\b|\bb[\s-]?complex\b)/i,
    tipFa: 'بهتر است صبح یا ظهر مصرف شود تا در کیفیت خواب شبانه اختلال ایجاد نکند.',
    slotHint: 'breakfast',
  },
  {
    id: 'creatine_hydration',
    re: /(?:کراتین|\bcreatine\b)/i,
    tipFa: 'همراه وعدهٔ غذایی یا بعد از تمرین و با نوشیدن آب کافی مصرف شود.',
    slotHint: 'lunch',
  },
];

const normalizeText = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200d]/g, ' ');

/**
 * Extract up to 5 concise, non-medical absorption/timing tips for a user's active routine.
 * Runs in O(R * 7) with zero external I/O or heap allocation.
 */
export function extractNutrientTimingTips(reminders = []) {
  const activeNames = [...new Set(
    (Array.isArray(reminders) ? reminders : [])
      .filter(r => r && r.active !== false && r.name)
      .map(r => String(r.name).trim())
  )];
  if (!activeNames.length) return [];

  const normalizedNames = activeNames.map(n => ({ raw: n, norm: normalizeText(n) }));
  const tips = [];

  for (const { raw, norm } of normalizedNames) {
    for (const rule of TIMING_RULES) {
      if (!rule.re.test(norm)) continue;
      const conflictingItem = rule.pairConflictRe
        ? normalizedNames.find(other => other.raw !== raw && rule.pairConflictRe.test(other.norm))
        : null;
      tips.push({
        id: `${rule.id}:${raw}`,
        name: raw,
        ruleId: rule.id,
        slotHint: rule.slotHint,
        ...(conflictingItem ? { pairWith: conflictingItem.raw } : {}),
        textFa: conflictingItem
          ? `«${raw}» و «${conflictingItem.raw}» را با فاصلهٔ ۱ تا ۲ ساعته مصرف کنید. ${rule.tipFa}`
          : `«${raw}»: ${rule.tipFa}`,
      });
      break;
    }
    if (tips.length >= 5) break;
  }

  return tips;
}
