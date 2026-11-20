// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const apiMock = vi.fn(async () => ({ request: null, ok: true, coach: null }))
vi.mock('@shared/api/api.js', () => ({ api: (...args) => apiMock(...args) }))

import CoachProfileSettingsModal from '@domains/coaching/features/profile/CoachProfileSettingsModal.jsx'

const coach = {
  id: 'c_test',
  name: 'مربی تست',
  photoUrl: 'https://example.com/profile.jpg',
  cardPhotoUrl: 'https://example.com/card.jpg',
  bio: 'درباره من',
  experienceYears: 4,
  classesCount: 2,
  onlineTrainees: 65,
  virtualUsersCount: 210,
}

describe('CoachProfileSettingsModal', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    apiMock.mockClear()
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
  })

  async function render() {
    await act(async () => {
      root.render(
        <CoachProfileSettingsModal
          coach={coach}
          isOpen
          onClose={vi.fn()}
          onCoachUpdated={vi.fn()}
          toast={vi.fn()}
        />
      )
    })
  }

  it('opens on the profile tab and puts it before packages', async () => {
    await render()
    const text = container.textContent
    expect(text).toContain('مشخصات پایه و شناسنامه مربی')
    const tabLabels = Array.from(container.querySelectorAll('button')).map(button => button.textContent)
    const profileIndex = tabLabels.findIndex(label => label.includes('مشخصات و گالری'))
    const packagesIndex = tabLabels.findIndex(label => label.includes('پکیج‌ها'))
    expect(profileIndex).toBeGreaterThan(-1)
    expect(profileIndex).toBeLessThan(packagesIndex)
  })

  it('offers separate profile and card photo uploaders and the about field', async () => {
    await render()
    const text = container.textContent
    expect(text).toContain('عکس پروفایل مربی (کاور صفحه)')
    expect(text).toContain('عکس کارت مربی')
    expect(text).toContain('درباره مربی و معرفی حرفه‌ای')
  })

  it('sends the card photo and the real profile stats with the update request', async () => {
    await render()
    const saveButton = Array.from(container.querySelectorAll('button'))
      .find(button => button.textContent.includes('ثبت و ارسال جهت تایید نهایی ادمین'))
    expect(saveButton).toBeTruthy()

    await act(async () => {
      saveButton.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const call = apiMock.mock.calls.find(([url]) => url === '/api/coach/profile-request')
    expect(call).toBeTruthy()
    const body = JSON.parse(call[1].body)
    expect(body.changes.cardPhotoUrl).toBe('https://example.com/card.jpg')
    expect(body.changes.experienceYears).toBe(4)
    expect(body.changes.classesCount).toBe(2)
    expect(body.changes.onlineTrainees).toBe(65)
    expect(body.changes.virtualUsersCount).toBe(210)
  })
})
