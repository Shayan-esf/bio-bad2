// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateBMI, calculateBMR } from '@shared/lib/profile/profile-model.js'
import { calculateBFP } from '../../../stats/lib/body-analysis.js'
import TraineePhysiologySection from './TraineePhysiologySection.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})

function render(props) {
  act(() => {
    root.render(<TraineePhysiologySection {...props} />)
  })
  return container.textContent
}

const measuredTrainee = {
  id: 'tr_1',
  name: 'آرش کمالی',
  age: 29,
  gender: 'male',
  goal: 'کات و چربی‌سوزی',
  biometrics: { heightCm: 180, weightKg: 84 },
}

describe('TraineePhysiologySection data honesty', () => {
  it('does not invent weight/height/age/gender for an unmeasured trainee', () => {
    const text = render({
      selectedTrainee: { id: 'tr_2', name: 'شاگرد تازه‌وارد' },
      bodyweightLogs: [],
      measurementsLogs: [],
    })

    expect(text).toContain('شاگرد تازه‌وارد')
    expect(text).toContain('ثبت نشده')
    expect(text).toContain('قد: — · وزن جاری: — · سن: ثبت نشده')
    expect(text).toContain('مقادیر وزن، قد، سن، جنسیت برای این شاگرد ثبت نشده است')
    expect(text).not.toContain('۷۵')
    expect(text).not.toContain('۱۷۸')
    expect(text).not.toContain('۲۶')
    expect(text).not.toContain('محدوده سلامت نرمال')
  })

  it('hides every derived gauge instead of computing it from seeded numbers', () => {
    const text = render({
      selectedTrainee: { id: 'tr_2', name: 'شاگرد تازه‌وارد' },
      bodyweightLogs: [],
      measurementsLogs: [],
    })

    // No seeded anthropometrics, no fake symmetry verdict.
    expect(text).not.toContain('۱۰۴')
    expect(text).not.toContain('۳۸.۵')
    expect(text).not.toContain('تقارن ایده‌آل')
    expect(text).not.toContain('تقارن مطلوب')
    expect(text).toContain('هنوز سایزی برای این شاگرد ثبت نشده است')
  })

  it('shows the real logged weight ahead of the biometrics field', () => {
    const bmr = calculateBMR(180, 79.5, 'male', 29)
    const text = render({
      selectedTrainee: measuredTrainee,
      bodyweightLogs: [{ w: 79.5, d: '2026-11-04' }],
      measurementsLogs: [],
    })

    expect(text).toContain(`وزن جاری: ${toPersianDigits(79.5)} kg`)
    expect(text).toContain(toPersianDigits(calculateBMI(180, 79.5).bmi))
    expect(text).toContain(toPersianDigits(bmr))
    expect(text).toContain(toPersianDigits(Math.round(bmr * 1.55)))
    expect(text).not.toContain('مقادیر وزن')
  })

  it('derives body fat from the real BMI, age and gender', () => {
    const bfp = calculateBFP(calculateBMI(180, 84).bmi, 29, 'male')
    const text = render({
      selectedTrainee: measuredTrainee,
      bodyweightLogs: [],
      measurementsLogs: [],
    })

    expect(text).toContain(`${toPersianDigits(bfp.bfp)}٪`)
  })

  it('renders only circumference values that were actually logged', () => {
    const text = render({
      selectedTrainee: measuredTrainee,
      bodyweightLogs: [],
      measurementsLogs: [{ chest: 102, waist: 88 }],
    })

    expect(text).toContain(`${toPersianDigits(102)} cm`)
    expect(text).toContain(`${toPersianDigits(88)} cm`)
    expect(text).not.toContain('تقارن ایده‌آل')
  })

  it('saves only the fields the coach actually filled in', () => {
    const onLogMeasurement = vi.fn()
    render({
      selectedTrainee: measuredTrainee,
      bodyweightLogs: [],
      measurementsLogs: [],
      onLogMeasurement,
    })

    const editBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent.includes('ویرایش اندازه‌ها')
    )
    act(() => editBtn.click())

    const chestInput = Array.from(container.querySelectorAll('input[type="number"]'))
      .find(i => !i.placeholder)
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      setter.call(chestInput, '101')
      chestInput.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const saveBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent.includes('ذخیره سایزها')
    )
    act(() => saveBtn.click())

    expect(onLogMeasurement).toHaveBeenCalledTimes(1)
    expect(onLogMeasurement.mock.calls[0][0]).toEqual({ chest: 101 })
  })
})
