import { useState, useMemo, useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  calculateCyclePhase,
  loadWomensLocalState,
  saveWomensLocalState,
  loadWomensModulesConfig,
  saveWomensModulesConfig
} from '../../lib/womens/womens-model.js'

/**
 * useWomensHealthState
 * Manages full physiological cycle state, user modules configuration,
 * pregnancy settings & tags, local storage sync, modal controls, and symptom logging.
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
  const [editingLog, setEditingLog] = useState(null)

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
      attempts: conceptionAttempts,
      protection: protectionMethod,
      prep: lutealPrepState,
      pmsIntensity,
      dayLoad: activeLoad
    })
  }, [today, cycleLength, periodLength, mode, pregnancyWeek, dueDate, pregnancyTags, currentFlow, selectedSymptoms, takenSupplements, logs, conceptionAttempts, protectionMethod, lutealPrepState, pmsIntensity, activeLoad])

  const selectedPhase = useMemo(
    () => calculateCyclePhase(selectedDay, cycleLength),
    [selectedDay, cycleLength]
  )

  const handleSaveModules = (newConfig, newSettings) => {
    if (newConfig) {
      setModulesConfig(newConfig)
      saveWomensModulesConfig(newConfig)
    }
    if (newSettings) {
      if (newSettings.cycleLength) setCycleLength(newSettings.cycleLength)
      if (newSettings.periodLength) setPeriodLength(newSettings.periodLength)
      if (newSettings.mode) setMode(newSettings.mode)
      if (newSettings.pregnancyWeek) setPregnancyWeek(newSettings.pregnancyWeek)
      if (newSettings.dueDate) setDueDate(newSettings.dueDate)
    }
    toast(isFa ? 'تنظیمات و ماژول‌ها ذخیره شدند.' : 'Settings updated.')
  }

  const handleStartPeriodToday = () => {
    setToday(1)
    setSelectedDay(1)
    setCurrentFlow('medium')
    toast(isFa ? 'امروز به‌عنوان روز اول چرخه ثبت شد.' : 'Today set as Day 1.')
  }

  const handleToggleSymptom = (id) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleToggleSupplement = (id) => {
    setTakenSupplements((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleTogglePregnancyTag = (id) => {
    setPregnancyTags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleUpdateDueDate = ({ week: newWeek, dueDate: newDueDate }) => {
    if (newWeek != null) setPregnancyWeek(newWeek)
    if (newDueDate != null) setDueDate(newDueDate)
    toast(isFa ? 'اطلاعات بارداری به‌روزرسانی شد.' : 'Pregnancy parameters updated.')
  }

  const handleSaveSymptomLog = (logItem) => {
    setLogs((prev) => {
      const idx = prev.findIndex((l) => l.id === logItem.id)
      return idx >= 0 ? prev.map((l, i) => (i === idx ? logItem : l)) : [logItem, ...prev]
    })
    toast(isFa ? 'گزارش با موفقیت ثبت شد.' : 'Log saved.')
  }

  const handleToggleAttempt = (dayNumber) => {
    setConceptionAttempts((p) =>
      p.includes(dayNumber) ? p.filter((x) => x !== dayNumber) : [...p, dayNumber]
    )
  }

  const handleToggleLutealPrep = (id) => {
    setLutealPrepState((p) => ({ ...p, [id]: !p[id] }))
  }

  const handleDeleteLog = (id) => {
    setLogs((p) => p.filter((x) => x.id !== id))
  }

  const handleOpenEditLog = (log) => {
    setEditingLog(log)
    setShowSymptomModal(true)
  }

  return {
    isFa,
    today,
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
    toast
  }
}
