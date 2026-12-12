// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { setLang } from '@shared/lib/i18n/i18n.js'
import GuidedProgramsView from '@views/today/GuidedProgramsView.jsx'
import { HomeFolder, HomeStretchPeek, PainReliefPeek } from '@shared/ui'

let host, root

function ProgramRouteProbe() {
  return <div data-program-route={useParams().programId}>جزئیات برنامه</div>
}

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await setLang('fa')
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

describe('Guided program shortcuts', () => {
  it('renders labeled folder buttons with decorative previews and handles clicks', async () => {
    const onHomeTap = vi.fn()
    const onReliefTap = vi.fn()

    await act(async () => {
      root.render(
        <div>
          <HomeFolder
            title="تمرین در خانه"
            detail="کششی و بدون وسیله"
            tone="indigo"
            peek={<HomeStretchPeek />}
            onTap={onHomeTap}
          />
          <HomeFolder
            title="تسکین درد"
            detail="کمر، شانه، گردن و مفاصل"
            tone="rose"
            peek={<PainReliefPeek />}
            onTap={onReliefTap}
          />
        </div>
      )
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    expect(buttons).toHaveLength(2)
    expect(buttons[0].getAttribute('aria-label')).toBe('تمرین در خانه - کششی و بدون وسیله')
    expect(buttons[1].getAttribute('aria-label')).toBe('تسکین درد - کمر، شانه، گردن و مفاصل')
    expect(host.querySelectorAll('[aria-hidden="true"] img[alt=""]')).toHaveLength(12)

    await act(async () => {
      buttons[0].click()
      buttons[1].click()
    })
    expect(onHomeTap).toHaveBeenCalledTimes(1)
    expect(onReliefTap).toHaveBeenCalledTimes(1)
  })
})

describe('GuidedProgramsView', () => {
  it('opens the selected program detail route from the collection', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/pain-relief']}>
          <Routes>
            <Route path="/pain-relief" element={<GuidedProgramsView collectionId="pain-relief" />} />
            <Route path="/pain-relief/:programId" element={<ProgramRouteProbe />} />
          </Routes>
        </MemoryRouter>
      )
    })

    expect(host.textContent).toContain('تسکین درد')
    expect(host.textContent).toContain('رفع گرفتگی شانه')
    expect(host.textContent).toContain('بزن بریم!')

    const card = Array.from(host.querySelectorAll('button')).find(btn =>
      btn.textContent.includes('رفع گرفتگی شانه')
    )
    expect(card).toBeDefined()

    await act(async () => {
      card.click()
    })

    expect(host.querySelector('[data-program-route]').getAttribute('data-program-route')).toBe('pr-shoulder-stiffness')
  })

  it('renders home-stretch collection with grouped sections', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <GuidedProgramsView collectionId="home-stretch" />
        </MemoryRouter>
      )
    })

    expect(host.textContent).toContain('کششی و تمرین در خانه')
    expect(host.textContent).toContain('کشش کمر ۱۲ دقیقه‌ای')
    expect(host.textContent).toContain('بالاتنه')
    expect(host.textContent).toContain('کشش بالاتنه')
  })
})
