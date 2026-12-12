// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest'
import {
  PRESENTER_DEMO_USER,
  EMPTY_FIRST_RUN_USER,
  PRESENTER_ESSENTIAL_ADDON_IDS,
  PRESENTER_DISABLED_ADDON_IDS,
  buildPresenterAddonsMap,
  isAdminSurfaceVisible,
} from './presenter.js'
import { buildPresenterState, buildEmptyPresenterState } from './presenterSeed.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { KEY } from '@store/core/state.js'
import { useStore } from '@store/core/useStore.js'

describe('presenter mode', () => {
  beforeEach(() => {
    if (useStore.getState().presenterMode) {
      useStore.getState().exitPresenterMode()
    }
    localStorage.clear()
  })

  it('hides admin surfaces whenever presenterMode is active', () => {
    const adminUser = { id: 'usr_admin', admin: true }
    expect(isAdminSurfaceVisible({ user: adminUser, presenterMode: false, localhost: true })).toBe(true)
    expect(isAdminSurfaceVisible({ user: adminUser, presenterMode: true, localhost: true })).toBe(false)
    expect(isAdminSurfaceVisible({ user: PRESENTER_DEMO_USER, presenterMode: false, localhost: false })).toBe(false)
  })

  it('activates only essential lite add-ons and disables extra add-ons', () => {
    const map = buildPresenterAddonsMap()
    for (const id of PRESENTER_ESSENTIAL_ADDON_IDS) {
      expect(map[id]).toBe('active')
    }
    for (const id of PRESENTER_DISABLED_ADDON_IDS) {
      expect(map[id]).toBe('disabled')
    }
  })

  it('builds a best-case sample state with today routine, Persian meals, hydration, and preserved theme', () => {
    const today = todayISO()
    const dow = new Date().getDay()
    const S = buildPresenterState({ theme: 'dark', themePack: 'biopad-classic', accent: 'sky' })

    expect(S.theme).toBe('dark')
    expect(S.themePack).toBe('biopad-classic')
    expect(S.accent).toBe('sky')
    expect(S.connStatus).toBe(false)
    expect(S.week[dow]?.length).toBeGreaterThan(0)
    expect(S.calories.days[today].breakfast.length).toBeGreaterThan(0)
    expect(S.calories.days[today].lunch.length).toBeGreaterThan(0)
    expect(S.readiness[today]?.recorded).toBe(true)
    expect(S.sleep[today]?.recorded).toBe(true)
    expect(S.addons.calorie_counter).toBe('active')
    expect(S.addons.diet_regimen).toBe('disabled')
    expect(S.addons.solar_lotion).toBe('disabled')
  })

  it('isolates Presenter Mode in memory without overwriting localStorage or losing real user state', () => {
    const realAdmin = { id: 'usr_real', name: 'شایان', admin: true }
    useStore.setState({ user: realAdmin })
    useStore.getState().update(s => {
      s.profile = { ...(s.profile || {}), fullName: 'شایان واقعی' }
    }, false)
    const savedBefore = localStorage.getItem(KEY)

    useStore.getState().enterPresenterMode()
    expect(useStore.getState().presenterMode).toBe(true)
    expect(useStore.getState().user?.admin).toBe(false)
    expect(useStore.getState().user?.name).toBe(PRESENTER_DEMO_USER.name)

    // Mutating inside Presenter Mode must not touch localStorage
    useStore.getState().update(s => { s.theme = 'dark' }, false)
    expect(localStorage.getItem(KEY)).toBe(savedBefore)

    // Exiting restores exact real admin user and real state
    useStore.getState().exitPresenterMode()
    expect(useStore.getState().presenterMode).toBe(false)
    expect(useStore.getState().user?.id).toBe('usr_real')
    expect(useStore.getState().user?.admin).toBe(true)
    expect(useStore.getState().S.profile.fullName).toBe('شایان واقعی')
  })

  it('builds a completely empty first-run state and enters empty presenter mode without leaking real data', () => {
    const emptyS = buildEmptyPresenterState({ theme: 'dark', themePack: 'biopad-classic', accent: 'sky', lang: 'en' })
    expect(emptyS.lang).toBe('fa')
    expect(emptyS.langAuto).toBe(false)
    expect(emptyS.theme).toBe('dark')
    expect(emptyS.workouts).toEqual([])
    expect(emptyS.routines).toEqual([])
    expect(emptyS.week).toEqual({})
    expect(emptyS.bodyweight).toEqual([])
    expect(emptyS.measurements).toEqual([])
    expect(emptyS.queue).toBeNull()
    expect(emptyS.rotation).toBeNull()
    expect(emptyS.scheduleMode).toBeNull()
    expect(emptyS.challengeRuns).toEqual([])
    expect(emptyS.trackedProgram).toBeNull()
    expect(emptyS.guidedProgress).toEqual({})
    expect(emptyS.dietPlan).toBeNull()
    expect(emptyS.gymMembership).toBeNull()
    expect(emptyS.trainer.trainees).toEqual([])
    expect(emptyS.trainer.classes).toEqual([])

    const realAdmin = { id: 'usr_real', name: 'شایان', admin: true }
    useStore.setState({ user: realAdmin, isGhost: true })
    useStore.getState().update(s => {
      s.routines = [{ id: 'r1', name: 'Push', ex: [{ id: '0025' }] }]
      s.workouts = [{ id: 'w1', d: todayISO(), entries: [] }]
      s.queue = { ids: ['r1'] }
      s.lang = 'en'
    }, false)

    useStore.getState().enterPresenterMode('empty')
    const st = useStore.getState()
    expect(st.presenterMode).toBe(true)
    expect(st.presenterModeKind).toBe('empty')
    expect(st.isGhost).toBe(false)
    expect(st.user?.id).toBe(EMPTY_FIRST_RUN_USER.id)
    expect(st.user?.isEmptyFirstRun).toBe(true)
    expect(st.user?.admin).toBe(false)
    expect(st.S.lang).toBe('fa')
    expect(st.S.routines).toEqual([])
    expect(st.S.workouts).toEqual([])
    expect(st.S.queue).toBeNull()

    useStore.getState().exitPresenterMode()
    const restored = useStore.getState()
    expect(restored.presenterMode).toBe(false)
    expect(restored.presenterModeKind).toBeNull()
    expect(restored.isGhost).toBe(true)
    expect(restored.user?.id).toBe('usr_real')
    expect(restored.S.lang).toBe('en')
    expect(restored.S.routines).toHaveLength(1)
    expect(restored.S.workouts).toHaveLength(1)
  })
})
