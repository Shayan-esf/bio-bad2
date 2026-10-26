import { describe, it, expect } from 'vitest'
import {
  CHALLENGE_CATEGORIES,
  getCategoryMeta,
  formatRemainingDays,
  FALLBACK_CHALLENGES,
} from '../../../../lib/challenges/challenges-model.js'

describe('Challenges Model & Logic', () => {
  it('returns valid metadata for each challenge category', () => {
    expect(getCategoryMeta('streak').labelFa).toBe('پیوستگی و استریک')
    expect(getCategoryMeta('weight_loss').labelFa).toBe('لاغری و کاهش وزن')
    expect(getCategoryMeta('workout_count').labelFa).toBe('تعداد جلسات تمرین')
    expect(getCategoryMeta('pr_record').labelFa).toBe('رکورد و پیشرفت وزنه')
  })

  it('formats remaining days accurately', () => {
    const futureDate = new Date(Date.now() + 86400000 * 5).toISOString()
    const formatted = formatRemainingDays(futureDate)
    expect(formatted).toContain('روز باقی‌مانده')

    const pastDate = new Date(Date.now() - 86400000 * 2).toISOString()
    expect(formatRemainingDays(pastDate)).toBe('به پایان رسیده')
  })

  it('provides both public admin and coach challenges in fallback set', () => {
    const coachCh = FALLBACK_CHALLENGES.find(c => c.creatorType === 'coach')
    const adminCh = FALLBACK_CHALLENGES.find(c => c.creatorType === 'admin')
    expect(coachCh).toBeDefined()
    expect(coachCh.coachName).toBeTruthy()
    expect(adminCh).toBeDefined()
    expect(adminCh.isPublic).toBe(true)
  })
})
