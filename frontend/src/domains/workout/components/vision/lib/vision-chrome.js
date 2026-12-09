// Shared chrome, so the three screens cannot drift apart again.
export const OVERLAY = 'flex min-h-full items-center justify-center overflow-y-auto bg-slate-950 px-4 py-[max(1rem,var(--sab,0px))]';
export const CARD = 'relative w-full max-w-sm overflow-hidden rounded-[28px] border border-white/10 bg-slate-900 p-6 text-slate-100 shadow-2xl';
export const TILE = 'flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 ' +
  'bg-slate-900 border border-white/10';

// FSM phase → wording + the tint of its pill. Emoji are gone: they render differently on
// every platform and cannot take a theme colour, so the state is a dot + tint instead.
export const PHASE_META = {
  IDLE:       { label: 'آماده‌سازی',      chip: 'bg-slate-500/10 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300', dot: 'bg-slate-400' },
  READY:      { label: 'آماده‌ای',        chip: 'bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', dot: 'bg-emerald-500' },
  ECCENTRIC:  { label: 'حرکت به سمت اوج', chip: 'bg-sky-500/15 text-sky-300', dot: 'bg-sky-500' },
  INFLECTION: { label: 'نقطه اوج',        chip: 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', dot: 'bg-amber-500' },
  CONCENTRIC: { label: 'بازگشت به شروع', chip: 'bg-sky-500/15 text-sky-300', dot: 'bg-sky-400' },
  HOLDING:    { label: 'در حال نگه‌داری', chip: 'bg-emerald-500/15 text-emerald-300', dot: 'bg-emerald-400' },
  PAUSED:     { label: 'فرم را اصلاح کن', chip: 'bg-amber-500/15 text-amber-300', dot: 'bg-amber-400' },
  REJECTED:   { label: 'مغایرت با برنامه', chip: 'bg-rose-500/[0.15] text-rose-700 dark:bg-rose-500/20 dark:text-rose-300', dot: 'bg-rose-500' },
};

// A side bend has no "lowering" and "pressing" — it folds and unfolds at the waist.
export const TRUNK_PHASE_LABEL = {
  ECCENTRIC: 'خم شدن به پهلو',
  INFLECTION: 'انتهای دامنه',
  CONCENTRIC: 'برگشت به حالت اولیه',
};

// Default rest seconds if none specified in target
export const DEFAULT_REST_SEC = 90;
