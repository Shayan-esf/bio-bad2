import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  hydrationOf,
  withWaterLogged,
  withWaterUndo,
  withWaterEntryRemoved,
  withElectrolyteToggled,
  calculateMonthlyHydrationCalendar,
  calculateWeeklyHydrationTrend,
  calculateHydrationTimeOfDay,
  calculateHydrationStreak,
  calculateHydrationPacing,
  intraWorkoutWaterTotal,
} from '@domains/nutrition/lib/hydration/hydration-model.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { evaluateHydrationBadges } from '@domains/badges/lib/badges-model.js'
import { HydrationShareDialog, HydrationInfoDialog } from '@domains/nutrition/index.js'
import HydrationSectionNav from './hydration/HydrationSectionNav.jsx'
import { HydrationHeroCard } from './hydration/HydrationHeroCard.jsx'
import { HydrationTodayTab } from './hydration/HydrationTodayTab.jsx'
import { HydrationTrendsTab } from './hydration/HydrationTrendsTab.jsx'
import { HydrationSettingsTab } from './hydration/HydrationSettingsTab.jsx'

export default function HydrationView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const today = todayISO()
  const [viewTab, setViewTab] = useState('today')
  const [selectedIso, setSelectedIso] = useState(today)
  const [currentYm, setCurrentYm] = useState(today.slice(0, 7))
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const hyd = useMemo(() => hydrationOf(S, selectedIso), [S, selectedIso])
  const intraTotal = useMemo(() => intraWorkoutWaterTotal(S, selectedIso), [S, selectedIso])
  const pacing = useMemo(() => calculateHydrationPacing(hyd), [hyd])
  const streak = useMemo(() => calculateHydrationStreak(S, today), [S, today])
  const weeklyTrend = useMemo(
    () => calculateWeeklyHydrationTrend(S, selectedIso, 7),
    [S, selectedIso]
  )
  const timeOfDay = useMemo(
    () => calculateHydrationTimeOfDay(S, selectedIso, 7),
    [S, selectedIso]
  )
  const calendarData = useMemo(
    () => calculateMonthlyHydrationCalendar(S, currentYm),
    [S, currentYm]
  )
  const hydrationBadgeScopes = useMemo(
    () => evaluateHydrationBadges(S, selectedIso),
    [S, selectedIso]
  )

  const handleAddWater = (amount, type = 'glass') => {
    const val = Number(amount)
    if (!val || val <= 0) return
    update(draft => {
      const next = withWaterLogged(draft, selectedIso, val, type)
      draft.hydration = next.hydration
      if (next.calories) draft.calories = next.calories
    }, false)

    toast(
      isFa
        ? `${toPersianDigits(val)} میلی‌لیتر آب ثبت شد ✦`
        : `Added ${val}ml water ✦`
    )
  }

  const handleUndo = () => {
    if (!hyd.logs.length) return
    update(draft => {
      const next = withWaterUndo(draft, selectedIso)
      draft.hydration = next.hydration
      if (next.calories) draft.calories = next.calories
    }, false)
    toast(isFa ? 'آخرین ثبت آب لغو شد' : 'Last water entry undone')
  }

  const handleRemoveEntry = logId => {
    update(draft => {
      const next = withWaterEntryRemoved(draft, selectedIso, logId)
      draft.hydration = next.hydration
      if (next.calories) draft.calories = next.calories
    }, false)
    toast(isFa ? 'ثبت آب حذف شد' : 'Water entry removed')
  }

  const handleToggleElectrolyte = itemKey => {
    update(draft => {
      const next = withElectrolyteToggled(draft, selectedIso, itemKey)
      draft.hydration = next.hydration
    }, false)
  }

  const handleSelectDateFromTrends = iso => {
    setSelectedIso(iso)
    setCurrentYm(iso.slice(0, 7))
  }

  return (
    <div className="narrow px-2 pb-28 select-none relative isolate min-h-screen" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      <PageHeader
        title={isFa ? 'مصرف آب و الکترولیت' : 'Hydration & Electrolytes'}
        subtitle={
          isFa
            ? 'پایش هیدراتاسیون، الکترولیت‌ها و روند مصرف'
            : 'Daily hydration, electrolytes and trends'
        }
        icon="drop"
        iconColor="blue"
        iconSize="lg"
        heroImage="hero-hydration.webp"
        onBack={() => nav(-1)}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری وضعیت آب' : 'Share hydration summary'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی و مبانی آب' : 'Hydration science & metrics'}
      />

      {/* 1. Adaptive Hero Card — Expanded on Today, Compact on Trends & Settings */}
      <HydrationHeroCard
        hyd={hyd}
        intraTotal={intraTotal}
        pacing={pacing}
        selectedIso={selectedIso}
        today={today}
        isFa={isFa}
        compact={viewTab !== 'today'}
        onOpenSettings={() => setViewTab('settings')}
      />

      {/* 2. 3-Tab Segmented Navigation (Today / Trends / Settings) */}
      <HydrationSectionNav active={viewTab} onSelect={setViewTab} isFa={isFa} />

      {/* 3. Active Tab Content */}
      <div id="hydration-tab-panel">
        {viewTab === 'today' && (
          <HydrationTodayTab
            selectedIso={selectedIso}
            setSelectedIso={iso => {
              setSelectedIso(iso)
              setCurrentYm(iso.slice(0, 7))
            }}
            S={S}
            hyd={hyd}
            isFa={isFa}
            onAddWater={handleAddWater}
            onUndo={handleUndo}
            onRemoveEntry={handleRemoveEntry}
            onToggleElectrolyte={handleToggleElectrolyte}
          />
        )}

        {viewTab === 'trends' && (
          <HydrationTrendsTab
            weeklyTrend={weeklyTrend}
            timeOfDay={timeOfDay}
            streak={streak}
            calendarData={calendarData}
            currentYm={currentYm}
            onChangeYm={setCurrentYm}
            today={today}
            selectedIso={selectedIso}
            onSelectIso={handleSelectDateFromTrends}
            hydrationBadgeScopes={hydrationBadgeScopes}
            isFa={isFa}
          />
        )}

        {viewTab === 'settings' && (
          <HydrationSettingsTab
            S={S}
            update={update}
            toast={toast}
            isFa={isFa}
          />
        )}
      </div>

      {/* Share Modal Dialog */}
      <HydrationShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        total={hyd.total}
        target={hyd.target}
        pct={hyd.pct}
        isMet={hyd.isMet}
        isDeficit={hyd.isDeficit}
        intraTotal={intraTotal}
        electrolytesCount={hyd.electrolytes?.length || 0}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Science Dialog */}
      <HydrationInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
