import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { calculateDayTotals, calculatePaceStatus } from '../../../nutrition/features/calories/calorie-model.js'
import { toFaNum } from '../../../nutrition/features/calories/calorie-data.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CalorieFlameRing3d from './CalorieFlameRing3d.jsx'

export default function CalorieTodayCard({ S, todayISO }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const caloriesState = S?.calories || {}
  const dateStr = todayISO || new Date().toISOString().split('T')[0]
  const dayLogs = caloriesState.days?.[dateStr] || {}
  const goals = caloriesState.goals || {
    targetKcal: 2000,
    proteinGrams: 100,
    carbsGrams: 250,
    fatGrams: 67,
  }

  const totals = useMemo(() => calculateDayTotals(dayLogs), [dayLogs])
  const targetKcal = goals.targetKcal || 2000
  const eatenKcal = totals.kcal
  const remainingKcal = Math.max(0, targetKcal - eatenKcal)
  const pct = Math.min(100, Math.round((eatenKcal / targetKcal) * 100))

  const pace = useMemo(
    () => calculatePaceStatus(eatenKcal, targetKcal, new Date().getHours()),
    [eatenKcal, targetKcal]
  )

  const proteinPct = Math.min(100, Math.round(((totals.protein || 0) / (goals.proteinGrams || 1)) * 100))
  const carbsPct = Math.min(100, Math.round(((totals.carbs || 0) / (goals.carbsGrams || 1)) * 100))
  const fatPct = Math.min(100, Math.round(((totals.fat || 0) / (goals.fatGrams || 1)) * 100))
  const targetFiber = goals.fiberGrams || 28
  const fiberPct = Math.min(100, Math.round(((totals.fiber || 0) / (targetFiber || 1)) * 100))

  const healthDaily = S?.healthMetrics?.dailySummaries?.[dateStr]
  const steps = healthDaily?.steps || 0
  const activeBurnedKcal = healthDaily?.activeCalories || 0

  return (
    <div
      onClick={() => nav('/calories')}
      className="card mint"
      data-tone="mint"
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.15s ease',
      }}
      onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
      onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
      title={isFa ? 'مشاهده کالری‌شمار و ثبت وعده‌ها' : 'View Calorie Counter'}
    >
      {/* 1. Standardized Header Row matching Today cards */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <CardIcon name="apple" tone="emerald" size="md" />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 15,
                  fontWeight: 800,
                  color: 'var(--label)',
                  letterSpacing: '-0.02em',
                }}
              >
                {isFa ? 'کالری‌شمار و درشت‌مغذی‌ها' : 'Calories & Macros'}
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-black">
                {pace.labelFa}
              </span>
            </div>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isFa
                ? `هدف روزانه: ${toFaNum(targetKcal)} کیلوکالری • ${toFaNum(pct)}٪ مصرف‌شده`
                : `Target: ${targetKcal} kcal • ${pct}% consumed`}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            nav('/calories')
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'ورود به کالری‌شمار' : 'View Calorie Details'}
          aria-label={isFa ? 'ورود به کالری‌شمار' : 'View Calorie Details'}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Focused Metrics & 3D Interactive Calorie Flame Ring */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          margin: '2px 0 10px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          {/* Main Calorie Number */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: 'var(--label)',
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
              }}
            >
              {toFaNum(eatenKcal)}
            </span>
            <span className="text-[12px] font-bold text-[var(--label-2)]">
              {isFa ? 'کالری مصرف‌شده' : 'kcal eaten'}
            </span>
          </div>

          {/* Subtitle Status */}
          <p
            style={{
              margin: '6px 0 0',
              fontSize: 12,
              lineHeight: 1.5,
              color: remainingKcal > 0 ? 'var(--label-2)' : '#10B981',
            }}
          >
            {remainingKcal > 0
              ? (isFa
                  ? `${toFaNum(remainingKcal)} کیلوکالری تا سقف هدف باقی مانده`
                  : `${remainingKcal} kcal remaining to goal`)
              : (isFa
                  ? 'هدف کالری امروز تکمیل شد ✓'
                  : 'Daily calorie goal reached ✓')}
          </p>
        </div>

        {/* 3D Volumetric Energy Ring with Central Flame */}
        <div style={{ flexShrink: 0, paddingInlineStart: 4 }}>
          <CalorieFlameRing3d pct={pct} size={72} />
        </div>
      </div>

      {/* 3. Tactile 4-Indicator Macro & Fiber Grid (Protein, Carbs, Fats, Fiber) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-black/5 dark:border-white/5">
        {/* Protein Macro */}
        <div className="relative p-2.5 rounded-2xl bg-gradient-to-b from-sky-500/[0.07] via-[var(--surface-2)] to-[var(--surface-2)] border border-sky-500/20 dark:border-sky-400/15 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-[var(--label-2)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
              {isFa ? 'پروتئین' : 'Protein'}
            </span>
            <span className="font-black text-sky-500 text-[10px] px-1.5 py-0.2 rounded bg-sky-500/10">
              {toFaNum(proteinPct)}٪
            </span>
          </div>
          <div className="my-2 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden p-[1px]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-400 shadow-[0_0_6px_rgba(14,165,233,0.5)] transition-all duration-300"
              style={{ width: `${proteinPct}%` }}
            />
          </div>
          <div className="text-[12px] font-black text-[var(--label)] leading-none">
            {toFaNum(totals.protein)}{' '}
            <span className="text-[9.5px] font-medium text-[var(--label-3)]">
              / {toFaNum(goals.proteinGrams)}g
            </span>
          </div>
        </div>

        {/* Carbs Macro */}
        <div className="relative p-2.5 rounded-2xl bg-gradient-to-b from-amber-500/[0.07] via-[var(--surface-2)] to-[var(--surface-2)] border border-amber-500/20 dark:border-amber-400/15 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-[var(--label-2)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {isFa ? 'کربوهیدرات' : 'Carbs'}
            </span>
            <span className="font-black text-amber-500 text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10">
              {toFaNum(carbsPct)}٪
            </span>
          </div>
          <div className="my-2 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden p-[1px]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 shadow-[0_0_6px_rgba(245,158,11,0.5)] transition-all duration-300"
              style={{ width: `${carbsPct}%` }}
            />
          </div>
          <div className="text-[12px] font-black text-[var(--label)] leading-none">
            {toFaNum(totals.carbs)}{' '}
            <span className="text-[9.5px] font-medium text-[var(--label-3)]">
              / {toFaNum(goals.carbsGrams)}g
            </span>
          </div>
        </div>

        {/* Fats Macro */}
        <div className="relative p-2.5 rounded-2xl bg-gradient-to-b from-purple-500/[0.07] via-[var(--surface-2)] to-[var(--surface-2)] border border-purple-500/20 dark:border-purple-400/15 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-[var(--label-2)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
              {isFa ? 'چربی' : 'Fat'}
            </span>
            <span className="font-black text-purple-500 text-[10px] px-1.5 py-0.2 rounded bg-purple-500/10">
              {toFaNum(fatPct)}٪
            </span>
          </div>
          <div className="my-2 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden p-[1px]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-violet-400 shadow-[0_0_6px_rgba(168,85,247,0.5)] transition-all duration-300"
              style={{ width: `${fatPct}%` }}
            />
          </div>
          <div className="text-[12px] font-black text-[var(--label)] leading-none">
            {toFaNum(totals.fat)}{' '}
            <span className="text-[9.5px] font-medium text-[var(--label-3)]">
              / {toFaNum(goals.fatGrams)}g
            </span>
          </div>
        </div>

        {/* Fiber Macro */}
        <div className="relative p-2.5 rounded-2xl bg-gradient-to-b from-emerald-500/[0.07] via-[var(--surface-2)] to-[var(--surface-2)] border border-emerald-500/20 dark:border-emerald-400/15 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-[var(--label-2)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {isFa ? 'فیبر سلامت' : 'Fiber'}
            </span>
            <span className="font-black text-emerald-500 text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10">
              {toFaNum(fiberPct)}٪
            </span>
          </div>
          <div className="my-2 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden p-[1px]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_6px_rgba(16,185,129,0.5)] transition-all duration-300"
              style={{ width: `${fiberPct}%` }}
            />
          </div>
          <div className="text-[12px] font-black text-[var(--label)] leading-none">
            {toFaNum(totals.fiber || 0)}{' '}
            <span className="text-[9.5px] font-medium text-[var(--label-3)]">
              / {toFaNum(targetFiber)}g
            </span>
          </div>
        </div>
      </div>

      {/* 4. Wearable Steps & Active Burned Calories */}
      {steps > 0 && (
        <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[11px] text-[var(--label-2)]">
          <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
            <Icon name="flame" style={{ fontSize: 13 }} />
            <span>{toFaNum(steps)} گام روزانه ({toFaNum(activeBurnedKcal)} کالری فعال)</span>
          </div>
          <span className="text-[10px] text-[var(--label-3)]">
            {isFa ? 'همگام‌شده با ساعت' : 'Health Connect'}
          </span>
        </div>
      )}
    </div>
  )
}
