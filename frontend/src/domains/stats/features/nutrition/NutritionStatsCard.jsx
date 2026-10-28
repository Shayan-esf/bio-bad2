import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../../store/core/useStore.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { calculateRealCalorieTrends } from '../../../calories/calorie-model.js'
import { bodyweightKgOf } from '../../../../lib/progression/structuralBalance.js'
import { lastBW } from '../../../../lib/history/history.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

export default function NutritionStatsCard({ S, nav: navProp }) {
  const navigate = useNavigate()
  const nav = navProp || navigate
  const isFa = baseLang(getLang()) === 'fa'

  const caloriesState = S?.calories || {}
  const days = caloriesState.days || {}
  const goals = caloriesState.goals || {
    targetKcal: 2000,
    tdee: 2350,
    proteinGrams: 120,
    carbsGrams: 240,
    fatGrams: 65,
  }

  const trends = useMemo(() => {
    return calculateRealCalorieTrends(days, goals)
  }, [days, goals])

  const weekBars = trends.week || []
  const validDays = weekBars.filter(b => (b.kcal || 0) > 0)
  const hasData = validDays.length > 0

  const avgKcal = hasData
    ? Math.round(validDays.reduce((s, b) => s + b.kcal, 0) / validDays.length)
    : 0
  const avgProtein = hasData
    ? Math.round(validDays.reduce((s, b) => s + (b.protein || 0), 0) / validDays.length)
    : 0
  const avgCarbs = hasData
    ? Math.round(validDays.reduce((s, b) => s + (b.carbs || 0), 0) / validDays.length)
    : 0
  const avgFat = hasData
    ? Math.round(validDays.reduce((s, b) => s + (b.fat || 0), 0) / validDays.length)
    : 0
  const avgFiber = hasData
    ? Math.round((validDays.reduce((s, b) => s + (b.fiber || 0), 0) / validDays.length) * 10) / 10
    : 0

  const bw = bodyweightKgOf(S) || lastBW(S)?.w || caloriesState.profile?.weightKg || 75
  const proteinPerKg = avgProtein > 0 && bw > 0 ? Math.round((avgProtein / bw) * 10) / 10 : 0

  const targetKcal = goals.targetKcal || 2000
  const tdee = goals.tdee || 2350
  const netEnergy = avgKcal > 0 ? avgKcal - tdee : null

  // Adherence
  const keptDays = weekBars.filter(b => b.kept).length
  const adherencePct = Math.round((keptDays / 7) * 100)

  // Macro calorie shares
  const totalMacroCal = avgProtein * 4 + avgCarbs * 4 + avgFat * 9
  const carbPct = totalMacroCal > 0 ? Math.round(((avgCarbs * 4) / totalMacroCal) * 100) : 50
  const proteinPct = totalMacroCal > 0 ? Math.round(((avgProtein * 4) / totalMacroCal) * 100) : 25
  const fatPct = totalMacroCal > 0 ? Math.max(0, 100 - carbPct - proteinPct) : 25

  return (
    <div
      className="card card-stress card-spec"
      {...tappable(() => nav('/nutrition-analytics'))}
      style={{
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s ease',
      }}
      onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
      onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
    >
      {/* 1. Header Row */}
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <CardIcon name="apple" tone="green" size="md" />
          <div style={{ minWidth: 0 }}>
            <h2 className="card-spec-title" style={{ margin: 0 }}>
              {isFa ? 'تغذیه و کالری' : t('Nutrition & macros')}
            </h2>
            <div className="card-spec-sub">
              {isFa ? 'میانگین مصرف هفتگی و توازن درشت‌مغذی‌ها' : t('Weekly energy balance & macro split')}
            </div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav('/nutrition-analytics') }}
          aria-label={isFa ? 'صفحه تحلیل جامع تغذیه' : t('Nutrition analytics')}
          type="button"
          title={isFa ? 'مشاهده تحلیل جامع تغذیه' : t('Nutrition analytics')}
        >
          <span className="sr-only">{isFa ? 'تحلیل تغذیه' : 'Nutrition analytics'}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      {/* 2. Hero Metric Row */}
      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ color: hasData ? 'var(--label)' : 'var(--label-3)' }}>
          <span style={{ fontSize: 26, fontWeight: 900, letterSpacing: '-0.03em' }}>
            {hasData ? (isFa ? toPersianDigits(fmtNum(avgKcal)) : fmtNum(avgKcal)) : '–'}
          </span>
          <span className="card-spec-metric-max" style={{ fontSize: 13, color: 'var(--label-3)', marginInlineStart: 4 }}>
            / {isFa ? toPersianDigits(fmtNum(targetKcal)) : fmtNum(targetKcal)} {isFa ? 'کالری' : 'kcal'}
          </span>
        </div>

        <div
          className={`card-spec-badge ${!hasData ? 'quiet' : adherencePct >= 70 ? 'green' : adherencePct >= 40 ? 'yellow' : 'red'}`}
          style={!hasData ? { background: 'var(--surface-2)', color: 'var(--label-2)' } : undefined}
        >
          <span className="card-spec-dot" style={!hasData ? { background: 'var(--label-3)' } : undefined} />
          {!hasData
            ? (isFa ? 'ثبت نشده' : 'No logs')
            : adherencePct >= 70
            ? (isFa ? `${toPersianDigits(adherencePct)}٪ پایبندی` : `${adherencePct}% adherence`)
            : (isFa ? `${toPersianDigits(adherencePct)}٪ پایبندی` : `${adherencePct}% adherence`)}
        </div>
      </div>

      {/* 3. Clean Macro Split Progress Bar */}
      <div className="my-2">
        <div className="h-2 rounded-full overflow-hidden flex w-full bg-[var(--surface-3)]">
          <div
            style={{ width: `${carbPct}%`, backgroundColor: '#3B82F6' }}
            title={`Carbs: ${carbPct}%`}
          />
          <div
            style={{ width: `${proteinPct}%`, backgroundColor: '#10B981' }}
            title={`Protein: ${proteinPct}%`}
          />
          <div
            style={{ width: `${fatPct}%`, backgroundColor: '#F59E0B' }}
            title={`Fat: ${fatPct}%`}
          />
        </div>

        {/* 4. Compact 4-Column Macro & Fiber Legend */}
        <div className="grid grid-cols-4 gap-1 mt-2 text-center">
          <div className="flex flex-col items-center">
            <span className="text-[10.5px] font-bold text-blue-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              {isFa ? 'کربوهیدرات' : 'Carbs'}
            </span>
            <span className="text-xs font-black text-[var(--label)] mt-0.5">
              {hasData ? (isFa ? `${toPersianDigits(avgCarbs)}g` : `${avgCarbs}g`) : '–'}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[10.5px] font-bold text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {isFa ? 'پروتئین' : 'Protein'}
            </span>
            <span className="text-xs font-black text-[var(--label)] mt-0.5">
              {hasData ? (isFa ? `${toPersianDigits(avgProtein)}g` : `${avgProtein}g`) : '–'}
              {proteinPerKg > 0 && (
                <span className="text-[10px] font-normal text-[var(--label-3)] ms-1">
                  ({isFa ? `${toPersianDigits(proteinPerKg)}` : proteinPerKg})
                </span>
              )}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[10.5px] font-bold text-amber-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              {isFa ? 'چربی' : 'Fat'}
            </span>
            <span className="text-xs font-black text-[var(--label)] mt-0.5">
              {hasData ? (isFa ? `${toPersianDigits(avgFat)}g` : `${avgFat}g`) : '–'}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[10.5px] font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
              {isFa ? 'فیبر' : 'Fiber'}
            </span>
            <span className="text-xs font-black text-[var(--label)] mt-0.5">
              {hasData ? (isFa ? `${toPersianDigits(avgFiber)}g` : `${avgFiber}g`) : '–'}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Minimal 1-line Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-black/[0.04] dark:border-white/[0.05] text-[11px] text-[var(--label-2)] mt-1">
        <span>
          {!hasData
            ? (isFa ? 'برای ثبت وعده‌ها ضربه بزنید' : 'Tap to log daily meals')
            : netEnergy != null
            ? (netEnergy < -150
                ? (isFa ? `تراز: کسری روزانه ${toPersianDigits(Math.abs(netEnergy))} کالری` : `Deficit: -${Math.abs(netEnergy)} kcal`)
                : netEnergy > 150
                ? (isFa ? `تراز: مازاد روزانه ${toPersianDigits(netEnergy)} کالری` : `Surplus: +${netEnergy} kcal`)
                : (isFa ? 'تراز انرژی: تثبیت متعادل' : 'Balance: Maintenance'))
            : (isFa ? 'مشاهده جزئیات کامل تغذیه' : 'Tap for full analytics')}
        </span>
        <Icon name="chevronLeft" style={{ fontSize: 13, color: 'var(--label-3)' }} />
      </div>
    </div>
  )
}
