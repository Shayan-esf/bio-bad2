// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachRoutineBankModal from './CoachRoutineBankModal.jsx'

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

const coachRoutine = {
  id: 'cbank_own_1',
  kind: 'workout',
  title: 'اسپلیت push/pull خودم',
  subtitle: 'برنامه شاگرد سهراب',
  payload: {
    split: 'Push Pull',
    days: [
      { dayId: 'd1', title: 'روز ۱: فشار', exercises: [{ id: '0025' }, { id: '0026' }] },
      { dayId: 'd2', title: 'روز ۲: کشش', exercises: [{ id: '0030' }] },
    ],
  },
}

function render(props = {}) {
  const callbacks = {
    onClose: vi.fn(),
    onSelectCoachBankRoutine: vi.fn(),
    onSelectRoutineBankPlan: vi.fn(),
    onSelectStarterTemplate: vi.fn(),
  }
  act(() =>
    root.render(
      <CoachRoutineBankModal
        isOpen
        onClose={callbacks.onClose}
        starterTemplates={[]}
        routineBankCatalog={[]}
        coachBankRoutines={[coachRoutine]}
        onSelectStarterTemplate={callbacks.onSelectStarterTemplate}
        onSelectRoutineBankPlan={callbacks.onSelectRoutineBankPlan}
        onSelectCoachBankRoutine={callbacks.onSelectCoachBankRoutine}
        {...props}
      />
    )
  )
  return callbacks
}

const buttonByText = text =>
  [...host.querySelectorAll('button')].find(b => b.textContent.includes(text))

const deepestByText = text =>
  [...host.querySelectorAll('*')].filter(el => el.textContent.includes(text)).pop()

describe('CoachRoutineBankModal', () => {
  it('opens after a closed render without a hook-order crash', () => {
    expect(() => render({ isOpen: false })).not.toThrow()
    expect(() => render()).not.toThrow()
  })

  it('lists the coach own patterns in a third tab', () => {
    render()

    act(() => buttonByText('الگوهای خودتان (۱)').click())

    expect(host.textContent).toContain('اسپلیت push/pull خودم')
    expect(host.textContent).toContain('برنامه شاگرد سهراب')
    expect(host.textContent).toContain('حرکت')
  })

  it('applies a coach own pattern and closes the modal', () => {
    const { onSelectCoachBankRoutine, onClose } = render()

    act(() => buttonByText('الگوهای خودتان (۱)').click())
    act(() => deepestByText('اسپلیت push/pull خودم').click())

    expect(onSelectCoachBankRoutine).toHaveBeenCalledWith(coachRoutine)
    expect(onClose).toHaveBeenCalled()
  })

  it('explains an empty coach bank instead of showing a blank list', () => {
    render({ coachBankRoutines: [] })

    act(() => buttonByText('الگوهای خودتان (۰)').click())

    expect(host.textContent).toContain('هنوز الگویی در بانک برنامه تمرینی خودتان ذخیره نکرده‌اید')
  })

  it('keeps the biopad routine bank tab as the default view', () => {
    const { onSelectCoachBankRoutine, onSelectRoutineBankPlan } = render({
      routineBankCatalog: [
        {
          key: 'k1',
          planTitleFa: 'کاتالوگ بیوپاد',
          planSubtitleFa: 'زیرعنوان',
          badgeFa: '۴ جلسه',
          category: 'splits',
          plan: { routines: [{ name: 'جلسه A', ex: [{ id: '1' }] }] },
        },
      ],
    })

    act(() => deepestByText('کاتالوگ بیوپاد').click())

    expect(onSelectRoutineBankPlan).toHaveBeenCalled()
    expect(onSelectCoachBankRoutine).not.toHaveBeenCalled()
  })
})
