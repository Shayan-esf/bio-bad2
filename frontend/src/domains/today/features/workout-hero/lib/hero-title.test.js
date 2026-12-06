import { describe, expect, it } from 'vitest'
import { compactHeroTitle } from './hero-title.js'

describe('compactHeroTitle', () => {
  it('extracts Persian day prefix and compacts long muscle lists to two items + rest', () => {
    expect(compactHeroTitle('روز دوم: زیربغل، پشت، کول، شکم و هوازی', true)).toEqual({
      title: 'زیربغل، پشت +۳',
      prefix: 'روز دوم',
    })
  })

  it('keeps short two-item Persian titles intact while separating the day prefix', () => {
    expect(compactHeroTitle('روز اول: سینه و جلو بازو', true)).toEqual({
      title: 'سینه و جلو بازو',
      prefix: 'روز اول',
    })
  })

  it('keeps standalone day names when there is no body after them', () => {
    expect(compactHeroTitle('روز دوم', true)).toEqual({
      title: 'روز دوم',
      prefix: null,
    })
  })

  it('handles English day prefixes and lists', () => {
    expect(compactHeroTitle('Day 2: Back, Traps, Core & Cardio', false)).toEqual({
      title: 'Back, Traps +2',
      prefix: 'Day 2',
    })
  })

  it('compacts combined routines joined with +', () => {
    expect(compactHeroTitle('روز اول: سینه و بازو + روز دوم: پا', true)).toEqual({
      title: 'سینه، بازو +۱',
      prefix: null,
    })
  })

  it('strips verbose trailing parentheses without breaking', () => {
    expect(compactHeroTitle('کششی آزمایشی (پشت، زیربغل و جلوبازو)', true)).toEqual({
      title: 'کششی آزمایشی',
      prefix: null,
    })
  })
})
