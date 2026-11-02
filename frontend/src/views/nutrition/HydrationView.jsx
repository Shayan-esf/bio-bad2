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
  withElectrolyteToggled,
  calculateMonthlyHydrationCalendar,
  intraWorkoutWaterTotal,
} from '@domains/nutrition/lib/hydration/hydration-model.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import AchievementBadgesCard from '@domains/badges/components/AchievementBadgesCard.jsx'
import { evaluateHydrationBadges } from '@domains/badges/lib/badges-model.js'
import DateStrip from '@shared/ui/DateStrip.jsx'
import { HydrationShareDialog, HydrationInfoDialog } from '@domains/nutrition/index.js'
import HydrationBlogCard from './hydration/HydrationBlogCard.jsx'
import { TargetSheet } from './hydration/TargetSheet.jsx'
import { HydrationHeroCard } from './hydration/HydrationHeroCard.jsx'
import { QuickFillCard } from './hydration/QuickFillCard.jsx'
import { ElectrolyteBoostersCard } from './hydration/ElectrolyteBoostersCard.jsx'
import { HydrationCalendarCard } from './hydration/HydrationCalendarCard.jsx'

export default function HydrationView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const today = todayISO()
  const [selectedIso, setSelectedIso] = useState(today)
  const [currentYm, setCurrentYm] = useState(today.slice(0, 7))
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const hyd = useMemo(() => hydrationOf(S, selectedIso), [S, selectedIso])
  const intraTotal = useMemo(() => intraWorkoutWaterTotal(S, selectedIso), [S, selectedIso])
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
    }, false)
    toast(isFa ? 'آخرین ثبت آب لغو شد' : 'Last water entry undone')
  }

  const handleToggleElectrolyte = itemKey => {
    update(draft => {
      const next = withElectrolyteToggled(draft, selectedIso, itemKey)
      draft.hydration = next.hydration
    }, false)
  }

  const openTargetSheet = () => {
    openSheet(close => <TargetSheet close={close} S={S} update={update} isFa={isFa} />)
  }

  return (
    <div className="narrow" style={{ paddingBottom: 60, direction: isFa ? 'rtl' : 'ltr' }}>
      {/* Top Header */}
      <PageHeader
        title={isFa ? 'پایش مصرف آب و الکترولیت' : 'Hydration & Electrolytes'}
        subtitle={
          isFa
            ? `${toPersianDigits(hyd.total)} از ${toPersianDigits(hyd.target)} میلی‌لیتر (${toPersianDigits(hyd.pct)}٪)`
            : `${hyd.total} of ${hyd.target} ml (${hyd.pct}%)`
        }
        icon="drop"
        iconColor="blue"
        iconSize="lg"
        onBack={() => nav(-1)}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری وضعیت آب' : 'Share hydration summary'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی و مبانی آب' : 'Hydration science & metrics'}
        actions={
          <button
            type="button"
            className="iconbtn"
            onClick={openTargetSheet}
            title={isFa ? 'تنظیم هدف روزانه' : 'Adjust target'}
            style={{
              background: 'var(--surface-2)',
              color: 'var(--blue)',
              width: 36,
              height: 36,
              borderRadius: 'var(--r-sm)',
            }}
          >
            <Icon name="slider" />
          </button>
        }
      />

      {/* Date Navigation Strip */}
      <div className="mb-4">
        <DateStrip
          selectedIso={selectedIso}
          onSelectIso={setSelectedIso}
          S={S}
          tone="blue"
          icon="drop"
          title={isFa ? 'تقویم هیدراتاسیون' : 'Hydration Calendar'}
        />
      </div>

      <HydrationHeroCard
        hyd={hyd}
        intraTotal={intraTotal}
        selectedIso={selectedIso}
        today={today}
        isFa={isFa}
      />

      <QuickFillCard
        hyd={hyd}
        isFa={isFa}
        onAddWater={handleAddWater}
        onUndo={handleUndo}
      />

      <ElectrolyteBoostersCard hyd={hyd} isFa={isFa} onToggle={handleToggleElectrolyte} />

      {/* Achievement Badges Card */}
      {hydrationBadgeScopes.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <AchievementBadgesCard
            title={isFa ? 'نشان‌های هیدراتاسیون و آب' : 'Hydration Badges'}
            scopes={hydrationBadgeScopes}
            accent="#0284C7"
            unitLabel={isFa ? 'نشان' : 'Badge'}
          />
        </div>
      )}

      <HydrationCalendarCard
        calendarData={calendarData}
        today={today}
        selectedIso={selectedIso}
        onSelectIso={setSelectedIso}
        isFa={isFa}
      />

      {/* Educational & Blog Carousel */}
      <HydrationBlogCard />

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
