// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NATIVE_KEYBOARD_EVENT } from '@app/lib/native-keyboard.js'
import ManualEntryFlow from './ManualEntryFlow.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('./manual-entry/useManualEntryData.js', () => ({
  useManualEntryData: () => ({
    selectedSlot: 'lunch',
    setSelectedSlot: vi.fn(),
    searchQuery: '',
    setSearchQuery: vi.fn(),
    activeCategory: 'all',
    setActiveCategory: vi.fn(),
    categories: [{ id: 'all', labelFa: 'همه غذاها' }],
    totalDatabaseCount: 15920,
    isDatabaseConnected: true,
    favoritesList: [],
    isLoading: false,
    isLoadingMore: false,
    isAthleteMode: false,
    setIsAthleteMode: vi.fn(),
    minProtein: 0,
    setMinProtein: vi.fn(),
    proteinSource: 'all',
    setProteinSource: vi.fn(),
    isLeanOnly: false,
    setIsLeanOnly: vi.fn(),
    isLowCarbOnly: false,
    setIsLowCarbOnly: vi.fn(),
    filteredFoods: [],
    handleListScroll: vi.fn(),
    handleToggleFav: vi.fn(),
    handleSelectFood: vi.fn(),
  }),
}))

let host
let root
const originalVisualViewport = Object.getOwnPropertyDescriptor(window, 'visualViewport')
const originalInnerHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight')

function setViewport({ innerHeight = 800, vvHeight = 800, offsetTop = 0, nativeKb = 0 } = {}) {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: innerHeight })
  const listeners = new Map()
  const vv = {
    height: vvHeight,
    offsetTop,
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, new Set())
      listeners.get(ev).add(fn)
    },
    removeEventListener: (ev, fn) => listeners.get(ev)?.delete(fn),
    emit: (ev) => listeners.get(ev)?.forEach(fn => fn()),
  }
  Object.defineProperty(window, 'visualViewport', { configurable: true, value: vv })
  if (nativeKb > 0) {
    document.documentElement.style.setProperty('--native-kb', `${nativeKb}px`)
  } else {
    document.documentElement.style.removeProperty('--native-kb')
  }
  return vv
}

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  document.body.classList.remove('hide-tabbar')
  setViewport()
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
  document.body.classList.remove('hide-tabbar')
  document.documentElement.style.removeProperty('--native-kb')
  if (originalVisualViewport) Object.defineProperty(window, 'visualViewport', originalVisualViewport)
  if (originalInnerHeight) Object.defineProperty(window, 'innerHeight', originalInnerHeight)
})

describe('ManualEntryFlow', () => {
  it('portals to document.body above the navbar and toggles hide-tabbar', () => {
    act(() => {
      root.render(<ManualEntryFlow onClose={vi.fn()} onSelectItemForPortion={vi.fn()} />)
    })

    expect(host.querySelector('[role="dialog"]')).toBeNull()
    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog.className).toContain('card')
    expect(dialog.className).toContain('emerald')
    expect(dialog.parentElement.className).toContain('z-[1000]')
    expect(document.body.classList.contains('hide-tabbar')).toBe(true)

    act(() => {
      root.unmount()
    })
    expect(document.body.classList.contains('hide-tabbar')).toBe(false)
  })

  it('preserves pre-existing hide-tabbar class on unmount', () => {
    document.body.classList.add('hide-tabbar')
    act(() => {
      root.render(<ManualEntryFlow onClose={vi.fn()} onSelectItemForPortion={vi.fn()} />)
    })
    expect(document.body.classList.contains('hide-tabbar')).toBe(true)

    act(() => {
      root.unmount()
    })
    expect(document.body.classList.contains('hide-tabbar')).toBe(true)
  })

  it('becomes full-screen above the keyboard when visualViewport shrinks', () => {
    const vv = setViewport({ innerHeight: 800, vvHeight: 800 })
    act(() => {
      root.render(<ManualEntryFlow onClose={vi.fn()} onSelectItemForPortion={vi.fn()} />)
    })

    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog.className).not.toContain('rounded-none')

    act(() => {
      vv.height = 460
      vv.offsetTop = 0
      vv.emit('resize')
    })

    expect(dialog.className).toContain('h-full')
    expect(dialog.className).toContain('max-w-none')
    expect(dialog.className).toContain('rounded-none')
    expect(dialog.parentElement.style.height).toBe('460px')
  })

  it('becomes full-screen above the keyboard when --native-kb is set', () => {
    setViewport({ innerHeight: 800, vvHeight: 800 })
    act(() => {
      root.render(<ManualEntryFlow onClose={vi.fn()} onSelectItemForPortion={vi.fn()} />)
    })

    act(() => {
      document.documentElement.style.setProperty('--native-kb', '300px')
      window.dispatchEvent(new CustomEvent(NATIVE_KEYBOARD_EVENT))
    })

    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog.className).toContain('h-full')
    expect(dialog.className).toContain('rounded-none')
    expect(dialog.parentElement.style.height).toBe('500px')
  })
})
