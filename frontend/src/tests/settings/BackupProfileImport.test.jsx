// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore, DEF } from '../../store/core/useStore.js'
import { readBackupFile, isBackup } from '../../domains/sync/lib/backup-media.js'

describe('Backup & Profile Import Auto-Hydration', () => {
  beforeEach(() => {
    localStorage.clear()
    useStore.setState({
      S: JSON.parse(JSON.stringify(DEF)),
      user: { id: 'usr_guest', name: 'Guest' },
      ready: true,
    })
  })

  it('isBackup recognizes full state, profile-wrapped state, and raw profile payloads', () => {
    expect(isBackup({ workouts: [], routines: [] })).toBe(true)
    expect(isBackup({ profile: { fullName: 'شایان' } })).toBe(true)
    expect(isBackup({ fullName: 'شایان', heightCm: 180, weightKg: 80 })).toBe(true)
    expect(isBackup({ state: { profile: { fullName: 'علی' } } })).toBe(true)
    expect(isBackup({ unknownData: 123 })).toBe(false)
  })

  it('readBackupFile accepts and wraps a raw profile JSON file', async () => {
    const rawProfile = {
      fullName: 'شایان اصفهانی‌زاده',
      heightCm: 182,
      weightKg: 78,
      specialty: 'athlete',
      sports: ['بدنسازی', 'شنا'],
      goal: 'hypertrophy',
    }
    const file = new File([JSON.stringify(rawProfile)], 'my-profile.json', { type: 'application/json' })
    const result = await readBackupFile(file)

    expect(result.state).toBeDefined()
    expect(result.state.profile).toBeDefined()
    expect(result.state.profile.fullName).toBe('شایان اصفهانی‌زاده')
    expect(Array.isArray(result.state.workouts)).toBe(true)
    expect(Array.isArray(result.state.routines)).toBe(true)
  })

  it('importBackup automatically hydrates profile, completes onboarding, and dismisses trial', () => {
    const backupState = {
      workouts: [{ id: 'w1', name: 'تمرین سینه', entries: [] }],
      routines: [{ id: 'r1', name: 'برنامه A' }],
      bodyweight: [
        { d: '2026-10-20', w: 81.2 },
        { d: '2026-10-25', w: 80.5 },
      ],
      profile: {
        fullName: 'آرش حسینی',
        heightCm: 178,
        // weightKg omitted intentionally to test fallback to bodyweight
      },
    }

    useStore.getState().importBackup(backupState)

    const state = useStore.getState().S
    const user = useStore.getState().user

    // Onboarding must be marked as done
    expect(state.profile.onboardingDone).toBe(true)
    expect(state.profile.onboardingSkipped).toBe(false)
    expect(typeof state.profile.onboardingCompletedAt).toBe('number')

    // Profile fields must be properly populated and derived
    expect(state.profile.fullName).toBe('آرش حسینی')
    expect(state.profile.firstName).toBe('آرش')
    expect(state.profile.lastName).toBe('حسینی')
    expect(state.profile.heightCm).toBe(178)
    expect(state.profile.weightKg).toBe(80.5) // latest weight from bodyweight log
    expect(state.profile.sports).toEqual(['بدنسازی'])
    expect(state.profile.specialty).toBe('athlete')

    // Trial program should be marked as adopted and dismissed so it never obstructs TodayView
    expect(state.trialPlanAdopted).toBe(true)
    expect(state.trialPlanDismissed).toBe(true)

    // User identity should be updated from imported profile
    expect(user.name).toBe('آرش حسینی')
    expect(localStorage.getItem('gym_owner_name')).toBe('آرش حسینی')
  })

  it('importing state without existing profile marks onboarding complete if workouts exist', () => {
    const legacyBackup = {
      workouts: [{ id: 'w1', name: 'جلسه ۱', entries: [] }],
      routines: [{ id: 'r1', name: 'روتین ۱' }],
      bodyweight: [{ d: '2026-10-22', w: 74 }],
    }

    useStore.getState().importBackup(legacyBackup)

    const state = useStore.getState().S
    expect(state.profile.onboardingDone).toBe(true)
    expect(state.profile.weightKg).toBe(74)
    expect(state.trialPlanAdopted).toBe(true)
    expect(state.trialPlanDismissed).toBe(true)
  })
})
