import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  getTodayRegimen,
  calculateRegimenDayTotals,
} from '../../../../lib/diet/diet-service.js'
import PlanExportModal from '../../../../components/plan/PlanExportModal.jsx'

export default function DietRegimenTodayCard({ S, todayISO }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)

  const dateStr = todayISO || new Date().toISOString().split('T')[0]
  const todayInfo = useMemo(() => getTodayRegimen(S, dateStr, false), [S?.dietPlan, dateStr])
  const { regimen, dayName, planTitle, hasPlan, isCoachPrescribed, coachName } = todayInfo
  const plannedTotals = useMemo(() => calculateRegimenDayTotals(regimen), [regimen])

  if (!hasPlan || !regimen) {
    return (
      <section className="mb-4">
        <div
          onClick={() => nav('/diet-plan')}
          className="card emerald"
          data-tone="emerald"
          style={{
            padding: '16px',
            position: 'relative',
            overflow: 'hidden',
            cursor: 'pointer',
            transition: 'transform 0.15s ease',
          }}
          onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
          onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
          title={isFa ? 'ایجاد یا دریافت رژیم هفتگی' : 'Create or get diet regimen'}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CardIcon name="clipboard" tone="emerald" size="md" />
              <div>
                <h3 className="m-0 text-sm font-black text-[var(--label)]">
                  {isFa ? 'رژیم غذایی روزانه' : 'Daily Meal Plan'}
                </h3>
                <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
                  {isFa ? 'هنوز برنامه‌ای تنظیم نشده • برای ایجاد یا دریافت کلیک کنید' : 'No plan active • Click to set up'}
                </p>
              </div>
            </div>
            <Icon name="chevron-left" className="text-[var(--label-3)]" style={{ fontSize: 16 }} />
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
          padding: '16px',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer',
          transition: 'transform 0.15s ease',
        }}
        onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
        onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
        title={isFa ? 'مشاهده و تنظیم رژیم هفتگی' : 'View weekly diet regimen'}
      >
        {/* Coach Prescribed Ribbon */}
        {isCoachPrescribed && (
          <div className="mb-3 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/20 via-blue-500/15 to-emerald-500/20 border border-emerald-500/30 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-amber-500 font-bold shrink-0">★</span>
              <span className="font-extrabold text-emerald-800 dark:text-emerald-300 text-[11px] truncate">
                رژیم اختصاصی تجویز مربی: {coachName || 'مربی رسمی بیو پاد'}
              </span>
            </div>
            <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-600 text-white shrink-0">
              تایید مربی
            </span>
          </div>
        )}

        {/* Top Header Row */}
        <div className="flex items-center justify-between gap-2.5 mb-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name="clipboard" tone="emerald" size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="m-0 text-[15px] font-black text-[var(--label)] tracking-tight truncate">
                  {isFa ? 'رژیم غذایی روز' : 'Daily Meal Plan'}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                  {dayName} • {regimen.isRestDay ? (isFa ? 'استراحت' : 'Rest') : (isFa ? 'تمرینی' : 'Training')}
                </span>
              </div>
              <div className="muted small text-[11.5px] mt-0.5 truncate">
                {isFa
                  ? `هدف: ${toPersianDigits(regimen.targetKcal || 2000)} کیلوکالری • ${toPersianDigits(regimen.proteinGrams || 0)} گرم پروتئین`
                  : `Target: ${regimen.targetKcal || 2000} kcal • ${regimen.proteinGrams || 0}g protein`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="w-8 h-8 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={isFa ? 'خروجی رسمی و PDF' : 'Export PDF'}
            >
              <Icon name="file" style={{ fontSize: 13 }} />
            </button>
            <button
              type="button"
              onClick={() => nav('/diet-plan')}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={isFa ? 'مشاهده جزئیات رژیم' : 'View diet details'}
            >
              <Icon name="chevronRight" style={{ fontSize: 13 }} />
            </button>
          </div>
        </div>

        {/* Macro Targets Banner */}
        <div className="rounded-xl bg-black/5 dark:bg-white/5 p-2.5 mb-3 flex items-center justify-between text-center gap-2">
          <div className="flex-1 min-w-0">
            <span className="text-[10.5px] text-[var(--label-3)] block mb-0.5 font-medium">{isFa ? 'کالری هدف' : 'Target Kcal'}</span>
            <span className="text-[14px] font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {toPersianDigits(regimen.targetKcal || 2000)}
            </span>
          </div>
          <div className="w-[1px] h-6 bg-black/10 dark:bg-white/10" />
          <div className="flex-1 min-w-0">
            <span className="text-[10.5px] text-[var(--label-3)] block mb-0.5 font-medium">{isFa ? 'پروتئین' : 'Protein'}</span>
            <span className="text-[13px] font-bold text-[var(--label)] font-mono">
              {toPersianDigits(regimen.proteinGrams || 0)}g
            </span>
          </div>
          <div className="w-[1px] h-6 bg-black/10 dark:bg-white/10" />
          <div className="flex-1 min-w-0">
            <span className="text-[10.5px] text-[var(--label-3)] block mb-0.5 font-medium">{isFa ? 'کربوهیدرات' : 'Carbs'}</span>
            <span className="text-[13px] font-bold text-[var(--label)] font-mono">
              {toPersianDigits(regimen.carbsGrams || 0)}g
            </span>
          </div>
          <div className="w-[1px] h-6 bg-black/10 dark:bg-white/10" />
          <div className="flex-1 min-w-0">
            <span className="text-[10.5px] text-[var(--label-3)] block mb-0.5 font-medium">{isFa ? 'چربی' : 'Fat'}</span>
            <span className="text-[13px] font-bold text-[var(--label)] font-mono">
              {toPersianDigits(regimen.fatGrams || 0)}g
            </span>
          </div>
        </div>

        {/* 4-Slots Compact Grid */}
        <div className="grid grid-cols-2 gap-2">
          {mealSlots.map(slot => {
            const slotKcal = slot.items.reduce((s, x) => s + (x.kcal || 0), 0)
            const count = slot.items.length
            return (
              <div
                key={slot.key}
                className="p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex items-center justify-between text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-[var(--label)] block truncate">{slot.label}</span>
                  <span className="text-[10.5px] text-[var(--label-3)] truncate block">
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
          <div className="mt-2.5 text-[11px] text-[var(--label-2)] truncate flex items-center gap-1.5 opacity-80">
            <Icon name="sparkles" className="shrink-0 text-amber-500" style={{ fontSize: 11 }} />
            <span className="truncate">{regimen.coachNotes}</span>
          </div>
        )}
      </div>

      {/* Quick Universal Plan PDF Export Modal */}
      <PlanExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        mode="athlete"
        athlete={S?.profile || { name: 'ورزشکار بیوپاد', weightKg: S?.profile?.weight || 75 }}
        routines={S?.routines || []}
        dietPlan={S?.dietPlan}
        nutrition={S?.nutrition}
        coachName={coachName || 'مربی رسمی بیوپاد'}
        gymName="سامانه هوشمند بیوپاد (BioPod Performance)"
      />
    </section>
  )
}
