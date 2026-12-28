import { describe, expect, it } from 'vitest'
import { ACCOUNT_ITEMS, COACH_PAGES, NAV_GROUPS, PAGE_TITLES, PRIMARY_PAGES, normalizePage } from './coach-nav.js'

describe('coach panel navigation metadata', () => {
  it('maps legacy page ids onto the url vocabulary', () => {
    expect(normalizePage('dashboard')).toBe('overview')
    expect(normalizePage('trainee_dossier')).toBe('dossier')
    expect(normalizePage('program_bank')).toBe('workout_bank')
  })

  it('falls back to the overview for unknown or missing values', () => {
    expect(normalizePage(undefined)).toBe('overview')
    expect(normalizePage(null)).toBe('overview')
    expect(normalizePage('nope')).toBe('overview')
  })

  it('keeps every page named and reachable from the navigation groups', () => {
    for (const page of COACH_PAGES) {
      expect(PAGE_TITLES[page]).toBeTruthy()
    }

    const grouped = NAV_GROUPS.flatMap(group => group.items.map(item => item.page))
    expect(grouped).toEqual([
      'overview',
      'students',
      'classes',
      'requests',
      'packages',
      'gym',
      'shop',
      'challenge_studio',
      'video_studio',
      'workout_bank',
      'diet_bank',
      'supplement_bank',
      'bundles_compare',
      'dossier',
      'solar',
    ])
    expect(PRIMARY_PAGES).toEqual(['overview', 'students', 'classes', 'requests'])
  })

  it('routes the two account actions through the sidebar footer', () => {
    expect(ACCOUNT_ITEMS.map(item => item.action)).toEqual(['profile', 'exit'])
  })
})
