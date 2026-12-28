// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import AddonPreview from '../../../views/addons/AddonPreview.jsx'
import { BIOPOD_ADDONS, addonById } from '../../../domains/addons/lib/addons-data.js'
import { _setLangState } from '../../../shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AddonPreview Component', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders a dedicated presenter for each of the active addons in BIOPOD_ADDONS without crashing', () => {
    expect(BIOPOD_ADDONS.map(addon => addon.id)).toContain('glp1_companion')

    for (const addon of BIOPOD_ADDONS) {
      act(() => {
        root.render(
          <MemoryRouter>
            <AddonPreview addon={addon} isFa={true} />
          </MemoryRouter>
        )
      })

      expect(host.innerHTML.length).toBeGreaterThan(50)
    }
  })

  it('renders interactive AI Coach presenter with question chips and topic toggling', () => {
    const aiAddon = addonById('ai_coach')
    expect(aiAddon).toBeDefined()

    act(() => {
      root.render(
        <MemoryRouter>
          <AddonPreview addon={aiAddon} isFa={true} />
        </MemoryRouter>
      )
    })

    expect(host.textContent).toContain('دستیار ورزشی BioPad AI')
    expect(host.textContent).toContain('ریکاوری و شدت امروز')
    expect(host.textContent).toContain('تنظیم دیلود و تناژ')
    expect(host.textContent).toContain('کافئین و کراتین')

    // Click deload button
    const buttons = Array.from(host.querySelectorAll('button'))
    const deloadBtn = buttons.find(b => b.textContent.includes('تنظیم دیلود'))
    expect(deloadBtn).toBeDefined()

    act(() => {
      deloadBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(host.textContent).toContain('مدیریت خستگی')
  })

  it('renders weekly diet regimen presenter with meal slots and macro targets', () => {
    const dietAddon = addonById('diet_regimen')
    expect(dietAddon).toBeDefined()

    act(() => {
      root.render(
        <MemoryRouter>
          <AddonPreview addon={dietAddon} isFa={true} />
        </MemoryRouter>
      )
    })

    expect(host.textContent).toContain('برنامه غذایی')
    expect(host.textContent).toContain('مشاهده برنامه غذایی')
    expect(host.textContent).toContain('پروتئین')
    expect(host.textContent).toContain('کربوهیدرات')
    expect(host.textContent).toContain('چربی')
  })
})
