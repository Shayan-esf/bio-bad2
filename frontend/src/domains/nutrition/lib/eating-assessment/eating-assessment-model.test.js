import { describe, it, expect } from 'vitest'
import {
  EATING_PATTERN_QUESTIONS,
  EATING_SAFETY_QUESTIONS,
  WELLBEING_QUESTIONS,
  calculateEatingPatternScore,
  calculateEatingSafetyScore,
  calculateWellbeingScore,
  isAssessmentComplete,
} from './eating-assessment-model.js'

describe('eating-assessment-model', () => {
  it('has correct questions count and structure', () => {
    expect(EATING_PATTERN_QUESTIONS).toHaveLength(8)
    expect(EATING_SAFETY_QUESTIONS).toHaveLength(4)
    expect(WELLBEING_QUESTIONS).toHaveLength(5)

    expect(EATING_PATTERN_QUESTIONS[0].id).toBe('anxious_resist')
    expect(EATING_SAFETY_QUESTIONS[0].id).toBe('vomit_after_full')
    expect(WELLBEING_QUESTIONS[0].id).toBe('cheerful')
  })

  it('calculates eating pattern percentage correctly', () => {
    // 8 questions, all 10 -> 100%
    const answersMax = {
      anxious_resist: 10,
      depressed_resist: 10,
      angry_resist: 10,
      weekend_control: 10,
      party_resist: 10,
      social_pressure_resist: 10,
      fatigued_resist: 10,
      tv_resist: 10,
    }
    expect(calculateEatingPatternScore(answersMax)).toMatchObject({
      percentage: 100,
      average: 10,
      tier: 'strong',
      labelFa: 'کنترل قوی و پایدار',
      color: 'emerald',
    })

    // Custom answers: sum = 47 out of 80 -> 59% (matching user screenshot!)
    // 8+5+5+5+5+7+5+7 = 47 -> 47/80 = 58.75% -> 59%
    const answersSample = {
      anxious_resist: 8,
      depressed_resist: 5,
      angry_resist: 5,
      weekend_control: 5,
      party_resist: 5,
      social_pressure_resist: 7,
      fatigued_resist: 5,
      tv_resist: 7,
    }
    const score = calculateEatingPatternScore(answersSample)
    expect(score.percentage).toBe(59)
    expect(score.tier).toBe('moderate')
    expect(score.color).toBe('amber')
  })

  it('calculates eating safety score correctly (SCOFF)', () => {
    const allNo = {
      vomit_after_full: false,
      lost_control: false,
      body_dysmorphia: false,
      food_dominates_life: false,
    }
    expect(calculateEatingSafetyScore(allNo)).toMatchObject({
      yesCount: 0,
      isRisk: false,
      labelFa: 'ایمن و بدون علامت پرخطر',
      color: 'emerald',
    })

    const withRisk = {
      vomit_after_full: true,
      lost_control: true,
      body_dysmorphia: false,
      food_dominates_life: false,
    }
    expect(calculateEatingSafetyScore(withRisk).isRisk).toBe(true)
    expect(calculateEatingSafetyScore(withRisk).yesCount).toBe(2)
  })

  it('calculates wellbeing score correctly', () => {
    // 5 questions, sum = 28 out of 50 -> 56% (matching user screenshot!)
    const sampleWellbeing = {
      cheerful: 6,
      calm: 5,
      active: 6,
      rested: 5,
      interested: 6,
    }
    const res = calculateWellbeingScore(sampleWellbeing)
    expect(res.percentage).toBe(56)
    expect(res.tier).toBe('moderate')
  })

  it('detects completion status accurately', () => {
    const incomplete = {
      pattern: { anxious_resist: 5 },
      safety: {},
      wellbeing: {},
    }
    expect(isAssessmentComplete(incomplete)).toBe(false)

    const complete = {
      pattern: {
        anxious_resist: 5,
        depressed_resist: 5,
        angry_resist: 5,
        weekend_control: 5,
        party_resist: 5,
        social_pressure_resist: 5,
        fatigued_resist: 5,
        tv_resist: 5,
      },
      safety: {
        vomit_after_full: false,
        lost_control: false,
        body_dysmorphia: false,
        food_dominates_life: false,
      },
      wellbeing: {
        cheerful: 5,
        calm: 5,
        active: 5,
        rested: 5,
        interested: 5,
      },
    }
    expect(isAssessmentComplete(complete)).toBe(true)
  })
})
