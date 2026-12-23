// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import ExerciseArtFallback, { loadArtFallback, resetArtFallbackCache } from './ExerciseArtFallback.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('ExerciseArtFallback (W02)', () => {
  const origFetch = globalThis.fetch
  let host, root

  beforeEach(() => {
    resetArtFallbackCache()
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
    globalThis.fetch = origFetch
    vi.restoreAllMocks()
  })

  it('does not permanently cache empty map on network error and recovers after online event', async () => {
    let calls = 0
    globalThis.fetch = vi.fn(async () => {
      calls++
      if (calls === 1) throw new Error('Network offline')
      return {
        ok: true,
        json: async () => ({ art: { squat: ['M10 10 L90 90'] } }),
      }
    })

    // First attempt fails transiently
    const first = await loadArtFallback({ now: () => 1000 })
    expect(first.ok).toBe(false)

    // Throttled during backoff window
    const throttled = await loadArtFallback({ now: () => 1500 })
    expect(throttled.throttled).toBe(true)
    expect(calls).toBe(1)

    // Network comes back online -> resets backoff and succeeds without reload
    window.dispatchEvent(new Event('online'))
    const recovered = await loadArtFallback({ now: () => 1600 })
    expect(recovered.ok).toBe(true)
    expect(recovered.map.squat).toEqual(['M10 10 L90 90'])
    expect(calls).toBe(2)
  })

  it('deduplicates concurrent fetches into a single request', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ art: { bench: ['M0 0 L10 10'] } }),
    }))

    const [a, b, c] = await Promise.all([
      loadArtFallback(),
      loadArtFallback(),
      loadArtFallback(),
    ])
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)
    expect(a.ok && b.ok && c.ok).toBe(true)
  })

  it('clears stale SVG immediately when switching exerciseId rapidly', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ art: { ex1: ['M1 1 L2 2'], ex2: ['M3 3 L4 4'] } }),
    }))

    await act(async () => {
      root.render(<ExerciseArtFallback exerciseId="ex1" label="Ex 1" />)
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(host.querySelector('svg[aria-label="Ex 1"]')).toBeTruthy()

    await act(async () => {
      root.render(<ExerciseArtFallback exerciseId="unknown_ex" label="Unknown" />)
    })
    expect(host.querySelector('svg[aria-label="Ex 1"]')).toBeNull()
  })
})
