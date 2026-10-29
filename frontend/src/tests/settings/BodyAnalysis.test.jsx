// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  extractAge,
  calculateBFP,
  calculateBodyComposition,
  calculateEnergyMetabolism,
  calculateMacros,
  calculateWaterRequirement,
  estimateWeeksToGoal,
  buildComprehensiveAnalysis,
} from '../../domains/stats/lib/body-analysis.js'
import BioTitanMascot, { resolveTitanState, TITAN_STATES } from '../../domains/weight/features/body-analysis/BioTitanMascot.jsx'
import BodyGaugesAndTablesWidget from '../../domains/weight/features/body-analysis/BodyGaugesAndTablesWidget.jsx'
import BodyMetabolismChartsWidget from '../../domains/weight/features/body-analysis/BodyMetabolismChartsWidget.jsx'
import BodyAnalysisReportCard from '../../domains/weight/features/body-analysis/BodyAnalysisReportCard.jsx'

describe('Body Analysis Engine, BioTitan Mascot & Reference Widgets', () => {
  let container

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
  })

  describe('body-analysis.js calculations', () => {
    it('extracts age correctly from Solar Hijri and numeric inputs', () => {
      expect(extractAge(25)).toBe(25)
      expect(extractAge('1375/05/10')).toBe(28) // 1403 - 1375 = 28
      expect(extractAge('2000-01-01')).toBe(26) // 2026 - 2000 = 26
      expect(extractAge(null)).toBe(24) // fallback
    })

    it('calculates Deurenberg Body Fat Percentage (BFP)', () => {
      const bfpMale = calculateBFP(22.86, 28, 'male')
      expect(bfpMale.bfp).toBeCloseTo(17.7, 0.5)
      expect(bfpMale.categoryFa).toBe('فیت و سالم')

      const bfpFemale = calculateBFP(22.86, 28, 'female')
      expect(bfpFemale.bfp).toBeGreaterThan(bfpMale.bfp)
    })

    it('calculates Lean Body Mass (LBM) and Fat Mass partition', () => {
      const comp = calculateBodyComposition(80, 20)
      expect(comp.fatKg).toBe(16)
      expect(comp.lbmKg).toBe(64)
      expect(comp.fatPct).toBe(20)
      expect(comp.lbmPct).toBe(80)
    })

    it('calculates Energy Metabolism (BMR, TDEE, TCI)', () => {
      const bmr = 1750
      const energy = calculateEnergyMetabolism(bmr, 'moderate', 'fat_loss', 80, 75)
      expect(energy.tdee).toBe(Math.round(1750 * 1.55))
      expect(energy.tci).toBe(energy.tdee - 450)
      expect(energy.diffCalories).toBe(-450)
    })

    it('calculates Macronutrient Distribution in 30% / 25% / 40% / 5% ratio', () => {
      const macros = calculateMacros(2000)
      expect(macros.protein.pct).toBe(30)
      expect(macros.fat.pct).toBe(25)
      expect(macros.carbs.pct).toBe(40)
      expect(macros.fiber.pct).toBe(5)
    })
  })

  describe('BioTitanMascot component', () => {
    it('resolves correct morph states based on BMI and BFP', () => {
      expect(resolveTitanState(17.5, 12, true)).toBe('underweight')
      expect(resolveTitanState(21.0, 10, true)).toBe('lean_fit') // low fat athletic cut
      expect(resolveTitanState(22.0, 15, true)).toBe('athletic')
      expect(resolveTitanState(27.0, 14, true)).toBe('bulking') // high BMI but lean BFP
      expect(resolveTitanState(26.5, 20, true)).toBe('soft_bulk') // mid-high BMI & moderate fat
      expect(resolveTitanState(27.0, 26, true)).toBe('overweight') // high BMI and high BFP
      expect(resolveTitanState(32.0, 30, true)).toBe('obese')
    })

    it('renders mascot with speech bubble and motivational nudge', async () => {
      const root = createRoot(container)
      await act(async () => {
        root.render(<BioTitanMascot bmi={24.2} bfp={18.2} gender="male" isFa={true} />)
      })

      expect(container.textContent).toContain('تایتان بیومتریک')
      expect(container.textContent).toContain('پیام بایو-تایتان')
      expect(container.textContent).toContain('تلنگر زیستی و انگیزه برای اقدام')
      expect(container.querySelector('svg')).not.toBeNull()
      root.unmount()
    })
  })

  describe('BodyGaugesAndTablesWidget (Matching Reference Image 1)', () => {
    it('renders both speedometer gauges and highlighted classification tables', async () => {
      const root = createRoot(container)
      await act(async () => {
        root.render(<BodyGaugesAndTablesWidget bmi={24.2} bfp={18.2} gender="male" isFa={true} />)
      })

      // Dual Speedometer Titles
      expect(container.textContent).toContain('درصد چربی بدن (BFP)')
      expect(container.textContent).toContain('شاخص توده بدنی (BMI)')

      // Dual Tables
      expect(container.textContent).toContain('جدول دسته‌بندی درصد چربی بدن')
      expect(container.textContent).toContain('جدول دسته‌بندی شاخص توده بدنی (BMI)')
      expect(container.textContent).toContain('ورزشکار')
      expect(container.textContent).toContain('وزن سالم')

      root.unmount()
    })
  })

  describe('BodyMetabolismChartsWidget (Matching Reference Image 2)', () => {
    it('renders 3 visual cards: LBM Donut, Metabolism Bars, and Macro Donut', async () => {
      const root = createRoot(container)
      await act(async () => {
        root.render(
          <BodyMetabolismChartsWidget
            comp={{ lbmKg: 57.3, fatKg: 12.7, lbmPct: 81.8, fatPct: 18.2 }}
            energy={{ bmr: 1520, tdee: 2150, tci: 1850 }}
            macros={{
              protein: { pct: 30, g: 138 },
              fat: { pct: 25, g: 51 },
              carbs: { pct: 40, g: 185 },
              fiber: { pct: 5, g: 25 },
            }}
            isFa={true}
          />
        )
      })

      // 3 Cards
      expect(container.textContent).toContain('ترکیب بدن (LBM)')
      expect(container.textContent).toContain('متابولیسم (کالری / روز)')
      expect(container.textContent).toContain('توزیع ماکروها (بر اساس هدف)')

      // Metabolism Bar Labels
      expect(container.textContent).toContain('BMR')
      expect(container.textContent).toContain('TDEE')
      expect(container.textContent).toContain('TCI')

      root.unmount()
    })
  })

  describe('Full BodyAnalysisReportCard component integration', () => {
    it('renders header, mascot, dual gauges & tables, metabolism charts and recommendations', async () => {
      const root = createRoot(container)
      const fakeS = {
        profile: {
          gender: 'male',
          heightCm: 178,
          weightKg: 75,
          targetWeightKg: 72,
          birthDate: '1375/01/01',
          goal: 'fat_loss',
          focusMuscles: ['chest', 'abs'],
        },
      }
      const update = vi.fn()

      await act(async () => {
        root.render(
          <BodyAnalysisReportCard
            S={fakeS}
            update={update}
            latestWeight={{ w: 75, d: '2026-10-26' }}
            isFa={true}
          />
        )
      })

      // Header & Notice
      expect(container.textContent).toContain('کارنامه آنالیز جامع بدن و متابولیسم')
      expect(container.textContent).toContain('رایگان')
      expect(container.textContent).toContain('این آنالیز هر ۳ هفته یک‌بار بر اساس رکوردهای جدید به‌روزرسانی می‌شود')

      // Mascot
      expect(container.textContent).toContain('تایتان بیومتریک')

      // Widgets 1 & 2
      expect(container.textContent).toContain('جدول دسته‌بندی درصد چربی بدن')
      expect(container.textContent).toContain('ترکیب بدن (LBM)')
      expect(container.textContent).toContain('متابولیسم (کالری / روز)')

      // Personalized Recommendations
      expect(container.textContent).toContain('توصیه‌های اختصاصی شما')
      expect(container.textContent).toContain('آب مورد نیاز روزانه')

      root.unmount()
    })

    it('renders clean empty state with completion prompt when profile has no biometrics', async () => {
      const root = createRoot(container)
      const emptyS = { profile: {} }
      const update = vi.fn()

      await act(async () => {
        root.render(
          <BodyAnalysisReportCard
            S={emptyS}
            update={update}
            latestWeight={null}
            isFa={true}
          />
        )
      })

      expect(container.textContent).toContain('هنوز اطلاعات فیزیکی شما ثبت نشده است')
      expect(container.textContent).toContain('تکمیل مشخصات و فعال‌سازی')
      root.unmount()
    })
  })
})
