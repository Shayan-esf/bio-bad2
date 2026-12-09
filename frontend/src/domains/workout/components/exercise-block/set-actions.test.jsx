import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('@app/sheets.jsx', () => ({
  exerciseNoteSheet: vi.fn(),
  exerciseHistorySheet: vi.fn(),
}))
vi.mock('../vision/VisionCoachModal.jsx', () => ({ default: () => null }))
vi.mock('../../lib/workout-set-ops.js', () => ({ RTL_LETTER: /[֐-ࣿיִ-﷿ﹰ-﻿]/ }))

const { setActionsRow } = await import('./exercise-block-meta.jsx')

describe('setActionsRow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders Add set without an icon and Warm-up on the opposite side when no warm-ups exist', () => {
    const html = renderToStaticMarkup(setActionsRow({
      entry: { sets: [{ w: 20, r: 10, done: false }] },
      wc: { setShortcuts: false },
      onAddSet: vi.fn(),
      onAddWarmup: vi.fn(),
      onRemoveWarmup: vi.fn(),
      onRemoveSet: vi.fn(),
    }))

    expect(html).toContain('ex-set-actions-split')
    expect(html).toContain('Add set')
    expect(html).toContain('Warm-up')
    expect(html).not.toContain('Remove warm-up')
    expect(html).not.toContain('<svg')
  })

  it('switches the warm-up button text to Remove warm-up when warm-up sets exist', () => {
    const html = renderToStaticMarkup(setActionsRow({
      entry: {
        sets: [
          { w: 10, r: 10, done: false, phase: 'warmup', warmup: true },
          { w: 20, r: 10, done: false },
        ],
      },
      wc: { setShortcuts: false },
      onAddSet: vi.fn(),
      onAddWarmup: vi.fn(),
      onRemoveWarmup: vi.fn(),
      onRemoveSet: vi.fn(),
    }))

    expect(html).toContain('Add set')
    expect(html).toContain('Remove warm-up')
    expect(html).not.toContain('<svg')
  })
})
