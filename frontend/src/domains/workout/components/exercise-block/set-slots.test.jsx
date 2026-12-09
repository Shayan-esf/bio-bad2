import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('@app/sheets.jsx', () => ({
  effortPickerSheet: vi.fn(),
}))
vi.mock('@store/core/useStore.js', () => ({
  useStore: Object.assign(() => ({}), { getState: () => ({ S: {} }) }),
}))
vi.mock('@store/ui/useUI.js', () => ({
  useUI: Object.assign(() => ({}), { getState: () => ({}) }),
}))
vi.mock('../../lib/workout-set-ops.js', () => ({
  setUI: vi.fn(),
  viewOf: (_col, value) => value,
}))

const { setSlots } = await import('./set-slots.jsx')

function makeCtx(sets, overrides = {}) {
  return {
    entry: { id: 'bench', sets },
    perSide: false,
    mode: 'reps',
    col1: { f: 'w', hd: 'kg', dec: true },
    col2: { f: 'r', hd: 'reps', dec: false },
    col3: null,
    H: { workouts: [] },
    S: { unit: 'kg', active: { cur: 0 } },
    wc: { steppers: true, setShortcuts: false },
    swipeHint: null,
    swipeOn: false,
    loadLine: () => null,
    loadStep: 2.5,
    stepLoad: v => v,
    setDropField: vi.fn(),
    setClusterField: vi.fn(),
    removeDrop: vi.fn(),
    removeCluster: vi.fn(),
    addDropRow: vi.fn(),
    addBurstRow: vi.fn(),
    nextSetIdx: 0,
    timed: false,
    editing: false,
    working: null,
    optsId: 'opts-1',
    onSetRowRef: null,
    openSetMenu: vi.fn(),
    setNumOf: (s, i) => {
      const warm = s.phase === 'warmup' || s.warmup === true
      return sets.slice(0, i + 1).filter(x => (x.phase === 'warmup' || x.warmup === true) === warm).length
    },
    sideTagOf: () => null,
    failMark: () => null,
    failSay: (_s, label) => label,
    onStartTimed: vi.fn(),
    onToggle: vi.fn(),
    onToggleSide: vi.fn(),
    bump: vi.fn(),
    onField: vi.fn(),
    ...overrides,
  }
}

describe('setSlots warm-up rendering', () => {
  it('renders Warm-up phase header and separator outside .setslot so data-next-set only wraps the row', () => {
    const sets = [
      { w: 20, r: 10, done: false, phase: 'warmup', warmup: true },
      { w: 40, r: 10, done: false },
    ]
    const html = renderToStaticMarkup(<>{setSlots(makeCtx(sets, { nextSetIdx: 0 }))}</>)

    // Warm-up header comes before the first .setslot, not inside it
    const warmupHeaderIdx = html.indexOf('class="setph setph-warmup"')
    const firstSlotIdx = html.indexOf('class="setslot" data-warmup="true" data-next-set="true"')
    expect(warmupHeaderIdx).toBeGreaterThan(-1)
    expect(firstSlotIdx).toBeGreaterThan(warmupHeaderIdx)

    // Separator comes between the warm-up .setslot and the work .setslot
    const sepIdx = html.indexOf('class="setsep"')
    const workSlotIdx = html.indexOf('class="setslot">', sepIdx)
    expect(sepIdx).toBeGreaterThan(firstSlotIdx)
    expect(workSlotIdx).toBeGreaterThan(sepIdx)
  })

  it('shows the warm-up icon instead of "1" on warm-up rows while keeping "1" on the first work set', () => {
    const sets = [
      { w: 20, r: 10, done: false, phase: 'warmup', warmup: true },
      { w: 40, r: 10, done: false },
    ]
    const html = renderToStaticMarkup(<>{setSlots(makeCtx(sets))}</>)
    const buttons = [...html.matchAll(/<button type="button" class="n"[^>]*>(.*?)<\/button>/g)].map(m => m[1])
    expect(buttons).toHaveLength(2)
    expect(buttons[0]).toContain('<svg')
    expect(buttons[0]).not.toBe('1')
    expect(buttons[1]).toBe('1')
  })
})
