// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, useLocation } from 'react-router-dom'
import CatalogPromoSlider from './CatalogPromoSlider.jsx'
import { DEFAULT_CATALOG_PROMO_BANNERS } from '../lib/catalog-promo-banners.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const store = vi.hoisted(() => ({ state: { S: null, user: null } }))
vi.mock('@store/core/useStore.js', () => {
  const useStore = selector => (selector ? selector(store.state) : store.state)
  useStore.getState = () => store.state
  return { useStore }
})

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn().mockResolvedValue({ ok: true, banners: null })
}))

let host, root

function LocationProbe() {
  const loc = useLocation()
  return <div data-probe>{loc.pathname}</div>
}

beforeEach(() => {
  store.state = { S: { subscription: { tier: 'basic' } }, user: null }
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const render = () =>
  act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/library']}>
        <CatalogPromoSlider />
        <LocationProbe />
      </MemoryRouter>
    )
  })

const path = () => host.querySelector('[data-probe]').textContent

const bannerAction = () => host.querySelector('[data-banner-cta="true"]')

const openSlide = async idx => {
  await act(async () => {
    host.querySelector(`[aria-label="اسلاید ${['۱', '۲', '۳'][idx]}"]`).click()
  })
}

describe('CatalogPromoSlider', () => {
  it('renders the catalogue pitches as clickable full-banner cards', async () => {
    await render()

    expect(host.querySelector('[aria-label="پیشنهادهای بانک حرکات"]')).not.toBeNull()
    expect(host.textContent).toContain(DEFAULT_CATALOG_PROMO_BANNERS.slides[0].title)
    expect(bannerAction().getAttribute('aria-label')).toContain(DEFAULT_CATALOG_PROMO_BANNERS.slides[0].ctaText)
  })

  it('offers one dot per slide and switches to the tapped one', async () => {
    await render()
    await openSlide(1)

    expect(host.textContent).toContain(DEFAULT_CATALOG_PROMO_BANNERS.slides[1].title)
  })

  it('sends the coaches slide to the coaches list', async () => {
    await render()
    await act(async () => bannerAction().click())
    expect(path()).toBe('/coaches')
  })

  it('sends the fat-burn slide to the 30-day challenges list', async () => {
    await render()
    await openSlide(1)
    expect(bannerAction().getAttribute('aria-label')).toContain(DEFAULT_CATALOG_PROMO_BANNERS.slides[1].ctaText)

    await act(async () => bannerAction().click())
    expect(path()).toBe('/thirty-day-challenges')
  })

  it('sells premium to a basic subscriber through the AI add-on page', async () => {
    await render()
    await openSlide(2)
    expect(bannerAction().getAttribute('aria-label')).toContain('فعال‌سازی هوش مصنوعی')

    await act(async () => bannerAction().click())
    expect(path()).toBe('/addons/ai_coach')
  })

  it('takes a premium subscriber straight to the assistant, skipping the sales page', async () => {
    store.state = { S: { subscription: { tier: 'premium' } }, user: null }
    await render()
    await openSlide(2)

    expect(bannerAction().getAttribute('aria-label')).toContain('ورود به دستیار هوشمند')
    await act(async () => bannerAction().click())
    expect(path()).toBe('/assistant')
  })

  it('skips the sales page for an already activated AI add-on too', async () => {
    store.state = { S: { subscription: { tier: 'basic' }, addons: { ai_coach: 'active' } }, user: null }
    await render()
    await openSlide(2)

    expect(bannerAction().getAttribute('aria-label')).toContain('ورود به دستیار هوشمند')
    await act(async () => bannerAction().click())
    expect(path()).toBe('/assistant')
  })

  it('shows the catalogue banner shortcut to an admin', async () => {
    store.state = { S: { subscription: { tier: 'basic' } }, user: { admin: true } }
    await render()
    expect(host.textContent).toContain('مدیریت بنرها')
  })
})
