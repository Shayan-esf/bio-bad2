import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// Each tier carries a complete palette in the shape the SVG widgets already read, so moving a
// stage re-lights every widget without touching the eight drawings.
export const WIDGET_TIERS = [
  {
    id: 'iron',
    order: 1,
    icon: 'shield',
    effect: 'matte',
    nameFa: 'فولاد',
    nameEn: 'Iron',
    primary: '#64748B',
    primaryLight: '#94A3B8',
    secondary: '#475569',
    secondaryLight: '#CBD5E1',
    glow: 'rgba(100, 116, 139, 0.38)',
    glowSoft: 'rgba(148, 163, 184, 0.16)',
    surfaceDark: '#0B1329',
    surfaceMid: '#1E293B',
    surfaceGlass: 'rgba(100, 116, 139, 0.12)',
    specular: '#FFFFFF',
    rim: '#E2E8F0',
    accent: '#94A3B8',
  },
  {
    id: 'bronze',
    order: 2,
    icon: 'medal',
    effect: 'emboss',
    nameFa: 'برنز',
    nameEn: 'Bronze',
    primary: '#B45309',
    primaryLight: '#FB923C',
    secondary: '#7C3A12',
    secondaryLight: '#FDBA74',
    glow: 'rgba(180, 83, 9, 0.42)',
    glowSoft: 'rgba(251, 146, 60, 0.18)',
    surfaceDark: '#1C130B',
    surfaceMid: '#33220F',
    surfaceGlass: 'rgba(180, 83, 9, 0.12)',
    specular: '#FFFFFF',
    rim: '#FED7AA',
    accent: '#FDBA74',
  },
  {
    id: 'silver',
    order: 3,
    icon: 'star',
    effect: 'sheen',
    nameFa: 'نقره',
    nameEn: 'Silver',
    primary: '#A8BBD4',
    primaryLight: '#E2EAF4',
    secondary: '#38BDF8',
    secondaryLight: '#BAE6FD',
    glow: 'rgba(168, 187, 212, 0.42)',
    glowSoft: 'rgba(56, 189, 248, 0.2)',
    surfaceDark: '#0A1120',
    surfaceMid: '#1B2637',
    surfaceGlass: 'rgba(168, 187, 212, 0.14)',
    specular: '#FFFFFF',
    rim: '#F1F5F9',
    accent: '#BAE6FD',
  },
  {
    id: 'gold',
    order: 4,
    icon: 'trophy',
    effect: 'shimmer',
    nameFa: 'طلا',
    nameEn: 'Gold',
    primary: '#D97706',
    primaryLight: '#FDE047',
    secondary: '#F59E0B',
    secondaryLight: '#FEF08A',
    glow: 'rgba(245, 158, 11, 0.5)',
    glowSoft: 'rgba(253, 224, 71, 0.24)',
    surfaceDark: '#1A1405',
    surfaceMid: '#332608',
    surfaceGlass: 'rgba(245, 158, 11, 0.14)',
    specular: '#FFFFFF',
    rim: '#FEF9C3',
    accent: '#FDE047',
  },
  {
    id: 'diamond',
    order: 5,
    icon: 'gem',
    effect: 'hologram',
    nameFa: 'الماس',
    nameEn: 'Diamond',
    primary: '#0EA5E9',
    primaryLight: '#A5F3FC',
    secondary: '#818CF8',
    secondaryLight: '#C7D2FE',
    glow: 'rgba(14, 165, 233, 0.5)',
    glowSoft: 'rgba(129, 140, 248, 0.24)',
    surfaceDark: '#06121F',
    surfaceMid: '#102437',
    surfaceGlass: 'rgba(14, 165, 233, 0.14)',
    specular: '#FFFFFF',
    rim: '#E0F2FE',
    accent: '#A5F3FC',
  },
]

export const TIER_IDS = WIDGET_TIERS.map((tier) => tier.id)

export const TIER_BY_ID = WIDGET_TIERS.reduce((acc, tier) => {
  acc[tier.id] = tier
  return acc
}, {})

// Tailwind chrome for the card around a widget. Low stages stay calm — a beginner stage is a
// stage, not an alarm.
export const TIER_UI = {
  iron: {
    card: 'from-slate-500/10 via-slate-400/5 to-transparent',
    border: 'border-slate-400/30 dark:border-slate-300/15',
    badge: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
    btn: 'bg-slate-600 hover:bg-slate-500 shadow-slate-500/20',
    text: 'text-slate-600 dark:text-slate-300',
    solid: 'bg-slate-500',
  },
  bronze: {
    card: 'from-orange-500/10 via-amber-500/5 to-transparent',
    border: 'border-orange-500/25 dark:border-orange-400/20',
    badge: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
    btn: 'bg-orange-600 hover:bg-orange-500 shadow-orange-500/20',
    text: 'text-orange-700 dark:text-orange-300',
    solid: 'bg-orange-500',
  },
  silver: {
    card: 'from-sky-500/10 via-slate-400/5 to-transparent',
    border: 'border-sky-400/25 dark:border-sky-300/20',
    badge: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    btn: 'bg-sky-600 hover:bg-sky-500 shadow-sky-500/20',
    text: 'text-sky-700 dark:text-sky-300',
    solid: 'bg-sky-400',
  },
  gold: {
    card: 'from-amber-500/15 via-yellow-400/5 to-transparent',
    border: 'border-amber-500/30 dark:border-amber-400/25',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    btn: 'bg-amber-600 hover:bg-amber-500 shadow-amber-500/25',
    text: 'text-amber-700 dark:text-amber-300',
    solid: 'bg-amber-500',
  },
  diamond: {
    card: 'from-cyan-500/15 via-indigo-500/5 to-transparent',
    border: 'border-cyan-400/30 dark:border-cyan-300/25',
    badge: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
    btn: 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-500/25',
    text: 'text-cyan-700 dark:text-cyan-300',
    solid: 'bg-cyan-500',
  },
}

export const COACH_TONES = [
  { id: 'energetic', labelFa: 'انگیزشی', labelEn: 'Motivational', icon: 'bolt' },
  { id: 'focused', labelFa: 'علمی', labelEn: 'Scientific', icon: 'sparkles' },
  { id: 'recovery', labelFa: 'ریکاوری', labelEn: 'Recovery', icon: 'heart' },
]

// The mascot quote vocabulary the insight libs already speak.
const STATE_BY_TIER = {
  iron: 'attention',
  bronze: 'attention',
  silver: 'moderate',
  gold: 'optimal',
  diamond: 'optimal',
}

export function getTier(tierId) {
  return TIER_BY_ID[tierId] || TIER_BY_ID.iron
}

export function tierUi(tierId) {
  return TIER_UI[tierId] || TIER_UI.iron
}

export function stateForTier(tierId) {
  return STATE_BY_TIER[tierId] || 'attention'
}

const clamp01 = (n) => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0))
const round1 = (n) => Math.round(n * 10) / 10

/** The same ladder, in the shape the core share card's achievement layer reads. */
export function shareAchievementOf(a) {
  if (!a) return null
  return {
    tierId: a.tierId,
    tierName: a.stageLabel,
    stageLabel: a.stageLabel,
    epithet: a.epithet,
    stageIndex: a.stageIndex,
    stageCount: a.stageCount,
    stages: a.stages.map((s) => ({ name: s.name, reached: s.reached, current: s.current, color: s.tier.primary })),
    percent: a.percent,
    nextHint: a.nextHint,
    icon: a.tier.icon,
    color: a.tier.primary,
    colorLight: a.tier.primaryLight,
  }
}

export function formatStageNumber(n, isFa) {
  const text = String(round1(Number.isFinite(n) ? n : 0))
  return isFa ? toPersianDigits(text) : text
}

/**
 * Turns a metric value into a stage ladder. `stages` comes from the domain that owns the metric
 * (activity or plan) and is ordered ascending by `min`; the tier palette and copy come from here.
 */
export function buildWidgetAchievement({
  statKey,
  value = 0,
  stages = [],
  unitFa = '',
  unitEn = '',
  isFa = true,
}) {
  const ladder = stages.length ? stages : [{ id: 'iron', tier: 'iron', min: 0, epithetFa: '', epithetEn: '' }]
  const current = Number.isFinite(value) ? value : 0

  let stageIndex = 0
  for (let i = 0; i < ladder.length; i += 1) {
    if (current >= ladder[i].min) stageIndex = i
  }

  const stage = ladder[stageIndex]
  const next = ladder[stageIndex + 1] || null
  const tier = getTier(stage.tier)
  const span = next ? Math.max(0.0001, next.min - stage.min) : Math.max(1, stage.min)
  const withinStage = next ? clamp01((current - stage.min) / span) : 1
  const overall = clamp01(current / Math.max(1, ladder[ladder.length - 1].min))
  const need = next ? Math.max(0, round1(next.min - current)) : 0

  const stageName = (entry) => {
    const t = getTier(entry.tier)
    return isFa ? t.nameFa : t.nameEn
  }
  const withUnit = (text, unitName) => (unitName ? `${text} ${unitName}` : text)

  return {
    statKey,
    value: current,
    valueText: formatStageNumber(current, isFa),
    tier,
    tierId: tier.id,
    state: stateForTier(tier.id),
    stage,
    stageIndex,
    stageCount: ladder.length,
    stageLabel: stageName(stage),
    epithet: isFa ? stage.epithetFa : stage.epithetEn,
    stages: ladder.map((entry, i) => ({
      ...entry,
      index: i,
      name: stageName(entry),
      epithet: isFa ? entry.epithetFa : entry.epithetEn,
      tier: getTier(entry.tier),
      reached: i <= stageIndex,
      current: i === stageIndex,
      requirement: withUnit(formatStageNumber(entry.min, isFa), isFa ? unitFa : unitEn),
    })),
    progressWithinStage: withinStage,
    progressOverall: overall,
    percent: Math.round(withinStage * 100),
    next,
    nextLabel: next ? stageName(next) : null,
    need,
    needText: formatStageNumber(need, isFa),
    unit: isFa ? unitFa : unitEn,
    headline: isFa
      ? `مرحله ${toPersianDigits(stageIndex + 1)} از ${toPersianDigits(ladder.length)}`
      : `Stage ${stageIndex + 1} of ${ladder.length}`,
    nextHint: next
      ? (isFa
        ? `${withUnit(formatStageNumber(need, true), unitFa)} تا ${stageName(next)}`
        : `${withUnit(formatStageNumber(need, false), unitEn)} to ${stageName(next)}`)
      : (isFa ? 'بالاترین مرحله را فتح کردی' : 'Top stage unlocked'),
    burstKey: `${statKey}:${tier.id}:${stageIndex}`,
  }
}