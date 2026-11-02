import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * OvulationConfirmationCard
 * Thermal shift confirmation (BBT above coverline) and cervical fluid indicator.
 */
export default function OvulationConfirmationCard({
  day = 16,
  confidence = 92,
  isConfirmed = true,
  cervicalFluid = 'eggwhite',
  onSelectFluid = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const fluidTypes = [
    { id: 'none', labelFa: 'خشک / بدون ترشح' },
    { id: 'sticky', labelFa: 'چسبنده' },
    { id: 'creamy', labelFa: 'کرمی' },
    { id: 'eggwhite', labelFa: 'شفاف و کِشدار (اوج باروری)' }
  ]

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/30 shadow-[0_2px_12px_rgba(0,180,216,0.04)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-300 flex items-center justify-center">
            <Icon name="sun" size={15} />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'تأیید تخمک‌گذاری از روی دما' : 'Ovulation Confirmation'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400">
              {isFa ? 'تحلیل جهش حرارتی پروژسترون و موکوس' : 'BBT shift & cervical fluid'}
            </span>
          </div>
        </div>

        <span
          className={`text-[10.5px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 ${
            isConfirmed
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          <span>{isConfirmed ? '✓' : '⌛'}</span>
          <span>
            {isFa ? `اطمینان ${toPersianDigits(confidence)}٪` : `${confidence}% confidence`}
          </span>
        </span>
      </div>

      {/* Physiological Explanation Box */}
      <div className="bg-sky-50/70 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/30 rounded-2xl p-3 mb-3 text-[11px] text-sky-950 dark:text-sky-200 leading-relaxed">
        {isConfirmed
          ? isFa
            ? 'جهش دمای پایه (بیش از ۰٫۳ درجه بالای کاورلاین) برای ۳ روز متوالی تثبیت شد؛ تخمک‌گذاری با موفقیت کامل انجام شده است.'
            : 'BBT sustained >0.3°C above coverline for 3 consecutive days; ovulation confirmed.'
          : isFa
          ? 'داده‌های دمایی هنوز جهش قطعی پروژسترون را ثبت نکرده‌اند؛ پنجره تخمک‌گذاری در حال شکل‌گیری است.'
          : 'Temperature shift not yet sustained; monitoring upcoming days.'}
      </div>

      {/* Cervical Fluid Selection */}
      <div>
        <span className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
          {isFa ? 'نوع ترشحات رحمی ثبت‌شده:' : 'Cervical Fluid:'}
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {fluidTypes.map((fl) => {
            const isSel = fl.id === cervicalFluid
            return (
              <button
                key={fl.id}
                type="button"
                onClick={() => onSelectFluid(fl.id)}
                className={`p-2 rounded-xl border text-[10.5px] text-start transition-all cursor-pointer ${
                  isSel
                    ? 'bg-sky-500 text-white border-sky-600 font-bold shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/50 dark:border-white/5'
                }`}
              >
                {fl.labelFa}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
