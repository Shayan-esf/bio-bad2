import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import ProteinWheyShakerSvg from './components/ProteinWheyShakerSvg.jsx'
import CreatineTubSvg from './components/CreatineTubSvg.jsx'
import {
  calcDailyProteinTarget,
  getNutritionDayLog,
} from '../../../../lib/nutrition/nutrition.js'

export default function NutritionTodayCard({ S, todayISO: iso }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  const targets = S?.nutrition?.targets || {}
  const targetProtein = useMemo(() => calcDailyProteinTarget(S), [S])
  const targetCreatine = targets.creatineTarget || 5
  const activeVitamins = targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin']
  const activeMedicalSupplements = targets.activeMedicalSupplements || []

  // All active supplements (Coach prescribed, Custom user, Medical catalog, Profile)
  const allActiveSupplements = useMemo(() => {
    const list = []
    const seen = new Set()

    const coachList = S?.dietPlan?.supplements || S?.nutrition?.prescribedSupplements || S?.profile?.prescribedSupplements || []
    coachList.forEach((c, idx) => {
      const id = `coach_rx_${idx}_${c.name}`
      list.push({ id, name: c.name, timing: c.timing, dosage: c.dosage, isCoach: true })
      seen.add(c.name)
    })

    const customList = S?.nutrition?.targets?.customSupplements || []
    customList.forEach(c => {
      if (!seen.has(c.name)) {
        list.push({ id: c.id, name: c.name, timing: c.timing, dosage: c.dosage, isCustom: true })
        seen.add(c.name)
      }
    })

    const medList = targets.activeMedicalSupplements || []
    medList.forEach(mId => {
      if (!seen.has(mId)) {
        list.push({ id: mId, name: mId, isMed: true })
        seen.add(mId)
      }
    })

    return list
  }, [
    S?.dietPlan?.supplements,
    S?.nutrition?.prescribedSupplements,
    S?.profile?.prescribedSupplements,
    S?.nutrition?.targets?.customSupplements,
    targets.activeMedicalSupplements,
  ])

  // User preference: default false, enabled via NutritionSettingsSection OR auto-shown if active supplements exist
  const showVitamins = Boolean(targets.showVitaminsInTodayCard)
  const showSupplementsTile = allActiveSupplements.length > 0 || Boolean(targets.showMedicalInTodayCard)

  const dayLog = useMemo(() => getNutritionDayLog(S, iso), [S?.nutrition?.logs, iso])
  const proteinConsumed = Math.round(dayLog.protein || 0)
  const creatineConsumed = Math.round((dayLog.creatine || 0) * 10) / 10
  const vitaminsTakenCount = (dayLog.vitamins || []).filter(v => activeVitamins.includes(v)).length

  // Count taken supplements from active roster
  const takenSupplementsCount = (dayLog.medicalSupplements || []).filter(id =>
    allActiveSupplements.some(s => s.id === id || s.name === id)
  ).length

  const totalSupplements = allActiveSupplements.length || activeMedicalSupplements.length
  const effectiveTakenSupplements = allActiveSupplements.length > 0
    ? takenSupplementsCount
    : (dayLog.medicalSupplements || []).filter(m => activeMedicalSupplements.includes(m)).length
  const leftSupplements = Math.max(0, totalSupplements - effectiveTakenSupplements)
  const supplementsPct = totalSupplements > 0
    ? Math.min(100, Math.round((effectiveTakenSupplements / totalSupplements) * 100))
    : 0

  const proteinPct = targetProtein > 0 ? Math.min(100, Math.round((proteinConsumed / targetProtein) * 100)) : 0
  const creatinePct = targetCreatine > 0 ? Math.min(100, Math.round((creatineConsumed / targetCreatine) * 100)) : 0

  // Grid columns based on visible widgets
  let colsClass = 'grid-cols-2'
  const totalExtra = (showVitamins ? 1 : 0) + (showSupplementsTile ? 1 : 0)
  if (totalExtra === 1) colsClass = 'grid-cols-2 sm:grid-cols-3'
  if (totalExtra === 2) colsClass = 'grid-cols-2 sm:grid-cols-4'

  return (
    <section className="mb-4">
      <div
        className="card amber"
        data-tone="amber"
        onClick={() => nav('/nutrition')}
        style={{
          padding: '16px',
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: 15,
                    fontWeight: 800,
                    color: 'var(--label)',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {isFa ? 'تغذیه و پروتئین روز' : t('Daily Nutrition')}
                </h3>
              </div>
              <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
                {isFa
                  ? `${toPersianDigits(proteinConsumed)} از ${toPersianDigits(targetProtein)} گرم پروتئین • ${toPersianDigits(proteinPct)}٪`
                  : `${proteinConsumed} of ${targetProtein}g protein • ${proteinPct}%`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              nav('/nutrition')
            }}
            className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={isFa ? 'مشاهده صفحه اختصاصی تغذیه و مکمل‌ها' : t('View details')}
            aria-label={t('View details')}
          >
            <Icon name="chevronRight" style={{ fontSize: 13 }} />
          </button>
        </div>

        {/* Enhanced Tactile Metric Tiles (Whey/Protein & Creatine Default with 3D Vector Icons) */}
        <div className={`grid ${colsClass} gap-2.5`}>
          {/* 1. Protein Tile */}
          <div className="relative p-3 rounded-2xl bg-gradient-to-b from-amber-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-amber-500/20 dark:border-amber-400/15 flex flex-col justify-between overflow-hidden group">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none -mr-6 -mt-6" />

            {/* Header with Title and 3D Shaker Vector Icon */}
            <div className="relative z-10 flex items-start justify-between gap-1">
              <div className="min-w-0">
                <span className="font-bold text-[var(--label-2)] text-[11px] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  {isFa ? 'پروتئین (وی)' : 'Protein (Whey)'}
                </span>
                <div className="mt-1">
                  <span className="font-black text-amber-500 px-1.5 py-0.5 rounded-md bg-amber-500/10 text-[10px]">
                    {toPersianDigits(proteinPct)}٪
                  </span>
                </div>
              </div>

              {/* 3D Shaker Bottle Vector */}
              <div className="shrink-0 -mt-1 group-hover:scale-105 transition-transform duration-200">
                <ProteinWheyShakerSvg size={46} fillPct={proteinPct} />
              </div>
            </div>

            <div className="relative z-10 my-2">
              <div className="flex items-baseline gap-1">
                <span className="text-[22px] font-black tracking-tight text-[var(--label)] leading-none">
                  {toPersianDigits(proteinConsumed)}
                </span>
                <span className="text-[11px] font-medium text-[var(--label-2)]">
                  / {toPersianDigits(targetProtein)} {isFa ? 'گرم' : 'g'}
                </span>
              </div>
            </div>

            {/* Tactile High-Glow Progress Track */}
            <div className="relative z-10 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden p-[1px]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-500 ease-out"
                style={{ width: `${proteinPct}%` }}
              />
            </div>
          </div>

          {/* 2. Creatine Tile */}
          <div className="relative p-3 rounded-2xl bg-gradient-to-b from-emerald-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-emerald-500/20 dark:border-emerald-400/15 flex flex-col justify-between overflow-hidden group">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none -mr-6 -mt-6" />

            {/* Header with Title and 3D Creatine Tub Vector Icon */}
            <div className="relative z-10 flex items-start justify-between gap-1">
              <div className="min-w-0">
                <span className="font-bold text-[var(--label-2)] text-[11px] flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${creatineConsumed >= targetCreatine ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                  {isFa ? 'کراتین' : 'Creatine'}
                </span>
                <div className="mt-1">
                  <span
                    className={`font-black px-1.5 py-0.5 rounded-md text-[10px] ${
                      creatineConsumed >= targetCreatine
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-blue-500/10 text-blue-500'
                    }`}
                  >
                    {creatineConsumed >= targetCreatine
                      ? (isFa ? 'تکمیل ✓' : 'Done ✓')
                      : `${toPersianDigits(creatinePct)}٪`}
                  </span>
                </div>
              </div>

              {/* 3D Creatine Tub Vector */}
              <div className="shrink-0 -mt-1 group-hover:scale-105 transition-transform duration-200">
                <CreatineTubSvg size={46} isCompleted={creatineConsumed >= targetCreatine} />
              </div>
            </div>

            <div className="relative z-10 my-2">
              <div className="flex items-baseline gap-1">
                <span className="text-[22px] font-black tracking-tight text-[var(--label)] leading-none">
                  {toPersianDigits(creatineConsumed)}
                </span>
                <span className="text-[11px] font-medium text-[var(--label-2)]">
                  / {toPersianDigits(targetCreatine)} {isFa ? 'گرم' : 'g'}
                </span>
              </div>
            </div>

            {/* Tactile High-Glow Progress Track */}
            <div className="relative z-10 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden p-[1px]">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  creatineConsumed >= targetCreatine
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                    : 'bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]'
                }`}
                style={{ width: `${creatinePct}%` }}
              />
            </div>
          </div>

          {/* 3. Optional Vitamins Tile (Enabled via Settings) */}
          {showVitamins && (
            <div className="relative p-3 rounded-2xl bg-gradient-to-b from-purple-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-purple-500/20 dark:border-purple-400/15 flex flex-col justify-between overflow-hidden">
              <div className="relative z-10 flex items-center justify-between gap-1 text-[11px]">
                <span className="font-bold text-[var(--label-2)]">{isFa ? 'ویتامین‌ها' : 'Vitamins'}</span>
                <span className="font-black text-purple-500 px-1.5 py-0.5 rounded-md bg-purple-500/10 text-[10px]">
                  {toPersianDigits(vitaminsTakenCount)}/{toPersianDigits(activeVitamins.length)}
                </span>
              </div>
              <div className="relative z-10 my-2.5">
                <div className="text-[12px] font-extrabold text-[var(--label)]">
                  {vitaminsTakenCount === activeVitamins.length && activeVitamins.length > 0 ? (
                    <span className="text-emerald-500 text-[11px] font-black">{isFa ? 'کامل مصرف شد' : 'Complete'}</span>
                  ) : (
                    <span>
                      {toPersianDigits(Math.max(0, activeVitamins.length - vitaminsTakenCount))}{' '}
                      <span className="text-[10px] font-medium text-[var(--label-3)]">
                        {isFa ? 'مورد مانده' : 'left'}
                      </span>
                    </span>
                  )}
                </div>
              </div>
              <div className="relative z-10 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 shadow-[0_0_6px_rgba(168,85,247,0.4)] transition-all duration-300"
                  style={{
                    width: `${activeVitamins.length > 0 ? (vitaminsTakenCount / activeVitamins.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* 4. Smart Supplements Tile (Auto-shown when active or coach-prescribed) */}
          {showSupplementsTile && (
            <div className="relative p-3 rounded-2xl bg-gradient-to-b from-indigo-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-indigo-500/20 dark:border-indigo-400/15 flex flex-col justify-between overflow-hidden">
              <div className="relative z-10 flex items-center justify-between gap-1 text-[11px]">
                <span className="font-bold text-[var(--label-2)] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                  <span>{isFa ? 'مکمل‌های روز' : 'Supplements'}</span>
                </span>
                <span className="font-black text-indigo-500 px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-[10px]">
                  {toPersianDigits(effectiveTakenSupplements)}/{toPersianDigits(totalSupplements)}
                </span>
              </div>
              <div className="relative z-10 my-2.5">
                <div className="text-[12px] font-extrabold text-[var(--label)]">
                  {effectiveTakenSupplements >= totalSupplements && totalSupplements > 0 ? (
                    <span className="text-emerald-500 text-[11px] font-black">{isFa ? 'کامل مصرف شد ✓' : 'Complete ✓'}</span>
                  ) : (
                    <span>
                      {toPersianDigits(leftSupplements)}{' '}
                      <span className="text-[10px] font-medium text-[var(--label-3)]">
                        {isFa ? 'مورد مانده' : 'left'}
                      </span>
                    </span>
                  )}
                </div>
              </div>
              <div className="relative z-10 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    effectiveTakenSupplements >= totalSupplements && totalSupplements > 0
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                      : 'bg-gradient-to-r from-indigo-500 to-violet-400 shadow-[0_0_6px_rgba(99,102,241,0.4)]'
                  }`}
                  style={{
                    width: `${supplementsPct}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
