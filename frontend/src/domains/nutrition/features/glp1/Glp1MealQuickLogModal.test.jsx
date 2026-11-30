// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import Glp1MealQuickLogModal from './Glp1MealQuickLogModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Glp1MealQuickLogModal', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host.remove()
  })

  it('renders quick log fields and portion buttons when open', () => {
    act(() => {
      root.render(
        <Glp1MealQuickLogModal
          isOpen={true}
          onClose={vi.fn()}
          onSave={vi.fn()}
          todayProtein={40}
          targetProtein={120}
          phase="peak"
        />
      )
    })

    expect(host.textContent).toContain('چی خوردی و حدوداً چقدر؟')
    expect(host.textContent).toContain('متوسط')
    expect(host.textContent).toContain('پروتئین تخمینی')
  })
})
