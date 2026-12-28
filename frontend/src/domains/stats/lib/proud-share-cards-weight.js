import { t } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function buildWeightTrendShareCard({
  list = [],
  targetW = null,
  unit = 'kg',
  isFa = true,
  WEIGHT_LADDER,
  ladderOf,
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))
  const hasData = list && list.length > 0
  const latest = hasData ? list[list.length - 1] : null
  const first = hasData ? list[0] : null
  const prev = list && list.length > 1 ? list[list.length - 2] : null

  const latestW = latest ? Number(latest.w) : 0
  const deltaTotal = latest && first ? Math.round((latest.w - first.w) * 10) / 10 : null
  const deltaLast = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null
  const diffToTarget = targetW != null && latest ? Math.round((latest.w - Number(targetW)) * 10) / 10 : null

  const recentEntries = (list || []).slice(-10)
  const points = recentEntries.map((entry, i) => ({
    x: i,
    y: Math.round(Number(entry.w) * 10) / 10,
    label: isFa ? toPersianDigits(fmtNum(entry.w)) : fmtNum(entry.w),
  }))

  const chart = points.length >= 2 ? {
    type: 'area',
    points,
    unit,
    caption: t("Recent weigh-in trend"),
  } : null

  return {
    kind: 'weight_trend',
    scope: 'weight_trend',
    statKey: 'weight',
    isFa,
    eyebrow: t("BioPad Weight Tracking"),
    title: t("Body Weight Trend"),
    subtitle: targetW ? (isFa ? `هدف: ${num(targetW)} ${unit}` : `Goal: ${targetW} ${unit}`) : (t("Consistent body tracking")),
    hero: {
      label: t("Current Weight"),
      value: latest ? num(latestW) : '–',
      unit,
      caption: deltaTotal != null
        ? (isFa
          ? `${deltaTotal > 0 ? '+' : ''}${num(deltaTotal)} ${unit} تغییر از اولین ثبت`
          : `${deltaTotal > 0 ? '+' : ''}${deltaTotal} ${unit} overall change`)
        : '',
      trend: deltaTotal == null || deltaTotal === 0 ? 'flat' : deltaTotal < 0 ? 'down' : 'up',
    },
    metrics: [
      deltaLast != null && {
        label: t("Last change"),
        value: `${deltaLast > 0 ? '+' : ''}${num(deltaLast)}`,
        sub: unit,
        tone: deltaLast === 0 ? 'neutral' : deltaLast < 0 ? 'success' : 'warn',
      },
      targetW != null && {
        label: t("Target Weight"),
        value: num(targetW),
        sub: unit,
        tone: 'accent',
      },
      diffToTarget != null && {
        label: t("Distance to goal"),
        value: `${diffToTarget > 0 ? '+' : ''}${num(diffToTarget)}`,
        sub: unit,
        tone: 'accent2',
      },
      {
        label: t("Weigh-ins"),
        value: num(list.length),
        sub: t("logs"),
        tone: 'accent3',
      },
    ].filter(Boolean),
    chart,
    achievement: ladderOf(WEIGHT_LADDER, list.length, 'ثبت وزن', 'weigh-ins', isFa, 'weight'),
    quote: isFa
      ? 'پایش منظم وزن، آینه‌ای از انضباط در تمرین و هوشمندی در تغذیه است.'
      : 'Regular weigh-ins reflect disciplined training and smart nutrition.',
    basis: isFa
      ? `${num(list.length)} نوبت وزن‌کشی در بیوپاد (BioPad)`
      : `${list.length} weigh-ins logged in BioPad`,
    hashtags: isFa ? ['#بیوپاد', '#روند_وزن', '#تناسب_اندام', '#BioPad'] : ['#BioPad', '#WeightTrend', '#Fitness'],
    handle: '@biopad.app',
    footer: t("Logged in BioPad · Smart Performance Tracking"),
    themeId: 'ember',
    formatId: 'story',
  }
}
