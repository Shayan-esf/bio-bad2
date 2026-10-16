import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { baseLang, getLang } from '../../lib/i18n/i18n.js'
import { todayISO, fmtNum } from '../../lib/i18n/format.js'
import { toPersianDigits, formatPersianDateShort } from '../../lib/i18n/persian-date.js'
import {
  hydrationOf,
  withWaterLogged,
  withWaterUndo,
  withElectrolyteToggled,
  withHydrationTarget,
  calculateMonthlyHydrationCalendar,
  formatWaterVolume,
  intraWorkoutWaterTotal,
  QUICK_WATER_SIZES,
  SMART_SUPPLEMENTS,
  HYDRATION_ACTIVITY_RATIOS,
} from '../../lib/hydration/hydration-model.js'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Icon from '../../components/ui/Icon.jsx'
import CardIcon from '../../components/ui/CardIcon.jsx'
import { TextField, Button } from '../../components/ui/controls.jsx'
import WaterGlass3dSvg from '../../domains/today/features/water-tracker/WaterGlass3dSvg.jsx'
import AchievementBadgesCard from '../../components/badges/AchievementBadgesCard.jsx'
import { evaluateHydrationBadges } from '../../lib/badges/badges-model.js'
import DateStrip from '../../components/ui/DateStrip.jsx'
import HydrationShareDialog from './hydration/HydrationShareDialog.jsx'
import HydrationInfoDialog from './hydration/HydrationInfoDialog.jsx'
import HydrationBlogCard from './hydration/HydrationBlogCard.jsx'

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
  const [customAmount, setCustomAmount] = useState('')
  const [showCustomInput, setShowCustomInput] = useState(false)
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
    setCustomAmount('')
    setShowCustomInput(false)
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

  const statusColor = hyd.isMet
    ? 'var(--green)'
    : hyd.isDeficit
      ? 'var(--amber)'
      : 'var(--blue)'

  const statusLabel = hyd.isMet
    ? (isFa ? 'هدف تکمیل شد 🎉' : 'Goal Achieved')
    : hyd.isDeficit
      ? (isFa ? 'کسری آب روزانه ⚠️' : 'Hydration Deficit')
      : (isFa ? 'در مسیر آبرسانی ✦' : 'Hydrating')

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

      {/* Hero BioPad Hydro Vessel Snapshot Card */}
      <div
        className="card blue"
        style={{
          padding: '18px 20px',
          marginBottom: 20,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              {selectedIso === today ? (isFa ? 'مصرف آب امروز' : 'Today Water Intake') : (isFa ? 'مصرف آب این روز' : 'Day Water Intake')}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
              <span style={{ fontSize: 36, fontWeight: 900, color: '#0284C7', letterSpacing: '-0.03em' }}>
                {toPersianDigits(hyd.total)}
              </span>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#0284C7' }}>ml</span>
              <span className="muted small" style={{ fontSize: 12, marginInlineStart: 6 }}>
                ({toPersianDigits(hyd.pct)}٪)
              </span>
            </div>

            {/* Status Pill */}
            <div style={{ marginTop: 8 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: `color-mix(in srgb, ${statusColor} 14%, transparent)`,
                  color: statusColor,
                  border: `1px solid color-mix(in srgb, ${statusColor} 30%, transparent)`,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                <span>{statusLabel}</span>
              </span>
            </div>
          </div>

          <WaterGlass3dSvg size={106} fillPct={hyd.pct} />
        </div>

        {/* Progress bar towards daily goal */}
        <div style={{ marginBottom: 14 }}>
          <div
            style={{
              height: 6,
              borderRadius: 99,
              background: 'var(--surface-3)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.min(100, hyd.pct)}%`,
                background: hyd.isMet
                  ? 'linear-gradient(90deg, #059669, #10B981)'
                  : 'linear-gradient(90deg, #0284C7, #38BDF8)',
                borderRadius: 99,
                transition: 'width 0.4s ease',
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 6,
              fontSize: 11,
            }}
          >
            <span className="muted">
              {hyd.isMet
                ? (isFa ? 'هدف روزانه به طور کامل تکمیل شد ✦' : 'Daily goal completed ✦')
                : (isFa
                    ? `${toPersianDigits(hyd.deficitMl)} میلی‌لیتر تا هدف روزانه`
                    : `${hyd.deficitMl} ml left to goal`)}
            </span>
            <span style={{ fontWeight: 700, color: 'var(--label)' }}>
              {isFa ? `هدف: ${toPersianDigits(hyd.target)} ml` : `Goal: ${hyd.target}ml`}
            </span>
          </div>
        </div>

        {/* Target and Remaining Info Badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 11.5 }}>
          <div
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Icon name="drop" style={{ fontSize: 12, color: '#0284C7' }} />
            <span className="muted">{isFa ? 'کل حجم:' : 'Total:'}</span>
            <span style={{ fontWeight: 700, color: 'var(--label)' }}>{formatWaterVolume(hyd.total, isFa)}</span>
          </div>

          {intraTotal > 0 && (
            <div
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                background: 'rgba(20, 184, 166, 0.08)',
                border: '1px solid rgba(20, 184, 166, 0.25)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                color: 'var(--teal)',
              }}
            >
              <Icon name="dumbbell" style={{ fontSize: 12 }} />
              <span>{isFa ? `حین تمرین: ${toPersianDigits(intraTotal)} ml` : `Intra: ${intraTotal}ml`}</span>
            </div>
          )}

          {hyd.hasWorkout && intraTotal === 0 && (
            <div
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                background: 'rgba(2, 132, 199, 0.08)',
                border: '1px solid rgba(2, 132, 199, 0.25)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                color: '#0284C7',
              }}
            >
              <Icon name="sparkles" style={{ fontSize: 12 }} />
              <span>{isFa ? 'شامل ۵۰۰ml بانس تمرین' : 'Includes +500ml workout bonus'}</span>
            </div>
          )}
        </div>
      </div>

      {/* 1-Tap Quick Fill Grid & Custom Entry */}
      <div className="card" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              {isFa ? 'ثبت سریع نوشیدن آب' : 'Quick Log Water'}
            </h3>
            <div className="muted small" style={{ marginTop: 2 }}>
              {isFa ? 'یک لمس برای افزودن حجم مصرف‌شده' : 'Tap to add logged amount'}
            </div>
          </div>

          {hyd.logs.length > 0 && (
            <button
              type="button"
              onClick={handleUndo}
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                borderRadius: 'var(--r-sm)',
                padding: '4px 10px',
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--label)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name="arrowPath" style={{ fontSize: 12 }} />
              <span>{isFa ? 'لغو آخرین ثبت' : 'Undo last'}</span>
            </button>
          )}
        </div>

        {/* 4 Standard Size Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
          {QUICK_WATER_SIZES.map(sz => (
            <button
              key={sz.id}
              type="button"
              onClick={() => handleAddWater(sz.ml, sz.id)}
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                borderRadius: 'var(--r-card)',
                padding: '12px 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                cursor: 'pointer',
                transition: 'transform 0.1s ease',
              }}
              onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.95)' }}
              onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'color-mix(in srgb, var(--blue) 15%, transparent)',
                  color: 'var(--blue)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                }}
              >
                <Icon name={sz.icon === 'bottle' ? 'drop' : sz.icon} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>
                +{toPersianDigits(sz.ml)}
              </span>
              <span className="muted small" style={{ fontSize: 10 }}>
                {isFa ? sz.labelFa : sz.labelEn}
              </span>
            </button>
          ))}
        </div>

        {/* Custom ml Input Toggle */}
        {!showCustomInput ? (
          <button
            type="button"
            onClick={() => setShowCustomInput(true)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 'var(--r-sm)',
              background: 'transparent',
              border: '1px dashed var(--sep)',
              color: 'var(--label-muted)',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Icon name="plus" />
            <span>{isFa ? 'ورود مقدار دلخواه دیگر (میلی‌لیتر)' : 'Enter custom amount (ml)'}</span>
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <TextField
              type="number"
              placeholder={isFa ? 'مثلاً ۳۵۰' : 'e.g. 350'}
              value={customAmount}
              onChange={e => setCustomAmount(e.target.value)}
              style={{ flex: 1 }}
              autoFocus
            />
            <Button
              variant="primary"
              onClick={() => handleAddWater(customAmount, 'custom')}
              disabled={!Number(customAmount) || Number(customAmount) <= 0}
            >
              {isFa ? 'افزودن' : 'Add'}
            </Button>
            <Button variant="ghost" onClick={() => setShowCustomInput(false)}>
              {isFa ? 'انصراف' : 'Cancel'}
            </Button>
          </div>
        )}
      </div>

      {/* Smart Supplements & Electrolytes Section (پیشنهادات هوشمند مکمل و جوشان) */}
      <div className="card" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CardIcon name="sparkles" tone="purple" size="sm" />
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
                {isFa ? 'الکترولیت‌ها و مکمل‌های همراه آب' : 'Electrolytes & Supplement Boosters'}
              </h3>
              <div className="muted small" style={{ marginTop: 2 }}>
                {isFa
                  ? 'ترکیبات پیشنهادی هوشمند برای جذب حداکثری آب و ریکاوری'
                  : 'Smart boosters to enhance hydration and prevent cramps'}
              </div>
            </div>
          </div>
        </div>

        {/* Supplements List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {SMART_SUPPLEMENTS.map(item => {
            const isTaken = hyd.electrolytes.includes(item.id)

            return (
              <div
                key={item.id}
                onClick={() => handleToggleElectrolyte(item.id)}
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--r-card)',
                  background: isTaken
                    ? 'color-mix(in srgb, var(--purple) 8%, var(--surface-2))'
                    : 'var(--surface-2)',
                  border: isTaken
                    ? '1px solid color-mix(in srgb, var(--purple) 35%, var(--sep))'
                    : '1px solid var(--sep)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', gap: 10, minWidth: 0 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 'var(--r-sm)',
                      background: isTaken ? 'var(--purple)' : 'var(--surface)',
                      color: isTaken ? '#FFFFFF' : 'var(--label-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={item.icon} />
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                        {isFa ? item.nameFa : item.nameEn}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          padding: '1px 6px',
                          borderRadius: 6,
                          background: 'rgba(56, 189, 248, 0.12)',
                          color: 'var(--blue)',
                          fontWeight: 600,
                        }}
                      >
                        {isFa ? item.tagFa : item.tagEn}
                      </span>
                    </div>

                    <div className="muted small" style={{ fontSize: 11, marginTop: 3, lineHeight: 1.4 }}>
                      {isFa ? item.descFa : item.nameEn}
                    </div>

                    <div style={{ fontSize: 10, color: 'var(--label-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Icon name="hourglass" style={{ fontSize: 11 }} />
                      <span>{isFa ? `زمان مصرف: ${item.timingFa}` : item.timingFa}</span>
                    </div>
                  </div>
                </div>

                {/* Checkbox badge */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 6,
                    border: isTaken ? 'none' : '1px solid var(--sep)',
                    background: isTaken ? 'var(--green)' : 'var(--surface)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    flexShrink: 0,
                  }}
                >
                  {isTaken && <Icon name="check" />}
                </div>
              </div>
            )
          })}
        </div>
      </div>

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

      {/* Hydration Calendar & Deficit Heatmap (تقویم و روزهای کم‌آب) */}
      <div className="card" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              {isFa ? 'تقویم هیدراتاسیون و روزهای کم‌آب' : 'Hydration Calendar & Deficit Days'}
            </h3>
            <div className="muted small" style={{ marginTop: 2 }}>
              {isFa ? 'شناسایی روزهایی که کمتر از اندازه استاندارد آب مصرف شده' : 'Identify days with hydration deficit'}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 4 }}>
            <span
              style={{
                fontSize: 11,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(34, 197, 94, 0.12)',
                color: 'var(--green)',
                fontWeight: 700,
              }}
            >
              {isFa ? `${toPersianDigits(calendarData.metDaysCount)} روز کامل` : `${calendarData.metDaysCount} Met`}
            </span>
            <span
              style={{
                fontSize: 11,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(245, 158, 11, 0.12)',
                color: 'var(--amber)',
                fontWeight: 700,
              }}
            >
              {isFa ? `${toPersianDigits(calendarData.deficitDaysCount)} روز کم‌آب` : `${calendarData.deficitDaysCount} Deficit`}
            </span>
          </div>
        </div>

        {/* 3 Monthly Metric Pills */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
          <div style={{ background: 'var(--surface-2)', padding: '10px 8px', borderRadius: 'var(--r-sm)', textAlign: 'center' }}>
            <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'میانگین مصرف روزانه' : 'Daily Average'}</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
              {toPersianDigits(calendarData.avgDailyMl)} ml
            </div>
          </div>
          <div style={{ background: 'var(--surface-2)', padding: '10px 8px', borderRadius: 'var(--r-sm)', textAlign: 'center' }}>
            <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'روزهای ثبت‌شده' : 'Logged Days'}</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
              {toPersianDigits(calendarData.loggedDaysCount)} {isFa ? 'روز' : 'days'}
            </div>
          </div>
          <div style={{ background: 'var(--surface-2)', padding: '10px 8px', borderRadius: 'var(--r-sm)', textAlign: 'center' }}>
            <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'بیشترین رکورد آب' : 'Best Volume'}</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--blue)', marginTop: 2 }}>
              {toPersianDigits(calendarData.maxVolume)} ml
            </div>
          </div>
        </div>

        {/* Calendar Days Matrix */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
          {calendarData.days.map(d => {
            const isToday = d.date === today
            const isSelected = d.date === selectedIso

            const bg = d.status === 'met'
              ? 'rgba(34, 197, 94, 0.15)'
              : d.status === 'deficit'
                ? 'rgba(239, 68, 68, 0.15)'
                : d.status === 'partial'
                  ? 'rgba(56, 189, 248, 0.15)'
                  : 'var(--surface-2)'

            const border = isSelected
              ? '2px solid var(--blue)'
              : d.status === 'met'
                ? '1px solid rgba(34, 197, 94, 0.4)'
                : d.status === 'deficit'
                  ? '1px solid rgba(239, 68, 68, 0.4)'
                  : '1px solid var(--sep)'

            const textColor = d.status === 'met'
              ? 'var(--green)'
              : d.status === 'deficit'
                ? 'var(--red)'
                : 'var(--label)'

            return (
              <div
                key={d.date}
                onClick={() => setSelectedIso(d.date)}
                style={{
                  background: bg,
                  border,
                  borderRadius: 'var(--r-sm)',
                  padding: '8px 2px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'transform 0.1s ease',
                }}
              >
                <span style={{ fontSize: 12, fontWeight: isToday ? 800 : 600, color: textColor }}>
                  {toPersianDigits(d.dayNum)}
                </span>
                <span className="muted small" style={{ fontSize: 9, marginTop: 2 }}>
                  {d.total > 0 ? toPersianDigits(Math.round(d.total / 100) * 100) : '-'}
                </span>
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 14, fontSize: 11, color: 'var(--label-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' }} />
            <span>{isFa ? 'هدف کامل (۱۰۰٪+)' : 'Met'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)' }} />
            <span>{isFa ? 'نزدیک به هدف' : 'Partial'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--red)' }} />
            <span>{isFa ? 'کسری شدید آب' : 'Deficit'}</span>
          </div>
        </div>
      </div>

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

function TargetSheet({ close, S, update, isFa }) {
  const initialMode = S?.hydrationGoalMode || (S?.hydrationGoal ? 'manual' : 'smart')
  const [mode, setMode] = useState(initialMode)

  // Smart mode state
  const bwList = S?.bodyweight || []
  const lastBw = bwList.length > 0 ? bwList[bwList.length - 1]?.w : 75
  const [customWeight, setCustomWeight] = useState(String(S?.hydrationCustomWeight || lastBw || 75))
  const [ratio, setRatio] = useState(Number(S?.hydrationRatio) || 35)
  const [workoutAdd, setWorkoutAdd] = useState(S?.hydrationWorkoutAdd !== false)
  const [creatineAdd, setCreatineAdd] = useState(
    S?.hydrationCreatineAdd !== undefined
      ? !!S?.hydrationCreatineAdd
      : Number(S?.nutrition?.targets?.creatineTarget) > 0
  )
  const [hotWeather, setHotWeather] = useState(!!S?.hydrationHotWeather)

  // Manual mode state
  const currentManual = S?.hydrationGoal || 3000
  const [manualVal, setManualVal] = useState(String(currentManual))

  // Live computed targets for smart mode
  const currentWeightNum = Number(customWeight) > 30 ? Number(customWeight) : 75
  const baseWeightVol = Math.round((currentWeightNum * ratio) / 100) * 100
  const computedBaseTarget = baseWeightVol + (creatineAdd ? 400 : 0) + (hotWeather ? 350 : 0)
  const computedWorkoutTarget = computedBaseTarget + (workoutAdd ? 500 : 0)

  const handleSave = () => {
    update(draft => {
      draft.hydrationGoalMode = mode
      if (mode === 'smart') {
        draft.hydrationCustomWeight = Number(customWeight) || null
        draft.hydrationRatio = ratio
        draft.hydrationWorkoutAdd = workoutAdd
        draft.hydrationCreatineAdd = creatineAdd
        draft.hydrationHotWeather = hotWeather
        draft.hydrationGoal = computedBaseTarget // fallback compatibility
      } else {
        const num = Number(manualVal)
        if (num >= 1000) {
          draft.hydrationGoal = num
        }
      }
    })
    close()
  }

  return (
    <div style={{ padding: 18, direction: isFa ? 'rtl' : 'ltr' }}>
      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
        {isFa ? 'تنظیم هدف روزانه مصرف آب' : 'Daily Hydration Target'}
      </h3>
      <div className="muted small" style={{ marginTop: 4, marginBottom: 14 }}>
        {isFa
          ? 'انتخاب بین محاسبه هوشمند فیزیولوژیک یا مقدار ثابت دستی'
          : 'Choose between physiological smart calculator or manual target'}
      </div>

      {/* Mode Selector Tabs */}
      <div
        style={{
          display: 'flex',
          background: 'var(--surface-2)',
          padding: 3,
          borderRadius: 'var(--r-sm)',
          border: '1px solid var(--sep)',
          marginBottom: 16,
          gap: 4,
        }}
      >
        <button
          type="button"
          onClick={() => setMode('smart')}
          style={{
            flex: 1,
            padding: '7px 10px',
            borderRadius: 'var(--r-xs)',
            background: mode === 'smart' ? 'var(--surface)' : 'transparent',
            color: mode === 'smart' ? 'var(--blue)' : 'var(--label-muted)',
            fontWeight: mode === 'smart' ? 800 : 600,
            fontSize: 12,
            border: mode === 'smart' ? '1px solid var(--sep)' : 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="sparkles" style={{ fontSize: 13 }} />
          <span>{isFa ? 'محاسبه هوشمند (وزن و تمرین)' : 'Smart (Weight & Activity)'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('manual')}
          style={{
            flex: 1,
            padding: '7px 10px',
            borderRadius: 'var(--r-xs)',
            background: mode === 'manual' ? 'var(--surface)' : 'transparent',
            color: mode === 'manual' ? 'var(--blue)' : 'var(--label-muted)',
            fontWeight: mode === 'manual' ? 800 : 600,
            fontSize: 12,
            border: mode === 'manual' ? '1px solid var(--sep)' : 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="slider" style={{ fontSize: 13 }} />
          <span>{isFa ? 'دستی (حجم ثابت)' : 'Manual (Fixed)'}</span>
        </button>
      </div>

      {mode === 'smart' ? (
        <div>
          {/* Athlete Weight Setting */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                {isFa ? 'وزن ورزشکار (کیلوگرم)' : 'Athlete Bodyweight (kg)'}
              </label>
              {lastBw && (
                <button
                  type="button"
                  onClick={() => setCustomWeight(String(lastBw))}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: 11,
                    color: 'var(--blue)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  {isFa ? `ثبت‌شده: ${toPersianDigits(lastBw)} kg` : `Logged: ${lastBw} kg`}
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <TextField
                type="number"
                value={customWeight}
                onChange={e => setCustomWeight(e.target.value)}
                placeholder="75"
                style={{ flex: 1 }}
              />
              <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>kg</span>
            </div>
          </div>

          {/* Activity / Sweat Ratio Selection */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--label)' }}>
              {isFa ? 'ضریب مصرف آب بر اساس تعریق و شدت فعالیت' : 'Hydration Activity Level'}
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {HYDRATION_ACTIVITY_RATIOS.map(item => {
                const isSelected = ratio === item.ratio
                return (
                  <div
                    key={item.id}
                    onClick={() => setRatio(item.ratio)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--r-sm)',
                      background: isSelected
                        ? 'color-mix(in srgb, var(--blue) 10%, var(--surface-2))'
                        : 'var(--surface-2)',
                      border: isSelected
                        ? '1px solid color-mix(in srgb, var(--blue) 40%, var(--sep))'
                        : '1px solid var(--sep)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                        {isFa ? item.labelFa : item.labelEn}
                      </div>
                      <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                        {isFa ? item.descFa : item.labelEn}
                      </div>
                    </div>
                    {isSelected && (
                      <span style={{ color: 'var(--blue)', fontSize: 14, fontWeight: 800 }}>✓</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Additional Smart Modifiers */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
            {/* 1. Workout Day Bonus */}
            <div
              onClick={() => setWorkoutAdd(prev => !prev)}
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--r-sm)',
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                  {isFa ? '+۵۰۰ میلی‌لیتر در روزهای تمرین' : '+500ml on Workout Days'}
                </div>
                <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                  {isFa
                    ? 'جبران خودکار مایعات از دست رفته از طریق تعریق حین تمرین'
                    : 'Automatically adds 500ml on days with logged workouts'}
                </div>
              </div>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: workoutAdd ? 'var(--blue)' : 'var(--surface)',
                  border: workoutAdd ? 'none' : '1px solid var(--sep)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                {workoutAdd && '✓'}
              </div>
            </div>

            {/* 2. Creatine Supplementation Bonus */}
            <div
              onClick={() => setCreatineAdd(prev => !prev)}
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--r-sm)',
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                  {isFa ? '+۴۰۰ میلی‌لیتر بابت مصرف کراتین' : '+400ml for Creatine Use'}
                </div>
                <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                  {isFa
                    ? 'پشتیبانی از هیدراتاسیون داخل سلولی و حجم سلول‌های عضلانی'
                    : 'Supports intracellular water retention for muscle fullness'}
                </div>
              </div>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: creatineAdd ? 'var(--blue)' : 'var(--surface)',
                  border: creatineAdd ? 'none' : '1px solid var(--sep)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                {creatineAdd && '✓'}
              </div>
            </div>

            {/* 3. Hot Weather / Heavy Sweat Bonus */}
            <div
              onClick={() => setHotWeather(prev => !prev)}
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--r-sm)',
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                  {isFa ? '+۳۵۰ میلی‌لیتر در فصول گرم و تعریق بالا' : '+350ml Hot Weather / High Sweat'}
                </div>
                <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                  {isFa
                    ? 'جبران دفع آب تبخیری و پوستی در هوای گرم یا محیط خشک'
                    : 'Compensates for skin and evaporative loss in warm climates'}
                </div>
              </div>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: hotWeather ? 'var(--blue)' : 'var(--surface)',
                  border: hotWeather ? 'none' : '1px solid var(--sep)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                {hotWeather && '✓'}
              </div>
            </div>
          </div>

          {/* Live Calculated Target Preview Box */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--r-card)',
              background: 'color-mix(in srgb, var(--blue) 8%, var(--surface))',
              border: '1px solid color-mix(in srgb, var(--blue) 25%, var(--sep))',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="muted small" style={{ fontSize: 11 }}>
                  {isFa ? 'هدف محاسبه‌شده روز عادی / روز تمرین:' : 'Calculated Goal (Rest / Workout):'}
                </span>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
                  {toPersianDigits(computedBaseTarget)} ml
                  {workoutAdd && (
                    <span style={{ color: 'var(--blue)', fontSize: 13, marginRight: 6 }}>
                      ({toPersianDigits(computedWorkoutTarget)} ml {isFa ? 'در روز تمرین' : 'on workout days'})
                    </span>
                  )}
                </div>
              </div>

              <div
                style={{
                  background: 'var(--blue)',
                  color: '#FFFFFF',
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {isFa ? 'هوشمند ✦' : 'Smart ✦'}
              </div>
            </div>

            {/* Formula breakdown */}
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--sep)', fontSize: 10, color: 'var(--label-muted)' }}>
              {isFa
                ? `فرمول: ${toPersianDigits(currentWeightNum)}kg × ${toPersianDigits(ratio)}ml${creatineAdd ? ' + ۴۰۰ml (کراتین)' : ''}${hotWeather ? ' + ۳۵۰ml (گرما)' : ''}${workoutAdd ? ' (+۵۰۰ml در تمرین)' : ''}`
                : `Formula: ${currentWeightNum}kg × ${ratio}ml${creatineAdd ? ' + 400ml (creatine)' : ''}${hotWeather ? ' + 350ml (heat)' : ''}${workoutAdd ? ' (+500ml on workout)' : ''}`}
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* Manual Mode: Preset Buttons */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
            {[2000, 2500, 3000, 3500, 4000].map(target => (
              <button
                key={target}
                type="button"
                onClick={() => setManualVal(String(target))}
                style={{
                  flex: 1,
                  padding: '8px 2px',
                  borderRadius: 'var(--r-sm)',
                  background: manualVal === String(target) ? 'var(--blue)' : 'var(--surface-2)',
                  color: manualVal === String(target) ? '#FFFFFF' : 'var(--label)',
                  border: '1px solid var(--sep)',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {toPersianDigits(target)}
              </button>
            ))}
          </div>

          <TextField
            type="number"
            value={manualVal}
            onChange={e => setManualVal(e.target.value)}
            placeholder={isFa ? 'حجم به میلی‌لیتر (مثلاً ۳۰۰۰)' : 'Target in ml'}
            style={{ marginBottom: 16 }}
          />
        </div>
      )}

      <Button variant="primary" onClick={handleSave} style={{ width: '100%' }}>
        {isFa ? 'ذخیره هدف' : 'Save Target'}
      </Button>
    </div>
  )
}
