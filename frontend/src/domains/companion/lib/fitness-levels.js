// The three experience levels of the onboarding slider, plus the RTL geometry of its track
// (right is zero, left is full width).
export const FITNESS_LEVELS = [
  {
    id: 'beginner',
    index: 0,
    title: 'تازه‌کار',
    desc: 'تازه می‌خوام شروع کنم یا وقفه طولانی داشتم',
    tag: 'شروع حساب‌شده و اصولی',
  },
  {
    id: 'intermediate',
    index: 1,
    title: 'متوسط',
    desc: 'با حرکات آشنام و ریتم نسبتاً منظمی دارم',
    tag: 'تعادل، قدرت و تکنیک',
  },
  {
    id: 'advanced',
    index: 2,
    title: 'حرفه‌ای',
    desc: 'باتجربه‌ام و می‌خوام فشار بیارم',
    tag: 'فشار حداکثری و شکستن رکوردها',
  },
]

export function resolveFitnessLevel(id) {
  return FITNESS_LEVELS.find(level => level.id === id) || FITNESS_LEVELS[FITNESS_LEVELS.length - 1]
}

export function fitnessLevelPercent(level) {
  return (level.index / (FITNESS_LEVELS.length - 1)) * 100
}

export function fitnessLevelIndexFromClick({ left, width }, clientX) {
  const ratioFromRight = (width - (clientX - left)) / width
  return Math.min(
    FITNESS_LEVELS.length - 1,
    Math.max(0, Math.round(ratioFromRight * (FITNESS_LEVELS.length - 1))),
  )
}
