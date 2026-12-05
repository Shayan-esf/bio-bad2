// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  getCourseProgressSummary,
  useCourseBookmarks,
  useCourseProgress,
} from '../../../domains/video-courses/hooks/useCourseProgress.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const SESSIONS = [
  { id: 'vs_1', title: 'جلسه اول', videoUrl: 'https://cdn.example.com/1.mp4', locked: false },
  { id: 'vs_2', title: 'جلسه دوم', videoUrl: 'https://cdn.example.com/2.mp4', locked: false },
  { id: 'vs_3', title: 'جلسه سوم', videoUrl: 'https://cdn.example.com/3.mp4', locked: false },
]

describe('useCourseProgress & useCourseBookmarks', () => {
  let host, root
  beforeEach(() => {
    window.localStorage.clear()
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })
  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('tracks completed sessions, resume position, notes, and next session', async () => {
    let latest
    function Harness() {
      latest = useCourseProgress('vc_1', SESSIONS)
      return null
    }
    await act(async () => { root.render(<Harness />) })

    expect(latest.completedCount).toBe(0)
    expect(latest.percent).toBe(0)
    expect(latest.nextSession?.id).toBe('vs_1')

    await act(async () => {
      latest.markCompleted('vs_1')
      latest.setLastSession('vs_2')
      latest.savePosition('vs_2', 42)
      latest.saveNote('vs_2', 'آرنج‌ها را نزدیک بدن نگه دار')
    })

    expect(latest.completedCount).toBe(1)
    expect(latest.percent).toBe(33)
    expect(latest.nextSession?.id).toBe('vs_2')
    expect(latest.positions.vs_2).toBe(42)
    expect(latest.notes.vs_2).toBe('آرنج‌ها را نزدیک بدن نگه دار')

    const summary = getCourseProgressSummary('vc_1', 3)
    expect(summary).toEqual({ completedCount: 1, percent: 33, lastSessionId: 'vs_2' })
  })

  it('toggles course bookmarks in localStorage', async () => {
    let latest
    function Harness() {
      latest = useCourseBookmarks()
      return null
    }
    await act(async () => { root.render(<Harness />) })

    expect(latest.isBookmarked('vc_1')).toBe(false)
    await act(async () => { latest.toggleBookmark('vc_1') })
    expect(latest.isBookmarked('vc_1')).toBe(true)
    await act(async () => { latest.toggleBookmark('vc_1') })
    expect(latest.isBookmarked('vc_1')).toBe(false)
  })
})
