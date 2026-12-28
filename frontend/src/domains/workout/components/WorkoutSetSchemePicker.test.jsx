// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import WorkoutSetSchemePicker, { SUGGESTED_SET_SCHEMES } from './WorkoutSetSchemePicker.jsx'

describe('WorkoutSetSchemePicker', () => {
  const mounted = []

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    while (document.body.firstChild) document.body.removeChild(document.body.firstChild)
  })

  afterEach(() => {
    mounted.forEach(r => {
      try {
        act(() => r.unmount())
      } catch {
        /* already unmounted */
      }
    })
    mounted.length = 0
    while (document.body.firstChild) document.body.removeChild(document.body.firstChild)
  })

  const renderComponent = (props = {}) => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    mounted.push(root)
    act(() => {
      root.render(<WorkoutSetSchemePicker {...props} />)
    })
    return { host, root }
  }

  it('contains the exact 14 preset items from the user photo specification', () => {
    expect(SUGGESTED_SET_SCHEMES).toHaveLength(14)
    const displays = SUGGESTED_SET_SCHEMES.map(s => s.display)
    expect(displays).toEqual([
      '۴ * ۱۰',
      '۳ * ۸',
      '۴ * ۱۵',
      '۱۲ | ۱۰ | ۸',
      '۱۲ | ۱۰ | ۸ | ۶',
      '۶ | ۸ | ۱۰ | ۱۲',
      '۳ * ۹ | ۱۱',
      '۳ * ۸ | ماکسیمم توان',
      '۳ * ۱۲ | ماکسیمم توان',
      '۸ | ۱۰ | ۱۲ | ماکسیمم توان',
      '۲۰ | ۲ * ۸ | ۲ * ۱۲',
      '۲۰ | ۳ * ۱۰',
      '۲ * ۸ | ۲ * ۱۲',
      '۲ * ۱۲ | ۲ * ۱۰',
    ])
  })

  it('renders closed initially and opens menu upon clicking the trigger', () => {
    const { host } = renderComponent()
    const trigger = host.querySelector('button')
    expect(trigger).not.toBeNull()
    expect(host.querySelectorAll('.cursor-pointer').length).toBe(1) // only trigger

    act(() => {
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Now all 14 items should be rendered
    const items = host.querySelectorAll('.cursor-pointer')
    expect(items.length).toBe(15) // trigger + 14 items
  })

  it('calls onSelect with parsed sets and reps when an item is selected', () => {
    const onSelect = vi.fn()
    const { host } = renderComponent({ onSelect })

    // Open dropdown
    const trigger = host.querySelector('button')
    act(() => {
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Find and click '۴ * ۱۰'
    const items = [...host.querySelectorAll('span')].filter(el => el.textContent.includes('۴ * ۱۰'))
    expect(items.length).toBeGreaterThan(0)

    act(() => {
      items[0].closest('div').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        sets: 4,
        reps: '10',
        display: '۴ * ۱۰',
      })
    )
  })

  it('handles complex pyramid and max effort set schemes accurately', () => {
    const onSelect = vi.fn()
    const { host } = renderComponent({ onSelect })

    // Open dropdown
    const trigger = host.querySelector('button')
    act(() => {
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Click '۳ * ۸ | ماکسیمم توان'
    const items = [...host.querySelectorAll('span')].filter(el =>
      el.textContent.includes('۳ * ۸ | ماکسیمم توان')
    )
    expect(items.length).toBeGreaterThan(0)

    act(() => {
      items[0].closest('div').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        sets: 4,
        reps: '۳ * ۸ | ماکسیمم توان',
        display: '۳ * ۸ | ماکسیمم توان',
      })
    )
  })

  it('renders in input mode directly on sets or reps fields with editable input and dropdown', () => {
    const onSelect = vi.fn()
    const onChange = vi.fn()
    const { host } = renderComponent({
      mode: 'input',
      value: '4',
      onChange,
      onSelect,
      placeholder: 'ست',
    })

    const input = host.querySelector('input')
    expect(input).not.toBeNull()
    expect(input.value).toBe('4')

    // Click input or dropdown button to open
    const chevronBtn = host.querySelector('button')
    expect(chevronBtn).not.toBeNull()

    act(() => {
      chevronBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Dropdown should be open with 14 items
    const items = host.querySelectorAll('.cursor-pointer')
    expect(items.length).toBe(15) // chevron button + 14 items

    // Select '۱۲ | ۱۰ | ۸'
    const pyramidItem = [...host.querySelectorAll('span')].find(el =>
      el.textContent.includes('۱۲ | ۱۰ | ۸')
    )
    expect(pyramidItem).not.toBeUndefined()

    act(() => {
      pyramidItem.closest('div').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        sets: 3,
        reps: '۱۲ | ۱۰ | ۸',
        display: '۱۲ | ۱۰ | ۸',
      })
    )
  })

  it('renders in compact mode for tight table cell layouts', () => {
    const onSelect = vi.fn()
    const { host } = renderComponent({ compact: true, value: '۴ * ۱۵', onSelect })

    const trigger = host.querySelector('button')
    expect(trigger.textContent).toContain('۴ * ۱۵')

    act(() => {
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Should open dropdown items
    expect(host.querySelectorAll('.cursor-pointer').length).toBe(15)
  })

  it('renders presets with dir="ltr" to prevent RTL bi-directional digit reversal', () => {
    const { host } = renderComponent()
    const trigger = host.querySelector('button')
    act(() => {
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const presetSpans = [...host.querySelectorAll('div.cursor-pointer span[dir="ltr"]')]
    expect(presetSpans.length).toBe(14)
    expect(presetSpans[0].textContent).toBe('۴ * ۱۰')
  })
})
