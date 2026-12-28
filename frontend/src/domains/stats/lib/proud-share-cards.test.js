import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  buildMuscleBalanceShareCard,
  buildFatBurnShareCard,
  buildWeightTrendShareCard,
  buildExerciseProgressShareCard,
} from './proud-share-cards.js'
import { normalizeShareCard } from '@shared/ui/share/share-card-model.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('Stats UGC Share Cards', () => {
  describe('buildMuscleBalanceShareCard', () => {
    it('creates a normalized muscle balance share card with chart and BioPad branding in Persian', () => {
      const load = { chest: 16, lats: 14, quads: 12, triceps: 8 }
      const card = buildMuscleBalanceShareCard({
        load,
        isFa: true,
        win: 7,
      })

      expect(card.title).toBe('تقارن و تفکیک عضلات من')
      expect(card.eyebrow).toContain('بیوپاد')
      expect(card.handle).toBe('@biopad.app')
      expect(card.footer).toContain('بیوپاد')
      expect(card.hashtags).toContain('#بیوپاد')
      expect(card.chart).not.toBeNull()
      expect(card.chart.points.length).toBe(4)

      const normalized = normalizeShareCard(card)
      expect(normalized.title).toBe(card.title)
      expect(normalized.footer).toContain('بیوپاد')
    })

    it('works in English', () => {
      _setLangState('en', null, null, null)
      const card = buildMuscleBalanceShareCard({
        load: { chest: 10, back: 8 },
        isFa: false,
        win: 30,
      })
      expect(card.eyebrow).toContain('BioPad')
      expect(card.handle).toBe('@biopad.app')
      expect(card.hashtags).toContain('#BioPad')
    })
  })

  describe('buildFatBurnShareCard', () => {
    it('creates a fat burn share card with zone 2 metrics and BioPad branding', () => {
      const card = buildFatBurnShareCard({
        z2Mins: 38,
        dailyTargetMins: 45,
        todayKcal: 210,
        isFa: true,
      })

      expect(card.eyebrow).toContain('بیوپاد')
      expect(card.hero.value).toContain('۳۸')
      expect(card.handle).toBe('@biopad.app')
      expect(card.footer).toContain('بیوپاد')
      expect(card.hashtags).toContain('#بیوپاد')

      const normalized = normalizeShareCard(card)
      expect(normalized.handle).toBe('@biopad.app')
    })

    it('supports weekly view when daily is 0', () => {
      _setLangState('en', null, null, null)
      const card = buildFatBurnShareCard({
        z2Mins: 0,
        weekZ2Mins: 140,
        weeklyTargetMins: 180,
        isFa: false,
      })
      expect(card.hero.value).toBe('140')
      expect(card.subtitle).toBe('Weekly Fat Burn')
    })
  })

  describe('buildWeightTrendShareCard', () => {
    it('creates a weight trend share card with sparkline chart points and BioPad branding', () => {
      const list = [
        { d: '2026-10-01', w: 84.5 },
        { d: '2026-10-15', w: 83.2 },
        { d: '2026-11-01', w: 82.0 },
      ]
      const card = buildWeightTrendShareCard({
        list,
        targetW: 80.0,
        unit: 'kg',
        isFa: true,
      })

      expect(card.title).toBe('روند تغییرات وزن بدن')
      expect(card.eyebrow).toContain('بیوپاد')
      expect(card.hero.value).toContain('۸۲')
      expect(card.chart).not.toBeNull()
      expect(card.chart.points.length).toBe(3)
      expect(card.handle).toBe('@biopad.app')
      expect(card.footer).toContain('بیوپاد')

      const normalized = normalizeShareCard(card)
      expect(normalized.title).toBe(card.title)
    })
  })

  describe('buildExerciseProgressShareCard', () => {
    it('creates an exercise PR progress share card with 1RM and BioPad branding', () => {
      const points = [
        { x: 1, y: 80 },
        { x: 2, y: 90 },
        { x: 3, y: 100 },
      ]
      const card = buildExerciseProgressShareCard({
        exerciseName: 'پرس سینه هالتر',
        oneRM: 100,
        topWeight: 90,
        unit: 'kg',
        points,
        gainDelta: 20,
        isFa: true,
      })

      expect(card.title).toBe('پرس سینه هالتر')
      expect(card.eyebrow).toContain('بیوپاد')
      expect(card.hero.value).toContain('۱۰۰')
      expect(card.chart.points.length).toBe(3)
      expect(card.handle).toBe('@biopad.app')
      expect(card.footer).toContain('بیوپاد')

      const normalized = normalizeShareCard(card)
      expect(normalized.title).toBe('پرس سینه هالتر')
    })
  })
})
