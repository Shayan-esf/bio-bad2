import { useState, useMemo, useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  calculateCyclePhase,
  loadWomensLocalState,
  saveWomensLocalState,
  loadWomensModulesConfig,
  saveWomensModulesConfig,
  MOCK_COMPANIONS,
  MOCK_FRIENDS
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

/**
 * useWomensHealthState
 * Manages full physiological cycle state, user modules configuration,
 * pregnancy settings & tags, local storage cache, API sync, modal controls, and symptom logging.
 */
export function useWomensHealthState() {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore((s) => s.S)
  const toast = useUI((s) => s.toast)

  const initialLocal = useMemo(() => loadWomensLocalState() || {}, [])
  const [modulesConfig, setModulesConfig] = useState(() => loadWomensModulesConfig())

  const defaultCycleDay = Number(S?.womenHealth?.currentDay) || initialLocal.day || 14
  const defaultCycleLength = Number(S?.womenHealth?.cycleLength) || initialLocal.cycleLength || 28
  const defaultPeriodLength = Number(S?.womenHealth?.periodLength) || initialLocal.periodLength || 5

  const [today, setToday] = useState(defaultCycleDay)
  const [selectedDay, setSelectedDay] = useState(defaultCycleDay)
  const [cycleLength, setCycleLength] = useState(defaultCycleLength)
  const [periodLength, setPeriodLength] = useState(defaultPeriodLength)
  const [mode, setMode] = useState(initialLocal.mode || 'track')
  const [pregnancyWeek, setPregnancyWeek] = useState(initialLocal.pregnancyWeek || 14)
  const [dueDate, setDueDate] = useState(initialLocal.dueDate || '۱۵ آبان ۱۴۰۵')
  const [pregnancyTags, setPregnancyTags] = useState(initialLocal.pregnancyTags || ['light_exercise'])

  const [currentFlow, setCurrentFlow] = useState(initialLocal.flow || 'medium')
  const [selectedSymptoms, setSelectedSymptoms] = useState(initialLocal.symptoms || ['cramps'])
  const [takenSupplements, setTakenSupplements] = useState(initialLocal.supplements || [])
  const [logs, setLogs] = useState(initialLocal.logs || [])
  const [companions, setCompanions] = useState(initialLocal.companions || MOCK_COMPANIONS)
  const [friends, setFriends] = useState(initialLocal.friends || MOCK_FRIENDS)
  const [conceptionAttempts, setConceptionAttempts] = useState(initialLocal.attempts || [12, 14])
  const [protectionMethod, setProtectionMethod] = useState(initialLocal.protection || 'condom')
  const [lutealPrepState, setLutealPrepState] = useState(initialLocal.prep || {})
  const [pmsIntensity, setPmsIntensity] = useState(initialLocal.pmsIntensity || 2)
  const [activeLoad, setActiveLoad] = useState(initialLocal.dayLoad || 'normal')

  const [showShareModal, setShowShareModal] = useState(false)
  const [showModulesModal, setShowModulesModal] = useState(false)
  const [showSymptomModal, setShowSymptomModal] = useState(false)
  const [showTestModal, setShowTestModal] = useState(false)
  const [showAskHelpModal, setShowAskHelpModal] = useState(false)
  const [showPreviewNotice, setShowPreviewNotice] = useState(false)
  const [editingLog, setEditingLog] = useState(null)

  // 1. Hydrate state from backend API on mount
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
          if (doc.pregnancy.dueDate) setDueDate(doc.pregnancy.dueDate)
          if (Array.isArray(doc.pregnancy.tags)) setPregnancyTags(doc.pregnancy.tags)
        }
        if (doc.todayLog) {
          if (doc.todayLog.flow) setCurrentFlow(doc.todayLog.flow)
          if (Array.isArray(doc.todayLog.symptoms)) setSelectedSymptoms(doc.todayLog.symptoms)
          if (doc.todayLog.load) setActiveLoad(doc.todayLog.load)
          if (doc.todayLog.pmsIntensity != null) setPmsIntensity(doc.todayLog.pmsIntensity)
        }
        if (doc.supplements?.taken) setTakenSupplements(doc.supplements.taken)
        if (Array.isArray(doc.logs)) setLogs(doc.logs)
        if (Array.isArray(doc.companions) && doc.companions.length > 0) setCompanions(doc.companions)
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

  // 2. Persist local cache
  useEffect(() => {
    saveWomensLocalState({
      day: today,
      cycleLength,
      periodLength,
      mode,
      pregnancyWeek,
      dueDate,
      pregnancyTags,
      flow: currentFlow,
      symptoms: selectedSymptoms,
      supplements: takenSupplements,
      logs,
      companions,
      friends,
      attempts: conceptionAttempts,
      protection: protectionMethod,
      prep: lutealPrepState,
      pmsIntensity,
      dayLoad: activeLoad
    })
  }, [today, cycleLength, periodLength, mode, pregnancyWeek, dueDate, pregnancyTags, currentFlow, selectedSymptoms, takenSupplements, logs, companions, friends, conceptionAttempts, protectionMethod, lutealPrepState, pmsIntensity, activeLoad])

  const selectedPhase = useMemo(
    () => calculateCyclePhase(selectedDay, cycleLength),
    [selectedDay, cycleLength]
  )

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
    toast(isFa ? 'تنظیمات و ماژول‌ها ذخیره شدند.' : 'Settings updated.')
    if (Object.keys(patch).length > 0) {
      updateWomensData(patch).catch(() => {})
    }
  }

  const handleStartPeriodToday = async () => {
    setToday(1)
    setSelectedDay(1)
    setCurrentFlow('medium')
    toast(isFa ? 'امروز به‌عنوان روز اول چرخه ثبت شد.' : 'Today set as Day 1.')
    try {
      await startPeriodTodayApi()
    } catch {
      // Local state is already updated
    }
  }

  const handleToggleSymptom = (id) => {
    setSelectedSymptoms((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      updateWomensData({ todayLog: { symptoms: next } }).catch(() => {})
      return next
    })
  }

  const handleToggleSupplement = (id) => {
    setTakenSupplements((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      updateWomensData({ supplements: { taken: next } }).catch(() => {})
      return next
    })
  }

  const handleTogglePregnancyTag = (id) => {
    setPregnancyTags((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      updateWomensData({ pregnancy: { tags: next } }).catch(() => {})
      return next
    })
  }

  const handleUpdateDueDate = ({ week: newWeek, dueDate: newDueDate }) => {
    const patch = {}
    if (newWeek != null) {
      setPregnancyWeek(newWeek)
      patch.week = newWeek
    }
    if (newDueDate != null) {
      setDueDate(newDueDate)
      patch.dueDate = newDueDate
    }
    toast(isFa ? 'اطلاعات بارداری به‌روزرسانی شد.' : 'Pregnancy parameters updated.')
    if (Object.keys(patch).length > 0) {
      updateWomensData({ pregnancy: patch }).catch(() => {})
    }
  }

  const handleSaveSymptomLog = async (logItem) => {
    setLogs((prev) => {
      const idx = prev.findIndex((l) => l.id === logItem.id)
      return idx >= 0 ? prev.map((l, i) => (i === idx ? logItem : l)) : [logItem, ...prev]
    })
    toast(isFa ? 'گزارش با موفقیت ثبت شد.' : 'Log saved.')
    try {
      const res = await saveWomensLog(logItem)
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
    setLutealPrepState((p) => ({ ...p, [id]: !p[id] }))
  }

  const handleDeleteLog = async (id) => {
    setLogs((p) => p.filter((x) => x.id !== id))
    toast(isFa ? 'ثبت روز مورد نظر حذف شد.' : 'Log entry removed.')
    try {
      await deleteWomensLog(id)
    } catch {
      // Local state is already updated
    }
  }

  const handleOpenEditLog = (log) => {
    setEditingLog(log)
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
      scopes: ['phase', 'forecast', 'symptoms']
    }
    setCompanions((prev) => [...prev, newComp])
    toast(isFa ? 'لینک دعوت ساخته شد؛ بعد از تأیید او اشتراک فعال می‌شود.' : 'Invite created.')
    try {
      await updateWomensCompanions({ newCompanion: newComp })
    } catch {
      // Local state already updated
    }
  }

  return {
    isFa,
    today,
    setToday,
    selectedDay,
    setSelectedDay,
    cycleLength,
    setCycleLength,
    periodLength,
    setPeriodLength,
    mode,
    setMode,
    pregnancyWeek,
    setPregnancyWeek,
    dueDate,
    setDueDate,
    pregnancyTags,
    currentFlow,
    setCurrentFlow,
    selectedSymptoms,
    takenSupplements,
    logs,
    companions,
    setCompanions,
    friends,
    setFriends,
    conceptionAttempts,
    protectionMethod,
    setProtectionMethod,
    lutealPrepState,
    pmsIntensity,
    setPmsIntensity,
    activeLoad,
    setActiveLoad,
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
    handleTogglePregnancyTag,
    handleUpdateDueDate,
    handleSaveSymptomLog,
    handleToggleAttempt,
    handleToggleLutealPrep,
    handleDeleteLog,
    handleOpenEditLog,
    handleNudgeFriend,
    handleInviteCompanion,
    toast
  }
}
