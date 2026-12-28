// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import HealthConnectModalSheet from './HealthConnectModalSheet.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('HealthConnectModalSheet', () => {
  let host, root

  beforeEach(async () => {
    await setLang('en')
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    act(() => root.unmount())
    host.remove()
    await setLang('en')
  })

  it('does not render when isOpen is false', () => {
    act(() => {
      root.render(
        <HealthConnectModalSheet
          isOpen={false}
          onClose={vi.fn()}
        />
      )
    })
    expect(host.textContent).toBe('')
  })

  it.each([
    ['Arterial Blood Pressure', 'health_blood_pressure'],
    ['Smart Scale & Body Composition', 'health_body_composition'],
  ])('requires confirmation before adding %s', (name, id) => {
    const state = {}
    const update = vi.fn(change => change(state))
    act(() => {
      root.render(
        <MemoryRouter>
          <HealthConnectModalSheet isOpen isFa={false} S={state} update={update} toast={vi.fn()} />
        </MemoryRouter>
      )
    })
    const toggle = [...host.querySelectorAll('button[role="switch"]')]
      .find(button => button.parentElement.textContent.includes(name))
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    act(() => toggle.click())
    expect(host.querySelector('dialog').open).toBe(true)
    expect(update).not.toHaveBeenCalled()
    const action = label => [...host.querySelectorAll('dialog button')].find(button => button.textContent === label)
    act(() => action('Cancel').click())
    expect(update).not.toHaveBeenCalled()
    act(() => toggle.click())
    act(() => action('Confirm and add card').click())
    expect(state.addons[id]).toBe('active')
  })

  it('renders modal sheet and triggers onClose when close button clicked', async () => {
    await setLang('fa')
    const handleClose = vi.fn()
    act(() => {
      root.render(
        <HealthConnectModalSheet
          isOpen={true}
          onClose={handleClose}
          isFa={true}
        />
      )
    })

    expect(host.textContent).toContain('مدیریت داده‌های')
    const closeBtn = host.querySelector('button[title="بستن"]')
    expect(closeBtn).not.toBeNull()

    act(() => {
      closeBtn.click()
    })
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it('supports legacy close prop without isOpen', () => {
    const handleClose = vi.fn()
    act(() => {
      root.render(
        <HealthConnectModalSheet
          close={handleClose}
          isFa={false}
        />
      )
    })

    expect(host.textContent).toContain('Google Health Connect')
    const closeBtn = host.querySelector('button[title="Close"]')
    expect(closeBtn).not.toBeNull()

    act(() => {
      closeBtn.click()
    })
    expect(handleClose).toHaveBeenCalledTimes(1)
  })
})
