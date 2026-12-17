import { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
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
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()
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

  const buildDailyNoteShareCard = () => {
    const num = n => (isFa ? toPersianDigits(String(n)) : String(n))
    return {
      kind: 'daily-note',
      scope: 'daily-note',
      statKey: 'daily-note',
      isFa,
      themeId: 'plasma',
      eyebrow: isFa ? 'یادداشت و حس‌وحال روز' : 'Daily Mood & Notes',
      title: isFa ? 'گزارش آمادگی و ریکاوری روزانه' : 'Daily Readiness & Reflection',
      subtitle: selectedIso,
      hero: {
        label: isFa ? 'روزهای ثبت‌شده' : 'Days logged',
        value: num(historyEntries.length),
        unit: isFa ? 'روز' : 'days',
        caption: energy != null
          ? (isFa ? `انرژی این روز: ${num(energy)} از ۵` : `Energy: ${energy}/5`)
          : (isFa ? 'پایش پیوسته انرژی و ریکاوری' : 'Consistent readiness tracking'),
        trend: historyEntries.length > 0 ? 'up' : 'flat',
      },
      metrics: [
        { label: isFa ? 'انرژی' : 'Energy', value: energy != null ? `${num(energy)}/۵` : '—', sub: isFa ? 'امتیاز' : 'score', tone: 'accent' },
        { label: isFa ? 'گرفتگی عضلانی' : 'Soreness', value: num(soreness.length), sub: isFa ? 'ناحیه' : 'areas', tone: soreness.length > 2 ? 'warn' : 'success' },
        { label: isFa ? 'تگ‌های روز' : 'Context', value: num(contextTags.length), sub: isFa ? 'مورد' : 'tags', tone: 'info' },
      ],
      quote: text.trim() || (isFa ? 'ثبت روزانه حس‌وحال و انرژی، الگوی واقعی ریکاوری بدن را آشکار می‌کند.' : 'Logging daily energy and recovery reveals what makes you perform best.'),
      hashtags: isFa ? ['#یادداشت_روزانه', '#ریکاوری', '#بیوپاد'] : ['#DailyJournal', '#BioPad'],
    }
  }

  return (
    <div className="narrow pb-28 relative isolate min-h-screen">
      {/* 1. Header with unified PageHeader */}
      <PageHeader
        title={isFa ? 'یادداشت روزانه' : t('Daily Mood & Notes')}
        subtitle={isFa ? 'انرژی و کیفیت روزانه' : t('Daily energy & feel')}
        icon="note"
        iconColor="blue"
        heroImage="hero-daily-note.webp"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای ثبت حس‌وحال و ریکاوری روزانه' : 'Daily notes & recovery guide'}
        onShare={() => share.open(buildDailyNoteShareCard())}
        shareTitle={isFa ? 'اشتراک‌گذاری گزارش روزانه' : 'Share daily note card'}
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

      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon="note"
        tone="blue"
        category={isFa ? 'پایش ذهنی و ریکاوری' : 'Readiness & Reflection'}
        title={isFa ? 'راهنمای یادداشت روزانه و ریکاوری' : 'Daily Mood & Notes Guide'}
        bannerTitle={isFa ? 'چرا ثبت ۳۰ ثانیه‌ای روزانه ارزشمند است؟' : 'Why a 30-second daily check-in works:'}
        bannerText={isFa
          ? 'امتیاز انرژی، کیفیت تمرین و نواحی گرفتگی عضلانی در کنار داده‌های خواب و تمرین، نشان می‌دهند کدام عادت‌ها عملکرد شما را بالا می‌برند.'
          : 'Logging energy, session feel, and muscle soreness alongside sleep and training uncovers what drives your best days.'}
        pillars={isFa ? [
          {
            tone: 'blue',
            icon: 'bolt',
            tag: 'آمادگی تمرین',
            title: '۱. همبستگی انرژی و کیفیت جلسه',
            desc: 'وقتی چند روز پیاپی انرژی پایین یا گرفتگی بالا ثبت می‌کنید، نشانه نیاز به خواب بیشتر، تغذیه بهتر یا یک جلسه سبک‌تر است.',
            chips: ['تشخیص خستگی زودهنگام', 'تنظیم شدت تمرین'],
          },
          {
            tone: 'purple',
            icon: 'note',
            tag: 'بازتاب شخصی',
            title: '۲. ثبت عوامل محیطی و یادداشت کوتاه',
            desc: 'ثبت استرس، سفر، کیفیت خواب یا تغذیه کمک می‌کند نوسان‌های تمرینی را دقیق‌تر تحلیل کنید.',
            chips: ['تگ‌های روزانه', 'تاریخچه قابل مرور'],
          },
        ] : [
          {
            tone: 'blue',
            icon: 'bolt',
            tag: 'Readiness',
            title: '1. Spot Fatigue Trends Early',
            desc: 'Consecutive days of low energy or high soreness signal when to prioritize sleep, nutrition, or a lighter session.',
            chips: ['Fatigue signals', 'Load adjustment'],
          },
          {
            tone: 'purple',
            icon: 'note',
            tag: 'Context',
            title: '2. Capture Life Context',
            desc: 'Tagging stress, travel, or sleep quality helps explain performance fluctuations over time.',
            chips: ['Context tags', 'Searchable history'],
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
