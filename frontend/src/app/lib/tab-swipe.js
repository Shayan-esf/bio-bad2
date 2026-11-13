import { nav } from './nav.js'
import { vibrate } from './sound.js'

export const TAB_ORDER = ['home', 'plan', 'assistant', 'health', 'stats', 'library']

export const TAB_PATHS = {
  home: '/home',
  plan: '/plan',
  assistant: '/assistant',
  health: '/health',
  stats: '/stats',
  library: '/library'
}

export const EDGE_ZONE = 24
export const MIN_SWIPE_DX = 48
export const MAX_SWIPE_TIME = 650
export const ANGLE_RATIO = 1.5

export function inEdgeZone(x, windowWidth = (typeof window !== 'undefined' ? window.innerWidth : 360), edge = EDGE_ZONE) {
  return x < edge || x > windowWidth - edge
}

export function getActiveTab(pathname) {
  if (!pathname) return 'home'
  const clean = pathname.replace(/^#?\/?/, '').split('?')[0].split('/')[0]
  if (!clean || clean === 'home') return 'home'
  if (clean === 'plan') return 'plan'
  if (clean === 'assistant') return 'assistant'
  if (clean === 'health') return 'health'
  if (clean === 'stats') return 'stats'
  if (clean === 'library') return 'library'
  return null
}

export function isMainTabRoute(pathname) {
  if (!pathname) return true
  const clean = pathname.replace(/^#?\/?/, '').split('?')[0].replace(/\/+$/, '')
  return clean === '' ||
    clean === 'home' ||
    clean === 'plan' ||
    clean === 'assistant' ||
    clean === 'health' ||
    clean === 'stats' ||
    clean === 'library'
}

export function getAdjacentTab(currentTab, direction) {
  if (!direction) return null
  const idx = TAB_ORDER.indexOf(currentTab)
  if (idx === -1) return null
  const nextIdx = idx + direction
  if (nextIdx < 0 || nextIdx >= TAB_ORDER.length) return null
  return TAB_ORDER[nextIdx]
}

export function getSwipeDirection(dx, dy, options = {}) {
  const minDx = options.minDx ?? MIN_SWIPE_DX
  const angleRatio = options.angleRatio ?? ANGLE_RATIO
  const absDx = Math.abs(dx)
  const absDy = Math.abs(dy)

  if (absDx < minDx) return 0
  if (absDx < absDy * angleRatio) return 0

  return dx < 0 ? -1 : 1
}

export function shouldIgnoreTarget(target) {
  if (!target || typeof target.closest !== 'function') return false

  if (target.closest('[data-no-swipe], [data-no-tab-swipe]')) return true
  if (target.closest('#sheet, .sheet-backdrop, .modal, [role="dialog"], [role="menu"]')) return true
  if (target.closest('#tabbar, nav#tabbar, .tabbar-dock-bg')) return true
  if (target.closest('input, textarea, select, [contenteditable="true"]')) return true
  if (target.closest('canvas, svg, .recharts-wrapper, [data-chart]')) return true
  if (target.closest('.chips, .carousel, [data-swipe-row], .swipe-row, .overflow-x-auto, .overflow-x-scroll')) return true

  let el = target
  const win = target.ownerDocument?.defaultView || (typeof window !== 'undefined' ? window : null)
  while (el && el !== el.ownerDocument?.body && el !== el.ownerDocument?.documentElement && el.id !== 'app' && el.id !== 'root') {
    if (el.scrollWidth > el.clientWidth + 4) {
      if (win?.getComputedStyle) {
        try {
          const style = win.getComputedStyle(el)
          const ox = style?.overflowX
          if (ox === 'auto' || ox === 'scroll') return true
        } catch {}
      }
    }
    el = el.parentElement
  }

  return false
}

export function installTabSwipe(options = {}) {
  const root = options.root || (typeof document !== 'undefined' ? document : null)
  if (!root?.addEventListener) return () => {}
  const win = root.defaultView || (typeof window !== 'undefined' ? window : null)
  if (!win) return () => {}

  const getPath = options.getPath || (() => {
    const hash = win.location?.hash || ''
    return hash.replace(/^#/, '').split('?')[0] || '/home'
  })

  const onNavigate = options.onNavigate || ((targetTab) => {
    if (targetTab === 'assistant') {
      nav('/assistant', { state: { fresh: Date.now() } })
    } else {
      nav(TAB_PATHS[targetTab])
    }
    vibrate(10)
  })

  const canSwipe = options.canSwipe || (() => {
    if (root.body?.style?.position === 'fixed') return false
    if (root.body?.classList?.contains('no-tabbar') ||
        root.body?.classList?.contains('hide-tabbar') ||
        root.body?.classList?.contains('chips-dragging')) return false
    return true
  })

  let startX = 0
  let startY = 0
  let startTime = 0
  let tracking = false
  let settledAxis = null
  let touchId = null

  const swallowClick = e => {
    win.removeEventListener('click', swallowClick, true)
    e.stopPropagation()
    e.preventDefault()
  }

  const onTouchStart = e => {
    if (e.touches.length !== 1) {
      tracking = false
      return
    }

    if (!canSwipe()) return

    const path = getPath()
    if (!isMainTabRoute(path)) return

    const touch = e.touches[0]
    if (inEdgeZone(touch.clientX, win.innerWidth)) return
    if (shouldIgnoreTarget(e.target)) return

    startX = touch.clientX
    startY = touch.clientY
    startTime = Date.now()
    tracking = true
    settledAxis = null
    touchId = touch.identifier
  }

  const onTouchMove = e => {
    if (!tracking) return
    const touch = Array.from(e.touches).find(t => t.identifier === touchId)
    if (!touch) return

    const dx = touch.clientX - startX
    const dy = touch.clientY - startY

    if (settledAxis === null) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return
      if (Math.abs(dy) >= Math.abs(dx)) {
        settledAxis = 'y'
        tracking = false
        return
      }
      if (Math.abs(dx) > Math.abs(dy) * ANGLE_RATIO) {
        settledAxis = 'x'
      }
    }
  }

  const onTouchEnd = e => {
    if (!tracking || settledAxis !== 'x') {
      tracking = false
      settledAxis = null
      return
    }

    const touch = Array.from(e.changedTouches).find(t => t.identifier === touchId)
    if (!touch) {
      tracking = false
      settledAxis = null
      return
    }

    const dx = touch.clientX - startX
    const dy = touch.clientY - startY
    const elapsed = Date.now() - startTime

    tracking = false
    settledAxis = null

    if (elapsed > MAX_SWIPE_TIME) return

    const direction = getSwipeDirection(dx, dy)
    if (direction === 0) return

    const path = getPath()
    if (!isMainTabRoute(path)) return

    const currentTab = getActiveTab(path)
    if (!currentTab) return

    const nextTab = getAdjacentTab(currentTab, direction)
    if (!nextTab) return

    win.addEventListener('click', swallowClick, true)
    win.setTimeout(() => win.removeEventListener('click', swallowClick, true), 50)

    onNavigate(nextTab)
  }

  const onTouchCancel = () => {
    tracking = false
    settledAxis = null
  }

  root.addEventListener('touchstart', onTouchStart, { passive: true })
  root.addEventListener('touchmove', onTouchMove, { passive: true })
  root.addEventListener('touchend', onTouchEnd, { passive: true })
  root.addEventListener('touchcancel', onTouchCancel, { passive: true })

  return () => {
    root.removeEventListener('touchstart', onTouchStart)
    root.removeEventListener('touchmove', onTouchMove)
    root.removeEventListener('touchend', onTouchEnd)
    root.removeEventListener('touchcancel', onTouchCancel)
    win.removeEventListener('click', swallowClick, true)
  }
}
