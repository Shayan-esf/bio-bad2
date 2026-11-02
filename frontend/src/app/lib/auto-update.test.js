// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { triggerAutoReload, fetchRemoteVersion, checkAndApplyWebUpdate } from './auto-update.js'

describe('auto-update', () => {
  let originalLocation
  let originalFetch
  let originalSessionStorage

  beforeEach(() => {
    originalFetch = globalThis.fetch
    originalLocation = window.location
    delete window.location
    window.location = { reload: vi.fn() }
    sessionStorage.clear()
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
    window.location = originalLocation
    sessionStorage.clear()
    vi.restoreAllMocks()
  })

  describe('triggerAutoReload', () => {
    it('reloads the page when called', () => {
      const ok = triggerAutoReload('test-reason')
      expect(ok).toBe(true)
      expect(window.location.reload).toHaveBeenCalledOnce()
    })

    it('throttles rapid reload calls within interval', () => {
      const first = triggerAutoReload('first')
      const second = triggerAutoReload('second')
      expect(first).toBe(true)
      expect(second).toBe(false)
      expect(window.location.reload).toHaveBeenCalledOnce()
    })
  })

  describe('fetchRemoteVersion', () => {
    it('returns json payload on successful fetch', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ version: '1.5.0', hash: 'abc123' }),
      })

      const data = await fetchRemoteVersion()
      expect(data).toEqual({ version: '1.5.0', hash: 'abc123' })
    })

    it('returns null when fetch fails', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'))
      const data = await fetchRemoteVersion()
      expect(data).toBeNull()
    })
  })

  describe('checkAndApplyWebUpdate', () => {
    it('triggers reload when remote version differs from __APP_VERSION__', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ version: '99.9.9', hash: 'new-hash' }),
      })

      const reloaded = await checkAndApplyWebUpdate()
      expect(reloaded).toBe(true)
      expect(window.location.reload).toHaveBeenCalled()
    })

    it('does not reload when remote version matches current', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ version: __APP_VERSION__, hash: 'same' }),
      })

      const reloaded = await checkAndApplyWebUpdate()
      expect(reloaded).toBe(false)
      expect(window.location.reload).not.toHaveBeenCalled()
    })
  })
})
