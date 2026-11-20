import { describe, expect, it } from 'vitest'
import {
  POPULAR_1RM_EXERCISES,
  STRENGTH_1RM_DEFAULTS,
  isDefault1RMList,
  normalize1RMTargets,
  normalizeDigits,
  parseTargetKg,
  restore1RMDefaults,
  to1RMTargetsPayload,
} from './onerm-model.js'

describe('onerm-model', () => {
  it('normalizes Persian digits and separators before parsing', () => {
    expect(normalizeDigits('۱۲۵٫۵')).toBe('125.5')
    expect(parseTargetKg('۱۲۵٫۵')).toBe(125.5)
    expect(parseTargetKg('1،000')).toBe(1000)
  })

  it('treats missing and zero targets as empty', () => {
    expect(parseTargetKg('')).toBeNull()
    expect(parseTargetKg(null)).toBeNull()
    expect(parseTargetKg('0')).toBeNull()
    expect(parseTargetKg('abc')).toBeNull()
  })

  it('keeps the saved list as-is, custom lifts included', () => {
    const payload = to1RMTargetsPayload({
      bench_press: { labelFa: 'پرس سینه هالتر', targetKg: '100', exerciseId: '0025' },
      custom_hip: { labelFa: 'هیپ تراست', targetKg: '120.5' },
      broken: { labelFa: '   ' },
    })

    expect(Object.keys(payload)).toEqual(['bench_press', 'custom_hip'])
    expect(payload.custom_hip).toEqual({
      labelFa: 'هیپ تراست',
      targetKg: 120.5,
      icon: 'dumbbell',
      exerciseId: null,
    })
  })

  it('accepts an array as well as a map', () => {
    const payload = to1RMTargetsPayload([
      { key: 'pull_up', labelFa: 'بارفیکس', targetKg: 20 },
      { key: 'dips', labelFa: 'دیپ پارالل', targetKg: 30 },
    ])
    expect(Object.keys(payload)).toEqual(['pull_up', 'dips'])
  })

  it('seeds the four main lifts when nothing is saved yet', () => {
    const list = normalize1RMTargets(undefined)
    expect(Object.keys(list)).toEqual(STRENGTH_1RM_DEFAULTS.map(d => d.key))
    expect(list.bench_press.targetKg).toBeNull()
    expect(normalize1RMTargets({})).toEqual(list)
  })

  it('respects a saved list even when it is smaller than the defaults', () => {
    const list = normalize1RMTargets({ pull_up: { labelFa: 'بارفیکس', targetKg: 20 } })
    expect(Object.keys(list)).toEqual(['pull_up'])
  })

  it('restores the defaults without losing values already typed', () => {
    const restored = restore1RMDefaults({
      bench_press: { labelFa: 'پرس سینه هالتر', targetKg: 105 },
      custom_hip: { labelFa: 'هیپ تراست', targetKg: 120 },
    })

    expect(Object.keys(restored)).toEqual(STRENGTH_1RM_DEFAULTS.map(d => d.key))
    expect(restored.bench_press.targetKg).toBe(105)
    expect(restored.custom_hip).toBeUndefined()
  })

  it('detects the untouched default list', () => {
    expect(isDefault1RMList(restore1RMDefaults())).toBe(true)
    expect(isDefault1RMList({ ...restore1RMDefaults(), pull_up: { labelFa: 'بارفیکس' } })).toBe(false)
    expect(isDefault1RMList({ bench_press: { labelFa: 'پرس سینه هالتر' } })).toBe(false)
  })

  it('offers the main lifts in the suggestion catalogue', () => {
    STRENGTH_1RM_DEFAULTS.forEach(d => {
      expect(POPULAR_1RM_EXERCISES.some(p => p.key === d.key)).toBe(true)
    })
  })
})
