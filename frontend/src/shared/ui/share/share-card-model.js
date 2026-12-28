import { getPersianDate, toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// The three shapes Instagram actually accepts. Every card is designed once at 1080 units wide
// and laid out into one of these frames, so a story is not a stretched post.
export const SHARE_FORMATS = [
  { id: 'story', labelFa: 'استوری', labelEn: 'Story', width: 1080, height: 1920, pad: 84, icon: 'phoneScreen', hintFa: '۹:۱۶ · تمام‌صفحه', hintEn: '9:16 · full screen' },
  { id: 'post', labelFa: 'پست', labelEn: 'Post', width: 1080, height: 1350, pad: 72, icon: 'grid', hintFa: '۴:۵ · فید', hintEn: '4:5 · feed' },
  { id: 'square', labelFa: 'مربع', labelEn: 'Square', width: 1080, height: 1080, pad: 64, icon: 'compact', hintFa: '۱:۱ · کلاسیک', hintEn: '1:1 · classic' },
]

export const FORMAT_BY_ID = Object.fromEntries(SHARE_FORMATS.map(f => [f.id, f]))

// Eight palettes, each cut from the subject it serves: warm iron for the scale, chlorophyll for
// training, plasma for the plan, rose for the body, arctic for the ratio table. Four dark, four
// light, so the switcher is a real choice of mood rather than a brightness slider.
export const SHARE_THEMES = [
  {
    id: 'ember', nameFa: 'آتش', nameEn: 'Ember', mode: 'dark',
    bg: ['#1C1210', '#120C0A', '#070505'], surface: 'rgba(255,255,255,0.055)', surfaceAlt: 'rgba(255,255,255,0.09)',
    ink: '#FFF7ED', muted: 'rgba(255,247,237,0.66)', faint: 'rgba(255,247,237,0.38)',
    accent: '#FB923C', accent2: '#F59E0B', accent3: '#EF4444',
    success: '#34D399', warn: '#FBBF24', danger: '#F87171', info: '#38BDF8',
    glow: 'rgba(249,115,22,0.34)', glow2: 'rgba(239,68,68,0.18)', grid: 'rgba(255,247,237,0.07)', border: 'rgba(251,146,60,0.32)',
    chart: ['#FB923C', '#FBBF24', '#38BDF8', '#34D399', '#F472B6', '#A78BFA'],
  },
  {
    id: 'performance', nameFa: 'آبی شب', nameEn: 'Night Blue', mode: 'dark',
    bg: ['#0B152B', '#070E1E', '#040712'], surface: 'rgba(255,255,255,0.055)', surfaceAlt: 'rgba(255,255,255,0.09)',
    ink: '#F0F9FF', muted: 'rgba(240,249,255,0.68)', faint: 'rgba(240,249,255,0.4)',
    accent: '#38BDF8', accent2: '#3B82F6', accent3: '#60A5FA',
    success: '#34D399', warn: '#FBBF24', danger: '#FB7185', info: '#60A5FA',
    glow: 'rgba(56,189,248,0.28)', glow2: 'rgba(59,130,246,0.18)', grid: 'rgba(240,249,255,0.07)', border: 'rgba(56,189,248,0.32)',
    chart: ['#38BDF8', '#3B82F6', '#60A5FA', '#34D399', '#818CF8', '#22D3EE'],
  },
  {
    id: 'plasma', nameFa: 'پلاسما', nameEn: 'Plasma', mode: 'dark',
    bg: ['#170F2E', '#0E0820', '#050310'], surface: 'rgba(255,255,255,0.06)', surfaceAlt: 'rgba(255,255,255,0.1)',
    ink: '#FAF5FF', muted: 'rgba(250,245,255,0.68)', faint: 'rgba(250,245,255,0.4)',
    accent: '#E879F9', accent2: '#60A5FA', accent3: '#FBBF24',
    success: '#34D399', warn: '#FCD34D', danger: '#FB7185', info: '#38BDF8',
    glow: 'rgba(232,121,249,0.3)', glow2: 'rgba(96,165,250,0.2)', grid: 'rgba(250,245,255,0.07)', border: 'rgba(232,121,249,0.32)',
    chart: ['#E879F9', '#60A5FA', '#FBBF24', '#34D399', '#F87171', '#A78BFA'],
  },
  {
    id: 'rose', nameFa: 'رز', nameEn: 'Rose', mode: 'dark',
    bg: ['#2A0F1E', '#1A0913', '#0A0308'], surface: 'rgba(255,255,255,0.06)', surfaceAlt: 'rgba(255,255,255,0.1)',
    ink: '#FFF1F2', muted: 'rgba(255,241,242,0.68)', faint: 'rgba(255,241,242,0.4)',
    accent: '#FB7185', accent2: '#FBBF24', accent3: '#C084FC',
    success: '#4ADE80', warn: '#FDE047', danger: '#F43F5E', info: '#7DD3FC',
    glow: 'rgba(251,113,133,0.3)', glow2: 'rgba(192,132,252,0.2)', grid: 'rgba(255,241,242,0.07)', border: 'rgba(251,113,133,0.32)',
    chart: ['#FB7185', '#FBBF24', '#C084FC', '#7DD3FC', '#4ADE80', '#F97316'],
  },
  {
    id: 'carbon', nameFa: 'کربن', nameEn: 'Carbon', mode: 'dark',
    bg: ['#101410', '#0A0D0A', '#040604'], surface: 'rgba(255,255,255,0.055)', surfaceAlt: 'rgba(255,255,255,0.09)',
    ink: '#F7FEE7', muted: 'rgba(247,254,231,0.66)', faint: 'rgba(247,254,231,0.38)',
    accent: '#A3E635', accent2: '#FACC15', accent3: '#2DD4BF',
    success: '#86EFAC', warn: '#FDE047', danger: '#F87171', info: '#67E8F9',
    glow: 'rgba(163,230,53,0.26)', glow2: 'rgba(45,212,191,0.16)', grid: 'rgba(247,254,231,0.07)', border: 'rgba(163,230,53,0.3)',
    chart: ['#A3E635', '#FACC15', '#2DD4BF', '#67E8F9', '#F472B6', '#FB923C'],
  },
  {
    id: 'arctic', nameFa: 'قطبی', nameEn: 'Arctic', mode: 'light',
    bg: ['#FFFFFF', '#F0F9FF', '#DBEAFE'], surface: 'rgba(15,23,42,0.04)', surfaceAlt: 'rgba(15,23,42,0.07)',
    ink: '#0F172A', muted: 'rgba(15,23,42,0.64)', faint: 'rgba(15,23,42,0.4)',
    accent: '#0284C7', accent2: '#0D9488', accent3: '#7C3AED',
    success: '#059669', warn: '#D97706', danger: '#DC2626', info: '#2563EB',
    glow: 'rgba(2,132,199,0.18)', glow2: 'rgba(13,148,136,0.14)', grid: 'rgba(15,23,42,0.07)', border: 'rgba(2,132,199,0.28)',
    chart: ['#0284C7', '#0D9488', '#7C3AED', '#DB2777', '#D97706', '#059669'],
  },
  {
    id: 'sand', nameFa: 'شن', nameEn: 'Sand', mode: 'light',
    bg: ['#FFFBF5', '#FEF3C7', '#FDE68A'], surface: 'rgba(120,53,15,0.05)', surfaceAlt: 'rgba(120,53,15,0.09)',
    ink: '#1C1917', muted: 'rgba(28,25,23,0.66)', faint: 'rgba(28,25,23,0.42)',
    accent: '#C2410C', accent2: '#A16207', accent3: '#4D7C0F',
    success: '#15803D', warn: '#B45309', danger: '#B91C1C', info: '#0369A1',
    glow: 'rgba(194,65,12,0.16)', glow2: 'rgba(161,98,7,0.14)', grid: 'rgba(28,25,23,0.07)', border: 'rgba(194,65,12,0.26)',
    chart: ['#C2410C', '#A16207', '#4D7C0F', '#0369A1', '#BE185D', '#7C2D12'],
  },
  {
    id: 'mint', nameFa: 'نعنا', nameEn: 'Mint', mode: 'light',
    bg: ['#FFFFFF', '#ECFDF5', '#D1FAE5'], surface: 'rgba(6,78,59,0.05)', surfaceAlt: 'rgba(6,78,59,0.09)',
    ink: '#052E16', muted: 'rgba(5,46,22,0.66)', faint: 'rgba(5,46,22,0.42)',
    accent: '#059669', accent2: '#0891B2', accent3: '#65A30D',
    success: '#16A34A', warn: '#CA8A04', danger: '#DC2626', info: '#0284C7',
    glow: 'rgba(5,150,105,0.16)', glow2: 'rgba(8,145,178,0.14)', grid: 'rgba(5,46,22,0.07)', border: 'rgba(5,150,105,0.26)',
    chart: ['#059669', '#0891B2', '#65A30D', '#CA8A04', '#DB2777', '#7C3AED'],
  },
]

export const THEME_BY_ID = Object.fromEntries(SHARE_THEMES.map(t => [t.id, t]))

export const getShareTheme = id => THEME_BY_ID[id] || THEME_BY_ID.ember

// The layers a card can carry. The studio exposes every one as a live toggle.
export const SHARE_LAYERS = [
  { id: 'achievement', labelFa: 'نشان و مرحله', labelEn: 'Tier & stage', icon: 'trophy' },
  { id: 'chart', labelFa: 'نمودار روند', labelEn: 'Trend chart', icon: 'chartLine' },
  { id: 'metrics', labelFa: 'شاخص‌ها', labelEn: 'Metrics', icon: 'grid' },
  { id: 'quote', labelFa: 'جملهٔ مربی', labelEn: 'Coach line', icon: 'sparkles' },
  { id: 'note', labelFa: 'یادداشت من', labelEn: 'My note', icon: 'note' },
  { id: 'photo', labelFa: 'عکس من', labelEn: 'My photo', icon: 'camera' },
  { id: 'hashtags', labelFa: 'هشتگ‌ها', labelEn: 'Hashtags', icon: 'tag' },
]

const TONE_KEYS = ['accent', 'accent2', 'accent3', 'success', 'warn', 'danger', 'info']

export function shareDateText(isFa, now = new Date()) {
  if (!isFa) return now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const p = getPersianDate(now)
  return `${p.weekdayName} ${toPersianDigits(p.day)} ${p.monthName} ${toPersianDigits(p.year)}`
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))

function normalizeChart(chart) {
  if (!chart) return null
  if (chart.type === 'heatmap') {
    const calendar = chart.calendar === true
    const cols = clamp(Math.round(Number(chart.cols)) || 16, 4, calendar ? 52 : 26)
    const rows = clamp(Number(chart.rows) || 7, 1, 7)
    const cells = Array.isArray(chart.cells)
      ? chart.cells.slice(0, cols * rows).map(v => (
        calendar && v === null ? null : clamp(Math.round(Number(v) || 0), 0, calendar ? 5 : 4)
      ))
      : []
    const summary = Array.isArray(chart.summary)
      ? chart.summary.slice(0, 3).map(item => ({
        label: String(item?.label || ''),
        value: String(item?.value || ''),
      }))
      : []
    const monthLabels = calendar && Array.isArray(chart.monthLabels)
      ? chart.monthLabels.filter(item => Number.isInteger(item?.week) && item.week >= 0 && item.week < cols && item.label)
      : []
    return {
      type: 'heatmap',
      calendar,
      cols,
      rows,
      cells,
      monthLabels,
      summary,
      caption: chart.caption || '',
    }
  }
  if (chart.type === 'bodymap') {
    const points = Array.isArray(chart.points)
      ? chart.points
        .map((p, i) => ({ x: Number.isFinite(p?.x) ? p.x : i, y: Number(p?.y), label: p?.label || '' }))
        .filter(p => Number.isFinite(p.y))
      : []
    const topMuscles = Array.isArray(chart.topMuscles)
      ? chart.topMuscles.slice(0, 6).map(m => ({
        slug: String(m?.slug || ''),
        label: String(m?.label || ''),
        sets: Number(m?.sets) || 0,
        pct: clamp(Math.round(Number(m?.pct) || 0), 0, 100),
      }))
      : []
    return {
      type: 'bodymap',
      body: chart.body === 'female' ? 'female' : 'male',
      mode: chart.mode || 'balance',
      levels: chart.levels && typeof chart.levels === 'object' ? { ...chart.levels } : {},
      topMuscles,
      points,
      unit: chart.unit || '',
      caption: chart.caption || '',
    }
  }
  if (!Array.isArray(chart.points)) return null
  const points = chart.points
    .map((p, i) => ({ x: Number.isFinite(p?.x) ? p.x : i, y: Number(p?.y), label: p?.label || '' }))
    .filter(p => Number.isFinite(p.y))
  if (points.length < 2) return null
  const step = Math.max(1, Math.ceil(points.length / 48))
  const sampled = points.filter((_, i) => i % step === 0 || i === points.length - 1)
  const ys = sampled.map(p => p.y)
  return {
    type: chart.type === 'bars' ? 'bars' : 'area',
    points: sampled,
    goal: Number.isFinite(chart.goal) ? chart.goal : null,
    unit: chart.unit || '',
    caption: chart.caption || '',
    min: Math.min(...ys),
    max: Math.max(...ys),
    first: sampled[0],
    last: sampled[sampled.length - 1],
  }
}

function normalizeAchievement(a) {
  if (!a) return null
  const stageCount = clamp(Number(a.stageCount) || (a.stages?.length ?? 5), 1, 9)
  const stageIndex = clamp(Number(a.stageIndex) || 0, 0, stageCount - 1)
  const stages = Array.isArray(a.stages) && a.stages.length
    ? a.stages.slice(0, stageCount).map((s, i) => ({
      name: s.name || '',
      reached: Boolean(s.reached ?? i <= stageIndex),
      current: Boolean(s.current ?? i === stageIndex),
      color: s.color || '',
    }))
    : Array.from({ length: stageCount }, (_, i) => ({ name: '', reached: i <= stageIndex, current: i === stageIndex, color: '' }))
  return {
    tierId: a.tierId || 'iron',
    tierName: a.tierName || '',
    epithet: a.epithet || '',
    stageLabel: a.stageLabel || '',
    stageIndex,
    stageCount,
    stages,
    percent: clamp(Math.round(Number(a.percent) || 0), 0, 100),
    nextHint: a.nextHint || '',
    icon: a.icon || 'trophy',
    color: a.color || '',
    colorLight: a.colorLight || '',
  }
}

/**
 * The one card shape every surface builds and the renderer draws. Missing pieces are simply
 * absent layers, never placeholders: a weight page with no chart still exports a proud card.
 */
export function normalizeShareCard(input = {}) {
  const isFa = input.isFa !== false
  const metrics = (Array.isArray(input.metrics) ? input.metrics : [])
    .filter(m => m && (m.value != null && m.value !== ''))
    .slice(0, 6)
    .map(m => ({
      label: String(m.label || ''),
      value: String(m.value),
      sub: m.sub ? String(m.sub) : '',
      tone: TONE_KEYS.includes(m.tone) ? m.tone : 'accent',
    }))
  const chart = normalizeChart(input.chart)
  const awards = (Array.isArray(input.awards) ? input.awards : [])
    .filter(award => award?.name && award?.imageUrl)
    .slice(0, 3)
    .map(award => ({ name: String(award.name), imageUrl: String(award.imageUrl) }))
  const achievement = normalizeAchievement(input.achievement)
  const hashtags = (Array.isArray(input.hashtags) ? input.hashtags : ['#بیوپاد', '#BioPad'])
    .map(h => String(h).trim())
    .filter(Boolean)
    .slice(0, 4)
  const show = {
    achievement: Boolean(achievement),
    chart: Boolean(chart),
    awards: awards.length > 0,
    metrics: metrics.length > 0,
    quote: Boolean(input.quote),
    note: Boolean(input.note),
    photo: Boolean(input.photo),
    hashtags: hashtags.length > 0,
    ...(input.show || {}),
  }
  return {
    kind: input.kind || 'report',
    scope: input.scope || input.kind || 'report',
    statKey: input.statKey || 'overview',
    isFa,
    eyebrow: input.eyebrow || (isFa ? 'کارنامهٔ عملکرد' : 'Performance report'),
    title: input.title || (isFa ? 'دستاورد من' : 'My achievement'),
    subtitle: input.subtitle || '',
    dateText: input.dateText || shareDateText(isFa),
    hero: {
      label: input.hero?.label || '',
      value: input.hero?.value != null ? String(input.hero.value) : '–',
      unit: input.hero?.unit || '',
      caption: input.hero?.caption || '',
      trend: ['up', 'down', 'flat'].includes(input.hero?.trend) ? input.hero.trend : 'flat',
      imageUrl: input.hero?.imageUrl || null,
    },
    metrics,
    chart,
    awards,
    achievement,
    quote: input.quote || '',
    basis: input.basis || '',
    note: String(input.note || '').slice(0, 240),
    stamp: input.stamp || '',
    photo: input.photo || null,
    hashtags,
    handle: input.handle || '@biopad.app',
    footer: input.footer || (isFa ? 'ثبت‌شده در بیوپاد · پایش هوشمند عملکرد' : 'Logged in BioPad · smart performance tracking'),
    themeId: THEME_BY_ID[input.themeId] ? input.themeId : (input.themeId || 'ember'),
    formatId: FORMAT_BY_ID[input.formatId] ? input.formatId : 'story',
    show,
  }
}

const num = (n, isFa) => (isFa ? toPersianDigits(n) : String(n))

/** The caption that travels with the image — the same facts, in words. */
export function shareCardText(card) {
  const c = normalizeShareCard(card)
  const fa = c.isFa
  const lines = [
    `${c.stamp || '🏅'} ${c.title} ${fa ? 'در بیوپاد' : 'on BioPad'}`,
    `📅 ${c.dateText}`,
  ]
  if (c.hero.label || c.hero.value !== '–') {
    lines.push(`🎯 ${c.hero.label ? `${c.hero.label}: ` : ''}${c.hero.value}${c.hero.unit ? ` ${c.hero.unit}` : ''}`)
  }
  if (c.hero.caption) lines.push(`📈 ${c.hero.caption}`)
  if (c.achievement) {
    lines.push(fa
      ? `🏆 ${c.achievement.stageLabel || c.achievement.tierName} · مرحله ${num(c.achievement.stageIndex + 1, true)} از ${num(c.achievement.stageCount, true)} — ${c.achievement.epithet}`
      : `🏆 ${c.achievement.stageLabel || c.achievement.tierName} · stage ${c.achievement.stageIndex + 1}/${c.achievement.stageCount} — ${c.achievement.epithet}`)
    if (c.achievement.nextHint) lines.push(`⏭️ ${c.achievement.nextHint} (${num(c.achievement.percent, fa)}${fa ? '٪' : '%'})`)
  }
  for (const m of c.metrics.slice(0, 4)) lines.push(`• ${m.label}: ${m.value}${m.sub ? ` (${m.sub})` : ''}`)
  if (c.quote) lines.push(`💬 ${c.quote}`)
  if (c.note) lines.push('', `“${c.note}”`)
  if (c.show.hashtags && c.hashtags.length) lines.push('', c.hashtags.join(' '))
  return lines.filter(l => l != null).join('\n')
}

export function shareCardFileName(card, formatId) {
  const c = normalizeShareCard(card)
  const d = new Date()
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  return `biopad-${c.kind}-${formatId || c.formatId}-${stamp}.png`
}

export function nextThemeId(currentId) {
  const i = SHARE_THEMES.findIndex(t => t.id === currentId)
  return SHARE_THEMES[(i + 1) % SHARE_THEMES.length].id
}
