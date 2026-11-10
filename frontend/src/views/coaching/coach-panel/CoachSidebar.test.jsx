// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachSidebar from './CoachSidebar.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const defaultProps = {
  page: 'students',
  onSelect: vi.fn(),
  badges: {},
  coach: { name: 'استاد امینی', specialty: 'بدنسازی' },
  ghostCoach: null,
  profilePending: false,
  onOpenProfile: vi.fn(),
  onExit: vi.fn(),
}

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = props => act(() => root.render(<CoachSidebar {...defaultProps} {...props} />))

const navButtons = () => [...container.querySelectorAll('nav[aria-label="ناوبری پنل مربی"] button')]

describe('CoachSidebar', () => {
  it('renders the eleven grouped destinations with the active one selected', () => {
    render()

    const buttons = navButtons()
    expect(buttons).toHaveLength(11)
    expect(buttons.map(b => b.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('بانک برنامه تمرینی'),
        expect.stringContaining('بانک رژیم'),
        expect.stringContaining('بانک مکمل'),
        expect.stringContaining('پکیج ۳۶۰ و مقایسه'),
        expect.stringContaining('پکیج و چالش ۳۰ روزه'),
        expect.stringContaining('استودیو دوره ویدیویی'),
      ])
    )
    const active = buttons.find(b => b.getAttribute('aria-selected') === 'true')
    expect(active.textContent).toContain('شاگردان')
  })

  it('hides zero badges and formats positive ones with Persian digits', () => {
    render({ badges: { students: 0, requests: 3 } })

    const badges = [...container.querySelectorAll('.coach-nav-badge')]
    expect(badges).toHaveLength(1)
    expect(badges[0].textContent).toBe('۳')
  })

  it('shows the selected trainee as the dossier badge', () => {
    render({ badges: { dossier: 'سهراب مرادی' } })
    expect(container.textContent).toContain('سهراب مرادی')
  })

  it('reports selection, profile and exit actions', () => {
    render()

    act(() => navButtons()[0].click())
    expect(defaultProps.onSelect).toHaveBeenCalledWith('overview')

    act(() => [...container.querySelectorAll('button')].find(b => b.textContent.includes('پروفایل')).click())
    expect(defaultProps.onOpenProfile).toHaveBeenCalled()

    act(() => [...container.querySelectorAll('button')].find(b => b.textContent.includes('بازگشت به اپلیکیشن')).click())
    expect(defaultProps.onExit).toHaveBeenCalled()
  })

  it('marks the profile with a dot only while it is pending', () => {
    render({ profilePending: true })
    expect(container.querySelectorAll('.coach-nav-dot')).toHaveLength(1)

    act(() => root.render(<CoachSidebar {...defaultProps} profilePending={false} />))
    expect(container.querySelectorAll('.coach-nav-dot')).toHaveLength(0)
  })
})
