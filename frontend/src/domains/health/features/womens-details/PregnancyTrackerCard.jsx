import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * PregnancyTrackerCard
 * Week-by-week gestational progression, fetal growth comparison, and maternal vitals
 */
export default function PregnancyTrackerCard({
  week = 14
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const trimester = week <= 12 ? 1 : week <= 27 ? 2 : 3
  const totalWeeks = 40
  const progressPct = Math.min(100, Math.round((week / totalWeeks) * 100))

  const trimesterLabel = trimester === 1
    ? (isFa ? 'سه‌ماهه اول' : '1st Trimester')
    : trimester === 2
    ? (isFa ? 'سه‌ماهه دوم' : '2nd Trimester')
    : (isFa ? 'سه‌ماهه سوم' : '3rd Trimester')

  return (
    <div className="rounded-[24px] bg-gradient-to-br from-white via-white to-pink-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-pink-950/20 border border-pink-200/60 dark:border-pink-900/30 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-pink-500 flex items-center justify-center shrink-0">
            <Icon name="heart" size={17} />
          </div>
          <div>
            <h4 className="text-[14px] font-extrabold text-[#0A090A] dark:text-white m-0 leading-tight">
              {isFa ? `هفته ${toPersianDigits(week)} بارداری` : `Week ${week} of Pregnancy`}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block mt-0.5">
              {trimesterLabel} • {isFa ? `${toPersianDigits(totalWeeks - week)} هفته باقی‌مانده` : `${totalWeeks - week} weeks to term`}
            </span>
          </div>
        </div>

        <span className="text-[11px] font-black text-pink-600 dark:text-pink-300 bg-pink-50 dark:bg-pink-950/40 px-2.5 py-1 rounded-xl border border-pink-200/50">
          {toPersianDigits(progressPct)}٪
        </span>
      </div>

      {/* 2. Gestational Progress Bar */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden my-3">
        <div
          className="h-full bg-gradient-to-r from-rose-400 to-pink-500 rounded-full transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 3. Baby Size & Milestone Insight */}
      <div className="rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/50 dark:border-white/5 p-3 mb-3">
        <div className="flex items-center gap-2.5 mb-1.5">
          <span className="text-[16px]">🍋</span>
          <span className="text-[11.5px] font-extrabold text-[#0A090A] dark:text-white">
            {isFa ? 'اندازه جنین: حدود یک لیمو ترش (۸٫۵ سانتی‌متر)' : 'Fetal size: size of a lemon (~8.5 cm)'}
          </span>
        </div>
        <p className="text-[10.5px] text-[#777677] dark:text-slate-300 leading-relaxed m-0">
          {isFa
            ? 'اثرات تهوع صبحگاهی رو به کاهش است و سطح انرژی بازمی‌گردد. تمرینات ملایم پیلاتس بارداری و پیاده‌روی منظم توصیه می‌شود.'
            : 'Energy levels returning as first-trimester nausea subsides. Gentle pelvic floor exercise encouraged.'}
        </p>
      </div>

      {/* 4. Maternal Biometrics Note */}
      <div className="grid grid-cols-2 gap-2 text-[10px]">
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
          <span className="text-[#777677] dark:text-slate-400 block mb-0.5">
            {isFa ? 'ضربان قلب استراحت' : 'Resting HR'}
          </span>
          <span className="font-extrabold text-slate-800 dark:text-slate-200 text-[12px]">
            {toPersianDigits(76)} {isFa ? 'bpm (افزایش طبیعی)' : 'bpm (elevated)'}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
          <span className="text-[#777677] dark:text-slate-400 block mb-0.5">
            {isFa ? 'حجم پلاسمای خون' : 'Blood Volume'}
          </span>
          <span className="font-extrabold text-pink-600 dark:text-pink-400 text-[12px]">
            +{toPersianDigits(30)}٪ {isFa ? 'انبساط عروقی' : 'vascular expansion'}
          </span>
        </div>
      </div>
    </div>
  )
}
