import { t } from '@shared/lib/i18n/i18n-core.js'
import { normalizeShareCard, shareCardText } from '../share/share-card-model.js'
import { renderShareCardBlob } from '../share/share-card-canvas.js'

// The stat widgets and the share studio draw the same card: this only maps a widget achievement
// onto the core card shape and picks the palette that belongs to its tier.
const THEME_BY_TIER = {
  iron: ['performance', 'arctic'],
  bronze: ['ember', 'sand'],
  silver: ['performance', 'arctic'],
  gold: ['ember', 'sand'],
  diamond: ['plasma', 'mint'],
}

export function achievementShareCard(card, { isDark = true, formatId = 'story', themeId } = {}) {
  const isFa = card.isFa !== false
  const tier = card.tier || {}
  const pair = THEME_BY_TIER[tier.id] || THEME_BY_TIER.iron
  return normalizeShareCard({
    kind: 'achievement',
    scope: card.scope || 'activity',
    statKey: card.statKey || 'overview',
    isFa,
    eyebrow: t("Training achievement"),
    title: card.metricLabel || (t("My achievement")),
    dateText: card.dateText,
    hero: { label: card.metricLabel, value: card.valueText, unit: card.unit },
    achievement: {
      tierId: tier.id,
      tierName: isFa ? tier.nameFa : tier.nameEn,
      epithet: card.epithet,
      stageLabel: card.stageLabel,
      stageIndex: card.stageIndex,
      stageCount: card.stageCount,
      stages: card.stages,
      percent: card.percent,
      nextHint: card.nextHint,
      icon: tier.icon || 'trophy',
      color: tier.primary,
      colorLight: tier.primaryLight,
    },
    basis: card.basis,
    note: card.note,
    stamp: card.stamp,
    photo: card.photo,
    quote: card.quote,
    themeId: themeId || pair[isDark ? 0 : 1],
    formatId,
    hashtags: isFa ? ['#بیوپاد', '#دستاورد_تمرین'] : ['#BioPad', '#TrainingWin'],
  })
}

export function achievementShareText(card) {
  return shareCardText(achievementShareCard(card))
}

/** Renders the card to a PNG blob, or null where canvas is unavailable. */
export function renderAchievementCardBlob(card, { isDark = true } = {}) {
  return renderShareCardBlob(achievementShareCard(card, { isDark }), { width: 1080 })
}