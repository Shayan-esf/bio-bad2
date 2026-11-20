// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { api } from '@shared/api/api.js'
import PlanPromoSlider from './PlanPromoSlider.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

async function mount(props = {}) {
  await act(async () => {
    root.render(
      <MemoryRouter>
        <PlanPromoSlider {...props} />
      </MemoryRouter>
    )
  })
}

function click(target) {
  act(() => { target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })) })
}

function touch(target, type, x) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.assign(event, { touches: type === 'touchend' ? [] : [{ clientX: x }] })
  act(() => { target.dispatchEvent(event) })
}

// Which banner is showing, read off the dot indicators so the assertion does not depend on which
// config (cached defaults or the mocked response) won the mount race.
const selectedIdx = () =>
  [...host.querySelectorAll('[role="tab"]')].findIndex(tab => tab.getAttribute('aria-selected') === 'true')

const arrow = label => host.querySelector(`button[aria-label="${label}"]`)

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn().mockResolvedValue({
    banners: {
      enabled: true,
      autoPlay: false,
      slides: [
        {
          id: 'test_coach',
          active: true,
          tag: 'مربیان برتر',
          badge: 'اختصاصی',
          title: 'برنامه اختصاصی مربی',
          subtitle: 'توضیحات تست مربیگری',
          ctaText: 'مشاهده مربیان',
          ctaAction: 'route',
          ctaTarget: '/coaches',
          icon: 'dumbbell',
          grad: 'indigo',
        },
        {
          id: 'test_challenge',
          active: true,
          tag: 'چالش ویژه',
          badge: '۳۰ روزه',
          title: 'چالش ورزشی',
          subtitle: 'توضیحات تست چالش',
          ctaText: 'ورود به چالش',
          ctaAction: 'route',
          ctaTarget: '/thirty-day-challenges',
          icon: 'trophy',
          grad: 'amber',
        },
      ]
    }
  })
}))

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

describe('PlanPromoSlider', () => {
  it('renders active promo slide content and buttons', async () => {
    await mount()

    expect(host.textContent).toContain('مربی')
    expect(host.querySelector('section')).not.toBeNull()
    expect(host.querySelector('[aria-label="پیشنهادات و برنامه‌های ویژه"]')).not.toBeNull()
  })

  it('lays the arrows out in RTL reading order: previous first, next second', async () => {
    await mount()

    const labels = [...host.querySelectorAll('button[aria-label="بنر قبلی"], button[aria-label="بنر بعدی"]')]
      .map(button => button.getAttribute('aria-label'))

    // The row follows the page direction instead of forcing LTR, so the first button renders at the
    // right (the start of the reading direction) and steps back; the next arrow follows on its left.
    expect(labels).toEqual(['بنر قبلی', 'بنر بعدی'])
  })

  it('hides the whole block when the viewer state is not ticked for this placement', async () => {
    api.mockResolvedValueOnce({
      banners: {
        enabled: true,
        autoPlay: false,
        audience: { noPlan: false, hasPlan: true },
        slides: [
          {
            id: 'audience_slide',
            active: true,
            title: 'رژیم اختصاصی با مربی',
            ctaAction: 'route',
            ctaTarget: '/coaches',
            icon: 'apple',
            grad: 'emerald',
          },
        ],
      },
    })

    await mount({ audienceMode: 'noPlan' })
    expect(host.querySelector('section')).toBeNull()
  })

  it('shows the block when the viewer state is ticked', async () => {
    api.mockResolvedValueOnce({
      banners: {
        enabled: true,
        autoPlay: false,
        audience: { noPlan: false, hasPlan: true },
        slides: [
          {
            id: 'audience_slide',
            active: true,
            title: 'رژیم اختصاصی با مربی',
            ctaAction: 'route',
            ctaTarget: '/coaches',
            icon: 'apple',
            grad: 'emerald',
          },
        ],
      },
    })

    await mount({ audienceMode: 'hasPlan' })
    expect(host.querySelector('section')).not.toBeNull()
    expect(host.textContent).toContain('رژیم اختصاصی با مربی')
  })

  it('steps forward from the arrow and from a rightward swipe', async () => {
    await mount()

    expect(selectedIdx()).toBe(0)

    click(arrow('بنر بعدی'))
    expect(selectedIdx()).toBe(1)

    click(arrow('بنر قبلی'))
    expect(selectedIdx()).toBe(0)

    // In RTL the next banner lies to the left, so swiping right brings it in.
    const section = host.querySelector('section')
    touch(section, 'touchstart', 200)
    touch(section, 'touchmove', 260)
    touch(section, 'touchend', 260)
    expect(selectedIdx()).toBe(1)
  })
})
