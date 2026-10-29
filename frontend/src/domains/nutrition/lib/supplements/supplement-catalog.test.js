import { describe, expect, it } from 'vitest'
import {
  SUPPLEMENT_CATALOG,
  SUPPLEMENT_CATEGORIES,
  SUPPLEMENT_STACKS,
  QUICK_TIMING_PRESETS,
  QUICK_DOSAGE_PRESETS,
  QUICK_METHOD_PRESETS,
  filterSupplements,
  formatSupplementsForWhatsApp,
  TIMING_WINDOWS,
  getTimingWindowForSupplement,
  groupSupplementsByTimingWindow,
  detectSupplementInteractions,
  syncSupplementsToProfile,
} from './supplement-catalog.js'

describe('supplement catalog & engine', () => {
  it('contains at least 69 supplements as requested by user', () => {
    expect(SUPPLEMENT_CATALOG.length).toBeGreaterThanOrEqual(69)
  })

  it('includes key required supplements with correct fields', () => {
    const requiredNames = [
      'مولتی ویتامین',
      'قرص بکمپلکس',
      'پروتئین وی',
      'کراتین',
      'پری‌ورکات',
      'ال-کارنیتین',
      'گلوتامین',
      'منیزیم سیترات',
      'قرص آلگومد',
      'کرب دکستور یا مالتودکسترین',
      'پودر سفیده تخم مرغ',
      'سیترولین مالات',
    ]

    for (const name of requiredNames) {
      const found = SUPPLEMENT_CATALOG.find(s => s.name === name)
      expect(found, `Expected ${name} to be in SUPPLEMENT_CATALOG`).toBeDefined()
      expect(found.defaultDosage).toBeTruthy()
      expect(found.defaultTiming).toBeTruthy()
      expect(found.defaultMethod).toBeTruthy()
      expect(found.category).toBeTruthy()
    }
  })

  it('supports categories and presets', () => {
    expect(SUPPLEMENT_CATEGORIES.length).toBeGreaterThan(3)
    expect(QUICK_TIMING_PRESETS.length).toBeGreaterThan(5)
    expect(QUICK_DOSAGE_PRESETS.length).toBeGreaterThan(5)
    expect(QUICK_METHOD_PRESETS.length).toBeGreaterThan(4)
    expect(SUPPLEMENT_STACKS.length).toBeGreaterThanOrEqual(4)
  })

  it('filters supplements by query and category', () => {
    const creatineMatches = filterSupplements(SUPPLEMENT_CATALOG, 'کراتین', 'all')
    expect(creatineMatches.length).toBeGreaterThanOrEqual(1)
    expect(creatineMatches[0].name).toContain('کراتین')

    const vitamins = filterSupplements(SUPPLEMENT_CATALOG, '', 'vitamins_minerals')
    expect(vitamins.length).toBeGreaterThan(10)
    vitamins.forEach(v => {
      expect(v.category).toBe('vitamins_minerals')
    })
  })

  it('formats supplements into readable WhatsApp export message', () => {
    const list = [
      { name: 'پروتئین وی', dosage: '۳۰ گرم', timing: 'بعد از تمرین', method: 'حل در آب' },
      { name: 'کراتین', dosage: '۵ گرم', timing: 'بعد تمرین', method: 'با آبمیوه' },
    ]
    const text = formatSupplementsForWhatsApp(list, 'سهراب مرادی')
    expect(text).toContain('نسخه و برنامه مکمل‌های ورزشی')
    expect(text).toContain('سهراب مرادی')
    expect(text).toContain('پروتئین وی')
    expect(text).toContain('مقدار مصرف: ۳۰ گرم')
    expect(text).toContain('زمان مصرف: بعد از تمرین')
    expect(text).toContain('نحوه مصرف: حل در آب')
  })

  it('correctly categorizes supplements into biological timing windows', () => {
    expect(TIMING_WINDOWS.length).toBeGreaterThanOrEqual(6)
    expect(getTimingWindowForSupplement('ناشتا صبح با آب')).toBe('morning_fasted')
    expect(getTimingWindowForSupplement('۳۰ دقیقه قبل از تمرین')).toBe('pre_workout')
    expect(getTimingWindowForSupplement('حین تمرین ورزشی')).toBe('intra_workout')
    expect(getTimingWindowForSupplement('بلافاصله بعد از تمرین')).toBe('post_workout')
    expect(getTimingWindowForSupplement('همراه با ناهار')).toBe('with_meals')
    expect(getTimingWindowForSupplement('۳۰ دقیقه قبل از خواب')).toBe('bedtime')

    const grouped = groupSupplementsByTimingWindow([
      { name: 'پروتئین وی', timing: 'بلافاصله بعد از تمرین' },
      { name: 'کراتین', timing: 'بلافاصله بعد از تمرین' },
      { name: 'مولتی ویتامین', timing: 'ناشتا صبح' },
      { name: 'منیزیم', timing: 'قبل از خواب' },
    ])

    expect(grouped.length).toBe(3)
    const postWorkoutGroup = grouped.find(g => g.id === 'post_workout')
    expect(postWorkoutGroup).toBeDefined()
    expect(postWorkoutGroup.items.length).toBe(2)
  })

  it('detects scientific conflicts and interactions', () => {
    // 1. Caffeine at night
    const stimWarnings = detectSupplementInteractions([
      { name: 'کافئین', timing: 'قبل از خواب' },
    ])
    expect(stimWarnings.some(w => w.id === 'stim_sleep_conflict')).toBe(true)

    // 2. Calcium + Iron
    const ironCalciumWarnings = detectSupplementInteractions([
      { name: 'مکمل آهن', timing: 'صبح' },
      { name: 'کلسیم', timing: 'صبح' },
    ])
    expect(ironCalciumWarnings.some(w => w.id === 'calcium_iron_conflict')).toBe(true)

    // 3. Creatine hydration tip
    const creatineWarnings = detectSupplementInteractions([
      { name: 'کراتین', timing: 'بعد تمرین' },
    ])
    expect(creatineWarnings.some(w => w.id === 'creatine_hydration')).toBe(true)
  })

  it('synchronizes supplements directly to user profile object', () => {
    const initialProfile = { fullName: 'امید رضایی', supplements: [] }
    const sups = [
      { id: 'whey', name: 'پروتئین وی', dosage: '۳۰ گرم', timing: 'بعد تمرین' },
      { id: 'creatine', name: 'کراتین', dosage: '۵ گرم', timing: 'بعد تمرین' },
    ]
    const updated = syncSupplementsToProfile(initialProfile, sups)

    expect(updated.supplements).toEqual(['whey', 'creatine'])
    expect(updated.prescribedSupplements).toEqual(sups)
    expect(updated._ts).toBeGreaterThan(0)
  })
})
