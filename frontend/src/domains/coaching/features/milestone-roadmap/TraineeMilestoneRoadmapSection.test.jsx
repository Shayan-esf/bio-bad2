// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TraineeMilestoneRoadmapSection from './TraineeMilestoneRoadmapSection.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

const sampleTrainee = {
  id: 'tr_101',
  name: 'آرش کمالی',
  age: 29,
  gender: 'male',
  weightKg: 84,
  bodyFatPct: 18,
  goal: 'کات و چربی‌سوزی',
  biometrics: {
    weightKg: 84,
    heightCm: 180,
    bodyFatPct: 18,
  },
  nutrition: {
    targetCalories: 2500,
    proteinGrams: 170,
    carbsGrams: 260,
    fatsGrams: 65,
    waterTargetLiters: 3.5,
  },
}

describe('TraineeMilestoneRoadmapSection Multi-Dimensional Goal Hub', () => {
  it('renders all 5 dimensions tabs and core biometric fields', () => {
    act(() => {
      root.render(
        <TraineeMilestoneRoadmapSection
          selectedTrainee={sampleTrainee}
          onSaveRoadmap={() => {}}
        />
      )
    })

    expect(host.textContent).toContain('مرکز هدف‌گذاری جامع شاگرد')
    expect(host.textContent).toContain('آرش کمالی')
    expect(host.textContent).toContain('وزن و ترکیب بدنی')
    expect(host.textContent).toContain('تغذیه، کالری و ماکروها')
    expect(host.textContent).toContain('تمرین و رکوردهای ۱RM')
    expect(host.textContent).toContain('خواب، گام و ریکاوری')
    expect(host.textContent).toContain('فازها و مایل‌استون‌ها')
  })

  it('switches between dimensional tabs accurately', () => {
    act(() => {
      root.render(
        <TraineeMilestoneRoadmapSection
          selectedTrainee={sampleTrainee}
          onSaveRoadmap={() => {}}
        />
      )
    })

    // Click Nutrition Tab
    const nutritionTabBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('تغذیه، کالری و ماکروها')
    )
    expect(nutritionTabBtn).toBeDefined()

    act(() => {
      nutritionTabBtn.click()
    })

    expect(host.textContent).toContain('انرژی هدف (کالری)')
    expect(host.textContent).toContain('پروتئین خالص')
    expect(host.textContent).toContain('محاسبه خودکار مقادیر')

    // Click Workout Tab
    const workoutTabBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('تمرین و رکوردهای ۱RM')
    )
    expect(workoutTabBtn).toBeDefined()

    act(() => {
      workoutTabBtn.click()
    })

    expect(host.textContent).toContain('اهداف رکوردی توان بیشینه')
    expect(host.textContent).toContain('پرس سینه هالتر')
  })

  it('collects all dimensions and dispatches full payload via onSaveRoadmap', () => {
    const onSaveSpy = vi.fn()

    act(() => {
      root.render(
        <TraineeMilestoneRoadmapSection
          selectedTrainee={sampleTrainee}
          onSaveRoadmap={onSaveSpy}
        />
      )
    })

    const syncBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('ثبت و سینک اهداف با پروفایل شاگرد')
    )
    expect(syncBtn).toBeDefined()

    act(() => {
      syncBtn.click()
    })

    expect(onSaveSpy).toHaveBeenCalledTimes(1)
    const payload = onSaveSpy.mock.calls[0][0]

    expect(payload.targetWeight).toBeDefined()
    expect(payload.targetBfp).toBeDefined()
    expect(payload.weeklyRate).toBeDefined()
    expect(payload.nutrition).toBeDefined()
    expect(payload.nutrition.targetCalories).toBeGreaterThan(0)
    expect(payload.workout).toBeDefined()
    expect(payload.workout.workoutDaysPerWeek).toBeGreaterThan(0)
    expect(payload.lifestyle).toBeDefined()
    expect(payload.lifestyle.dailySleepHours).toBeGreaterThan(0)
    expect(payload.coachNotes).toBeDefined()
  })

  it('does not present an invented current weight or body fat for an unmeasured trainee', () => {
    act(() => {
      root.render(
        <TraineeMilestoneRoadmapSection
          selectedTrainee={{ id: 'tr_new', name: 'نوین' }}
          onSaveRoadmap={() => {}}
        />
      )
    })

    expect(host.textContent).toContain('وزن کنونی: ثبت نشده')
    expect(host.textContent).toContain('درصد چربی فعلی: ثبت نشده')
    expect(host.textContent).toContain('برای تخمد مدت دوره، وزن کنونی و وزن هدف لازم است')
    expect(host.textContent).not.toContain('۷۸.۵')
    expect(host.textContent).not.toContain('۱۶.۵')
    expect(host.querySelector('input[type="number"]').value).toBe('')
  })

  it('refuses to auto-calculate calories from a made-up height and age', () => {
    const onSaveSpy = vi.fn()
    act(() => {
      root.render(
        <TraineeMilestoneRoadmapSection
          selectedTrainee={{ id: 'tr_new2', name: 'نوین' }}
          onSaveRoadmap={onSaveSpy}
        />
      )
    })

    const nutritionTab = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('تغذیه، کالری و ماکروها')
    )
    act(() => nutritionTab.click())

    const autoBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('محاسبه خودکار مقادیر')
    )
    act(() => autoBtn.click())

    expect(host.textContent).toContain('برای محاسبه خودکار')
    expect(host.textContent).toContain('وزن کنونی و قد و سن و وزن هدف این شاگرد باید ثبت شده باشد')
  })

  it('starts the milestone checklist unchecked and drops the invented phase progress', () => {
    act(() => {
      root.render(
        <TraineeMilestoneRoadmapSection
          selectedTrainee={{ id: 'tr_new3', name: 'نوین' }}
          onSaveRoadmap={() => {}}
        />
      )
    })

    const milestonesTab = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('فازها و مایل‌استون‌ها')
    )
    act(() => milestonesTab.click())

    expect(host.textContent).toContain('برای تقسیم دوره بر فازها')
    const boxes = Array.from(host.querySelectorAll('input[type="checkbox"]'))
    expect(boxes.length).toBeGreaterThan(0)
    expect(boxes.every(b => !b.checked)).toBe(true)
    expect(host.textContent).toContain('پیشرفت: ۰٪')
  })
})
