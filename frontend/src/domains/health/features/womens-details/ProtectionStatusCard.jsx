import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { PROTECTION_METHODS, calculateCyclePhase } from '../../lib/womens/womens-model.js'

/**
 * ProtectionStatusCard
 * Dedicated card for prevention mode: method efficacy rates,
 * temperature consistency check, and fertile risk alert.
 */
export default function ProtectionStatusCard({
  day = 14,
  cycleLength = 28,
  selectedMethod = 'condom',
  missedMornings = 1,
  onSelectMethod = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phase = calculateCyclePhase(day, cycleLength)
  const isRisky = phase === 'ovulation' || phase === 'follicular' && day >= 10
  const isReliable = missedMornings <= 2

  const activeMethodDef =
    PROTECTION_METHODS.find((m) => m.id === selectedMethod) || PROTECTION_METHODS[0]

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
            <Icon name="shield" size={15} />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'وضعیت پیشگیری طبیعی' : 'Protection Status'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400">
              {isFa ? 'ارزیابی ریسک باروری و متد محافظتی' : 'Risk assessment & method reliability'}
            </span>
          </div>
        </div>

        <span
          className={`text-[10.5px] font-extrabold px-2.5 py-1 rounded-full ${
            isRisky
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
          }`}
        >
          {isRisky
            ? isFa ? 'پنجره پرخطر (بارور)' : 'High Fertility Window'
            : isFa ? 'روزهای کم‌خطر' : 'Low Risk Days'}
        </span>
      </div>

      {/* Method Selector Chips */}
      <div className="mb-3">
        <span className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
          {isFa ? 'متد پیشگیری مورد استفاده:' : 'Current Method:'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PROTECTION_METHODS.map((m) => {
            const isSel = m.id === selectedMethod
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMethod(m.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer border ${
                  isSel
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/50 dark:border-white/5'
                }`}
              >
                {isFa ? m.label : m.id}
              </button>
            )
          })}
        </div>
      </div>

      {/* Active Method Details & Failure Rate */}
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-3 border border-slate-100 dark:border-white/5 space-y-2 mb-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">
            {isFa ? 'میزان بارداری ناخواسته (استفاده معمول):' : 'Typical failure rate:'}
          </span>
          <span className="font-extrabold text-[#0A090A] dark:text-white">
            {activeMethodDef.failureRate}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">
            {isFa ? 'اعتبار دماسنجی روزانه:' : 'Temperature data reliability:'}
          </span>
          <span
            className={`font-extrabold ${
              isReliable ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'
            }`}
          >
            {isReliable
              ? isFa ? 'کافی و پایدار' : 'Sufficient'
              : isFa ? `${toPersianDigits(missedMornings)} صبح ثبت‌نشده` : `${missedMornings} missed`}
          </span>
        </div>
      </div>

      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed m-0">
        {isFa
          ? 'روش دمایی تنها زمانی قابل اتکاست که دمای صبحگاهی بلافاصله پس از بیداری و پیش از هرگونه تحرک ثبت شود.'
          : 'Fertility awareness requires continuous morning temperature logs before getting out of bed.'}
      </p>
    </div>
  )
}
