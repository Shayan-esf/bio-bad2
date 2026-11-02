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

  it('importBackup with merge mode combines workouts history, routines, and profile without wiping existing sessions', () => {
    useStore.setState({
      S: {
        ...JSON.parse(JSON.stringify(DEF)),
        workouts: [{ id: 'w_existing', d: '2026-10-10', start: 1000, end: 2000, name: 'تمرین پا', entries: [] }],
        routines: [{ id: 'r_existing', name: 'برنامه فعلی' }],
        profile: {
          ...DEF.profile,
          fullName: 'شایان رضایی',
          heightCm: 185,
          injuries: ['knee'],
        },
      },
      user: { id: 'usr_guest', name: 'Guest' },
      ready: true,
    })

    const backupPayload = {
      workouts: [{ id: 'w_imported', d: '2026-10-25', start: 3000, end: 4000, name: 'تمرین سرشانه', entries: [] }],
      routines: [{ id: 'r_imported', name: 'برنامه درون‌ریزی‌شده' }],
      profile: {
        weightKg: 83,
        sports: ['شنا'],
        goal: 'hypertrophy',
      },
      companion: {
        name: 'فندق',
        personality: 'energetic',
      },
    }

    useStore.getState().importBackup(backupPayload, { mergeWith: { mode: 'merge', local: true } })

    const state = useStore.getState().S
    const workoutIds = state.workouts.map(w => w.id)
    const routineIds = state.routines.map(r => r.id)

    // Both previous and imported workouts history must be present
    expect(workoutIds).toContain('w_existing')
    expect(workoutIds).toContain('w_imported')
    expect(state.workouts.length).toBe(2)

    // Both routines must be present
    expect(routineIds).toContain('r_existing')
    expect(routineIds).toContain('r_imported')
    expect(state.routines.length).toBe(2)

    // Profile fields should be merged
    expect(state.profile.fullName).toBe('شایان رضایی')
    expect(state.profile.heightCm).toBe(185)
    expect(state.profile.weightKg).toBe(83)
    expect(state.profile.injuries).toEqual(['knee'])
    expect(state.profile.sports).toEqual(['شنا'])
    expect(state.profile.onboardingDone).toBe(true)

    // Companion state should be synchronized
    const rawComp = localStorage.getItem('biopod_companion_v1')
    expect(rawComp).toBeTruthy()
    expect(JSON.parse(rawComp).name).toBe('فندق')
  })

  it('importBackup with replace mode completely replaces previous workouts history with backup workouts', () => {
    useStore.setState({
      S: {
        ...JSON.parse(JSON.stringify(DEF)),
        workouts: [{ id: 'w_old', d: '2026-10-01', start: 1000, end: 2000, name: 'تمرین سینه قدیمی', entries: [] }],
        routines: [{ id: 'r_old', name: 'برنامه قدیمی' }],
      },
      user: { id: 'usr_guest', name: 'Guest' },
      ready: true,
    })

    const backupPayload = {
      workouts: [{ id: 'w_new', d: '2026-10-28', start: 5000, end: 6000, name: 'تمرین جدید', entries: [] }],
      routines: [{ id: 'r_new', name: 'برنامه جدید' }],
      profile: {
        fullName: 'نوید راد',
        heightCm: 175,
        weightKg: 77,
      },
    }

    useStore.getState().importBackup(backupPayload, { mergeWith: null })

    const state = useStore.getState().S
    const workoutIds = state.workouts.map(w => w.id)

    expect(workoutIds).toEqual(['w_new'])
    expect(state.workouts.length).toBe(1)
    expect(state.profile.fullName).toBe('نوید راد')
    expect(state.profile.onboardingDone).toBe(true)
  })
})
