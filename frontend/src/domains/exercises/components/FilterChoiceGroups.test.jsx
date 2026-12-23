// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import FilterChoiceGroups, { BODY_GROUPS, CATEGORY_GROUPS } from './FilterChoiceGroups.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

it('groups choices, retains unknown values and toggles the original value', () => {
  const host = document.createElement('div')
  const root = createRoot(host)
  const toggle = vi.fn()
  try {
    act(() => root.render(<FilterChoiceGroups values={['back', 'forearms', 'future muscle']}
      groups={BODY_GROUPS} selected={new Set(['back'])} counts={{ back: 2 }} onToggle={toggle} isFa={false} />))
    expect(host.textContent).toContain('Upper body')
    expect(host.textContent).toContain('Other')
    const buttons = [...host.querySelectorAll('button')]
    expect(buttons).toHaveLength(3)
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
    act(() => buttons[2].click())
    expect(toggle).toHaveBeenCalledWith('future muscle')
    act(() => root.render(<FilterChoiceGroups values={['cardio', 'yoga']}
      groups={CATEGORY_GROUPS} selected={new Set()} counts={{}} onToggle={toggle} isFa={false} category />))
    expect(host.textContent).toContain('Mobility & flexibility')
    expect(host.textContent).toContain('Cardio & combat')
    expect(host.querySelectorAll('.filter-equipment-art')).toHaveLength(2)
  } finally {
    act(() => root.unmount())
  }
})
