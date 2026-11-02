// Shared chrome, so the three screens cannot drift apart again.
export const OVERLAY = 'fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 dark:bg-black/88 backdrop-blur-[10px]';
export const CARD = 'relative w-full max-w-sm overflow-hidden rounded-[28px] p-6 text-slate-900 dark:text-white ' +
  'bg-white/92 dark:bg-slate-900/85 backdrop-blur-2xl ' +
  'border border-black/[0.06] dark:border-white/10 shadow-2xl shadow-slate-900/10 dark:shadow-black/50';
export const ICON_BTN = 'w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-all ' +
  'bg-black/[0.04] border-black/[0.07] text-slate-600 hover:bg-black/[0.07] hover:scale-105 ' +
  'dark:bg-white/[0.06] dark:border-white/[0.1] dark:text-slate-200 dark:hover:bg-white/[0.12]';
export const TILE = 'flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 ' +
  'bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06]';

// FSM phase → wording + the tint of its pill. Emoji are gone: they render differently on
// every platform and cannot take a theme colour, so the state is a dot + tint instead.
export const PHASE_META = {
  IDLE:       { label: 'آماده‌سازی',      chip: 'bg-slate-500/10 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300', dot: 'bg-slate-400' },
  READY:      { label: 'آماده‌ای',        chip: 'bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', dot: 'bg-emerald-500' },
  ECCENTRIC:  { label: 'فاز پایین رفتن', chip: 'bg-sky-500/[0.12] text-sky-700 dark:bg-sky-500/15 dark:text-sky-300', dot: 'bg-sky-500' },
  INFLECTION: { label: 'نقطه اوج',        chip: 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', dot: 'bg-amber-500' },
  CONCENTRIC: { label: 'فاز بالا آمدن',  chip: 'bg-orange-500/[0.12] text-orange-700 dark:bg-orange-500/15 dark:text-orange-300', dot: 'bg-orange-500' },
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
