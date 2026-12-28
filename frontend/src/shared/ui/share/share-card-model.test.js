// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import {
  SHARE_FORMATS,
  SHARE_LAYERS,
  SHARE_THEMES,
  getShareTheme,
  nextThemeId,
  normalizeShareCard,
  shareCardFileName,
  shareCardText,
} from './share-card-model.js'

const rich = {
  kind: 'weight',
  title: 'سفر وزن من',
  hero: { label: 'وزن فعلی', value: 78.4, unit: 'ک‌گ', caption: '−۴٫۲ از شروع', trend: 'down' },
  metrics: [{ label: 'هدف', value: '۷۵', tone: 'info' }],
  chart: { points: [{ x: 0, y: 82.6 }, { x: 1, y: 80.1 }, { x: 2, y: 78.4 }], goal: 75, unit: 'ک‌گ' },
  achievement: { tierId: 'silver', stageLabel: 'نقره', epithet: 'روند پایدار', stageIndex: 2, stageCount: 5, percent: 62 },
  quote: 'ثبات، دقیق‌ترین ابزار پیشرفت است.',
  note: 'ده هفته، بدون یک روز غیبت',
}

describe('the share card model', () => {
  it('offers three Instagram frames and eight complete palettes', () => {
    expect(SHARE_FORMATS.map((f) => f.id)).toEqual(['story', 'post', 'square'])
    expect(SHARE_THEMES).toHaveLength(8)
    expect(SHARE_LAYERS).toHaveLength(7)
    for (const t of SHARE_THEMES) {
      for (const key of ['bg', 'surface', 'ink', 'muted', 'faint', 'accent', 'accent2', 'accent3', 'success', 'warn', 'danger', 'info', 'glow', 'grid', 'border', 'chart']) {
        expect(t[key], `${t.id}.${key}`).toBeTruthy()
      }
      expect(t.chart).toHaveLength(6)
    }
    expect(SHARE_THEMES.filter((t) => t.mode === 'light')).toHaveLength(3)
  })

  it('turns missing pieces into absent layers, never placeholders', () => {
    const card = normalizeShareCard({})
    expect(card.chart).toBeNull()
    expect(card.achievement).toBeNull()
    expect(card.show).toMatchObject({ chart: false, achievement: false, metrics: false, note: false, photo: false })
    expect(card.show.hashtags).toBe(true)
    expect(card.hero.value).toBe('–')
  })

  it('normalizes a rich card and derives the chart extremes', () => {
    const card = normalizeShareCard(rich)
    expect(card.hero.value).toBe('78.4')
    expect(card.chart).toMatchObject({ min: 78.4, max: 82.6, goal: 75, type: 'area' })
    expect(card.chart.first.y).toBe(82.6)
    expect(card.chart.last.y).toBe(78.4)
    expect(card.achievement.stages).toHaveLength(5)
    expect(card.achievement.stages.filter((s) => s.reached)).toHaveLength(3)
    expect(card.achievement.stages[2].current).toBe(true)
    expect(card.show).toMatchObject({ chart: true, achievement: true, metrics: true, quote: true, note: true })
  })

  it('drops a one-point chart and clamps a stage index that outruns its ladder', () => {
    const card = normalizeShareCard({
      chart: { points: [{ y: 10 }] },
      achievement: { stageIndex: 9, stageCount: 5, percent: 400 },
    })
    expect(card.chart).toBeNull()
    expect(card.achievement.stageIndex).toBe(4)
    expect(card.achievement.percent).toBe(100)
  })

  it('samples a long series down to at most 48 points, keeping the last one', () => {
    const points = Array.from({ length: 400 }, (_, i) => ({ x: i, y: i }))
    const card = normalizeShareCard({ chart: { points } })
    expect(card.chart.points.length).toBeLessThanOrEqual(49)
    expect(card.chart.last.y).toBe(399)
  })

  it('caps metrics at six and notes at 240 characters', () => {
    const card = normalizeShareCard({
      metrics: Array.from({ length: 9 }, (_, i) => ({ label: `m${i}`, value: i })),
      note: 'ا'.repeat(400),
    })
    expect(card.metrics).toHaveLength(6)
    expect(card.note).toHaveLength(240)
  })

  it('falls back to ember for an unknown theme and to story for an unknown frame', () => {
    const card = normalizeShareCard({ themeId: 'nope', formatId: 'reel' })
    expect(getShareTheme(card.themeId).id).toBe('ember')
    expect(card.formatId).toBe('story')
    expect(nextThemeId('mint')).toBe('ember')
  })

  it('writes a caption carrying the tier, the metric and the athlete note', () => {
    const text = shareCardText(normalizeShareCard(rich))
    expect(text).toContain('سفر وزن من')
    expect(text).toContain('وزن فعلی: 78.4 ک‌گ')
    expect(text).toContain('نقره')
    expect(text).toContain('مرحله ۳ از ۵')
    expect(text).toContain('ده هفته، بدون یک روز غیبت')
    expect(text).toContain('#بیوپاد')
  })

  it('names the file after the kind, the frame and the day', () => {
    const name = shareCardFileName(normalizeShareCard(rich), 'post')
    expect(name).toMatch(/^biopad-weight-post-\d{8}\.png$/)
  })
})