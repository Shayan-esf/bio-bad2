// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import AdminTraineeDossierModal from '../../../views/admin/tabs/trainees/AdminTraineeDossierModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('@domains/coaching/features/trainees-directory/components/QuickFollowUpModal.jsx', () => ({
  default: () => null,
}))

const NOT_LOGGED = "ثبت نشده"
const DASH = "–"
const CHURN_MODERATE = "متوسط"
const CHURN_LOW = "پایین و پایدار"

// A stat tile is the two-child wrapper: label row plus value row.
const tileOf = (host, needle) =>
  Array.from(host.querySelectorAll('div')).find(
    d => d.children.length === 2 && d.textContent.includes(needle)
  )

const churnTile = host => tileOf(host, 'Churn Risk')
const rateTile = host => tileOf(host, '٪')

// The three tab chips live in the one header row that carries this inline padding.
const openBiometrics = host => {
  const chips = Array.from(host.querySelectorAll('button')).filter(b =>
    (b.parentElement?.getAttribute('style') || '').includes('8px 20px')
  )
  expect(chips.length).toBe(3)
  act(() => chips[2].click())
}

describe('AdminTraineeDossierModal data honesty', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('refuses invented churn and compliance readings for an unrecorded trainee', async () => {
    await act(async () => {
      root.render(<AdminTraineeDossierModal trainee={{ id: 't1', name: 'Ali' }} onClose={vi.fn()} />)
    })

    expect(churnTile(host).textContent).toContain(NOT_LOGGED)
    expect(churnTile(host).textContent).not.toContain(CHURN_LOW)
    expect(churnTile(host).textContent).not.toContain(CHURN_MODERATE)
    expect(rateTile(host).textContent).toContain(DASH + '٪')
    expect(host.textContent).not.toContain(toPersianDigits(90) + '٪')
  })

  it('shows empty biometrics instead of the old 78.5 / 14.5 / 38.2 / 24.1 defaults', async () => {
    await act(async () => {
      root.render(<AdminTraineeDossierModal trainee={{ id: 't1', name: 'Ali' }} onClose={vi.fn()} />)
    })
    openBiometrics(host)

    const text = host.textContent
    expect(text).toContain(DASH)
    for (const invented of [78.5, 14.5, 38.2, 24.1]) {
      expect(text).not.toContain(toPersianDigits(invented))
    }
  })

  it('renders recorded biometrics and derives BMI from weight and height', async () => {
    const trainee = {
      id: 't2',
      name: 'Ali',
      complianceRate: 88,
      churnRiskLevel: 'moderate',
      biometrics: { weightKg: 82.5, bodyFatPct: 18, muscleMassKg: 40, heightCm: 175 },
    }

    await act(async () => {
      root.render(<AdminTraineeDossierModal trainee={trainee} onClose={vi.fn()} />)
    })

    expect(rateTile(host).textContent).toContain(toPersianDigits(88) + '٪')
    expect(churnTile(host).textContent).toContain(CHURN_MODERATE)
    expect(churnTile(host).textContent).not.toContain(NOT_LOGGED)

    openBiometrics(host)
    const text = host.textContent
    expect(text).toContain(toPersianDigits(82.5))
    expect(text).toContain(toPersianDigits(18))
    expect(text).toContain(toPersianDigits(40))
    expect(text).toContain(toPersianDigits(26.9))
    expect(text).not.toContain(DASH)
  })
})
