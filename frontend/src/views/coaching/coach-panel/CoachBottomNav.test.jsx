// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachBottomNav from './CoachBottomNav.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root
const onSelect = vi.fn()

beforeEach(() => {
  onSelect.mockClear()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = props =>
  act(() => root.render(<CoachBottomNav page="classes" onSelect={onSelect} badges={{ requests: 3, students: 0 }} {...props} />))

describe('CoachBottomNav', () => {
  it('renders exactly the four primary destinations', () => {
    render()
    const buttons = [...container.querySelectorAll('button')]
    expect(buttons).toHaveLength(4)
    expect(buttons.map(b => b.lastElementChild.textContent)).toEqual(['داشبورد', 'شاگردان', 'کلاس‌ها', 'درخواست‌ها'])
  })

  it('marks the current page and navigates on press', () => {
    render()
    const classes = [...container.querySelectorAll('button')].find(b => b.textContent.includes('کلاس‌ها'))
    expect(classes.getAttribute('aria-current')).toBe('page')

    act(() => [...container.querySelectorAll('button')][1].click())
    expect(onSelect).toHaveBeenCalledWith('students')
  })

  it('shows the request badge with Persian digits and hides zero', () => {
    render()
    expect(container.textContent).toContain('۳')
    expect(container.textContent).not.toContain('۰')
  })
})
