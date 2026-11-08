// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DossierSubTabsBar from './DossierSubTabsBar.jsx'

const mocks = vi.hoisted(() => ({ openSheet: vi.fn() }))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ openSheet: mocks.openSheet }),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root
let setDossierSubTab

beforeEach(() => {
  mocks.openSheet.mockReset()
  setDossierSubTab = vi.fn()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = (dossierSubTab = 'summary') =>
  act(() => root.render(<DossierSubTabsBar dossierSubTab={dossierSubTab} setDossierSubTab={setDossierSubTab} />))

const chipByText = text => [...container.querySelectorAll('.dossier-chip')].find(b => b.textContent.includes(text))
const moreChip = () => container.querySelector('.dossier-all-chip')
const sheetRoot = renderSheet => {
  const host = document.createElement('div')
  const mounted = createRoot(host)
  act(() => mounted.render(renderSheet(() => {})))
  return { host, unmount: () => act(() => mounted.unmount()) }
}

describe('DossierSubTabsBar', () => {
  it('shows the five primary sections and one sheet entry under a hub title', () => {
    render()

    const chips = [...container.querySelectorAll('.dossier-chip')]
    expect(chips).toHaveLength(6)
    expect(chips.map(c => c.textContent)).toEqual([
      'خلاصه',
      'چک‌این هفتگی',
      'یادداشت شاگرد',
      'برنامه تمرینی',
      'رژیم و مکمل',
      expect.stringContaining('همه بخش‌ها'),
    ])
    expect(chipByText('همه بخش‌ها').getAttribute('aria-haspopup')).toBe('dialog')

    const title = container.querySelector('#dossier-tabdeck-title')
    expect(title.textContent).toBe('بخش‌های پرونده')
    expect(container.querySelector('.dossier-tabdeck').getAttribute('aria-labelledby')).toBe('dossier-tabdeck-title')
  })

  it('keeps the door to the rest of the dossier outside the scroller and counts what is behind it', () => {
    render()

    const more = moreChip()
    expect(more.closest('.dossier-rail')).toBeNull()
    expect(more.textContent).toContain('۱۴')
    expect(more.getAttribute('aria-label')).toBe('همه ۱۴ بخش پرونده')
  })

  it('pulls an off-row primary section into view when it becomes the active one', () => {
    render()

    const rail = container.querySelector('.dossier-rail')
    const scrollBy = vi.fn()
    rail.scrollBy = scrollBy
    rail.getBoundingClientRect = () => ({ left: 140, right: 390 })
    container.querySelector('[data-dossier-tab="nutrition_rx"]').getBoundingClientRect = () => ({ left: 20, right: 128 })

    render('nutrition_rx')
    expect(scrollBy).toHaveBeenCalledWith({ left: -120, behavior: 'smooth' })
  })

  it('marks the active section without a helper sentence', () => {
    render('nutrition_rx')

    expect(chipByText('رژیم و مکمل').className).toContain('is-active')
    expect(chipByText('رژیم و مکمل').getAttribute('aria-current')).toBe('page')
    expect(container.textContent).not.toContain('جابجایی افقی')
  })

  it('navigates on tap', () => {
    render()
    act(() => chipByText('چک‌این هفتگی').click())
    expect(setDossierSubTab).toHaveBeenCalledWith('weekly_checkins')
  })

  it('folds an off-row section into the all-sections chip and keeps the place visible', () => {
    render('muscle_analytics')

    const all = moreChip()
    expect(all.className).toContain('is-active')
    expect(all.textContent).toContain('آنالیز عضلانی')
    expect(all.getAttribute('aria-haspopup')).toBe('dialog')
  })

  it('opens the grouped sheet and selects from it', () => {
    render()
    act(() => moreChip().click())

    expect(mocks.openSheet).toHaveBeenCalledTimes(1)
    const [renderSheet, options] = mocks.openSheet.mock.calls[0]
    expect(options).toEqual({ kind: 'sheet' })

    const { host, unmount } = sheetRoot(renderSheet)
    try {
      expect(host.textContent).toContain('امروز و پیگیری')
      expect(host.textContent).toContain('باشگاه و مالی')
      expect(host.textContent).toContain('پرونده پزشکی')
      expect(host.textContent).toContain('سلامت و ریکاوری')

      const row = [...host.querySelectorAll('.dossier-sheet-row')].find(b => b.textContent.includes('پرونده پزشکی'))
      act(() => row.click())
      expect(setDossierSubTab).toHaveBeenCalledWith('notes_logs')
    } finally {
      unmount()
      host.remove()
    }
  })

  it('falls back to the summary chip for an unknown section', () => {
    render('not_a_section')
    expect(chipByText('خلاصه').className).toContain('is-active')
  })
})
