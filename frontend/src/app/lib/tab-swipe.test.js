// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getActiveTab,
  getAdjacentTab,
  getSwipeDirection,
  inEdgeZone,
  installTabSwipe,
  isMainTabRoute,
  shouldIgnoreTarget,
  TAB_ORDER,
  TAB_PATHS
} from './tab-swipe.js'

describe('tab-swipe logic', () => {
  describe('getActiveTab', () => {
    it('maps root and /home to home', () => {
      expect(getActiveTab('')).toBe('home')
      expect(getActiveTab('/')).toBe('home')
      expect(getActiveTab('/home')).toBe('home')
      expect(getActiveTab('#/home')).toBe('home')
      expect(getActiveTab('#/')).toBe('home')
    })

    it('maps all main tab paths', () => {
      expect(getActiveTab('/plan')).toBe('plan')
      expect(getActiveTab('/assistant')).toBe('assistant')
      expect(getActiveTab('/health')).toBe('health')
      expect(getActiveTab('/stats')).toBe('stats')
      expect(getActiveTab('/library')).toBe('library')
    })

    it('returns null for secondary routes', () => {
      expect(getActiveTab('/workout')).toBeNull()
      expect(getActiveTab('/settings')).toBeNull()
      expect(getActiveTab('/daily-note')).toBeNull()
    })
  })

  describe('isMainTabRoute', () => {
    it('returns true for main tab routes', () => {
      expect(isMainTabRoute('/home')).toBe(true)
      expect(isMainTabRoute('/plan')).toBe(true)
      expect(isMainTabRoute('/assistant')).toBe(true)
      expect(isMainTabRoute('/health')).toBe(true)
      expect(isMainTabRoute('/stats')).toBe(true)
      expect(isMainTabRoute('/library')).toBe(true)
      expect(isMainTabRoute('/')).toBe(true)
    })

    it('returns false for subroutes and modals', () => {
      expect(isMainTabRoute('/plan/r/123')).toBe(false)
      expect(isMainTabRoute('/workout')).toBe(false)
      expect(isMainTabRoute('/settings/workout')).toBe(false)
      expect(isMainTabRoute('/stats/charts')).toBe(false)
    })
  })

  describe('getAdjacentTab', () => {
    it('moves forward with direction +1', () => {
      expect(getAdjacentTab('home', 1)).toBe('plan')
      expect(getAdjacentTab('plan', 1)).toBe('assistant')
      expect(getAdjacentTab('assistant', 1)).toBe('health')
      expect(getAdjacentTab('health', 1)).toBe('stats')
      expect(getAdjacentTab('stats', 1)).toBe('library')
      expect(getAdjacentTab('library', 1)).toBeNull()
    })

    it('moves backward with direction -1', () => {
      expect(getAdjacentTab('library', -1)).toBe('stats')
      expect(getAdjacentTab('stats', -1)).toBe('health')
      expect(getAdjacentTab('health', -1)).toBe('assistant')
      expect(getAdjacentTab('assistant', -1)).toBe('plan')
      expect(getAdjacentTab('plan', -1)).toBe('home')
      expect(getAdjacentTab('home', -1)).toBeNull()
    })

    it('returns null on invalid direction or invalid tab', () => {
      expect(getAdjacentTab('unknown', 1)).toBeNull()
      expect(getAdjacentTab('home', 0)).toBeNull()
    })
  })

  describe('getSwipeDirection', () => {
    it('detects swipe left as -1', () => {
      expect(getSwipeDirection(-60, 5)).toBe(-1)
    })

    it('detects swipe right as +1', () => {
      expect(getSwipeDirection(60, 5)).toBe(1)
    })

    it('ignores distance under threshold', () => {
      expect(getSwipeDirection(-30, 5)).toBe(0)
      expect(getSwipeDirection(30, 5)).toBe(0)
    })

    it('ignores diagonal/vertical movement', () => {
      expect(getSwipeDirection(-60, 50)).toBe(0)
      expect(getSwipeDirection(60, 60)).toBe(0)
    })
  })

  describe('inEdgeZone', () => {
    it('flags touches within edge margin', () => {
      expect(inEdgeZone(10, 400)).toBe(true)
      expect(inEdgeZone(390, 400)).toBe(true)
      expect(inEdgeZone(200, 400)).toBe(false)
    })
  })

  describe('shouldIgnoreTarget', () => {
    it('ignores elements in tabbar or modals or inputs', () => {
      const div = document.createElement('div')
      expect(shouldIgnoreTarget(div)).toBe(false)

      const tabbar = document.createElement('nav')
      tabbar.id = 'tabbar'
      const child = document.createElement('button')
      tabbar.appendChild(child)
      expect(shouldIgnoreTarget(child)).toBe(true)

      const input = document.createElement('input')
      expect(shouldIgnoreTarget(input)).toBe(true)

      const noSwipe = document.createElement('div')
      noSwipe.setAttribute('data-no-swipe', '')
      const noSwipeChild = document.createElement('span')
      noSwipe.appendChild(noSwipeChild)
      expect(shouldIgnoreTarget(noSwipeChild)).toBe(true)
    })
  })

  describe('installTabSwipe gesture listener', () => {
    let mockNavigate
    let mockRoot

    beforeEach(() => {
      mockNavigate = vi.fn()
      mockRoot = document.createElement('div')
      mockRoot.body = document.createElement('body')
      mockRoot.documentElement = document.createElement('html')
      mockRoot.defaultView = window
      window.innerWidth = 400
    })

    it('navigates to the tab on the left (next in RTL order) on swipe right', () => {
      const cleanup = installTabSwipe({
        root: mockRoot,
        getPath: () => '/home',
        onNavigate: mockNavigate
      })

      const touchStart = new Event('touchstart', { bubbles: true })
      touchStart.touches = [{ identifier: 1, clientX: 200, clientY: 200 }]
      mockRoot.dispatchEvent(touchStart)

      const touchMove = new Event('touchmove', { bubbles: true })
      touchMove.touches = [{ identifier: 1, clientX: 270, clientY: 202 }]
      mockRoot.dispatchEvent(touchMove)

      const touchEnd = new Event('touchend', { bubbles: true })
      touchEnd.changedTouches = [{ identifier: 1, clientX: 270, clientY: 202 }]
      mockRoot.dispatchEvent(touchEnd)

      expect(mockNavigate).toHaveBeenCalledWith('plan')
      cleanup()
    })

    it('navigates to the tab on the right (previous in RTL order) on swipe left', () => {
      const cleanup = installTabSwipe({
        root: mockRoot,
        getPath: () => '/plan',
        onNavigate: mockNavigate
      })

      const touchStart = new Event('touchstart', { bubbles: true })
      touchStart.touches = [{ identifier: 1, clientX: 200, clientY: 200 }]
      mockRoot.dispatchEvent(touchStart)

      const touchMove = new Event('touchmove', { bubbles: true })
      touchMove.touches = [{ identifier: 1, clientX: 130, clientY: 200 }]
      mockRoot.dispatchEvent(touchMove)

      const touchEnd = new Event('touchend', { bubbles: true })
      touchEnd.changedTouches = [{ identifier: 1, clientX: 130, clientY: 200 }]
      mockRoot.dispatchEvent(touchEnd)

      expect(mockNavigate).toHaveBeenCalledWith('home')
      cleanup()
    })

    it('does not navigate when swipe starts in edge zone', () => {
      const cleanup = installTabSwipe({
        root: mockRoot,
        getPath: () => '/home',
        onNavigate: mockNavigate
      })

      const touchStart = new Event('touchstart', { bubbles: true })
      touchStart.touches = [{ identifier: 1, clientX: 10, clientY: 200 }]
      mockRoot.dispatchEvent(touchStart)

      const touchEnd = new Event('touchend', { bubbles: true })
      touchEnd.changedTouches = [{ identifier: 1, clientX: 100, clientY: 200 }]
      mockRoot.dispatchEvent(touchEnd)

      expect(mockNavigate).not.toHaveBeenCalled()
      cleanup()
    })

    it('does not navigate when on non-main route', () => {
      const cleanup = installTabSwipe({
        root: mockRoot,
        getPath: () => '/workout',
        onNavigate: mockNavigate
      })

      const touchStart = new Event('touchstart', { bubbles: true })
      touchStart.touches = [{ identifier: 1, clientX: 200, clientY: 200 }]
      mockRoot.dispatchEvent(touchStart)

      const touchMove = new Event('touchmove', { bubbles: true })
      touchMove.touches = [{ identifier: 1, clientX: 120, clientY: 200 }]
      mockRoot.dispatchEvent(touchMove)

      const touchEnd = new Event('touchend', { bubbles: true })
      touchEnd.changedTouches = [{ identifier: 1, clientX: 120, clientY: 200 }]
      mockRoot.dispatchEvent(touchEnd)

      expect(mockNavigate).not.toHaveBeenCalled()
      cleanup()
    })
  })
})
