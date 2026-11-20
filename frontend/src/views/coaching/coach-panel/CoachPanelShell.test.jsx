// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachPanelShell from './CoachPanelShell.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const defaultProps = {
  page: 'overview',
  onSelect: vi.fn(),
  badges: {},
  coach: { name: 'استاد امینی', specialty: 'بدنسازی' },
  ghostCoach: null,
  profilePending: false,
  subtitle: 'استاد امینی',
  onOpenProfile: vi.fn(),
  onOpenChallenge: vi.fn(),
  onExit: vi.fn(),
}

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  document.body.style.overflow = ''
  localStorage.clear()
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  document.body.style.overflow = ''
})

const render = props =>
  act(() =>
    root.render(
      <CoachPanelShell {...defaultProps} {...props}>
        <p>محتوای صفحه</p>
      </CoachPanelShell>
    )
  )

const hamburger = () => container.querySelector('.coach-hamburger')
const drawer = () => document.querySelector('#coach-drawer-nav')

const openDrawer = () => {
  hamburger().focus()
  act(() => hamburger().click())
}

describe('CoachPanelShell drawer', () => {
  it('reflects the open state and mounts the portal drawer', () => {
    render()
    expect(hamburger().getAttribute('aria-expanded')).toBe('false')
    expect(drawer()).toBeNull()

    openDrawer()
    expect(hamburger().getAttribute('aria-expanded')).toBe('true')
    expect(drawer()).not.toBeNull()
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('closes on Escape and restores scroll and focus', () => {
    render()
    openDrawer()

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })

    expect(drawer()).toBeNull()
    expect(document.body.style.overflow).toBe('')
    expect(document.activeElement).toBe(hamburger())
  })

  it('closes when the backdrop is pressed and removes the portal node', () => {
    render()
    openDrawer()

    act(() => document.querySelector('.coach-drawer-backdrop').click())

    expect(drawer()).toBeNull()
    expect(hamburger().getAttribute('aria-expanded')).toBe('false')
  })

  it('closes the drawer before navigating', () => {
    render()
    openDrawer()

    const students = [...drawer().querySelectorAll('button')].find(b => b.textContent.includes('شاگردان'))
    act(() => students.click())

    expect(drawer()).toBeNull()
    expect(defaultProps.onSelect).toHaveBeenCalledWith('students')
  })

  it('closes the drawer before opening the profile sheet', () => {
    render()
    openDrawer()

    const profile = [...drawer().querySelectorAll('button')].find(b => b.textContent.includes('پروفایل'))
    act(() => profile.click())

    expect(drawer()).toBeNull()
    expect(defaultProps.onOpenProfile).toHaveBeenCalled()
  })

  it('closes the drawer before exiting to the app', () => {
    render()
    openDrawer()

    const exitBtn = [...drawer().querySelectorAll('button')].find(b => b.textContent.includes('بازگشت به اپلیکیشن'))
    act(() => exitBtn.click())

    expect(drawer()).toBeNull()
    expect(defaultProps.onExit).toHaveBeenCalled()
  })
})

describe('CoachPanelShell desktop rail', () => {
  const shell = () => container.querySelector('.coach-shell')
  const toggle = () => container.querySelector('.coach-sidebar-toggle-btn')

  it('collapses the rail, swaps the chevron and remembers the choice', () => {
    render()
    expect(shell().classList.contains('is-sidebar-collapsed')).toBe(false)
    expect(toggle().getAttribute('aria-label')).toBe('جمع کردن منوی سایدبار')
    expect(toggle().getAttribute('aria-expanded')).toBe('true')

    act(() => toggle().click())

    expect(shell().classList.contains('is-sidebar-collapsed')).toBe(true)
    expect(toggle().getAttribute('aria-label')).toBe('گسترش منوی سایدبار')
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    expect(localStorage.getItem('biopad_coach_sidebar_collapsed')).toBe('true')

    act(() => toggle().click())

    expect(shell().classList.contains('is-sidebar-collapsed')).toBe(false)
    expect(localStorage.getItem('biopad_coach_sidebar_collapsed')).toBe('false')
  })

  it('starts collapsed when the stored preference says so', () => {
    localStorage.setItem('biopad_coach_sidebar_collapsed', 'true')
    render()

    expect(shell().classList.contains('is-sidebar-collapsed')).toBe(true)
    expect(container.querySelector('.is-collapsed')).not.toBeNull()
  })

  it('leaves the phone drawer expanded with no collapse control', () => {
    localStorage.setItem('biopad_coach_sidebar_collapsed', 'true')
    render()
    openDrawer()

    expect(drawer().querySelector('.coach-sidebar-toggle-btn')).toBeNull()
    expect(drawer().querySelector('.is-collapsed')).toBeNull()
  })
})
