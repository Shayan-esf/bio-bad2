import { describe, expect, it } from 'vitest'
import { COMPLETION_ITEMS, coachCompletion } from './coach-profile-completion.js'

const FULL = {
  name: 'استاد امینی',
  specialty: 'بدنسازی و فیتنس',
  location: 'تهران',
  photoUrl: '/api/exercise-media/coach.jpg',
  bio: 'مربی حرفه‌ای بدنسازی با بیش از ده سال سابقه هدایت ورزشکاران در سطوح مبتدی تا مسابقات کشوری و بین‌المللی.',
  aboutStructured: { experienceYears: '10', methodology: 'اضافه بار تدریجی' },
  services: ['برنامه تمرینی', 'برنامه غذایی', 'آنالیز فرم'],
  gallery: [{ url: '/a.jpg' }, { url: '/b.jpg' }, { url: '/c.jpg' }],
  certificates: [{ title: 'مربیگری درجه ۱' }],
  packages: [{ title: 'پکیج ماهانه', price: 1200000 }],
  maxCapacity: 20,
  gymClasses: [{ title: 'سانس نوبت صبح' }],
  honors: [{ title: 'مدال طلا' }],
  careerTimeline: [{ club: 'باشگاه انرژی' }],
  caseStudies: [{ traineeName: 'سارا' }],
  phone: '09121234567',
  instagram: 'coach',
}

describe('coachCompletion', () => {
  it('keeps the weights summing to exactly one hundred', () => {
    const total = COMPLETION_ITEMS.reduce((sum, item) => sum + item.weight, 0)
    expect(total).toBe(100)
  })

  it('scores an empty draft at zero and reports every tab as incomplete', () => {
    const result = coachCompletion({})
    expect(result.percent).toBe(0)
    expect(result.missing.length).toBe(COMPLETION_ITEMS.length)
    expect(result.missingByTab.identity).toBeGreaterThan(0)
    expect(result.missingByTab.pricing).toBeGreaterThan(0)
  })

  it('scores a fully filled profile at one hundred', () => {
    const result = coachCompletion(FULL)
    expect(result.percent).toBe(100)
    expect(result.missing).toEqual([])
    expect(result.doneCount).toBe(COMPLETION_ITEMS.length)
  })

  it('counts only the completed weights and points at what is missing', () => {
    const result = coachCompletion({ ...FULL, photoUrl: '', gallery: [], caseStudies: [], phone: '' })
    expect(result.percent).toBe(100 - 10 - 8 - 6 - 7)
    expect(result.missing.map(item => item.id)).toEqual(
      expect.arrayContaining(['photo', 'gallery', 'caseStudies', 'contact'])
    )
    expect(result.missingByTab.identity).toBe(1)
    expect(result.missingByTab.cases).toBe(1)
  })

  it('requires a real bio, not a one-liner', () => {
    expect(coachCompletion({ ...FULL, bio: 'مربی خوب' }).percent).toBe(91)
    expect(coachCompletion({ ...FULL, bio: 'x'.repeat(80) }).percent).toBe(100)
  })
})
