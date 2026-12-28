// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import GuidedProgramDetailView from '@views/today/GuidedProgramDetailView.jsx'

vi.mock('@domains/media/index.js', () => ({
  Thumb: ({ ex }) => <img alt="" data-exercise={ex.id} />,
  Media: ({ ex }) => <div data-media={ex.id} />,
}))

let host, root
const button = label => Array.from(host.querySelectorAll('button')).find(item => item.textContent.includes(label))

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.useFakeTimers()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.useRealTimers()
})

async function render(path = '/pain-relief/pr-lower-back-12') {
  await act(async () => root.render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/pain-relief/:programId" element={<GuidedProgramDetailView collectionId="pain-relief" />} />
    <Route path="/pain-relief" element={<div>فهرست برنامه‌ها</div>} />
  </Routes></MemoryRouter>))
}

describe('guided program detail and execution', () => {
  it('shows the card banner, six catalogue movements, expandable instructions and start action', async () => {
    await render()
    expect(host.querySelector('.guided-hero-cover').getAttribute('src')).toBe('/img/pain-relief-banners-v2/lower-back-blue.webp')
    expect(host.querySelectorAll('.guided-exercises > li')).toHaveLength(6)
    const row = host.querySelector('.guided-exercise-row')
    await act(async () => row.click())
    expect(row.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('[data-media="7294"]')).not.toBeNull()
    expect(button('شروع تمرین').disabled).toBe(false)
  })

  it('starts, pauses, advances through recovery and finishes the twelve-minute session', async () => {
    await render()
    await act(async () => button('شروع تمرین').click())
    expect(host.querySelector('.workout-card-hud')).not.toBeNull()
    expect(host.querySelector('.gs-queue-card')).toBeNull()
    expect(host.querySelector('.gs-control-card')).not.toBeNull()
    expect(host.querySelectorAll('.gs-identity .gs-set-pill')).toHaveLength(1)
    expect(host.querySelector('.gs-identity .gs-set-pill').textContent).toBe('دور ۱')
    expect(host.querySelector('.gs-title-en').textContent).toBeTruthy()
    const player = host.querySelector('.gs-player-card')
    expect(player.nextElementSibling.classList.contains('gs-cue-card')).toBe(true)
    expect(player.closest('.gs-control-card')).toBeNull()
    const timerButton = host.querySelector('.gs-ring-wrap')
    await act(async () => timerButton.click())
    expect(player.hasAttribute('data-paused')).toBe(true)
    await act(async () => timerButton.click())
    expect(player.hasAttribute('data-paused')).toBe(false)
    await act(async () => host.querySelector('[aria-label="حرکت بعدی"]').click())
    expect(host.querySelector('.gs-hud-picker').textContent).toContain('حرکت ۲ از ۶')
    await act(async () => host.querySelector('[aria-label="حرکت قبلی"]').click())
    expect(host.querySelector('.gs-hud-picker').textContent).toContain('حرکت ۱ از ۶')
    expect(host.querySelector('[role="timer"]').textContent).toBe('۰:۴۵')
    await act(async () => vi.advanceTimersByTime(45000))
    expect(host.textContent).toContain('نفس بگیر و رها کن')
    expect(host.querySelector('[role="timer"]').textContent).toBe('۰:۱۵')
    await act(async () => host.querySelector('.gs-control-card .whdr-clock').click())
    await act(async () => vi.advanceTimersByTime(10000))
    expect(host.querySelector('[role="timer"]').textContent).toBe('۰:۱۵')
    await act(async () => host.querySelector('.gs-control-card .whdr-clock').click())
    await act(async () => host.querySelector('.gs-quick-adjust [aria-label="حرکت بعدی"]').click())
    expect(host.textContent).toContain('زانو به سینه · پای راست')
    for (let station = 1; station < 12; station++) {
      if (station === 11) {
        await act(async () => button('انجام دادم').click())
        expect(host.querySelector('.gs-rest-card')).not.toBeNull()
      } else {
        await act(async () => vi.advanceTimersByTime(45000))
      }
      await act(async () => vi.advanceTimersByTime(15000))
    }
    expect(host.textContent).toContain('جلسه به پایان رسید')
    expect(host.querySelector('.gs-header-wrap')).toBeNull()
    expect(host.querySelectorAll('.gs-followup-days > div')).toHaveLength(3)
    expect(host.querySelector('.gs-followup-note').textContent).toContain('متخصص')
    await act(async () => button('بازگشت به برنامه').click())
    expect(button('شروع تمرین')).toBeDefined()
  })

  it('enables the shoulder program and redirects an invalid link to the collection', async () => {
    await render('/pain-relief/pr-shoulder-stiffness')
    expect(button('شروع تمرین').disabled).toBe(false)
    await act(async () => root.unmount())
    root = createRoot(host)
    await render('/pain-relief/missing')
    expect(host.textContent).toContain('فهرست برنامه‌ها')
  })
})
