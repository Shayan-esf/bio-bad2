// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import SolarProgramSheet from './SolarProgramSheet.jsx'

const mocks = vi.hoisted(() => ({
  toast: vi.fn(),
  fetchCheckins: vi.fn(),
  saveSolarProgram: vi.fn(),
}))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: mocks.toast }),
}))

vi.mock('@domains/today/lib/checkin-api.js', () => ({
  fetchCheckins: (...args) => mocks.fetchCheckins(...args),
  saveSolarProgram: (...args) => mocks.saveSolarProgram(...args),
}))

const trainee = { id: 'u1', name: 'سهراب مرادی' }

let host, root, close

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  mocks.toast.mockClear()
  mocks.fetchCheckins.mockReset()
  mocks.saveSolarProgram.mockReset()
  mocks.fetchCheckins.mockResolvedValue({ ok: true, solarProgram: null })
  mocks.saveSolarProgram.mockResolvedValue({ ok: true })
  close = vi.fn()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
})

const buttonWith = text =>
  Array.from(host.querySelectorAll('button')).find(button => button.textContent.includes(text))

const typeInto = (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  act(() => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('SolarProgramSheet', () => {
  it('loads the existing coach programme into the form', async () => {
    mocks.fetchCheckins.mockResolvedValue({
      ok: true,
      solarProgram: {
        sessionsPerWeek: 3,
        minutesPerSession: 15,
        uvMax: 5,
        lotionSpf: 50,
        packageId: 'pro',
        prices: { steady: 720000 },
        note: 'پوست روشن است',
      },
    })

    await act(async () => {
      root.render(<SolarProgramSheet trainee={trainee} close={close} />)
    })

    expect(mocks.fetchCheckins).toHaveBeenCalledWith('u1')
    expect(buttonWith('۱۲ جلسه').getAttribute('aria-pressed')).toBe('true')
    expect(host.querySelector('[aria-label="قیمت پکیج ۸ جلسه"]').value).toBe('720000')
    expect(host.querySelector('textarea').value).toBe('پوست روشن است')
  })

  it('saves the trainee’s package and the coach price', async () => {
    await act(async () => {
      root.render(<SolarProgramSheet trainee={trainee} close={close} />)
    })

    await act(async () => {
      buttonWith('۱۲ جلسه').click()
    })
    typeInto(host.querySelector('[aria-label="قیمت پکیج ۴ جلسه"]'), '450000')

    await act(async () => {
      buttonWith('ثبت و ابلاغ برنامه سولار').click()
    })

    expect(mocks.saveSolarProgram).toHaveBeenCalledTimes(1)
    expect(mocks.saveSolarProgram).toHaveBeenCalledWith(
      'u1',
      expect.objectContaining({
        packageId: 'pro',
        sessionsPerWeek: 3,
        prices: { starter: 450000 },
      })
    )
    expect(close).toHaveBeenCalled()
    expect(mocks.toast).toHaveBeenCalledWith(expect.stringContaining('پکیج ۱۲ جلسه'))
  })
})
