import { useMemo } from 'react'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../../components/ui/Icon.jsx'
import { VITAMIN_CATALOG } from '../../../../../lib/nutrition/nutrition.js'

export default function NutritionHeroGauge({
  targetProtein,
  targetCreatine,
  activeVitamins,
  dayLog,
  onToggleVitamin,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const proteinConsumed = Math.round(dayLog.protein || 0)
  const creatineConsumed = Math.round((dayLog.creatine || 0) * 10) / 10
  const vitaminsTaken = dayLog.vitamins || []

  const proteinPct = targetProtein > 0 ? Math.min(100, Math.round((proteinConsumed / targetProtein) * 100)) : 0
  const creatinePct = targetCreatine > 0 ? Math.min(100, Math.round((creatineConsumed / targetCreatine) * 100)) : 0

  const activeVitaminObjects = useMemo(() => {
    return VITAMIN_CATALOG.filter(v => activeVitamins.includes(v.id))
  }, [activeVitamins])

  return (
    <div className="card amber p-5 mb-5 rounded-2xl bg-[var(--surface)] border border-amber-500/20 shadow-xs relative overflow-hidden backdrop-blur-xs">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <CardIcon name="flame" tone="amber" size="md" />
          <div>
            <h3 className="m-0 text-[16px] font-extrabold text-[var(--label)]">
              {isFa ? 'هدف و دستاورد تغذیه امروز' : 'Today Nutrition Target'}
            </h3>
            <p className="m-0 text-[12px] text-[var(--label-2)]">
              {proteinPct >= 100
                ? (isFa ? 'عالی! هدف پروتئین امروز تکمیل شد' : 'Target reached!')
                : (isFa ? `${toPersianDigits(Math.max(0, targetProtein - proteinConsumed))} گرم تا تحقق کامل هدف روزانه` : `${Math.max(0, targetProtein - proteinConsumed)}g to goal`)}
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-[11px] font-bold ${
            proteinPct >= 100
              ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
              : proteinPct >= 50
                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
          }`}
        >
          {toPersianDigits(proteinPct)}٪ {isFa ? 'تکمیل' : 'Done'}
        </span>
      </div>

      {/* Main Dual Gauges (Protein & Creatine) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        {/* Protein Large Meter */}
        <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[13px] font-bold text-[var(--label)] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              {isFa ? 'پروتئین خالص' : 'Pure Protein'}
            </span>
            <span className="text-[12px] font-semibold text-[var(--label-2)]">
              {toPersianDigits(proteinConsumed)} / {toPersianDigits(targetProtein)} {isFa ? 'گرم' : 'g'}
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden mb-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
              style={{ width: `${proteinPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-[var(--label-3)]">
            <span>۰ {isFa ? 'گرم' : 'g'}</span>
            <span>{isFa ? 'هدف:' : 'Goal:'} {toPersianDigits(targetProtein)} {isFa ? 'گرم' : 'g'}</span>
          </div>
        </div>

        {/* Creatine Large Meter */}
        <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[13px] font-bold text-[var(--label)] flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${creatineConsumed >= targetCreatine ? 'bg-emerald-500' : 'bg-blue-500'}`} />
              {isFa ? 'کراتین مونوهیدرات' : 'Creatine Monohydrate'}
            </span>
            <span className="text-[12px] font-semibold text-[var(--label-2)]">
              {toPersianDigits(creatineConsumed)} / {toPersianDigits(targetCreatine)} {isFa ? 'گرم' : 'g'}
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden mb-2">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                creatineConsumed >= targetCreatine ? 'bg-emerald-500' : 'bg-gradient-to-r from-blue-500 to-cyan-500'
              }`}
              style={{ width: `${creatinePct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-[var(--label-3)]">
            <span>۰ {isFa ? 'گرم' : 'g'}</span>
            <span className={creatineConsumed >= targetCreatine ? 'text-emerald-500 font-bold' : ''}>
              {creatineConsumed >= targetCreatine ? (isFa ? 'دوز روزانه تامین شد' : 'Completed') : `${isFa ? 'هدف:' : 'Goal:'} ${toPersianDigits(targetCreatine)} ${isFa ? 'گ' : 'g'}`}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Essential Vitamins Checklist */}
      <div className="pt-3 border-t border-black/5 dark:border-white/5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-[12px] font-bold text-[var(--label)] flex items-center gap-1.5">
            <Icon name="sparkles" style={{ fontSize: 13, color: 'var(--accent)' }} />
            {isFa ? 'ویتامین‌ها و ریزمغذی‌های ضروری امروز (کلیک برای ثبت/لغو):' : 'Essential Vitamins (tap to toggle):'}
          </span>
          <span className="text-[11px] font-semibold text-[var(--label-2)]">
            {toPersianDigits(vitaminsTaken.length)} {isFa ? 'از' : 'of'} {toPersianDigits(activeVitaminObjects.length)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeVitaminObjects.map(vit => {
            const isTaken = vitaminsTaken.includes(vit.id)
            return (
              <button
                key={vit.id}
                type="button"
                onClick={() => onToggleVitamin(vit.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[12px] font-medium transition-all cursor-pointer ${
                  isTaken
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold shadow-xs'
                    : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 text-[var(--label-2)] hover:border-black/10 dark:hover:border-white/10'
                }`}
                title={isTaken ? (isFa ? 'مصرف شده - کلیک برای لغو' : 'Taken') : (isFa ? 'کلیک برای ثبت مصرف' : 'Not taken')}
              >
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${isTaken ? 'bg-emerald-500 text-white' : 'bg-black/10 dark:bg-white/10'}`}>
                  {isTaken ? '✓' : ''}
                </span>
                <span>{vit.title}</span>
                <span className="text-[10px] opacity-70">({vit.dose})</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
