// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { computeShareLayout } from './share-card-canvas.js'
import { SHARE_FORMATS, SHARE_THEMES, normalizeShareCard } from './share-card-model.js'

const dense = {
  kind: 'record',
  title: 'رکوردهای تمرینی من',
  subtitle: 'لنگر: اسکات',
  hero: { label: 'بیشینهٔ یک‌تکرار', value: '۱۴۲٫۵', unit: 'ک‌گ', caption: 'پرس سینه', trend: 'up' },
  metrics: Array.from({ length: 6 }, (_, i) => ({ label: `شاخص ${i}`, value: `${i}`, sub: 'واحد' })),
  chart: { type: 'bars', points: Array.from({ length: 12 }, (_, i) => ({ x: i, y: 4 + (i % 5) })), caption: 'ست‌ها' },
  achievement: { tierId: 'gold', stageLabel: 'طلا', epithet: 'حجم پیشرفته', stageIndex: 3, stageCount: 5, percent: 74, nextHint: '۲۰ ست تا الماس' },
  quote: 'برنامهٔ خوب، حدس نیست؛ حجم قابل اندازه‌گیری است و هر هفته قابل بازبینی.',
  basis: '۱۶۰ ست کاری در هفته · میانگین ۴٫۶ ست برای هر حرکت · بر پایهٔ ۲٫۵ دقیقه برای هر ست',
  note: 'این چرخه را با مربی بستم و هر هفته یک ست به اسکات اضافه شد.',
  photo: 'data:image/jpeg;base64,AA',
}

const insideFrame = (layout) => {
  for (const b of layout.blocks) {
    expect(b.h, `${b.type} height`).toBeGreaterThan(0)
    expect(b.y, `${b.type} top`).toBeGreaterThanOrEqual(layout.pad - 0.01)
    expect(b.y + b.h, `${b.type} bottom`).toBeLessThanOrEqual(layout.height - layout.pad + 0.01)
    expect(b.x).toBe(layout.pad)
    expect(b.w).toBe(layout.innerW)
  }
}

const noOverlap = (layout) => {
  for (let i = 1; i < layout.blocks.length; i += 1) {
    const prev = layout.blocks[i - 1]
    expect(layout.blocks[i].y, `${layout.blocks[i].type} after ${prev.type}`)
      .toBeGreaterThanOrEqual(prev.y + prev.h - 0.01)
  }
}

describe('the share card layout', () => {
  it('keeps every block inside every frame, even with all seven layers on', () => {
    for (const format of SHARE_FORMATS) {
      const layout = computeShareLayout(dense, format.id)
      insideFrame(layout)
      noOverlap(layout)
      expect(layout.blocks[0].type).toBe('header')
      expect(layout.blocks[layout.blocks.length - 1].type).toBe('footer')
    }
  })

  it('pins the footer to the bottom of the frame in all three formats', () => {
    for (const format of SHARE_FORMATS) {
      const layout = computeShareLayout(dense, format.id)
      const footer = layout.blocks[layout.blocks.length - 1]
      expect(footer.y + footer.h).toBeCloseTo(layout.height - layout.pad, 0)
    }
  })

  it('sheds the least proud layers rather than clipping a dense square', () => {
    const square = computeShareLayout(dense, 'square')
    const story = computeShareLayout(dense, 'story')
    expect(story.blocks.map((b) => b.type)).toContain('chart')
    expect(story.blocks.map((b) => b.type)).toContain('photo')
    expect(square.blocks.length).toBeLessThan(story.blocks.length)
    expect(square.blocks.map((b) => b.type)).toContain('hero')
    expect(square.blocks.map((b) => b.type)).toContain('achievement')
  })

  it('names what it shed and keeps the chart and photo readable in a short frame', () => {
    const story = computeShareLayout(dense, 'story')
    expect(story.dropped).toEqual([])
    for (const id of ['post', 'square']) {
      const layout = computeShareLayout(dense, id)
      expect(layout.dropped.length).toBeGreaterThan(0)
      for (const type of layout.dropped) {
        expect(layout.blocks.map((b) => b.type)).not.toContain(type)
      }
      for (const type of ['chart', 'photo']) {
        const b = layout.blocks.find((x) => x.type === type)
        expect(b.h / b.base, `${id} ${type} keeps its shape`).toBeGreaterThan(0.65)
      }
      for (const type of ['hero', 'note', 'header', 'footer']) {
        expect(layout.dropped).not.toContain(type)
      }
    }
  })

  it('honours a layer the athlete turned off', () => {
    const card = normalizeShareCard({ ...dense, show: { chart: false, photo: false, metrics: false } })
    const layout = computeShareLayout(card, 'story')
    const types = layout.blocks.map((b) => b.type)
    expect(types).not.toContain('chart')
    expect(types).not.toContain('photo')
    expect(types).not.toContain('metrics')
    expect(types).toContain('note')
  })

  it('lays a bare card out without inventing blocks', () => {
    const layout = computeShareLayout({ title: 'سلام' }, 'post')
    expect(layout.blocks.map((b) => b.type)).toEqual(['header', 'hero', 'footer'])
    insideFrame(layout)
  })

  it('keeps the consistency calendar when a dense square share card runs out of room for medals', () => {
    const card = {
      ...dense,
      chart: { type: 'heatmap', calendar: true, cols: 52, rows: 7, cells: [...Array(362).fill(0), 5, null] },
      awards: [{ name: 'First Workout', imageUrl: '/social-profile/badges/firstWorkout.webp' }],
      note: dense.note.repeat(10),
    }

    const story = computeShareLayout({ ...card, note: '', photo: null }, 'story')
    const square = computeShareLayout(card, 'square')

    expect(story.card.chart.cells.slice(-2)).toEqual([5, null])
    expect(story.blocks.map(b => b.type)).toContain('awards')
    expect(square.dropped).toContain('awards')
    expect(square.blocks.map(b => b.type)).toContain('chart')
    for (const layout of [story, square]) {
      insideFrame(layout)
      noOverlap(layout)
    }
  })

  it('produces the same geometry for preview and export, and follows the theme', () => {
    const measure = (s, px) => String(s).length * px * 0.5
    const a = computeShareLayout({ ...dense, themeId: 'ember' }, 'story', measure)
    const b = computeShareLayout({ ...dense, themeId: 'ember' }, 'story', measure)
    expect(a.blocks).toEqual(b.blocks)
    for (const theme of SHARE_THEMES) {
      expect(computeShareLayout({ ...dense, themeId: theme.id }, 'story', measure).theme.id).toBe(theme.id)
    }
  })

  it('scales type and spacing down as the frame gets shorter', () => {
    const story = computeShareLayout(dense, 'story')
    const post = computeShareLayout(dense, 'post')
    const square = computeShareLayout(dense, 'square')
    expect(story.m).toBeGreaterThan(post.m)
    expect(post.m).toBeGreaterThan(square.m)
  })
})
