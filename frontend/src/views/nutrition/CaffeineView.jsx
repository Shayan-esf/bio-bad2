import { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcCaffeineDaySummary,
  calcCaffeineWeeklyTrend,
  calcCaffeineCleanStreak,
  calcClearanceTime,
  calcCaffeineSleepCorrelation,
  calcTaperStatus,
  getCaffeineDayLog,
  addCaffeineEntry,
  updateCaffeineEntry,
  removeCaffeineEntry,
  toggleConfirmCaffeineDay,
  formatTime24,
} from '@domains/nutrition/lib/caffeine/caffeine.js'
import { resolveCaffeineSettings } from '@domains/nutrition/lib/caffeine/settings.js'
import { withWaterLogged } from '@domains/nutrition/lib/hydration/hydration-model.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CaffeineLogSheet from '@domains/today/features/caffeine/CaffeineLogSheet.jsx'
import AchievementBadgesCard from '@domains/badges/components/AchievementBadgesCard.jsx'
import { evaluateCaffeineBadges } from '@domains/badges/lib/badges-model.js'
import { CaffeineShareDialog, CaffeineInfoDialog } from '@domains/nutrition/index.js'
import CaffeineSectionNav from './caffeine/CaffeineSectionNav.jsx'
import { CaffeineHeroCard } from './caffeine/CaffeineHeroCard.jsx'
import { CaffeineTodayTab } from './caffeine/CaffeineTodayTab.jsx'
import { CaffeineTrendsTab } from './caffeine/CaffeineTrendsTab.jsx'
import { CaffeineSettingsTab } from './caffeine/CaffeineSettingsTab.jsx'

export default function CaffeineView() {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const today = todayISO()
  const [selectedIso, setSelectedIso] = useState(today)
  const [currentYm, setCurrentYm] = useState(today.slice(0, 7))
  const [viewTab, setViewTab] = useState('today') // 'today' | 'trends' | 'settings'

  const [logSheetOpen, setLogSheetOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const caffeineState = S?.caffeine || {}
  const recoveryGoals = S?.goals?.recovery || {}
  const settings = useMemo(
    () => resolveCaffeineSettings(caffeineState.settings, recoveryGoals),
    [caffeineState.settings, recoveryGoals]
  )

  const dayDate = useMemo(() => new Date(selectedIso + 'T12:00:00'), [selectedIso])
  const dayLog = useMemo(() => getCaffeineDayLog(S, selectedIso), [S, selectedIso])
  const daySummary = useMemo(
    () => calcCaffeineDaySummary(caffeineState, selectedIso, new Date(), settings),
    [caffeineState, selectedIso, settings]
  )
  const clearance = useMemo(
    () => calcClearanceTime(dayLog.entries, new Date(), settings.halfLifeHours),
    [dayLog.entries, settings.halfLifeHours]
  )
  const weeklyTrend = useMemo(
    () => calcCaffeineWeeklyTrend(caffeineState, selectedIso, 7),
    [caffeineState, selectedIso]
  )
  const cleanStreak = useMemo(
    () => calcCaffeineCleanStreak(caffeineState, today, settings),
    [caffeineState, today, settings]
  )
  const sleepCorrelation = useMemo(
    () => calcCaffeineSleepCorrelation(caffeineState, S?.sleep, today, 14),
    [caffeineState, S?.sleep, today]
  )
  const taperStatus = useMemo(
    () => calcTaperStatus(caffeineState, selectedIso, settings.dailyGoal || 200),
    [caffeineState, selectedIso, settings.dailyGoal]
  )
  const caffeineBadgeScopes = useMemo(
    () => evaluateCaffeineBadges(S, selectedIso),
    [S, selectedIso]
  )

  const handleSaveEntry = entryData => {
    update(draft => {
      draft.caffeine = addCaffeineEntry(draft.caffeine, selectedIso, entryData)
    }, false)

    toast(
      isFa
        ? `${entryData.name} ثبت شد (+${toPersianDigits(entryData.mg)} mg)`
        : `Logged ${entryData.name} (+${entryData.mg}mg)`
    )
  }

  const handleDeleteEntry = entryId => {
    update(draft => {
      draft.caffeine = removeCaffeineEntry(draft.caffeine, selectedIso, entryId)
    }, false)

    toast(isFa ? 'ثبت کافئین حذف شد' : 'Caffeine entry deleted')
  }

  const handleSaveSettings = nextSettings => {
    update(draft => {
      if (!draft.caffeine) draft.caffeine = {}
      draft.caffeine.settings = nextSettings
    }, false)

    toast(isFa ? 'تنظیمات کافئین ذخیره شد ✦' : 'Caffeine settings saved ✦')
  }

  const handleToggleConfirmDay = () => {
    update(draft => {
      draft.caffeine = toggleConfirmCaffeineDay(draft.caffeine, selectedIso)
    }, false)

    toast(
      dayLog.confirmed
        ? (isFa ? 'تأیید روز لغو شد' : 'Day confirmation undone')
        : (isFa ? 'روز تأیید شد' : 'Day confirmed')
    )
  }

  const handleUpdateEntryReaction = (entryId, reaction) => {
    update(draft => {
      draft.caffeine = updateCaffeineEntry(draft.caffeine, selectedIso, { id: entryId, reaction })
    }, false)
  }

  const handleAddCustomPreset = preset => {
    update(draft => {
      if (!draft.caffeine) draft.caffeine = {}
      const prev = Array.isArray(draft.caffeine.customPresets) ? draft.caffeine.customPresets : []
      draft.caffeine.customPresets = [
        { id: `custom_${Date.now()}`, ...preset },
        ...prev,
      ].slice(0, 8)
    }, false)
    toast(isFa ? `«${preset.name}» به ثبت سریع اضافه شد` : `Saved "${preset.name}"`)
  }

  const handleRemoveCustomPreset = presetId => {
    update(draft => {
      if (!draft.caffeine?.customPresets) return
      draft.caffeine.customPresets = draft.caffeine.customPresets.filter(p => p.id !== presetId)
    }, false)
  }

  const handleStartTaper = () => {
    update(draft => {
      if (!draft.caffeine) draft.caffeine = {}
      draft.caffeine.taperReset = { active: true, startIso: today }
    }, false)
    toast(isFa ? 'پروتکل ریست ۷ روزه کافئین آغاز شد ✦' : '7-day tolerance reset started ✦')
  }

  const handleStopTaper = () => {
    update(draft => {
      if (draft.caffeine) draft.caffeine.taperReset = { active: false, startIso: null }
    }, false)
    toast(isFa ? 'پروتکل ریست متوقف شد' : 'Tolerance reset stopped')
  }

  const handleAddWater = (amountMl = 250) => {
    update(draft => {
      const { hydration, calories } = withWaterLogged(draft, selectedIso, amountMl, 'water')
      draft.hydration = hydration
      if (calories) draft.calories = calories
    }, false)
    toast(
      isFa
        ? `${toPersianDigits(amountMl)} میلی‌لیتر آب در دفتر امروز ثبت شد`
        : `Logged ${amountMl}ml water`
    )
  }

  const cutoffStr = formatTime24(daySummary.cutoffTime, isFa)
  const isWindowOpen = new Date().getTime() < daySummary.cutoffTime.getTime()

  return (
    <div className="narrow px-2 pb-28 select-none relative isolate min-h-screen" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      <PageHeader
        title={isFa ? 'پنجرهٔ کافئین' : 'Caffeine Window'}
        subtitle={isFa ? 'زمان‌بندی کافئین و خواب' : 'Caffeine & sleep cutoff'}
        icon="coffee"
        iconColor="coffee"
        iconSize="lg"
        heroImage="hero-caffeine.webp"
        backTo="/home"
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری خلاصه کافئین' : 'Share caffeine summary'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی کافئین و نیمه‌عمر' : 'Caffeine & half-life science guide'}
        actions={
          viewTab !== 'settings' ? (
            <button
              type="button"
              className="iconbtn"
              onClick={() => setViewTab('settings')}
              aria-label={isFa ? 'تنظیمات پنجره' : 'Settings'}
              title={isFa ? 'تنظیمات پنجره' : 'Settings'}
            >
              <Icon name="gear" />
            </button>
          ) : null
        }
      />

      {/* 1. Adaptive Hero Card — Expanded on Today, Compact on Trends & Settings */}
      <CaffeineHeroCard
        daySummary={daySummary}
        clearance={clearance}
        cutoffStr={cutoffStr}
        isWindowOpen={isWindowOpen}
        selectedIso={selectedIso}
        today={today}
        isFa={isFa}
        compact={viewTab !== 'today'}
        onOpenLog={() => {
          setEditingEntry(null)
          setLogSheetOpen(true)
        }}
        onOpenSettings={() => setViewTab('settings')}
      />

      {/* 2. 3-Tab Segmented Navigation (Today / Trends / Settings) */}
      <CaffeineSectionNav active={viewTab} onSelect={setViewTab} isFa={isFa} />

      {/* 3. Active Tab Content */}
      <div id="caffeine-tab-panel">
        {viewTab === 'today' && (
          <CaffeineTodayTab
            selectedIso={selectedIso}
            setSelectedIso={iso => {
              setSelectedIso(iso)
              setCurrentYm(iso.slice(0, 7))
            }}
            today={today}
            S={S}
            dayLog={dayLog}
            daySummary={daySummary}
            taperStatus={taperStatus}
            isWindowOpen={isWindowOpen}
            cutoffStr={cutoffStr}
            settings={settings}
            dayDate={dayDate}
            isFa={isFa}
            onSaveEntry={handleSaveEntry}
            onToggleConfirmDay={handleToggleConfirmDay}
            onEditEntry={entry => {
              setEditingEntry(entry)
              setLogSheetOpen(true)
            }}
            onDeleteEntry={handleDeleteEntry}
            onUpdateEntryReaction={handleUpdateEntryReaction}
            onAddCustomPreset={handleAddCustomPreset}
            onRemoveCustomPreset={handleRemoveCustomPreset}
            onAddWater={handleAddWater}
          />
        )}

        {viewTab === 'trends' && (
          <CaffeineTrendsTab
            caffeineState={caffeineState}
            dailyGoal={settings.dailyGoal || 200}
            taperStatus={taperStatus}
            weeklyTrend={weeklyTrend}
            cleanStreak={cleanStreak}
            sleepCorrelation={sleepCorrelation}
            today={today}
            selectedIso={selectedIso}
            currentYm={currentYm}
            onChangeYm={setCurrentYm}
            isFa={isFa}
            onSelectIso={iso => {
              setSelectedIso(iso)
              setCurrentYm(iso.slice(0, 7))
            }}
            onStartTaper={handleStartTaper}
            onStopTaper={handleStopTaper}
          />
        )}

        {viewTab === 'settings' && (
          <CaffeineSettingsTab
            settings={settings}
            onSave={handleSaveSettings}
            isFa={isFa}
          />
        )}
      </div>

      {/* 4. Achievement Badges — Always at the bottom of the page in Coffee theme */}
      {caffeineBadgeScopes.length > 0 && (
        <div className="mt-4">
          <AchievementBadgesCard
            title={isFa ? 'نشان‌های کنترل کافئین و خواب' : 'Caffeine & Sleep Badges'}
            scopes={caffeineBadgeScopes}
            accent="#A77450"
            unitLabel={isFa ? 'نشان' : 'Badge'}
            className="coffee"
          />
        </div>
      )}

      {/* Log Entry Sheet */}
      <CaffeineLogSheet
        isOpen={logSheetOpen}
        onClose={() => {
          setLogSheetOpen(false)
          setEditingEntry(null)
        }}
        onSave={handleSaveEntry}
        initialEntry={editingEntry}
        dayDate={dayDate}
        settings={settings}
        existingEntries={dayLog.entries}
      />

      {/* Share Dialog */}
      <CaffeineShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalMg={daySummary.totalMg}
        targetMg={settings.dailyGoal || 200}
        cutoffTimeStr={cutoffStr}
        currentMg={daySummary.currentMg}
        isWindowOpen={isWindowOpen}
        entriesCount={dayLog.entries?.length || 0}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Dialog */}
      <CaffeineInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
