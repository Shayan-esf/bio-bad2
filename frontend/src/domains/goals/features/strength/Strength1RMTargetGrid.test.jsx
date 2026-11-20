// @vitest-environment happy-dom
import React, { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Strength1RMTargetGrid from './Strength1RMTargetGrid.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const inputOf = (host, label) => host.querySelector(`input[aria-label="رکورد هدف ${label} به کیلوگرم"]`)

// Bypass React's value tracker so a programmatic change reaches onChange like real typing.
const typeInto = (input, value) => {
  const desc = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')
  desc.set.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function Harness({ initial, onPayload }) {
  const [targets, setTargets] = useState(initial)
  return (
    <Strength1RMTargetGrid
      currentWeight={80}
      gender="male"
      targets={targets}
      onChangeTargets={next => {
        setTargets(next)
        onPayload?.(next)
      }}
    />
  )
}

describe('Strength1RMTargetGrid', () => {
  let host, root

  const render = (ui) => {
    act(() => root.render(ui))
  }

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

  it('renders the saved list, custom lifts included', () => {
    render(
      <Strength1RMTargetGrid
        currentWeight={80}
        targets={{
          bench_press: { labelFa: 'پرس سینه هالتر', targetKg: 100, exerciseId: '0025' },
          pull_up: { labelFa: 'بارفیکس', targetKg: 25, exerciseId: '0039' },
        }}
      />
    )

    expect(host.textContent).toContain('پرس سینه هالتر')
    expect(host.textContent).toContain('بارفیکس')
    expect(inputOf(host, 'بارفیکس').value).toBe('25')
  })

  it('sends a numeric value when a target is typed', () => {
    const onChangeTargets = vi.fn()
    render(
      <Strength1RMTargetGrid
        currentWeight={80}
        targets={{ bench_press: { labelFa: 'پرس سینه هالتر', targetKg: null } }}
        onChangeTargets={onChangeTargets}
      />
    )

    act(() => typeInto(inputOf(host, 'پرس سینه هالتر'), '102.5'))

    expect(onChangeTargets).toHaveBeenCalledTimes(1)
    expect(onChangeTargets.mock.calls[0][0].bench_press.targetKg).toBe(102.5)
  })

  it('removes a lift from the list', () => {
    const onChangeTargets = vi.fn()
    render(
      <Strength1RMTargetGrid
        currentWeight={80}
        targets={{
          bench_press: { labelFa: 'پرس سینه هالتر', targetKg: 100 },
          pull_up: { labelFa: 'بارفیکس', targetKg: 25 },
        }}
        onChangeTargets={onChangeTargets}
      />
    )

    act(() => host.querySelector('button[aria-label="حذف بارفیکس"]').click())

    const updated = onChangeTargets.mock.calls[0][0]
    expect(updated.pull_up).toBeUndefined()
    expect(updated.bench_press.targetKg).toBe(100)
  })

  it('adds a custom lift from the inline form and shows it in the grid', () => {
    const onPayload = vi.fn()
    render(<Harness initial={{ bench_press: { labelFa: 'پرس سینه هالتر', targetKg: 100 } }} onPayload={onPayload} />)

    act(() => host.querySelector('[data-testid="add-1rm-target-btn"]').click())

    act(() => {
      typeInto(host.querySelector('[data-testid="custom-exercise-name-input"]'), 'هیپ تراست')
      typeInto(host.querySelector('[data-testid="custom-exercise-kg-input"]'), '120')
    })

    act(() => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    const updated = onPayload.mock.calls.at(-1)[0]
    const added = Object.values(updated).find(v => v.labelFa === 'هیپ تراست')
    expect(added.targetKg).toBe(120)
    expect(host.textContent).toContain('هیپ تراست')
  })

  it('re-uses the catalogue key when adding from a suggestion chip', () => {
    const onPayload = vi.fn()
    render(<Harness initial={{ bench_press: { labelFa: 'پرس سینه هالتر', targetKg: 100 } }} onPayload={onPayload} />)

    act(() => host.querySelector('[data-testid="add-1rm-target-btn"]').click())

    const chip = Array.from(host.querySelectorAll('button')).find(b => b.textContent.trim() === 'بارفیکس')
    act(() => chip.click())

    act(() => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    const updated = onPayload.mock.calls.at(-1)[0]
    expect(updated.pull_up).toMatchObject({ labelFa: 'بارفیکس', exerciseId: '0039' })
  })

  it('updates an existing lift instead of duplicating it by name', () => {
    const onPayload = vi.fn()
    render(<Harness initial={{ bench_press: { labelFa: 'پرس سینه هالتر', targetKg: 100 } }} onPayload={onPayload} />)

    act(() => host.querySelector('[data-testid="add-1rm-target-btn"]').click())

    act(() => {
      typeInto(host.querySelector('[data-testid="custom-exercise-name-input"]'), 'پرس سینه هالتر')
      typeInto(host.querySelector('[data-testid="custom-exercise-kg-input"]'), '110')
    })

    act(() => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    const updated = onPayload.mock.calls.at(-1)[0]
    expect(Object.keys(updated)).toEqual(['bench_press'])
    expect(updated.bench_press.targetKg).toBe(110)
  })

  it('keeps an emptied list empty and offers the reset', () => {
    render(<Strength1RMTargetGrid currentWeight={80} targets={{}} onChangeTargets={() => {}} />)

    expect(host.textContent).toContain('هیچ رکورد ۱RM در لیست نیست')
    expect(host.textContent).not.toContain('پرس سینه هالتر')
  })
})
