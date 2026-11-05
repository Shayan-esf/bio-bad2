// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ExerciseBuilderRow from './ExerciseBuilderRow.jsx'

vi.mock('@domains/media/index.js', () => ({ Thumb: () => null }))
vi.mock('@domains/workout/index.js', () => ({
  WorkoutSetSchemePicker: ({ value, onChange, onSelect, placeholder }) => (
    <span>
      <input value={value ?? ''} onChange={e => onChange?.(e.target.value)} aria-label={placeholder} />
      <button type="button" onClick={() => onSelect?.({ sets: 4, reps: '10', display: '۴ * ۱۰' })}>
        scheme
      </button>
    </span>
  ),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const ex = {
  id: 'ex1',
  name: 'اسکوات با هالتر',
  sets: 3,
  reps: '10',
  rpe: '8',
  restSec: 90,
  load: '',
}

let container
let root
let props

beforeEach(() => {
  props = {
    ex,
    catEx: null,
    contraindication: null,
    isSuperset: false,
    baseOneRm: 120,
    onUpdateField: vi.fn(),
    onApplySetScheme: vi.fn(),
    onToggleSuperset: vi.fn(),
    onRemove: vi.fn(),
    onOpenLoadCalculator: vi.fn(),
    onOpenCaution: vi.fn(),
  }
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = () => act(() => root.render(<ExerciseBuilderRow {...props} />))
const byLabel = label => container.querySelector(`[aria-label="${label}"]`)
const type = (el, value) => {
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  act(() => {
    set.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
const text = () => container.textContent

describe('ExerciseBuilderRow', () => {
  it('renders one row that carries every editable field', () => {
    render()

    expect(text()).toContain('اسکوات با هالتر')
    expect(byLabel('RPE حرکت اسکوات با هالتر')).toBeTruthy()
    expect(byLabel('استراحت حرکت اسکوات با هالتر بر حسب ثانیه')).toBeTruthy()
    expect(byLabel('بار هدف حرکت اسکوات با هالتر')).toBeTruthy()
    expect(container.querySelectorAll('input').length).toBeGreaterThanOrEqual(4)
    // the old page had a second copy of the row for phones; there must be exactly one
    expect(container.querySelectorAll('[aria-label="حذف حرکت اسکوات با هالتر"]').length).toBe(1)
  })

  it('writes every change through the exercise callbacks', () => {
    render()

    type(byLabel('RPE حرکت اسکوات با هالتر'), '9')
    expect(props.onUpdateField).toHaveBeenCalledWith('ex1', 'rpe', '9')

    act(() => byLabel('حذف حرکت اسکوات با هالتر').click())
    expect(props.onRemove).toHaveBeenCalledWith('ex1')

    act(() => container.querySelector('button[title="باندل کردن به عنوان سوپرست (A1/A2)"]').click())
    expect(props.onToggleSuperset).toHaveBeenCalledWith(expect.objectContaining({ id: 'ex1' }))
  })

  it('applies a suggested set scheme to both sets and reps', () => {
    render()

    act(() => [...container.querySelectorAll('button')].find(b => b.textContent === 'scheme').click())
    expect(props.onApplySetScheme).toHaveBeenCalledWith('ex1', { sets: 4, reps: '10', display: '۴ * ۱۰' })
  })

  it('opens the load calculator with the estimated 1RM base', () => {
    render()

    act(() => container.querySelector('button[title="محاسبه بار بر پایه درصد ۱RM"]').click())
    expect(props.onOpenLoadCalculator).toHaveBeenCalledWith({
      exId: 'ex1',
      exName: 'اسکوات با هالتر',
      baseOneRm: 120,
    })
  })

  it('shows the caution badge only when a contraindication exists', () => {
    render()
    expect(text()).not.toContain('منع آسیب')

    props.contraindication = { severity: 'critical', label: 'منع آسیب دیسک/کمر', cue: 'بار محوری ندهید' }
    render()

    const cautionButton = [...container.querySelectorAll('button')].find(b =>
      b.textContent.includes('منع آسیب')
    )
    act(() => cautionButton.click())
    expect(props.onOpenCaution).toHaveBeenCalledWith({
      exId: 'ex1',
      exName: 'اسکوات با هالتر',
      severity: 'critical',
      label: 'منع آسیب دیسک/کمر',
      cue: 'بار محوری ندهید',
    })
  })

  it('marks a superset row and shows its hand-off rest', () => {
    props.isSuperset = true
    props.ex = { ...ex, supersetGroup: 'A', supersetOrder: '2', interExerciseRestSec: 15 }
    render()

    expect(text()).toContain('سوپرست A۲')
    expect(text()).toContain('۱۵ ثانیه')
    expect(container.querySelector('button[aria-pressed="true"]')).toBeTruthy()
  })
})
