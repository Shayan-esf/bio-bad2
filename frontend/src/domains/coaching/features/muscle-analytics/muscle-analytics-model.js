export const SPLIT_DEFS = {
  push: {
    key: 'push',
    name: 'حرکات فشاری (Push)',
    sub: 'سینه، سرشانه، پشت‌بازو',
    color: '#3b82f6',
    muscles: ['chest', 'deltoids', 'triceps', 'serratus'],
  },
  pull: {
    key: 'pull',
    name: 'حرکات کششی (Pull)',
    sub: 'زیربغل، کول، جلوبازو، ساعد',
    color: '#8b5cf6',
    muscles: ['upper-back', 'trapezius', 'biceps', 'forearm'],
  },
  legs: {
    key: 'legs',
    name: 'عضلات پایین‌تنه (Legs)',
    sub: 'چهارسر، همسترینگ، سرینی، ساق',
    color: '#10b981',
    muscles: ['gluteal', 'quadriceps', 'hamstring', 'adductors', 'hip-flexors', 'calves', 'tibialis'],
  },
  core: {
    key: 'core',
    name: 'میان‌تنه و ثبات (Core)',
    sub: 'شکم، پهلو، فیله کمری',
    color: '#f59e0b',
    muscles: ['abs', 'obliques', 'lower-back'],
  },
}

// ── Renaissance Periodization Volume Tier Classification ────────────────────
export function getRpTier(sets) {
  if (sets < 4) {
    return {
      id: 'under',
      label: 'زیر حد نگهداری',
      sub: '< ۴ ست (حفظ ناکافی)',
      color: 'text-zinc-500 bg-zinc-500/10 border-zinc-500/25',
      dotColor: '#71717a',
      badge: '< MV',
    }
  }
  if (sets <= 7) {
    return {
      id: 'mv',
      label: 'حجم نگهداری (MV)',
      sub: '۴ - ۷ ست (حفظ توده)',
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/25',
      dotColor: '#3b82f6',
      badge: 'MV نگه‌دارنده',
    }
  }
  if (sets <= 11) {
    return {
      id: 'mev',
      label: 'حداقل مؤثر (MEV)',
      sub: '۸ - ۱۱ ست (شروع رشد)',
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25',
      dotColor: '#10b981',
      badge: 'MEV رشد مؤثر',
    }
  }
  if (sets <= 18) {
    return {
      id: 'mav',
      label: 'پنجره طلایی (MAV)',
      sub: '۱۲ - ۱۸ ست (حداکثر سازگاری)',
      color: 'text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/30',
      dotColor: '#f59e0b',
      badge: 'MAV طلایی',
    }
  }
  return {
    id: 'mrv',
    label: 'خطر بیش‌تمرینی (MRV)',
    sub: '۱۹+ ست (آستانه فرسایش)',
    color: 'text-rose-600 dark:text-rose-400 bg-rose-500/15 border-rose-500/30',
    dotColor: '#f43f5e',
    badge: 'هشدار MRV',
  }
}

export function computeSplitStats(activeLoad) {
  const stats = { push: 0, pull: 0, legs: 0, core: 0 }
  for (const [m, s] of Object.entries(activeLoad)) {
    if (SPLIT_DEFS.push.muscles.includes(m)) stats.push += s
    else if (SPLIT_DEFS.pull.muscles.includes(m)) stats.pull += s
    else if (SPLIT_DEFS.legs.muscles.includes(m)) stats.legs += s
    else if (SPLIT_DEFS.core.muscles.includes(m)) stats.core += s
  }
  const sum = stats.push + stats.pull + stats.legs + stats.core || 1
  return {
    push: { sets: Math.round(stats.push * 10) / 10, pct: Math.round((stats.push / sum) * 100) },
    pull: { sets: Math.round(stats.pull * 10) / 10, pct: Math.round((stats.pull / sum) * 100) },
    legs: { sets: Math.round(stats.legs * 10) / 10, pct: Math.round((stats.legs / sum) * 100) },
    core: { sets: Math.round(stats.core * 10) / 10, pct: Math.round((stats.core / sum) * 100) },
  }
}

export function computeFatigueIndex(totalSets) {
  if (totalSets === 0) {
    return { score: 100, label: 'بدون بار تمرینی', status: 'idle', color: 'text-[var(--label-3)]', progress: 0 }
  }
  if (totalSets <= 45) {
    return { score: 90, label: 'ریکاوری عالی (خستگی ناچیز)', status: 'optimal', color: 'text-emerald-600 dark:text-emerald-400', progress: 90 }
  }
  if (totalSets <= 70) {
    return { score: 80, label: 'ریکاوری پایدار و سازگار', status: 'good', color: 'text-[var(--label)]', progress: 80 }
  }
  if (totalSets <= 90) {
    return { score: 62, label: 'بار سنگین (نزدیک آستانه فرسایش CNS)', status: 'strained', color: 'text-amber-600 dark:text-amber-400', progress: 62 }
  }
  return { score: 40, label: 'هشدار خستگی حاد و بیش‌تمرینی (نیاز به دیلود)', status: 'overtrained', color: 'text-rose-600 dark:text-rose-400', progress: 40 }
}
