// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachDossierHeader from './CoachDossierHeader.jsx'

const mocks = vi.hoisted(() => ({ openSheet: vi.fn() }))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ openSheet: mocks.openSheet }),
}))

vi.mock('../overview/CoachKpiDetailSheet.jsx', () => ({
  default: ({ metric, summary, basis, close }) => (
    <div>
      detail:{metric.label}:{summary}:{basis}
      <button type="button" onClick={close}>
        close-detail
      </button>
    </div>
  ),
}))

vi.mock('./CoachTraineePickerSheet.jsx', () => ({
  default: ({ selectedId, onSelect, close }) => (
    <div>
      picker:{selectedId}
      <button type="button" onClick={() => { onSelect('t2'); close() }}>
        pick
      </button>
    </div>
  ),
}))

vi.mock('./DossierActionsSheet.jsx', () => ({
  default: ({ onExportPdf, onFollowUp, onExtendPlan, onNavigate, close }) => (
    <div>
      actions
      <button type="button" onClick={() => { onExportPdf(); close() }}>export</button>
      <button type="button" onClick={() => { onFollowUp(); close() }}>follow</button>
      <button type="button" onClick={() => { onExtendPlan(); close() }}>extend</button>
      <button type="button" onClick={() => { onNavigate('body_analysis'); close() }}>weigh-in</button>
    </div>
  ),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const baseTrainee = {
  id: 't1',
  name: 'سهراب مرادی',
  initials: 'س‌م',
  membershipTier: 'private',
  planStatus: 'active',
  planExpiryDays: 20,
  daysSinceLastSession: 1,
  hasPendingCheckin: false,
  churnRiskLevel: 'low',
  sessionQuota: { totalPackageSessions: 24, completedSessions: 6, remainingSessions: 18 },
}

let container
let root
let props
const hosts = []

const mount = trainee =>
  act(() => root.render(<CoachDossierHeader {...props} trainee={trainee === undefined ? baseTrainee : trainee} />))

beforeEach(() => {
  mocks.openSheet.mockReset()
  mocks.openSheet.mockImplementation(render => {
    const host = document.createElement('div')
    const sheetRoot = createRoot(host)
    act(() => sheetRoot.render(render(() => act(() => sheetRoot.unmount()))))
    document.body.appendChild(host)
    hosts.push(host)
    return host
  })
  props = {
    traineesList: [baseTrainee, { ...baseTrainee, id: 't2', name: 'آرمان رستگار' }],
    setSelectedTraineeId: vi.fn(),
    setDossierSubTab: vi.fn(),
    setIsExportModalOpen: vi.fn(),
    handlePunchTraineeSession: vi.fn(),
    handleExtendTraineePlan: vi.fn(),
    handleOpenFollowUp: vi.fn(),
  }
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  while (hosts.length) hosts.pop().remove()
})

const allButtons = () =>
  [...container.querySelectorAll('button'), ...hosts.flatMap(h => [...h.querySelectorAll('button')])]

const press = text => {
  const button = allButtons().find(
    b => b.textContent.includes(text) || b.getAttribute('aria-label') === text
  )
  expect(button, `button “${text}”`).toBeTruthy()
  act(() => button.click())
}

const openSheetFor = chip => {
  press(chip)
  expect(mocks.openSheet).toHaveBeenCalled()
}

describe('CoachDossierHeader', () => {
  it('shows identity without a select or gradient chrome', () => {
    mount()

    expect(container.querySelector('select')).toBeNull()
    expect(container.textContent).toContain('سهراب مرادی')
    expect(container.textContent).toContain('خصوصی')
    expect(container.innerHTML).not.toMatch(/gradient/)
    expect(container.textContent).not.toContain('شاگرد فعال:')
  })

  it('punches attendance when the trainee is steady', () => {
    mount()
    press('پانچ حضور')

    expect(props.handlePunchTraineeSession).toHaveBeenCalledWith('t1')
    expect(props.handleExtendTraineePlan).not.toHaveBeenCalled()
  })

  it('leads with the pending check-in when one exists', () => {
    mount({ ...baseTrainee, hasPendingCheckin: true })
    expect(container.textContent).toContain('۱ ارزیابی معلق')

    press('بررسی چک‌این')
    expect(props.setDossierSubTab).toHaveBeenCalledWith('weekly_checkins')
  })

  it('offers renewal before punching when the quota is nearly gone', () => {
    mount({
      ...baseTrainee,
      sessionQuota: { totalPackageSessions: 12, completedSessions: 11, remainingSessions: 1 },
    })

    expect(container.textContent).toContain('۱ جلسه باقی')
    expect(allButtons().some(b => b.textContent.includes('پانچ حضور'))).toBe(false)

    press('تمدید دوره')
    expect(props.handleExtendTraineePlan).toHaveBeenCalledWith('t1')
  })

  it('explains a signal chip inside a detail sheet', () => {
    mount({ ...baseTrainee, daysSinceLastSession: 9 })

    expect(container.textContent).toContain('۹ روز بدون تمرین')
    openSheetFor('۹ روز بدون تمرین')
    expect(hosts[hosts.length - 1].textContent).toContain('شمارش از آخرین جلسه ثبت‌شده')
  })

  it('switches trainee from the picker sheet', () => {
    mount()
    openSheetFor('سهراب مرادی')

    press('pick')
    expect(props.setSelectedTraineeId).toHaveBeenCalledWith('t2')
  })

  it('groups every secondary action in one sheet', () => {
    mount()

    openSheetFor('کارهای پرونده')
    expect(hosts[hosts.length - 1].textContent).toContain('actions')
    press('export')
    expect(props.setIsExportModalOpen).toHaveBeenCalledWith(true)

    openSheetFor('کارهای پرونده')
    press('follow')
    expect(props.handleOpenFollowUp).toHaveBeenCalled()

    openSheetFor('کارهای پرونده')
    press('weigh-in')
    expect(props.setDossierSubTab).toHaveBeenCalledWith('body_analysis')
  })

  it('renders nothing without a trainee', () => {
    mount(null)
    expect(container.textContent).toBe('')
  })

  it('renders trainee photo when photoUrl is present', () => {
    mount({ ...baseTrainee, photoUrl: 'https://example.com/trainee.jpg' })
    const img = container.querySelector('button[title="تغییر شاگرد"] img')
    expect(img).toBeTruthy()
    expect(img.getAttribute('src')).toBe('https://example.com/trainee.jpg')
  })

  it('renders CharacterAvatar svg when trainee has avatarId and no photoUrl', () => {
    mount({ ...baseTrainee, photoUrl: '', avatarId: 'iron_power' })
    const svg = container.querySelector('button[title="تغییر شاگرد"] svg')
    expect(svg).toBeTruthy()
    expect(container.querySelector('button[title="تغییر شاگرد"] img')).toBeFalsy()
  })

  it('renders initials when trainee has neither photo nor avatarId', () => {
    mount({ ...baseTrainee, photoUrl: '', avatarId: '' })
    const avatarSpan = container.querySelector('button[title="تغییر شاگرد"] span[aria-hidden="true"]')
    expect(avatarSpan.textContent.trim()).toBe('س‌م')
  })
})
