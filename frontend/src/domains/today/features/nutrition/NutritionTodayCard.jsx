import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import {
  calcDailyProteinTarget,
  getNutritionDayLog,
  addNutritionEntry,
  DEFAULT_NUTRITION_PRESETS,
} from '../../../../lib/nutrition/nutrition.js'

export default function NutritionTodayCard({ S, todayISO: iso }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const targets = S?.nutrition?.targets || {}
  const targetProtein = useMemo(() => calcDailyProteinTarget(S), [S])
  const targetCreatine = targets.creatineTarget || 5
  const activeVitamins = targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin']
  const activeMedicalSupplements = targets.activeMedicalSupplements || []

  const dayLog = useMemo(() => getNutritionDayLog(S, iso), [S?.nutrition?.logs, iso])
  const proteinConsumed = Math.round(dayLog.protein || 0)
  const creatineConsumed = Math.round((dayLog.creatine || 0) * 10) / 10
  const vitaminsTakenCount = (dayLog.vitamins || []).filter(v => activeVitamins.includes(v)).length
  const medicalTakenCount = (dayLog.medicalSupplements || []).filter(m => activeMedicalSupplements.includes(m)).length

  const proteinPct = targetProtein > 0 ? Math.min(100, Math.round((proteinConsumed / targetProtein) * 100)) : 0
  const creatinePct = targetCreatine > 0 ? Math.min(100, Math.round((creatineConsumed / targetCreatine) * 100)) : 0

  // Top 3 quick presets
  const presets = S?.nutrition?.presets || DEFAULT_NUTRITION_PRESETS
  const quickPicks = useMemo(() => {
    return presets.slice(0, 3)
  }, [presets])

  const handleQuickAdd = (e, preset) => {
    e.stopPropagation()
    update(s => {
      s.nutrition = addNutritionEntry(s.nutrition, iso, {
        presetId: preset.id,
        title: preset.title,
        proteinGrams: preset.proteinGrams || 0,
        creatineGrams: preset.creatineGrams || 0,
        type: preset.type,
      })
    })

    const msg = isFa
      ? `ثبت شد: ${preset.title}`
      : `Added: ${preset.title}`
    toast(msg)
  }

  return (
    <section className="mb-4">
      <div
        className="card amber"
        data-tone="amber"
        onClick={() => nav('/nutrition')}
        style={{
          padding: '16px 16px',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          transition: 'transform 0.15s ease',
        }}
        onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
        onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
      >
        {/* Top Header Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <CardIcon name="flame" tone="amber" size="md" />
            <div style={{ minWidth: 0 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 15,
                  fontWeight: 700,
                  color: 'var(--label)',
                  letterSpacing: '-0.02em',
                }}
              >
                {isFa ? 'تغذیه و پروتئین روز' : t('Daily Nutrition')}
              </h3>
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: 12,
                  color: 'var(--label-2)',
                }}
              >
                {isFa
                  ? `${toPersianDigits(proteinConsumed)} از ${toPersianDigits(targetProtein)} گرم پروتئین • ${toPersianDigits(proteinPct)}٪`
                  : `${proteinConsumed} of ${targetProtein}g protein • ${proteinPct}%`}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={isFa ? 'مشاهده صفحه اختصاصی تغذیه و مکمل‌ها' : t('View details')}
            aria-label={t('View details')}
          >
            <Icon name="chevronRight" style={{ fontSize: 13 }} />
          </button>
        </div>

        {/* Micro Gauges (Protein, Creatine, Vitamins, and Medical if enabled) */}
        <div className={`grid ${activeMedicalSupplements.length > 0 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'} gap-2.5 mb-3.5`}>
          {/* 1. Protein Progress Tile */}
          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 text-[11px] text-[var(--label-2)]">
              <span>{isFa ? 'پروتئین' : 'Protein'}</span>
              <span className="font-bold text-amber-500">{toPersianDigits(proteinPct)}٪</span>
            </div>
            <div className="mt-1.5 mb-2 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-300"
                style={{ width: `${proteinPct}%` }}
              />
            </div>
            <span className="text-[12px] font-extrabold text-[var(--label)]">
              {toPersianDigits(proteinConsumed)} <span className="text-[10px] font-normal text-[var(--label-3)]">{isFa ? 'گرم' : 'g'}</span>
            </span>
          </div>

          {/* 2. Creatine Tile */}
          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 text-[11px] text-[var(--label-2)]">
              <span>{isFa ? 'کراتین' : 'Creatine'}</span>
              <span className={`font-bold ${creatineConsumed >= targetCreatine ? 'text-emerald-500' : 'text-[var(--label-3)]'}`}>
                {creatineConsumed >= targetCreatine ? (isFa ? 'تکمیل' : 'Done') : `${toPersianDigits(creatinePct)}٪`}
              </span>
            </div>
            <div className="mt-1.5 mb-2 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${creatineConsumed >= targetCreatine ? 'bg-emerald-500' : 'bg-blue-500'}`}
                style={{ width: `${creatinePct}%` }}
              />
            </div>
            <span className="text-[12px] font-extrabold text-[var(--label)]">
              {toPersianDigits(creatineConsumed)} <span className="text-[10px] font-normal text-[var(--label-3)]">/ {toPersianDigits(targetCreatine)} {isFa ? 'گ' : 'g'}</span>
            </span>
          </div>

          {/* 3. Vitamins Tile */}
          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 text-[11px] text-[var(--label-2)]">
              <span>{isFa ? 'ویتامین‌ها' : 'Vitamins'}</span>
              <span className="font-bold text-purple-500">
                {toPersianDigits(vitaminsTakenCount)}/{toPersianDigits(activeVitamins.length)}
              </span>
            </div>
            <div className="mt-1.5 mb-2 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-purple-500 transition-all duration-300"
                style={{ width: `${activeVitamins.length > 0 ? (vitaminsTakenCount / activeVitamins.length) * 100 : 0}%` }}
              />
            </div>
            <span className="text-[12px] font-extrabold text-[var(--label)]">
              {vitaminsTakenCount === activeVitamins.length && activeVitamins.length > 0 ? (
                <span className="text-emerald-500 text-[11px]">{isFa ? 'همه مصرف شد' : 'Complete'}</span>
              ) : (
                <span>{toPersianDigits(activeVitamins.length - vitaminsTakenCount)} <span className="text-[10px] font-normal text-[var(--label-3)]">{isFa ? 'باقی‌مانده' : 'left'}</span></span>
              )}
            </span>
          </div>

          {/* 4. Medical / Health Supplements Tile (Active when configured) */}
          {activeMedicalSupplements.length > 0 && (
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1 text-[11px] text-[var(--label-2)]">
                <span>{isFa ? 'مکمل دارویی' : 'Therapeutic'}</span>
                <span className="font-bold text-indigo-500">
                  {toPersianDigits(medicalTakenCount)}/{toPersianDigits(activeMedicalSupplements.length)}
                </span>
              </div>
              <div className="mt-1.5 mb-2 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${(medicalTakenCount / activeMedicalSupplements.length) * 100}%` }}
                />
              </div>
              <span className="text-[12px] font-extrabold text-[var(--label)]">
                {medicalTakenCount === activeMedicalSupplements.length ? (
                  <span className="text-emerald-500 text-[11px]">{isFa ? 'همه مصرف شد' : 'Complete'}</span>
                ) : (
                  <span>{toPersianDigits(activeMedicalSupplements.length - medicalTakenCount)} <span className="text-[10px] font-normal text-[var(--label-3)]">{isFa ? 'باقی‌مانده' : 'left'}</span></span>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Quick Add Presets Strip */}
        <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-medium text-[var(--label-3)] flex-none pl-1">
            {isFa ? 'ثبت سریع:' : 'Quick add:'}
          </span>
          {quickPicks.map(preset => (
            <button
              key={preset.id}
              type="button"
              onClick={e => handleQuickAdd(e, preset)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-[11px] font-semibold text-[var(--label)] transition-colors cursor-pointer shrink-0"
              title={isFa ? `ثبت ${preset.title}` : `Add ${preset.title}`}
            >
              <span className="text-amber-500 text-[12px] font-bold">+</span>
              <span className="truncate max-w-[120px]">{preset.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
