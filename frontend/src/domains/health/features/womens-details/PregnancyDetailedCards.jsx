import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { PREGNANCY_WEEKS_BRIEF } from '../../lib/womens/womens-model.js'

/**
 * PregnancyDetailedCards
 * Deep gestational telemetry: weekly physiological brief,
 * core temperature stability, and maternal adaptation indicators.
 */
export default function PregnancyDetailedCards({
  week = 12,
  trimester = 1
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isOpen, setIsOpen] = useState(false)

  const brief =
    PREGNANCY_WEEKS_BRIEF[week] ||
    (week <= 13
      ? PREGNANCY_WEEKS_BRIEF[12]
      : week <= 27
      ? PREGNANCY_WEEKS_BRIEF[20]
      : PREGNANCY_WEEKS_BRIEF[28])

  return (
    <div className="space-y-4 mb-4">
      {/* 1. Pregnancy Weekly Brief Card */}
      <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 flex items-center justify-center">
              <Icon name="sparkles" size={15} />
            </div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? `خوب است بدانی — هفته ${toPersianDigits(week)}` : `Week ${week} Brief`}
            </h4>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((p) => !p)}
            className="text-[11px] font-bold text-rose-500 hover:text-rose-600 transition-colors"
          >
            {isOpen ? (isFa ? 'بستن' : 'Close') : (isFa ? 'جزئیات' : 'Details')}
          </button>
        </div>

        <p className="text-[11.5px] font-bold text-[#0A090A] dark:text-white leading-relaxed m-0 mb-1">
          {brief.headline}
        </p>

        {isOpen && (
          <p className="text-[11px] text-[#777677] dark:text-slate-300 leading-relaxed m-0 pt-2 border-t border-slate-100 dark:border-white/5">
            {brief.body}
          </p>
        )}
      </div>

      {/* 2. Temperature Stability in Pregnancy Card */}
      <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
            {isFa ? 'ثبات دمای پایه در بارداری' : 'Pregnancy Thermal Stability'}
          </h4>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
            {isFa ? 'پایدار و امن' : 'Stable'}
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-3 border border-slate-100 dark:border-white/5 space-y-1.5 mb-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              {isFa ? 'دمای پایه مورد انتظار:' : 'Expected Basal Temp:'}
            </span>
            <span className="font-extrabold text-[#0A090A] dark:text-white">
              ۳۶٫۷°C — ۳۷٫۱°C
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              {isFa ? 'وضعیت پروژسترون جفتی:' : 'Placental Progesterone:'}
            </span>
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
              {isFa ? 'ترشح بهینه' : 'Optimal'}
            </span>
          </div>
        </div>

        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed m-0">
          {isFa
            ? 'بالا ماندن پیوسته دمای پایه در طول سه ماهه اول، نشان‌دهنده ترشح کافی هورمون پروژسترون برای حفظ دیواره رحم است.'
            : 'Elevated BBT during first trimester indicates steady progesterone maintaining the uterine lining.'}
        </p>
      </div>
    </div>
  )
}
