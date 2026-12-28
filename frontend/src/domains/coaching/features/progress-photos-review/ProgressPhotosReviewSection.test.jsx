// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import ProgressPhotosReviewSection from './ProgressPhotosReviewSection.jsx'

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
})

const noop = () => {}

function renderSection(props = {}) {
  const trainee = { id: 'tr_1', name: 'سهراب', age: 32, gender: 'male', ...(props.selectedTrainee || {}) }
  act(() => {
    root.render(
      <ProgressPhotosReviewSection
        selectedTrainee={trainee}
        selectedPoseAngle="front"
        setSelectedPoseAngle={noop}
        compareBeforePhotoId={null}
        setCompareBeforePhotoId={noop}
        compareAfterPhotoId={null}
        setCompareAfterPhotoId={noop}
        compareSliderPct={50}
        setCompareSliderPct={noop}
        onRequestNewPhotos={noop}
        onOpenPhotoDetail={noop}
        bodyweightLogs={[]}
        measurementsLogs={[]}
        onLogWeighIn={noop}
        onLogMeasurement={noop}
        {...props}
      />
    )
  })
}

const clickChip = label => {
  const btn = [...container.querySelectorAll('button')].find(b => b.textContent.trim() === label)
  act(() => btn.dispatchEvent(new MouseEvent('click', { bubbles: true })))
}

const setInputValue = (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  act(() => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('ProgressPhotosReviewSection data honesty', () => {
  it('shows no body-fat, LBM, fat-mass or WHR until the coach actually measures', () => {
    renderSection()
    clickChip('آنتروپومتری و کالیپر ۳ نقطه‌ای')
    const text = container.textContent
    expect(text).toContain('کالیپر ثبت نشده')
    expect(text).toContain('دور کمر و باسن ثبت نشده')
    expect(text).not.toContain('۱۵.۴')
    expect(text).not.toContain('۸۰.۵')
    expect(text).not.toContain('تجمع چربی احشایی')
    expect(text).not.toContain('سلامت قلبی-متابولیک')
  })

  it('does not print invented circumference sizes for a trainee with no measurement log', () => {
    renderSection()
    clickChip('آنتروپومتری و کالیپر ۳ نقطه‌ای')
    const text = container.textContent
    expect(text).not.toContain('۱۰۴')
    expect(text).not.toContain('۳۹.۵')
    expect(text).not.toContain('۶۰.۵')
    expect(text).toContain('هنوز سایزی برای این شاگرد ثبت نشده است')
  })

  it('surfaces the last recorded sizes once the coach has logged them', () => {
    renderSection({
      measurementsLogs: [{ d: '۱۴۰۵/۰۸/۱۲', chest: 106, waist: 84, hip: 99, arm: 40, thigh: 61 }],
    })
    clickChip('آنتروپومتری و کالیپر ۳ نقطه‌ای')
    const text = container.textContent
    expect(text).toContain('۱۰۶')
    expect(text).toContain('۴۰ cm')
    expect(text).not.toContain('هنوز سایزی برای این شاگرد ثبت نشده است')
    expect(text).toContain('۰.۸۵') // WHR 84/99
  })

  it('computes body composition only from the folds the coach enters', () => {
    renderSection({ bodyweightLogs: [{ d: '۱۴۰۵/۰۸/۱۲', w: 82 }] })
    clickChip('آنتروپومتری و کالیپر ۳ نقطه‌ای')
    clickChip('ثبت ضخامت کالیپر')

    const inputs = [...container.querySelectorAll('input[type="number"]')].filter(i => i.placeholder === 'mm')
    expect(inputs).toHaveLength(3)
    const [chest, abdomen, thigh] = inputs

    setInputValue(chest, '12')
    setInputValue(abdomen, '18')
    setInputValue(thigh, '14')

    expect(container.textContent).toContain('فرمول کالیپر ۳ نقطه‌ای')
    expect(container.textContent).not.toContain('کالیپر ثبت نشده')
  })

  it('asks for the formula inputs instead of assuming the trainee is a 30-year-old man', () => {
    renderSection({ selectedTrainee: { age: null, gender: null } })
    clickChip('آنتروپومتری و کالیپر ۳ نقطه‌ای')
    const text = container.textContent
    expect(text).toContain('سن شاگرد ثبت نشده است')
    expect(text).toContain('جنسیت:')
  })

  it('leaves the photo compare captions un-invented when a phase has no note or weight', () => {
    renderSection({
      selectedTrainee: {
        photoHistory: [
          { id: 'p1', jalaliDate: '۱۴۰۵/۰۷/۰۱', phase: 'فاز اول', angles: {} },
          { id: 'p2', jalaliDate: '۱۴۰۵/۰۸/۰۱', phase: 'فاز دوم', angles: {} },
        ],
      },
    })
    const text = container.textContent
    expect(text).not.toContain('فیگور اولیه بدون پمپ')
    expect(text).not.toContain('تفکیک عضلانی و هایپرتروفی')
    expect(text).toContain('یادداشتی برای این زاویه ثبت نشده')
    expect(text).toContain('وزن: –')
  })
})
