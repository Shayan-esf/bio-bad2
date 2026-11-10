// @vitest-environment happy-dom
// Regression: the extracted hero referenced toAsciiDigits without importing it, crashing the
// whole coach profile in production whenever the coach had a WhatsApp number.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CoachProfileHero } from '../../../views/coaching/coach-profile/CoachProfileHero.jsx'
import { socialLinks } from '../../../views/coaching/coach-profile/coach-profile-model.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let root
afterEach(() => {
  if (root) act(() => root.unmount())
  root = null
  document.body.innerHTML = ''
})

function renderHero(coach) {
  root = createRoot(document.body.appendChild(document.createElement('div')))
  act(() => root.render(
    <CoachProfileHero
      coach={coach}
      isFa
      isCurrent={false}
      pendingHere={false}
      actions={[]}
      heroPhoto={null}
      photoBroken={false}
      setPhotoBroken={vi.fn()}
      specialtyChips={['بدنسازی']}
      handleShare={vi.fn()}
    />
  ))
}

describe('CoachProfileHero', () => {
  it('renders Persian-digit WhatsApp as ASCII without crashing', () => {
    renderHero({ name: 'سارا احمدی', whatsapp: '۰۹۱۲۳۴۵۶۷۸۹', telegram: '@sara', bale: 'sara', tiktok: 'sara' })
    const wa = document.querySelector('a[href^="https://wa.me/"]')
    expect(wa).not.toBeNull()
    expect(wa.getAttribute('href')).toBe('https://wa.me/09123456789')
    expect(wa.textContent).toContain('09123456789')
  })

  it('renders the initials fallback when there is no photo and no socials', () => {
    renderHero({ name: 'سارا احمدی' })
    expect(document.body.textContent).toContain('سارا احمدی')
    expect(document.querySelector('a[href^="https://wa.me/"]')).toBeNull()
  })

  it('builds the WhatsApp action link from Persian digits', () => {
    const links = socialLinks({ whatsapp: '۰۹۱۲۳۴۵۶۷۸۹' }, true)
    expect(links.find(l => l.key === 'whatsapp').href).toBe('https://wa.me/09123456789')
  })
})