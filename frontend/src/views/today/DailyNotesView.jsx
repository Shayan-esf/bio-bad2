import { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import {
  dayNoteOf,
  withDayNote,
} from '@domains/workout/lib/day-notes.js'
import {
  DailyNoteDateStrip,
  DailyNoteEnergySection,
  DailyNoteQualitySection,
  DailyNoteSorenessSection,
  DailyNoteContextSection,
  DailyNoteReflectionSection,
  DailyNoteHistorySection,
  DailyNoteInsightsSection,
} from '@domains/today/features/daily-note/index.js'

export default function DailyNotesView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const pushState = useStore(s => s.pushState)
  const toast = useUI(s => s.toast)

  const today = todayISO()
  const [selectedIso, setSelectedIso] = useState(today)

  // Current selected day note
  const note = dayNoteOf(S, selectedIso)
  const isLogged = Boolean(note)

  // Form local state
  const [energy, setEnergy] = useState(note?.energy || null)
  const [quality, setQuality] = useState(note?.quality || null)
  const [soreness, setSoreness] = useState(note?.soreness || [])
  const [sorenessLevel, setSorenessLevel] = useState(note?.sorenessLevel || 'mild')
  const [contextTags, setContextTags] = useState(note?.contextTags || [])
  const [text, setText] = useState(note?.text || '')
  const [isSaving, setIsSaving] = useState(false)
  const debounceRef = useRef(null)

  // Sync state when selected date or note changes
  useEffect(() => {
    setEnergy(note?.energy || null)
    setQuality(note?.quality || null)
    setSoreness(note?.soreness || [])
    setSorenessLevel(note?.sorenessLevel || 'mild')
    setContextTags(note?.contextTags || [])
    setText(note?.text || '')
  }, [note, selectedIso])

  useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
  }, [])

  // Save changes to Zustand store
  const saveToStore = updatedFields => {
    const current = note || {}
    const nextData = {
      ...current,
      ...updatedFields,
    }

    const hasAny =
      nextData.energy ||
      nextData.quality ||
      (nextData.soreness && nextData.soreness.length > 0) ||
      (nextData.contextTags && nextData.contextTags.length > 0) ||
      (nextData.text && nextData.text.trim())

    update(s => {
      s.dayNotes = withDayNote(s.dayNotes, selectedIso, hasAny ? nextData : null)
    })
  }

  // Energy handler
  const handleSelectEnergy = val => {
    const nextVal = energy === val ? null : val
    setEnergy(nextVal)
    saveToStore({ energy: nextVal })
  }

  // Quality handler
  const handleSelectQuality = qId => {
    const nextQ = quality === qId ? null : qId
    setQuality(nextQ)
    saveToStore({ quality: nextQ })
  }

  // Soreness handler
  const handleToggleSoreness = sId => {
    if (sId === 'none') {
      const next = soreness.includes('none') ? [] : ['none']
      setSoreness(next)
      saveToStore({ soreness: next })
      return
    }
    const filtered = soreness.filter(id => id !== 'none')
    const next = filtered.includes(sId)
      ? filtered.filter(id => id !== sId)
      : [...filtered, sId]
    setSoreness(next)
    saveToStore({ soreness: next })
  }

  // Soreness severity handler
  const handleSelectSeverity = lvl => {
    setSorenessLevel(lvl)
    saveToStore({ sorenessLevel: lvl })
  }

  // Context tags handler
  const handleToggleContext = cId => {
    const next = contextTags.includes(cId)
      ? contextTags.filter(id => id !== cId)
      : [...contextTags, cId]
    setContextTags(next)
    saveToStore({ contextTags: next })
  }

  // Text change handler with debounce
  const handleTextChange = val => {
    setText(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      saveToStore({ text: val.trim() })
    }, 400)
  }

  // Explicit Save & Backend Sync Trigger
  const handleExplicitSave = async () => {
    setIsSaving(true)
    try {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      saveToStore({ text: text.trim() })
      if (typeof pushState === 'function') {
        await pushState()
      }
      toast(isFa ? 'یادداشت با موفقیت در سرور همگام شد' : t('Daily note synced with server'))
    } catch {
      toast(isFa ? 'ذخیره در حافظه دستگاه انجام شد' : t('Saved locally'))
    } finally {
      setIsSaving(false)
    }
  }

  // Clear note
  const handleClearNote = async () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setEnergy(null)
    setQuality(null)
    setSoreness([])
    setSorenessLevel('mild')
    setContextTags([])
    setText('')
    update(s => {
      s.dayNotes = withDayNote(s.dayNotes, selectedIso, null)
    })
    if (typeof pushState === 'function') {
      try {
        await pushState()
      } catch {
        toast(t('Note removed locally'))
        return
      }
    }
    toast(isFa ? 'یادداشت این روز حذف شد' : t('Note removed'))
  }

  // Recent logged history across all time
  const historyEntries = useMemo(() => {
    const notesMap = S?.dayNotes || {}
    const entries = Object.keys(notesMap)
      .map(iso => ({
        iso,
        note: dayNoteOf(S, iso),
      }))
      .filter(e => Boolean(e.note))
      .sort((a, b) => (a.iso < b.iso ? 1 : -1))
    return entries
  }, [S?.dayNotes, S])

  return (
    <div className="narrow pb-28">
      {/* 1. Header with unified PageHeader */}
      <PageHeader
        title={isFa ? 'یادداشت و حس‌وحال روز' : t('Daily Mood & Notes')}
        subtitle={isFa ? 'ثبت سطح انرژی، کیفیت تمرین و تحلیل ریکاوری' : t('Track energy, session feel and recovery')}
        icon="note"
        iconColor="blue"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
      />

      {/* 2. Quick Day Navigator Pills */}
      <DailyNoteDateStrip
        S={S}
        selectedIso={selectedIso}
        onSelectIso={setSelectedIso}
      />

      {/* 3. Modular Cards Stack */}
      <DailyNoteInsightsSection
        selectedIso={selectedIso}
        historyEntries={historyEntries}
      />

      <div className="flex flex-col gap-3.5 mb-5">
        {/* Modular Card 1: Energy Level 1 to 5 */}
        <DailyNoteEnergySection
          energy={energy}
          onSelectEnergy={handleSelectEnergy}
        />

        {/* Modular Card 2: Workout Quality / Session Feel */}
        <DailyNoteQualitySection
          quality={quality}
          onSelectQuality={handleSelectQuality}
        />

        {/* Modular Card 3: Muscle Soreness & Severity */}
        <DailyNoteSorenessSection
          soreness={soreness}
          sorenessLevel={sorenessLevel}
          onToggleSoreness={handleToggleSoreness}
          onSelectSeverity={handleSelectSeverity}
        />

        {/* Modular Card 4: Context & Recovery Factors */}
        <DailyNoteContextSection
          contextTags={contextTags}
          onToggleContext={handleToggleContext}
        />

        {/* Modular Card 5: Personal Reflection & Save/Sync CTA */}
        <DailyNoteReflectionSection
          text={text}
          onChangeText={handleTextChange}
          onSave={handleExplicitSave}
          onClear={handleClearNote}
          isLogged={isLogged}
          isSaving={isSaving}
        />
      </div>

      {/* 4. Modular History Log of Previous Entries */}
      <DailyNoteHistorySection
        historyEntries={historyEntries}
        selectedIso={selectedIso}
        onSelectIso={setSelectedIso}
      />
    </div>
  )
}
