import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  getTodayRegimen,
  calculateRegimenDayTotals,
} from '@domains/nutrition/lib/diet/diet-service.js'
import DietPlate3dSvg from './DietPlate3dSvg.jsx'

export default function DietRegimenTodayCard({ S, todayISO }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  const dateStr = todayISO || new Date().toISOString().split('T')[0]
  const todayInfo = useMemo(() => getTodayRegimen(S, dateStr, false), [S?.dietPlan, dateStr])
  const { regimen, dayName, planTitle, hasPlan, isCoachPrescribed, coachName } = todayInfo
  const plannedTotals = useMemo(() => calculateRegimenDayTotals(regimen), [regimen])

  if (!hasPlan || !regimen) {
    return (
      <section className="mb-4">
        <div
          onClick={() => nav('/diet-plan')}
          className="card emerald relative overflow-hidden group cursor-pointer border border-emerald-500/20 dark:border-emerald-500/15 bg-linear-to-br from-emerald-500/8 via-(--surface-1) to-teal-500/4 dark:from-emerald-950/25 dark:via-slate-900/50 dark:to-teal-950/20 transition-all duration-200 hover:border-emerald-500/35 hover:shadow-lg hover:shadow-emerald-500/5"
          data-tone="emerald"
          style={{ padding: '14px', marginBottom: 16, position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
          title={isFa ? 'ایجاد یا دریافت رژیم غذایی' : 'Create or get diet regimen'}
        >
          {/* Subtle Ambient Background Light */}
          <div
            aria-hidden="true"
            className="card-decor rounded-full bg-emerald-500"
            style={{ width: 140, height: 140, insetInlineEnd: -40, top: -50, opacity: 0.12, filter: 'blur(26px)', pointerEvents: 'none' }}
          />

          {/* Header Row */}
          <div className="flex items-center justify-between gap-3 relative z-10 mb-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="clipboard" tone="emerald" size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="m-0 text-sm font-black text-(--label) tracking-tight">
                    {isFa ? 'رژیم غذایی روزانه' : 'Daily Meal Plan'}
                  </h3>
                </div>
                <div className="text-[11.5px] text-(--label-2) mt-0.5 truncate">
                  {isFa ? 'برنامه وعده‌ها، زمان‌بندی و درشت‌مغذی‌ها' : 'Meal timing, macros, and daily nutrition targets'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                nav('/diet-plan')
              }}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={isFa ? 'ورود به تنظیم رژیم غذایی' : 'Diet plan details'}
              aria-label={isFa ? 'ورود به تنظیم رژیم غذایی' : 'Diet plan details'}
            >
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
            </button>
          </div>

          {/* General Overview Info & 3D Plate Illustration */}
          <div className="flex items-center justify-between gap-4 py-1 relative z-10">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-(--label-2) m-0 leading-relaxed">
                {isFa
                  ? 'برنامه غذایی هفتگی برای مدیریت درشت‌مغذی‌ها، کالری و زمان‌بندی وعده‌های روزانه. با تنظیم رژیم، اهداف غذایی شما به طور خودکار با کالری‌شمار همگام می‌شوند.'
                  : 'Weekly meal plan to manage macros, calories, and timed nutrition. Setting up a plan automatically syncs targets with your daily calorie tracker.'}
              </p>
            </div>

            <div className="relative shrink-0 flex items-center justify-center">
              <div className="absolute inset-0 bg-emerald-500/15 rounded-full blur-lg scale-90" />
              <DietPlate3dSvg size={74} className="relative z-10 transition-transform duration-300 group-hover:scale-105" />
            </div>
          </div>

          {/* Single CTA Button */}
          <div className="mt-3.5 pt-3 border-t border-black/5 dark:border-white/5 relative z-10">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                nav('/diet-plan')
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 active:scale-[0.98] transition-all cursor-pointer"
            >
             
              <span>{isFa ? 'تنظیم و دریافت برنامه رژیم' : 'Setup & Get Diet Plan'}</span>
              <Icon name="chevron-left" size={12} className="opacity-75" />
            </button>
          </div>
        </div>
      </section>
    )
  }

  const mealSlots = [
    { key: 'breakfast', label: 'صبحانه', items: regimen?.meals?.breakfast || [] },
    { key: 'lunch', label: 'ناهار', items: regimen?.meals?.lunch || [] },
    { key: 'dinner', label: 'شام', items: regimen?.meals?.dinner || [] },
    { key: 'snack', label: 'میان‌وعده', items: regimen?.meals?.snack || [] },
  ]

  return (
    <section className="mb-4">
      <div
        onClick={() => nav('/diet-plan')}
        className="card emerald"
        data-tone="emerald"
        style={{
          padding: '14px',
          marginBottom: 16,
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer',
          transition: 'transform 0.15s ease',
        }}
        onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
        onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
        title={isFa ? 'مشاهده و تنظیم رژیم هفتگی' : 'View weekly diet regimen'}
      >
        {/* Subtle Ambient Background Light */}
        <div
          aria-hidden="true"
          className="card-decor rounded-full bg-emerald-500"
          style={{ width: 150, height: 150, insetInlineEnd: -55, top: -65, opacity: 0.12, filter: 'blur(26px)', pointerEvents: 'none' }}
        />

        {/* Top Header Row */}
        <div className="flex items-center justify-between gap-2.5 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name="clipboard" tone="emerald" size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="m-0 text-sm font-black text-[var(--label)] leading-tight truncate">
                  {isFa ? 'رژیم غذایی روزانه' : 'Daily Meal Plan'}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                  {dayName} • {regimen.isRestDay ? (isFa ? 'استراحت' : 'Rest') : (isFa ? 'تمرینی' : 'Training')}
                </span>
                {isCoachPrescribed && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold inline-flex items-center gap-1">
                    <Icon name="shield" size={9} />
                    {isFa ? `مربی: ${coachName}` : coachName}
                  </span>
                )}
              </div>
              <p className="text-[11.5px] text-[var(--label-2)] m-0 mt-1 truncate">
                {planTitle || (isFa ? 'برنامه فعال رژیم تغذیه' : 'Active meal plan')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              nav('/diet-plan')
            }}
            className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={isFa ? 'مشاهده جزئیات رژیم' : 'View diet details'}
            aria-label={isFa ? 'مشاهده جزئیات رژیم' : 'View diet details'}
          >
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
          </button>
        </div>

        {/* Two-column hero glance (modeled after FastingTodayCard) */}
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold text-[var(--label-3)] truncate">
              {isFa ? 'کالری هدف رژیم امروز:' : 'Today’s Target Calorie:'}
            </div>
            <div className="mt-1 text-[26px] font-black font-mono tabular-nums tracking-tight leading-none truncate text-[var(--label)]">
              {toPersianDigits(regimen.targetKcal || plannedTotals?.kcal || 2000)}{' '}
              <span className="text-[13px] font-bold text-[var(--label-2)] font-sans">
                {isFa ? 'کیلوکالری' : 'kcal'}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-medium text-[var(--label-2)]">
                {isFa
                  ? `${toPersianDigits(plannedTotals?.mealsCount || mealSlots.filter(m => m.items.length > 0).length || 4)} وعده تنظیم‌شده`
                  : `${mealSlots.filter(m => m.items.length > 0).length || 4} planned meals`}
              </span>
              {isCoachPrescribed && (
                <>
                  <span className="text-[var(--label-3)] text-[10px]">•</span>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    {isFa ? 'تجویز اختصاصی' : 'Prescribed'}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Hero Diet Plate widget tile — modeled after Fasting card */}
          <div className="w-[88px] h-[88px] rounded-2xl flex flex-col items-center justify-center leading-none bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 shrink-0 relative overflow-hidden group/tile">
            <div className="absolute inset-0 bg-emerald-500/10 blur-md pointer-events-none" />
            <DietPlate3dSvg size={50} className="relative z-10 transition-transform duration-300 group-hover/tile:scale-110" />
            <span className="relative z-10 mt-1 text-[10px] font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
              {toPersianDigits(regimen.proteinGrams || 0)}g {isFa ? 'پروتئین' : 'prot'}
            </span>
          </div>
        </div>

        {/* Macro Targets Banner */}
        <div className="mt-3 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/5 p-2.5 flex items-center justify-between text-center gap-2">
          <div className="flex-1 min-w-0">
            <span className="text-[10px] text-[var(--label-3)] block mb-0.5 font-bold">{isFa ? 'پروتئین' : 'Protein'}</span>
            <span className="text-[13px] font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {toPersianDigits(regimen.proteinGrams || 0)}g
            </span>
          </div>
          <div className="w-[1px] h-6 bg-black/10 dark:bg-white/10" />
          <div className="flex-1 min-w-0">
            <span className="text-[10px] text-[var(--label-3)] block mb-0.5 font-bold">{isFa ? 'کربوهیدرات' : 'Carbs'}</span>
            <span className="text-[13px] font-bold text-[var(--label)] font-mono">
              {toPersianDigits(regimen.carbsGrams || 0)}g
            </span>
          </div>
          <div className="w-[1px] h-6 bg-black/10 dark:bg-white/10" />
          <div className="flex-1 min-w-0">
            <span className="text-[10px] text-[var(--label-3)] block mb-0.5 font-bold">{isFa ? 'چربی' : 'Fat'}</span>
            <span className="text-[13px] font-bold text-[var(--label)] font-mono">
              {toPersianDigits(regimen.fatGrams || 0)}g
            </span>
          </div>
        </div>

        {/* 4-Slots Compact Grid */}
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {mealSlots.map(slot => {
            const slotKcal = slot.items.reduce((s, x) => s + (x.kcal || 0), 0)
            const count = slot.items.length
            return (
              <div
                key={slot.key}
                className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex items-center justify-between text-xs transition-colors hover:border-emerald-500/30"
              >
                <div className="min-w-0">
                  <span className="font-bold text-[var(--label)] block truncate">{slot.label}</span>
                  <span className="text-[10px] text-[var(--label-3)] truncate block mt-0.5">
                    {count > 0 ? `${toPersianDigits(count)} قلم غذا` : (isFa ? 'ثبت نشده' : 'None')}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold shrink-0 mr-1.5">
                  {toPersianDigits(slotKcal)}
                </span>
              </div>
            )
          })}
        </div>

        {/* Subtle Coach Note */}
        {regimen.coachNotes && (
          <div className="mt-2.5 text-[11px] text-[var(--label-2)] truncate flex items-center gap-1.5 opacity-85">
            <Icon name="sparkles" className="shrink-0 text-amber-500" style={{ fontSize: 11 }} />
            <span className="truncate">{regimen.coachNotes}</span>
          </div>
        )}

        {/* Sync & Action Footer */}
        <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1.5 text-[var(--label-3)] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{isFa ? 'همگام با کالری‌شمار و درشت‌مغذی‌ها' : 'Synced with Calorie Tracker'}</span>
          </div>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5">
            {isFa ? 'مشاهده و ویرایش' : 'View & Edit'}
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={11} />
          </span>
        </div>
      </div>
    </section>
  )
}
