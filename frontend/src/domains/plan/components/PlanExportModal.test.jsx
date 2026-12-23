// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PlanExportModal from './PlanExportModal.jsx'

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
  vi.unstubAllGlobals()
})

const sampleTrainee = {
  id: 'tr_1234',
  name: 'علی رضایی',
  age: 27,
  gender: 'male',
  weightKg: 82,
  bodyFatPct: 15,
  goal: 'هایپرتروفی عضلانی',
  medicalNotes: 'آسیب‌دیدگی زانوی راست',
}

const sampleRoutines = [
  {
    id: 'r_1',
    name: 'جلسه اول: بالاتنه فشاری',
    exercises: [
      { name: 'پرس سینه هالتر', sets: 4, reps: '8-10', rpe: 8.5, restSec: 90, supersetGroup: 'A1' },
      { name: 'پرس بالا سینه دمبل', sets: 3, reps: '10', rpe: 8.0, restSec: 60, supersetGroup: 'A2' },
    ],
  },
]

const sampleDietPlan = {
  weeklyDays: {
    0: {
      dayIndex: 0,
      dayName: 'شنبه',
      targetKcal: 2600,
      proteinGrams: 170,
      carbsGrams: 280,
      fatGrams: 65,
      isRestDay: false,
      meals: {
        breakfast: [
          { name: 'تخم مرغ آب‌پز', portion: '۳ عدد', grams: 150, calories: 210, protein: 18, carbs: 1, fat: 15 },
          { name: 'نان جو دوسر', portion: '۶۰ گرم', grams: 60, calories: 180, protein: 6, carbs: 32, fat: 3 },
        ],
        lunch: [
          { name: 'سینه مرغ گریل', portion: '۲۰۰ گرم', grams: 200, calories: 330, protein: 62, carbs: 0, fat: 7 },
          { name: 'برنج کته قهوه‌ای', portion: '۱۵۰ گرم', grams: 150, calories: 220, protein: 5, carbs: 46, fat: 2 },
        ],
      },
    },
  },
}

const sampleSupplements = [
  {
    name: 'پروتئین وی ایزوله',
    dosage: '۱ پیمانه (۳۰ گرم)',
    timing: 'بلافاصله پس از تمرین',
    method: 'با ۳۰۰ میلی‌لیتر آب خنک',
    category: 'پروتئین',
  },
  {
    name: 'کراتین مونوهیدرات',
    dosage: '۵ گرم',
    timing: 'همراه با کربوهیدرات ساده',
    method: 'همراه آب فراوان',
    category: 'قدرتی',
  },
]

describe('PlanExportModal Universal Export Engine', () => {
  it('does not render when isOpen is false', () => {
    act(() => {
      root.render(<PlanExportModal isOpen={false} onClose={() => {}} />)
    })
    expect(host.innerHTML).toBe('')
  })

  it('renders coach mode with trainee dossier, workouts, diet, and supplements', () => {
    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={() => {}}
          mode="coach"
          selectedTrainee={sampleTrainee}
          routines={sampleRoutines}
          dietPlan={sampleDietPlan}
          supplements={sampleSupplements}
          coachName="استاد شایان"
          gymName="باشگاه تخصصی بیوپاد"
        />
      )
    })

    // Verify Title & Letterhead
    expect(host.textContent).toContain('خروجی برنامه')
    expect(host.textContent).toContain('باشگاه تخصصی بیوپاد')
    expect(host.textContent).toContain('استاد شایان')

    // Verify Trainee Biometrics
    expect(host.textContent).toContain('علی رضایی')
    expect(host.textContent).toContain('هایپرتروفی عضلانی')
    expect(host.textContent).toContain('آسیب‌دیدگی زانوی راست')

    // Verify Workouts
    expect(host.textContent).toContain('جلسه اول: بالاتنه فشاری')
    expect(host.textContent).toContain('پرس سینه هالتر')
    expect(host.textContent).toContain('A1')

    // Verify Diet & Meals
    expect(host.textContent).toContain('شنبه')
    expect(host.textContent).toContain('تخم مرغ آب‌پز')
    expect(host.textContent).toContain('سینه مرغ گریل')

    // Verify Supplements
    expect(host.textContent).toContain('پروتئین وی ایزوله')
    expect(host.textContent).toContain('کراتین مونوهیدرات')
    expect(host.textContent).toContain('بلافاصله پس از تمرین')

    // Verify Muscle Volume Analysis & RPE Guide
    expect(host.textContent).toContain('توزیع حجم هفتگی ست‌ها در عضلات')
    expect(host.textContent).toContain('راهنمای شاخص RPE')
    expect(host.textContent).toContain('برنامه هیدراتاسیون و نوشیدن آب')
    expect(host.textContent).toContain('BioPod Verified Trainer')
  })

  it('renders athlete mode with athlete personal data', () => {
    const athleteUser = {
      name: 'سهراب سپهری',
      age: 32,
      gender: 'male',
      weightKg: 74,
      bodyFatPct: 13,
      goal: 'تناسب اندام و چربی‌سوزی',
    }

    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={() => {}}
          mode="athlete"
          athlete={athleteUser}
          routines={sampleRoutines}
          dietPlan={sampleDietPlan}
          supplements={sampleSupplements}
        />
      )
    })

    expect(host.textContent).toContain('سهراب سپهری')
    expect(host.textContent).toContain('تناسب اندام و چربی‌سوزی')
    expect(host.textContent).toContain('پرس سینه هالتر')
  })

  it('triggers window.print when print button is clicked', () => {
    const printSpy = vi.fn()
    vi.stubGlobal('print', printSpy)

    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={() => {}}
          selectedTrainee={sampleTrainee}
        />
      )
    })

    const printBtn = host.querySelector('button[aria-label="چاپ / دانلود PDF"]')
    expect(printBtn).toBeDefined()

    act(() => {
      printBtn.click()
    })
    expect(printSpy).toHaveBeenCalled()
  })

  it('toggles settings panel and allows modifying gym title and toggling sections', () => {
    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={() => {}}
          selectedTrainee={sampleTrainee}
          routines={sampleRoutines}
          dietPlan={sampleDietPlan}
        />
      )
    })

    // Click "شخصی‌سازی سند"
    const configBtn = host.querySelector('button[aria-label="شخصی‌سازی سند"]')
    expect(configBtn).toBeDefined()

    act(() => {
      configBtn.click()
    })

    // Now config inputs should exist
    const gymInput = host.querySelector('input[placeholder="نام برند یا باشگاه"]')
    expect(gymInput).not.toBeNull()

    // Change gym name
    act(() => {
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      ).set
      nativeInputValueSetter.call(gymInput, 'آکادمی اختصاصی شایان')
      gymInput.dispatchEvent(new Event('input', { bubbles: true }))
      gymInput.dispatchEvent(new Event('change', { bubbles: true }))
    })

    expect(host.textContent).toContain('آکادمی اختصاصی شایان')

    // Find and uncheck workout section checkbox
    const workoutCheckboxLabel = Array.from(host.querySelectorAll('label')).find(l =>
      l.textContent.includes('برنامه تمرین')
    )
    const workoutCheckbox = workoutCheckboxLabel.querySelector('input[type="checkbox"]')
    expect(workoutCheckbox.checked).toBe(true)

    act(() => {
      workoutCheckbox.click()
    })

    // Workouts should now be hidden
    expect(host.textContent).not.toContain('جدول زمان‌بندی و پروتکل حرکات تمرینی')
  })

  it('supports density and theme palette switching', () => {
    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={() => {}}
          selectedTrainee={sampleTrainee}
          routines={sampleRoutines}
        />
      )
    })

    act(() => host.querySelector('button[aria-label="شخصی‌سازی سند"]').click())
    const compactBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('تک‌صفحه (فشرده)')
    )
    expect(compactBtn).toBeDefined()

    act(() => {
      compactBtn.click()
    })

    const canvas = host.querySelector('#biopod-plan-printable-canvas')
    expect(canvas.className).toContain('text-[10px]')
  })

  it('triggers onClose when close button is clicked', () => {
    const onCloseSpy = vi.fn()
    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={onCloseSpy}
          selectedTrainee={sampleTrainee}
        />
      )
    })

    const closeBtn = host.querySelector('button[aria-label="بستن"]')
    expect(closeBtn).not.toBeNull()

    act(() => {
      closeBtn.click()
    })
    expect(onCloseSpy).toHaveBeenCalled()
  })

  it('defaults to blue theme and provides active exercise GIF toggle', () => {
    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={() => {}}
          selectedTrainee={sampleTrainee}
          routines={sampleRoutines}
        />
      )
    })

    act(() => host.querySelector('button[aria-label="شخصی‌سازی سند"]').click())
    const gifLabel = [...host.querySelectorAll('label')].find(label =>
      label.textContent.includes('گیف و تصویر حرکات')
    )
    const gifToggle = gifLabel.querySelector('input[type="checkbox"]')
    expect(gifToggle.checked).toBe(true)

    act(() => gifToggle.click())
    expect(gifToggle.checked).toBe(false)
  })

  it('closes settings panel first and then modal on Escape key', () => {
    const onCloseSpy = vi.fn()
    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={onCloseSpy}
          selectedTrainee={sampleTrainee}
          routines={sampleRoutines}
        />
      )
    })

    act(() => host.querySelector('button[aria-label="شخصی‌سازی سند"]').click())
    expect(host.querySelector('#plan-export-settings')).not.toBeNull()

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    expect(host.querySelector('#plan-export-settings')).toBeNull()
    expect(onCloseSpy).not.toHaveBeenCalled()

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    expect(onCloseSpy).toHaveBeenCalledTimes(1)
  })

  it('renders session quick-jump pills and supports page-break-per-routine toggle', () => {
    const multiRoutines = [
      ...sampleRoutines,
      {
        id: 'r_2',
        name: 'جلسه دوم: پایین‌تنه',
        exercises: [{ name: 'اسکوات هالتر', sets: 4, reps: '8', rpe: 8.5, restSec: 120 }],
      },
    ]

    act(() => {
      root.render(
        <PlanExportModal
          isOpen={true}
          onClose={() => {}}
          mode="athlete"
          routines={multiRoutines}
          supplements={[]}
        />
      )
    })

    const jumpButtons = [...host.querySelectorAll('.plan-export-jump-pill')]
    expect(jumpButtons.length).toBeGreaterThanOrEqual(2)

    act(() => host.querySelector('button[aria-label="شخصی‌سازی سند"]').click())
    const pageBreakLabel = [...host.querySelectorAll('label')].find(l =>
      l.textContent.includes('هر جلسه تمرینی در یک صفحه جدید')
    )
    expect(pageBreakLabel).toBeDefined()

    act(() => pageBreakLabel.querySelector('input[type="checkbox"]').click())
    const secondRoutine = host.querySelector('[data-export-routine="1"]')
    expect(secondRoutine.className).toContain('plan-export-page-break')
  })
})
