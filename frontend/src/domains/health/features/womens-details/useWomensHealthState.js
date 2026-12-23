import { useState, useMemo, useEffect, useCallback } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import {
  calculateCyclePhase,
  loadWomensLocalState,
  saveWomensLocalState,
  loadWomensModulesConfig,
  saveWomensModulesConfig,
  DEFAULT_CYCLE_LOGS,
  MOCK_COMPANIONS,
  MOCK_FRIENDS,
  cyclePersianDate
} from '../../lib/womens/womens-model.js'
import {
  fetchWomensData,
  updateWomensData,
  saveWomensLog,
  deleteWomensLog,
  startPeriodTodayApi,
  updateWomensCompanions,
  sendWomensNudge
} from '../../platform/womens-api.js'
import { fetchHealthDetailRecords } from '../../platform/health-detail-data.js'
import { useServerWomensAnalytics } from '../../platform/health-analytics-api.js'

const QUICK_SYMPTOM_GROUP = {
  cramps: 'physical',
  headache: 'physical',
  fatigue: 'physical',
  irritable: 'mood'
}

/**
 * useWomensHealthState
 * Manages full physiological cycle state combining Health Connect telemetry
 * (menstruation period start, skin temp, HRV, RHR, sleep) with self-reported logs,
 * local cache synchronization, API sync, modal controls, and pregnancy mode.
 */
export function useWomensHealthState() {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore((s) => s.S)
  const toast = useUI((s) => s.toast)
  const serverAnalytics = useServerWomensAnalytics()

  const initialLocal = useMemo(() => loadWomensLocalState() || {}, [])
  const [modulesConfig, setModulesConfig] = useState(() => loadWomensModulesConfig())

  const defaultCycleDay = Number(initialLocal.day) || Number(S?.womenHealth?.currentDay) || 2
  const defaultCycleLength = Number(initialLocal.cycleLength) || Number(S?.womenHealth?.cycleLength) || 28
  const defaultPeriodLength = Number(initialLocal.periodLength) || Number(S?.womenHealth?.periodLength) || 5

  const [today, setToday] = useState(defaultCycleDay)
  const [selectedDay, setSelectedDay] = useState(defaultCycleDay)
  const [cycleLength, setCycleLength] = useState(defaultCycleLength)
  const [periodLength, setPeriodLength] = useState(defaultPeriodLength)
  const [mode, setMode] = useState(initialLocal.mode || 'track')
  const [pregnancyWeek, setPregnancyWeek] = useState(initialLocal.pregnancyWeek || 22)
  const [pregnancyDay, setPregnancyDay] = useState(initialLocal.pregnancyDay ?? 4)
  const [dueDate, setDueDate] = useState(initialLocal.dueDate || '۲۲ مرداد ۱۴۰۵')
  const [pregnancyTags, setPregnancyTags] = useState(initialLocal.pregnancyTags || ['پرانرژی', 'آفتاب عصرگاهی'])

  const [currentFlow, setCurrentFlow] = useState(initialLocal.flow || 'heavy')
  const [selectedSymptoms, setSelectedSymptoms] = useState(initialLocal.symptoms || ['cramps', 'fatigue'])
  const [takenSupplements, setTakenSupplements] = useState(initialLocal.supplements || [])
  const [doneRelief, setDoneRelief] = useState(initialLocal.doneRelief || [])
  const [logs, setLogs] = useState(() =>
    Array.isArray(initialLocal.logs) && initialLocal.logs.length > 0 ? initialLocal.logs : DEFAULT_CYCLE_LOGS
  )
  const [companions, setCompanions] = useState(() =>
    Array.isArray(initialLocal.companions) && initialLocal.companions.length > 0 ? initialLocal.companions : MOCK_COMPANIONS
  )
  const [friends, setFriends] = useState(() =>
    Array.isArray(initialLocal.friends) && initialLocal.friends.length > 0 ? initialLocal.friends : MOCK_FRIENDS
  )
  const [conceptionAttempts, setConceptionAttempts] = useState(initialLocal.attempts || [13, 15])
  const [protectionMethod, setProtectionMethod] = useState(initialLocal.protection || 'condom')
  const [lutealPrepState, setLutealPrepState] = useState(initialLocal.prep || { painkiller: true })
  const [pmsIntensity, setPmsIntensity] = useState(initialLocal.pmsIntensity ?? null)
  const [activeLoad, setActiveLoad] = useState(initialLocal.dayLoad || null)
  const [healthConnectPeriodStart, setHealthConnectPeriodStart] = useState(initialLocal.periodStartIso || null)
  const [healthConnectSource, setHealthConnectSource] = useState(false)
  const [healthConnectVitals, setHealthConnectVitals] = useState(null)

  const [showShareModal, setShowShareModal] = useState(false)
  const [showModulesModal, setShowModulesModal] = useState(false)
  const [showSymptomModal, setShowSymptomModal] = useState(false)
  const [showTestModal, setShowTestModal] = useState(false)
  const [showAskHelpModal, setShowAskHelpModal] = useState(false)
  const [showPreviewNotice, setShowPreviewNotice] = useState(false)
  const [editingLog, setEditingLog] = useState(null)

  // 1. Hydrate from Health Connect menstruation + physiological sensor records when available
  useEffect(() => {
    let cancelled = false
    async function loadHealthConnectCycle() {
      const todayStr = todayISO()
      try {
        const [mensRes, tempRes, hrRes, hrvRes, sleepRes] = await Promise.allSettled([
          fetchHealthDetailRecords({ date: todayStr, type: 'menstruation', historyDays: 35 }),
          fetchHealthDetailRecords({ date: todayStr, type: 'temperature', historyDays: 28 }),
          fetchHealthDetailRecords({ date: todayStr, type: 'heart_rate', historyDays: 28 }),
          fetchHealthDetailRecords({ date: todayStr, type: 'hrv', historyDays: 28 }),
          fetchHealthDetailRecords({ date: todayStr, type: 'sleep', historyDays: 28 })
        ])
        if (cancelled) return

        const mens = mensRes.status === 'fulfilled' ? mensRes.value : null
        const latest = mens?.records?.at(-1)
        if (latest?.start) {
          const startDate = new Date(`${latest.start}T12:00:00`)
          const nowDate = new Date(`${todayStr}T12:00:00`)
          const diffDays = Math.floor((nowDate.getTime() - startDate.getTime()) / 86400000) + 1
          if (diffDays >= 1 && diffDays <= 40) {
            setHealthConnectPeriodStart(latest.start)
            setHealthConnectSource(true)
            if (!initialLocal.day) {
              const clamped = Math.min(cycleLength, Math.max(1, diffDays))
              setToday(clamped)
              setSelectedDay(clamped)
            }
          }
        }

        const extractLatestNum = (settled, keys) => {
          if (settled.status !== 'fulfilled' || !settled.value?.records?.length) return null
          const rec = settled.value.records.at(-1)
          for (const k of keys) {
            const val = Number(rec?.[k])
            if (Number.isFinite(val)) return val
          }
          return null
        }

        const tempC = extractLatestNum(tempRes, ['celsius', 'value', 'temp'])
        const rhr = extractLatestNum(hrRes, ['restingBpm', 'bpm', 'value'])
        const hrvMs = extractLatestNum(hrvRes, ['rmssd', 'ms', 'value'])
        const sleepMin = extractLatestNum(sleepRes, ['minutes', 'durationMinutes', 'hours', 'value'])

        if (tempC != null || rhr != null || hrvMs != null || sleepMin != null) {
          setHealthConnectVitals({
            tempDelta: tempC != null ? Number((tempC - 36.45).toFixed(2)) : null,
            restingHr: rhr != null ? Math.round(rhr) : null,
            hrv: hrvMs != null ? Math.round(hrvMs) : null,
            sleepHours: sleepMin != null
              ? Number((sleepMin > 24 ? sleepMin / 60 : sleepMin).toFixed(1))
              : null
          })
          setHealthConnectSource(true)
        }
      } catch {
        // Health Connect not available on web or permission not granted
      }
    }
    loadHealthConnectCycle()
    return () => { cancelled = true }
  }, [])

  // 2. Hydrate state from backend API on mount
  useEffect(() => {
    let cancelled = false
    async function loadRemoteState() {
      try {
        const res = await fetchWomensData()
        if (cancelled || !res || !res.ok || !res.data) return
        const doc = res.data
        if (doc.cycle) {
          if (doc.cycle.day != null) {
            setToday(doc.cycle.day)
            setSelectedDay(doc.cycle.day)
          }
          if (doc.cycle.cycleLength != null) setCycleLength(doc.cycle.cycleLength)
          if (doc.cycle.periodLength != null) setPeriodLength(doc.cycle.periodLength)
          if (doc.cycle.mode) setMode(doc.cycle.mode)
        }
        if (doc.pregnancy) {
          if (doc.pregnancy.week != null) setPregnancyWeek(doc.pregnancy.week)
          if (doc.pregnancy.day != null) setPregnancyDay(doc.pregnancy.day)
          if (doc.pregnancy.dueDate) setDueDate(doc.pregnancy.dueDate)
          if (Array.isArray(doc.pregnancy.tags)) setPregnancyTags(doc.pregnancy.tags)
        }
        if (doc.todayLog) {
          if (doc.todayLog.flow) setCurrentFlow(doc.todayLog.flow)
          if (Array.isArray(doc.todayLog.symptoms)) setSelectedSymptoms(doc.todayLog.symptoms)
          if (doc.todayLog.load) setActiveLoad(doc.todayLog.load)
          if (Array.isArray(doc.todayLog.relief)) setDoneRelief(doc.todayLog.relief)
          if (doc.todayLog.prep && typeof doc.todayLog.prep === 'object') {
            if (Array.isArray(doc.todayLog.prep)) {
              setLutealPrepState(Object.fromEntries(doc.todayLog.prep.map((k) => [k, true])))
            } else {
              setLutealPrepState(doc.todayLog.prep)
            }
          }
          if (doc.todayLog.pmsIntensity != null) setPmsIntensity(doc.todayLog.pmsIntensity)
        }
        if (doc.supplements?.taken) setTakenSupplements(doc.supplements.taken)
        if (Array.isArray(doc.logs) && doc.logs.length > 0) {
          setLogs(doc.logs.map((l) => ({ ...l, note: l.note ?? l.notes ?? '' })))
        }
        if (Array.isArray(doc.companions) && doc.companions.length > 0) {
          setCompanions(doc.companions.map((c) => ({
            ...c,
            pending: Boolean(c.pending || c.status === 'pending'),
            scopes: Array.isArray(c.scopes)
              ? c.scopes.map((s) => (s === 'forecast' ? 'prediction' : s))
              : ['phase', 'prediction']
          })))
        }
        if (Array.isArray(doc.friends) && doc.friends.length > 0) setFriends(doc.friends)
        if (doc.conception?.attemptDays) setConceptionAttempts(doc.conception.attemptDays)
        if (doc.protection?.method) setProtectionMethod(doc.protection.method)
        if (doc.modulesConfig) setModulesConfig((prev) => ({ ...prev, ...doc.modulesConfig }))
      } catch (err) {
        console.warn('[womens-state] failed loading remote state:', err.message)
      }
    }
    loadRemoteState()
    return () => { cancelled = true }
  }, [])

  // 3. Persist local cache & broadcast sync event to Health/Today summary cards
  useEffect(() => {
    saveWomensLocalState({
      day: selectedDay,
      today,
      cycleLength,
      periodLength,
      periodStartIso: healthConnectPeriodStart,
      mode,
      pregnancyWeek,
      pregnancyDay,
      dueDate,
      pregnancyTags,
      flow: currentFlow,
      symptoms: selectedSymptoms,
      supplements: takenSupplements,
      doneRelief,
      logs,
      companions,
      friends,
      attempts: conceptionAttempts,
      protection: protectionMethod,
      prep: lutealPrepState,
      pmsIntensity,
      dayLoad: activeLoad
    })
  }, [
    selectedDay, today, cycleLength, periodLength, healthConnectPeriodStart,
    mode, pregnancyWeek, pregnancyDay, dueDate, pregnancyTags,
    currentFlow, selectedSymptoms, takenSupplements, doneRelief,
    logs, companions, friends, conceptionAttempts, protectionMethod,
    lutealPrepState, pmsIntensity, activeLoad
  ])

  // Sync authoritative cycle metrics from backend analytics when available
  useEffect(() => {
    if (!serverAnalytics?.hasData) return
    if (Number.isFinite(serverAnalytics.cycleLength)) setCycleLength(serverAnalytics.cycleLength)
    if (Number.isFinite(serverAnalytics.periodLength)) setPeriodLength(serverAnalytics.periodLength)
    if (Number.isFinite(serverAnalytics.cycleDay) && serverAnalytics.cycleDay >= 1) {
      setToday(prev => {
        setSelectedDay(sel => (sel === prev ? serverAnalytics.cycleDay : sel))
        return serverAnalytics.cycleDay
      })
    }
  }, [serverAnalytics])

  const selectedPhase = useMemo(() => {
    const SERVER_PHASE_MAP = {
      menstrual: 'period',
      follicular: 'follicular',
      ovulatory: 'ovulation',
      luteal: 'luteal',
    }
    if (selectedDay === today && serverAnalytics?.hasData && SERVER_PHASE_MAP[serverAnalytics.phase]) {
      return SERVER_PHASE_MAP[serverAnalytics.phase]
    }
    return calculateCyclePhase(selectedDay, cycleLength)
  }, [selectedDay, today, cycleLength, serverAnalytics])

  const handleSelectDay = useCallback((day) => {
    const clamped = Math.max(1, Math.min(cycleLength, Number(day) || 1))
    setSelectedDay(clamped)
  }, [cycleLength])

  const handleSimulateDay = useCallback((day) => {
    const clamped = Math.max(1, Math.min(cycleLength, Number(day) || 1))
    setSelectedDay(clamped)
    setToday(clamped)
    updateWomensData({ cycle: { day: clamped } }).catch(() => {})
  }, [cycleLength])

  const handleSetMode = useCallback((nextMode) => {
    setMode(nextMode)
    updateWomensData({ cycle: { mode: nextMode } }).catch(() => {})
  }, [])

  const handleSetFlow = useCallback((nextFlow) => {
    setCurrentFlow(nextFlow)
    updateWomensData({ todayLog: { flow: nextFlow } }).catch(() => {})
  }, [])

  const handleSetProtectionMethod = useCallback((nextMethod) => {
    setProtectionMethod(nextMethod)
    updateWomensData({ protection: { method: nextMethod } }).catch(() => {})
  }, [])

  const handleSetPmsIntensity = useCallback((nextIntensity) => {
    setPmsIntensity(nextIntensity)
    updateWomensData({ todayLog: { pmsIntensity: nextIntensity } }).catch(() => {})
  }, [])

  const handleSaveModules = async (newConfig, newSettings) => {
    if (newConfig) {
      setModulesConfig(newConfig)
      saveWomensModulesConfig(newConfig)
    }
    const patch = {}
    if (newConfig) patch.modulesConfig = newConfig

    if (newSettings) {
      if (newSettings.cycleLength) {
        setCycleLength(newSettings.cycleLength)
        patch.cycle = { ...(patch.cycle || {}), cycleLength: newSettings.cycleLength }
      }
      if (newSettings.periodLength) {
        setPeriodLength(newSettings.periodLength)
        patch.cycle = { ...(patch.cycle || {}), periodLength: newSettings.periodLength }
      }
      if (newSettings.mode) {
        setMode(newSettings.mode)
        patch.cycle = { ...(patch.cycle || {}), mode: newSettings.mode }
      }
      if (newSettings.pregnancyWeek) {
        setPregnancyWeek(newSettings.pregnancyWeek)
        patch.pregnancy = { ...(patch.pregnancy || {}), week: newSettings.pregnancyWeek }
      }
      if (newSettings.dueDate) {
        setDueDate(newSettings.dueDate)
        patch.pregnancy = { ...(patch.pregnancy || {}), dueDate: newSettings.dueDate }
      }
    }
    toast(t("Settings updated."))
    if (Object.keys(patch).length > 0) {
      updateWomensData(patch).catch(() => {})
    }
  }

  const handleStartPeriodToday = async () => {
    setToday(1)
    setSelectedDay(1)
    setCurrentFlow('medium')
    setHealthConnectPeriodStart(todayISO())
    toast(t("Today set as Day 1."))
    try {
      await startPeriodTodayApi()
    } catch {
      // Local state is already updated
    }
  }

  // Quick-toggle writes into both selectedSymptoms AND today's log entry (matching Delband CycleStore.quickToggle)
  const handleToggleSymptom = (id) => {
    const groupId = QUICK_SYMPTOM_GROUP[id] || 'physical'
    setSelectedSymptoms((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      updateWomensData({ todayLog: { symptoms: next } }).catch(() => {})
      return next
    })

    setLogs((prev) => {
      const existing = prev.find((l) => l.day === selectedDay)
      const answers = existing?.answers ? JSON.parse(JSON.stringify(existing.answers)) : {}
      const cur = Array.isArray(answers[groupId]) ? [...answers[groupId]] : []
      if (cur.includes(id)) {
        const filtered = cur.filter((x) => x !== id)
        if (filtered.length === 0) delete answers[groupId]
        else answers[groupId] = filtered
      } else {
        answers[groupId] = [...cur.filter((x) => x !== 'none'), id]
      }
      const symptomCount = Object.values(answers).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0)
      if (symptomCount === 0 && !(existing?.note || existing?.notes)) {
        if (existing?.id) deleteWomensLog(existing.id).catch(() => {})
        return existing ? prev.filter((l) => l.id !== existing.id) : prev
      }
      const updated = {
        id: existing?.id || `log_${Date.now()}`,
        date: existing?.date || cyclePersianDate(selectedDay, healthConnectPeriodStart),
        day: selectedDay,
        answers,
        note: existing?.note ?? existing?.notes ?? '',
        symptomCount
      }
      saveWomensLog(updated).catch(() => {})
      return [updated, ...prev.filter((l) => l.day !== selectedDay)]
    })
  }

  const handleToggleSupplement = (id) => {
    setTakenSupplements((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      updateWomensData({ supplements: { taken: next } }).catch(() => {})
      return next
    })
  }

  const handleToggleRelief = (id) => {
    setDoneRelief((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      updateWomensData({ todayLog: { relief: next } }).catch(() => {})
      return next
    })
  }

  const handleSelectLoad = (nextLoad) => {
    const resolved = nextLoad === activeLoad ? null : nextLoad
    setActiveLoad(resolved)
    setDoneRelief([])
    updateWomensData({ todayLog: { load: resolved, relief: [] } }).catch(() => {})
  }

  const handleTogglePregnancyTag = (id) => {
    setPregnancyTags((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      updateWomensData({ pregnancy: { tags: next } }).catch(() => {})
      return next
    })
  }

  const handleUpdateDueDate = ({ week: newWeek, day: newDay, dueDate: newDueDate }) => {
    const patch = {}
    if (newWeek != null) {
      setPregnancyWeek(newWeek)
      patch.week = newWeek
    }
    if (newDay != null) {
      setPregnancyDay(newDay)
      patch.day = newDay
    }
    if (newDueDate != null) {
      setDueDate(newDueDate)
      patch.dueDate = newDueDate
    }
    toast(t("Pregnancy parameters updated."))
    if (Object.keys(patch).length > 0) {
      updateWomensData({ pregnancy: patch }).catch(() => {})
    }
  }

  const handleSaveSymptomLog = async (logItem) => {
    const normalized = {
      ...logItem,
      date: logItem.date && !String(logItem.date).includes('T')
        ? logItem.date
        : cyclePersianDate(logItem.day || selectedDay, healthConnectPeriodStart)
    }
    setLogs((prev) => {
      const rest = prev.filter((l) => l.id !== normalized.id && l.day !== normalized.day)
      return [normalized, ...rest]
    })
    // Keep quick-log pills in sync if saving today's log
    if (normalized.day === selectedDay && normalized.answers) {
      const quickIds = [
        ...(normalized.answers.physical || []),
        ...(normalized.answers.mood || [])
      ].filter((id) => QUICK_SYMPTOM_GROUP[id])
      setSelectedSymptoms(quickIds)
    }
    toast(t("Log saved."))
    try {
      const res = await saveWomensLog(normalized)
      if (res?.ok && res?.data?.logs) {
        setLogs(res.data.logs)
      }
    } catch (err) {
      console.warn('[womens-state] failed syncing log to server:', err.message)
    }
  }

  const handleToggleAttempt = (dayNumber) => {
    setConceptionAttempts((p) => {
      const next = p.includes(dayNumber) ? p.filter((x) => x !== dayNumber) : [...p, dayNumber]
      updateWomensData({ conception: { attemptDays: next } }).catch(() => {})
      return next
    })
  }

  const handleToggleLutealPrep = (id) => {
    setLutealPrepState((p) => {
      const next = { ...p, [id]: !p[id] }
      updateWomensData({ todayLog: { prep: next } }).catch(() => {})
      return next
    })
  }

  const handleDeleteLog = async (id) => {
    setLogs((p) => p.filter((x) => x.id !== id))
    toast(t("Log entry removed."))
    try {
      await deleteWomensLog(id)
    } catch {
      // Local state is already updated
    }
  }

  const handleOpenEditLog = (log) => {
    setEditingLog(log || logs.find((l) => l.day === selectedDay) || null)
    setShowSymptomModal(true)
  }

  const handleNudgeFriend = async (friend, msg) => {
    const targetName = friend?.name || 'همراه'
    const messageText = typeof msg === 'string' ? msg : msg?.text || 'هوایت را دارم'
    toast(isFa ? `پیام «${messageText}» برای «${targetName}» ارسال شد.` : `Nudge sent to ${targetName}.`)
    try {
      await sendWomensNudge({ to: friend?.id || targetName, message: messageText })
    } catch {
      // toast already shown
    }
  }

  const handleInviteCompanion = async () => {
    const newComp = {
      id: `comp_${Date.now()}`,
      name: 'همراه تازه',
      relation: 'دعوت‌شده',
      scopes: ['phase', 'prediction', 'symptoms'],
      pending: true
    }
    setCompanions((prev) => [...prev, newComp])
    toast(t("Invite created."))
    try {
      await updateWomensCompanions({ newCompanion: newComp })
    } catch {
      // Local state already updated
    }
  }

  const handleAskHelp = async (to, msg) => {
    toast(isFa ? `پیام برای «${to}» فرستاده شد: ${msg}` : `Support request sent to ${to}.`)
    try {
      await sendWomensNudge({ to, message: msg })
    } catch {
      // toast already shown
    }
  }

  const handleToggleCompanionScope = async (companionId, scopeId) => {
    const nextList = companions.map((c) => {
      if (c.id !== companionId) return c
      const cur = Array.isArray(c.scopes) ? c.scopes : []
      const nextScopes = cur.includes(scopeId)
        ? cur.filter((s) => s !== scopeId)
        : [...cur, scopeId]
      return { ...c, scopes: nextScopes }
    })
    setCompanions(nextList)
    updateWomensCompanions({ companions: nextList }).catch(() => {})
  }

  const handleRemoveCompanion = async (companion) => {
    if (!companion) return
    const nextList = companions.filter((c) => c.id !== companion.id)
    setCompanions(nextList)
    toast(isFa ? `اشتراک با «${companion.name}» قطع شد.` : `Sharing with ${companion.name} revoked.`)
    updateWomensCompanions({ companions: nextList }).catch(() => {})
  }

  return {
    isFa,
    today,
    setToday,
    selectedDay,
    setSelectedDay: handleSelectDay,
    handleSimulateDay,
    cycleLength,
    setCycleLength,
    periodLength,
    setPeriodLength,
    healthConnectPeriodStart,
    healthConnectSource,
    healthConnectVitals,
    mode,
    setMode: handleSetMode,
    pregnancyWeek,
    setPregnancyWeek,
    pregnancyDay,
    setPregnancyDay,
    dueDate,
    setDueDate,
    pregnancyTags,
    currentFlow,
    setCurrentFlow: handleSetFlow,
    selectedSymptoms,
    takenSupplements,
    doneRelief,
    logs,
    companions,
    setCompanions,
    friends,
    setFriends,
    conceptionAttempts,
    protectionMethod,
    setProtectionMethod: handleSetProtectionMethod,
    lutealPrepState,
    pmsIntensity,
    setPmsIntensity: handleSetPmsIntensity,
    activeLoad,
    setActiveLoad: handleSelectLoad,
    modulesConfig,
    selectedPhase,
    showShareModal,
    setShowShareModal,
    showModulesModal,
    setShowModulesModal,
    showSymptomModal,
    setShowSymptomModal,
    showTestModal,
    setShowTestModal,
    showAskHelpModal,
    setShowAskHelpModal,
    showPreviewNotice,
    setShowPreviewNotice,
    editingLog,
    setEditingLog,
    handleSaveModules,
    handleStartPeriodToday,
    handleToggleSymptom,
    handleToggleSupplement,
    handleToggleRelief,
    handleTogglePregnancyTag,
    handleUpdateDueDate,
    handleSaveSymptomLog,
    handleToggleAttempt,
    handleToggleLutealPrep,
    handleDeleteLog,
    handleOpenEditLog,
    handleNudgeFriend,
    handleAskHelp,
    handleInviteCompanion,
    handleToggleCompanionScope,
    handleRemoveCompanion,
    serverAnalytics,
    toast
  }
}
