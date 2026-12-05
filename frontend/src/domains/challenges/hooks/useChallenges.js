import { useState, useEffect, useMemo, useCallback } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { todayISO, isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FALLBACK_CHALLENGES } from '../lib/challenges-model.js'

function sortActiveChallenges(list, priorityMode = 'coach_first') {
  return [...list].sort((a, b) => {
    if (priorityMode === 'highest_progress') {
      return (b.myProgress?.progressPct || 0) - (a.myProgress?.progressPct || 0)
    }
    if (priorityMode === 'closest_deadline') {
      const aEnd = a.endDate ? new Date(a.endDate).getTime() : Number.MAX_SAFE_INTEGER
      const bEnd = b.endDate ? new Date(b.endDate).getTime() : Number.MAX_SAFE_INTEGER
      return aEnd - bEnd
    }
    const coachDiff = (b.creatorType === 'coach' ? 1 : 0) - (a.creatorType === 'coach' ? 1 : 0)
    if (coachDiff !== 0) return coachDiff
    return (b.myProgress?.progressPct || 0) - (a.myProgress?.progressPct || 0)
  })
}

export function getChallengeMilestones(pct = 0) {
  return [25, 50, 75, 100].map(step => ({
    step,
    reached: pct >= step,
  }))
}

export function useChallenges() {
  const user = useStore(s => s.user)
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [remoteChallenges, setRemoteChallenges] = useState(FALLBACK_CHALLENGES)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const coachId = S?.profile?.dedicatedCoachId || user?.dedicatedCoachId
  const prefs = S?.challengePrefs || {}
  const priorityMode = prefs.homePriority || 'coach_first'
  const autoSyncWorkouts = prefs.autoSyncWorkouts ?? true
  const autoSyncRecords = prefs.autoSyncRecords ?? true
  const today = todayISO()

  // Detect real BioPad logs for today (for transparent auto-sync)
  const hasWorkoutToday = useMemo(
    () => (S?.workouts || []).some(w => w?.d === today),
    [S?.workouts, today]
  )
  const hasWeightToday = useMemo(
    () => (S?.bodyweight || []).some(w => w?.d === today || w?.date === today),
    [S?.bodyweight, today]
  )

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const userId = user?.id || 'guest'
      const query = coachId ? `?userId=${userId}&coachId=${coachId}` : `?userId=${userId}`
      const res = await api(`/api/challenges${query}`)
      if (res?.challenges && Array.isArray(res.challenges)) {
        setRemoteChallenges(res.challenges)
      }
    } catch {
      // keep fallback or existing challenges quietly
    } finally {
      setLoading(false)
    }
  }, [user?.id, coachId])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Merge remote/fallback challenges with user's personal custom challenges + local activity (freeze/checkins/auto-sync)
  const challenges = useMemo(() => {
    const customList = Array.isArray(S?.customChallenges) ? S.customChallenges : []
    const activityMap = S?.challengeActivity || {}
    const combined = [...customList, ...remoteChallenges]

    return combined.map(ch => {
      const act = activityMap[ch.id] || {}
      const checkinDates = Array.isArray(act.checkinDates) ? act.checkinDates : []
      const freezeDates = Array.isArray(act.freezeDates) ? act.freezeDates : []
      const isJoined = ch.isJoined || Boolean(ch.myProgress) || ch.creatorType === 'personal'

      // Determine auto-sync eligibility for today
      const autoSyncedWorkout =
        isJoined &&
        autoSyncWorkouts &&
        hasWorkoutToday &&
        (ch.category === 'streak' || ch.category === 'workout_count')
      const autoSyncedWeight =
        isJoined &&
        autoSyncRecords &&
        hasWeightToday &&
        ch.category === 'weight_loss'
      const autoSyncedToday = autoSyncedWorkout || autoSyncedWeight

      const lastCheckinDate =
        act.lastCheckinDate ||
        ch.myProgress?.lastCheckinDate ||
        (autoSyncedToday ? today : null)

      const mergedProgress = isJoined
        ? {
            ...(ch.myProgress || { currentVal: 0, progressPct: 0, completed: false }),
            lastCheckinDate,
          }
        : null

      return {
        ...ch,
        isJoined,
        myProgress: mergedProgress,
        checkinDates,
        freezeDates,
        freezeUsed: freezeDates.length > 0,
        frozenToday: freezeDates.includes(today),
        autoSyncedToday,
        autoSyncReason: autoSyncedWorkout
          ? 'همگام با تمرین امروز'
          : autoSyncedWeight
            ? 'همگام با ثبت وزن امروز'
            : null,
      }
    })
  }, [
    S?.customChallenges,
    S?.challengeActivity,
    remoteChallenges,
    autoSyncWorkouts,
    autoSyncRecords,
    hasWorkoutToday,
    hasWeightToday,
    today,
  ])

  const recordLocalActivity = useCallback((challengeId, patch) => {
    update?.(draft => {
      if (!draft.challengeActivity) draft.challengeActivity = {}
      const prev = draft.challengeActivity[challengeId] || { checkinDates: [], freezeDates: [] }
      draft.challengeActivity[challengeId] = {
        ...prev,
        ...patch,
      }
    }, false)
  }, [update])

  const joinChallenge = useCallback(async ch => {
    if (!ch?.id) return
    setBusyId(ch.id)
    setRemoteChallenges(prev => prev.map(item => (
      item.id === ch.id
        ? {
            ...item,
            isJoined: true,
            myProgress: item.myProgress || {
              progressPct: 0,
              currentVal: 0,
              lastCheckinDate: null,
              completed: false,
            },
          }
        : item
    )))
    try {
      await api('/api/challenges/join', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: ch.id,
          userId: user?.id || 'guest',
          userName: user?.name || 'ورزشکار بیوپاد',
        }),
      })
      await refresh()
    } catch {
      // optimistic state retained
    } finally {
      setBusyId(null)
      toast?.(`به چالش «${ch.title}» پیوستید`)
    }
  }, [user?.id, user?.name, refresh, toast])

  const quickCheckin = useCallback(async (ch, val = 1, note = '') => {
    if (!ch?.id) return
    setBusyId(ch.id)
    const prevVal = Number(ch.myProgress?.currentVal || 0)
    const nextVal = ch.category === 'weight_loss' ? val : prevVal + val
    const target = Math.max(1, Number(ch.targetValue || 1))
    const nextPct = Math.min(100, Math.round((nextVal / target) * 100))

    // Record date in local activity for 14-day heatmap
    const existingDates = Array.isArray(ch.checkinDates) ? ch.checkinDates : []
    const nextDates = existingDates.includes(today) ? existingDates : [...existingDates, today]
    recordLocalActivity(ch.id, {
      checkinDates: nextDates,
      lastCheckinDate: today,
    })

    if (ch.creatorType === 'personal') {
      update?.(draft => {
        draft.customChallenges = (draft.customChallenges || []).map(item =>
          item.id === ch.id
            ? {
                ...item,
                myProgress: {
                  ...(item.myProgress || {}),
                  currentVal: nextVal,
                  progressPct: nextPct,
                  lastCheckinDate: today,
                  completed: nextPct >= 100,
                },
              }
            : item
        )
      }, false)
      setBusyId(null)
      toast?.(`پیشرفت چالش شخصی ثبت شد (${toPersianDigits(nextPct)}٪)`)
      return
    }

    setRemoteChallenges(prev => prev.map(item => (
      item.id === ch.id
        ? {
            ...item,
            isJoined: true,
            myProgress: {
              ...(item.myProgress || {}),
              currentVal: nextVal,
              progressPct: nextPct,
              lastCheckinDate: today,
              completed: nextPct >= 100,
            },
          }
        : item
    )))

    try {
      await api('/api/challenges/log', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: ch.id,
          userId: user?.id || 'guest',
          userName: user?.name || 'ورزشکار بیوپاد',
          val,
          note,
          mode: ch.category === 'weight_loss' ? 'set' : 'increment',
        }),
      })
      await refresh()
    } catch {
      // keep optimistic update
    } finally {
      setBusyId(null)
      toast?.(`پیشرفت چالش ثبت شد (${toPersianDigits(nextPct)}٪)`)
    }
  }, [user?.id, user?.name, today, refresh, toast, update, recordLocalActivity])

  const createCustomChallenge = useCallback(({
    title,
    category = 'streak',
    targetValue = 14,
    targetUnit = 'روز',
    durationDays = 14,
    description = '',
  }) => {
    const endDate = new Date(Date.now() + Number(durationDays || 14) * 86400000).toISOString()
    const newChallenge = {
      id: `personal_${Date.now()}`,
      title: title.trim(),
      description: description.trim() || `چالش شخصی ${toPersianDigits(durationDays)} روزه با هدف ${toPersianDigits(targetValue)} ${targetUnit}`,
      category,
      creatorType: 'personal',
      targetValue: Math.max(1, Number(targetValue) || 14),
      targetUnit: targetUnit || 'روز',
      durationDays: Math.max(3, Number(durationDays) || 14),
      endDate,
      rewardPoints: 150,
      badgeTitle: 'قهرمان تعهد شخصی',
      isPublic: false,
      isJoined: true,
      myProgress: {
        progressPct: 0,
        currentVal: 0,
        lastCheckinDate: null,
        completed: false,
      },
      participants: [{ userName: 'شما', currentVal: 0, progressPct: 0 }],
    }

    update?.(draft => {
      const prev = Array.isArray(draft.customChallenges) ? draft.customChallenges : []
      draft.customChallenges = [newChallenge, ...prev]
    }, false)

    toast?.(`چالش شخصی «${newChallenge.title}» ساخته شد`)
    return newChallenge
  }, [update, toast])

  const deleteCustomChallenge = useCallback(challengeId => {
    update?.(draft => {
      draft.customChallenges = (draft.customChallenges || []).filter(c => c.id !== challengeId)
    }, false)
    toast?.('چالش شخصی حذف شد')
  }, [update, toast])

  const useStreakFreeze = useCallback(ch => {
    if (!ch?.id) return
    if (ch.freezeUsed) {
      toast?.('سهمیه استراحت مجاز این چالش قبلاً استفاده شده است')
      return
    }
    const existing = Array.isArray(ch.freezeDates) ? ch.freezeDates : []
    recordLocalActivity(ch.id, {
      freezeDates: [...existing, today],
    })
    toast?.('استراحت مجاز امروز فعال شد؛ استریک شما حفظ می‌ماند')
  }, [today, recordLocalActivity, toast])

  const inviteFriend = useCallback(async ch => {
    if (!ch) return
    const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://biopod.app'}/challenges?invite=${encodeURIComponent(ch.id)}`
    const shareText = `بیا با هم در چالش «${ch.title}» (هدف: ${toPersianDigits(ch.targetValue)} ${ch.targetUnit}) در بیوپاد رقابت کنیم!\n${shareUrl}`

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: ch.title, text: shareText, url: shareUrl })
        return
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText)
        toast?.('لینک دعوت هم‌تمرینی کپی شد')
        return
      }
    } catch {
      // user cancelled or clipboard unavailable
    }
    toast?.('متن دعوت هم‌تمرینی آماده ارسال است')
  }, [toast])

  // Build 14-day check-in heatmap across all active challenges
  const heatmapDays = useMemo(() => {
    const activityMap = S?.challengeActivity || {}
    const allCheckins = new Set()
    const allFreezes = new Set()

    for (const ch of challenges) {
      if (ch.myProgress?.lastCheckinDate) allCheckins.add(ch.myProgress.lastCheckinDate)
      for (const d of ch.checkinDates || []) allCheckins.add(d)
      for (const d of ch.freezeDates || []) allFreezes.add(d)
    }
    Object.values(activityMap).forEach(act => {
      for (const d of act?.checkinDates || []) allCheckins.add(d)
      for (const d of act?.freezeDates || []) allFreezes.add(d)
    })
    if (autoSyncWorkouts) {
      for (const w of S?.workouts || []) {
        if (w?.d) allCheckins.add(w.d)
      }
    }

    const days = []
    const base = new Date(today + 'T12:00:00')
    for (let i = 13; i >= 0; i--) {
      const d = new Date(base)
      d.setDate(base.getDate() - i)
      const iso = isoOf(d)
      const status = allCheckins.has(iso)
        ? 'done'
        : allFreezes.has(iso)
          ? 'freeze'
          : 'empty'
      days.push({
        iso,
        dayShort: d.toLocaleDateString('fa-IR', { weekday: 'narrow' }),
        dayNum: toPersianDigits(d.toLocaleDateString('fa-IR', { day: 'numeric' })),
        status,
        isToday: iso === today,
      })
    }
    return days
  }, [S?.challengeActivity, S?.workouts, challenges, autoSyncWorkouts, today])

  const derived = useMemo(() => {
    const joinedAll = challenges.filter(c => c.isJoined || Boolean(c.myProgress))
    const joinedActive = sortActiveChallenges(
      joinedAll.filter(c => !c.myProgress?.completed),
      priorityMode
    )
    const completedList = joinedAll.filter(c => Boolean(c.myProgress?.completed))
    const discoverList = challenges.filter(c => !c.isJoined && !c.myProgress)
    const coachCount = challenges.filter(c => c.creatorType === 'coach').length

    const checkedInTodayCount = joinedActive.filter(
      c => c.myProgress?.lastCheckinDate === today || c.frozenToday
    ).length

    const overallPct = joinedActive.length > 0
      ? Math.round(
          joinedActive.reduce((sum, c) => sum + Number(c.myProgress?.progressPct || 0), 0) /
            joinedActive.length
        )
      : 0

    const earnedPoints = completedList.reduce(
      (sum, c) => sum + Number(c.rewardPoints || 0),
      0
    )

    return {
      joinedActive,
      completedList,
      discoverList,
      coachCount,
      checkedInTodayCount,
      overallPct,
      earnedPoints,
    }
  }, [challenges, priorityMode, today])

  return {
    challenges,
    loading,
    busyId,
    today,
    user,
    S,
    heatmapDays,
    hasWorkoutToday,
    refresh,
    joinChallenge,
    quickCheckin,
    createCustomChallenge,
    deleteCustomChallenge,
    useStreakFreeze,
    inviteFriend,
    ...derived,
  }
}
