import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import {
  GLP1_DRUGS,
  getInjectionPhase,
  getNextShotCountdown,
  calculateGlp1ProteinTarget,
  getAggregatedProteinToday,
  addGlp1MealLog,
  addGlp1Injection,
  Glp1MealQuickLogModal,
  Glp1LogShotModal,
} from '@domains/nutrition/index.js'

export default function Glp1TodayCard({ S, todayISO }) {
  const nav = useNavigate()
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [isMealModalOpen, setIsMealModalOpen] = useState(false)
  const [isShotModalOpen, setIsShotModalOpen] = useState(false)

  const dateStr = todayISO || new Date().toISOString().split('T')[0]
  const glp1 = S?.glp1 || {}
  const protocol = glp1.protocol || { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5 }
  const injections = glp1.injections || []
  const lastShot = injections[0] || null

  const activeDrug = GLP1_DRUGS[protocol.drugId] || GLP1_DRUGS.semaglutide

  // Hours elapsed since last injection
  const hoursSinceShot = useMemo(() => {
    if (!lastShot?.date) return null
    const diffMs = Date.now() - new Date(lastShot.date).getTime()
    return Math.max(0, Math.round(diffMs / 3600000))
  }, [lastShot?.date])

  // Active Pharmacokinetic Phase
  const phaseInfo = useMemo(() => {
    return getInjectionPhase(hoursSinceShot, activeDrug.type)
  }, [hoursSinceShot, activeDrug.type])

  // Countdown to next shot
  const countdown = useMemo(() => {
    return getNextShotCountdown(lastShot?.date, activeDrug.frequencyHours)
  }, [lastShot?.date, activeDrug.frequencyHours])

  // Protein targets & progress
  const bodyWeight = S?.profile?.weight || S?.bodyweight?.at(-1)?.w || 70
  const proteinTarget = useMemo(() => {
    return calculateGlp1ProteinTarget(bodyWeight).minGrams
  }, [bodyWeight])

  const todayProtein = useMemo(() => {
    return getAggregatedProteinToday(S, dateStr)
  }, [S, dateStr])

  const proteinProgress = Math.min(100, Math.round((todayProtein / Math.max(1, proteinTarget)) * 100))
  const proteinGap = Math.max(0, proteinTarget - todayProtein)

  // Handlers
  const handleSaveMeal = mealData => {
    update(s => ({
      ...s,
      glp1: addGlp1MealLog(s.glp1, mealData),
    }))
    toast?.('وعده غذایی و بازخورد هوشمند ثبت شد')
  }

  const handleSaveShot = shotData => {
    update(s => ({
      ...s,
      glp1: addGlp1Injection(s.glp1, shotData),
    }))
    toast?.('تزریق جدید با موفقیت ثبت شد')
  }

  return (
    <>
      <section className="mb-4" dir="rtl">
        <div
          className="rounded-3xl border border-purple-500/20 bg-linear-to-br from-purple-500/10 via-(--surface-1) to-(--surface-2) p-4 shadow-xs text-start transition-all"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div
              className="flex items-center gap-2.5 cursor-pointer"
              onClick={() => nav('/glp1')}
            >
              <div className="w-9 h-9 rounded-2xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Icon name="cross" size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-(--label)">همیار بیومتابولیک GLP-1</h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold">
                    پرو
                  </span>
                </div>
                <p className="text-[11px] text-(--label-3)">
                  {activeDrug.brandFa.split(' / ')[0]} · {toPersianDigits(protocol.currentDoseMg || activeDrug.defaultDoseMg)} {activeDrug.unit}
                </p>
              </div>
            </div>

            <div className="text-end">
              <span className="text-xs font-mono font-bold text-purple-700 dark:text-purple-300">
                {countdown.daysRemaining > 0
                  ? `${toPersianDigits(countdown.daysRemaining)} روز تا تزریق بعدی`
                  : 'موعد تزریق امروز'}
              </span>
              {lastShot?.site && (
                <p className="text-[10px] text-(--label-3)">
                  موضع قبلی: {lastShot.site.includes('abdomen') ? 'شکم' : lastShot.site.includes('thigh') ? 'ران' : 'بازو'}
                </p>
              )}
            </div>
          </div>

          {/* Pharmacokinetics Phase Strip */}
          <div
            className="p-3 rounded-2xl bg-purple-500/5 border border-purple-500/15 mb-3.5 cursor-pointer"
            onClick={() => nav('/glp1')}
          >
            <div className="flex items-center justify-between text-xs mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                <span className="font-bold text-purple-800 dark:text-purple-300">
                  {phaseInfo.labelFa}
                </span>
              </div>
              {hoursSinceShot !== null && (
                <span className="text-[11px] font-mono text-(--label-3)">
                  ساعت {toPersianDigits(hoursSinceShot)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-(--label-2) leading-relaxed">
              {phaseInfo.descriptionFa}
            </p>
          </div>

          {/* Protein Shield Tracker */}
          <div className="mb-4 p-3 rounded-2xl bg-(--surface-1) border border-(--sep)">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <div className="flex items-center gap-1.5">
                <Icon name="shield" size={14} className="text-emerald-600 dark:text-emerald-400" />
                <span className="font-semibold text-(--label)">سپر محافظت از عضله (پروتئین روزانه):</span>
              </div>
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {toPersianDigits(todayProtein)} / {toPersianDigits(proteinTarget)} گرم ({toPersianDigits(proteinProgress)}٪)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden mb-1">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  proteinProgress >= 100
                    ? 'bg-emerald-500'
                    : proteinProgress >= 50
                    ? 'bg-purple-500'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${proteinProgress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-(--label-3)">
              <span>
                {proteinGap > 0
                  ? `کسری: ${toPersianDigits(proteinGap)} گرم تا مرز ایمن عضله`
                  : 'توده عضلانی در برابر کاتابولیسم ایمن است'}
              </span>
              <span className="font-mono">۱.۶g/kg</span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsMealModalOpen(true)}
              className="py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
            >
              <Icon name="utensils" size={14} />
              <span>+ ثبت سریع وعده</span>
            </button>
            <button
              type="button"
              onClick={() => setIsShotModalOpen(true)}
              className="py-2.5 px-3 rounded-xl bg-(--surface-1) hover:bg-(--surface-2) text-(--label) border border-(--sep) font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Icon name="cross" size={14} className="text-purple-600 dark:text-purple-400" />
              <span>ثبت تزریق</span>
            </button>
          </div>
        </div>
      </section>

      {/* Modals */}
      <Glp1MealQuickLogModal
        isOpen={isMealModalOpen}
        onClose={() => setIsMealModalOpen(false)}
        onSave={handleSaveMeal}
        todayProtein={todayProtein}
        targetProtein={proteinTarget}
        phase={phaseInfo.phase}
        symptoms={glp1.symptoms?.find(s => s.date === dateStr) || {}}
      />

      <Glp1LogShotModal
        isOpen={isShotModalOpen}
        onClose={() => setIsShotModalOpen(false)}
        onSave={handleSaveShot}
        lastSite={lastShot?.site || null}
        currentDoseMg={protocol.currentDoseMg}
        drugId={protocol.drugId}
      />
    </>
  )
}
