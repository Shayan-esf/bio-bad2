// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createRoot } from 'react-dom/client'

import { registerCustom } from '../../domains/exercises/lib/exercises.js'
import { DEF, useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { _setLangState } from '../../shared/lib/i18n/i18n-core.js'
import { bindUI } from '../../shared/ui/controls.jsx'
import { customExSheet } from '../../app/sheets.jsx'

bindUI(useUI)

const mounted = []
const S = () => useStore.getState().S

function renderTop() {
  const sheet = useUI.getState().sheets.at(-1)
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  act(() => root.render(sheet.render(() => useUI.getState().closeSheet(sheet.id))))
  return host
}

function type(el, value) {
  Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value').set.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

const click = (host, sel, text) => {
  const el = [...host.querySelectorAll(sel)].find(e => e.textContent.trim() === text)
  if (!el) throw new Error(`nothing with text "${text}"`)
  act(() => el.click())
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  useUI.setState({ sheets: [], toastMsg: '' })
  useStore.setState({ S: structuredClone(DEF), user: null, config: null })
  registerCustom([])
  _setLangState('en', null, null, null)
  document.body.innerHTML = ''
})

afterEach(() => {
  act(() => { mounted.splice(0).forEach(root => root.unmount()) })
  registerCustom([])
})

describe('custom exercise UX prioritization & collapsible advanced section', () => {
  it('starts with Advanced collapsed and reveals full equipment list on +N tap', () => {
    customExSheet(null)
    const form = renderTop()
    const details = form.querySelector('details.cex-adv')
    expect(details).toBeTruthy()
    expect(details.open).toBe(false)

    const moreChip = form.querySelector('.cex-more-chip')
    expect(moreChip).toBeTruthy()
    expect(moreChip.textContent).toMatch(/^\+\d+$/)
    act(() => moreChip.click())
    expect(form.querySelector('.cex-more-chip').textContent).toBe('Show less')
  })

  it('saves instructions, tempo, rest, cues and mistakes from the Advanced section', () => {
    customExSheet(null)
    const form = renderTop()
    act(() => type(form.querySelector('#cex-name-input'), 'Tempo Pause Squat'))
    click(form, '.chip', 'upper legs')
    click(form, '.chip', 'barbell')
    act(() => type(form.querySelector('#cex-desc-input'), 'Controlled eccentric'))
    act(() => type(form.querySelector('#cex-steps-input'), 'Unrack bar\nPause 2s at bottom\nDrive up'))
    act(() => type(form.querySelector('#cex-tempo-input'), '3-2-1-0'))
    act(() => type(form.querySelector('#cex-rest-input'), '120'))
    act(() => type(form.querySelector('#cex-cues-input'), 'Brace core\nKnees out'))
    act(() => type(form.querySelector('#cex-mistakes-input'), 'Butt wink'))

    click(form, 'button', 'Create exercise')

    const saved = S().customEx.find(x => x.n === 'Tempo Pause Squat')
    expect(saved).toMatchObject({
      n: 'Tempo Pause Squat',
      bp: 'upper legs',
      eq: 'barbell',
      desc: 'Controlled eccentric',
      instructions: ['Unrack bar', 'Pause 2s at bottom', 'Drive up'],
      tempo: '3-2-1-0',
      rest: 120,
      cues: ['Brace core', 'Knees out'],
      mistakes: ['Butt wink'],
    })
  })
})
