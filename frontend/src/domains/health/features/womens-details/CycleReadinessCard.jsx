import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { calculateCyclePhase, CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * CycleReadinessCard
 * Autonomic recovery & readiness score normalized specifically for the active cycle phase.
 */
export default function CycleReadinessCard({
  day = 14,
  cycleLength = 28,
  hrv = 58,
  readinessPct = 82
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation

  const color =
    readinessPct >= 75 ? '#10B981' : readinessPct >= 50 ? '#FFB703' : '#FF4D6D'

  const titleFa =
    readinessPct >= 75 ? 'آمادگی بالا' : readinessPct >= 50 ? 'آمادگی متوسط' : 'نیازمند ریکاوری'

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center border"
            style={{ backgroundColor: `${color}18`, borderColor: `${color}33`, color }}
          >
            <Icon name="activity" size={15} />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'آمادگی عصبی-عضلانی چرخه' : 'Cycle Readiness Score'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400">
              {isFa ? `بر پایه HRV ${toPersianDigits(hrv)} میلی‌ثانیه در ${phase.titleFa}` : `HRV ${hrv}ms`}
            </span>
          </div>
        </div>

        <span
          className="text-[11px] font-extrabold px-2.5 py-1 rounded-full"
          style={{ backgroundColor: `${color}18`, color }}
        >
          {isFa ? titleFa : `${readinessPct}%`}
        </span>
      </div>

      {/* Segmented Progress Bar */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden my-3">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${readinessPct}%`,
            backgroundColor: color
          }}
        />
      </div>

      {/* Physiological Context */}
      <p className="text-[11px] text-[#777677] dark:text-slate-300 leading-relaxed m-0">
        {isFa
          ? `شاخص آمادگی امروز نسبت به دامنه طبیعی فاز ${phase.titleFa} کالیبره شده است (نه میانگین سالانه). در فازهای لوتئال و PMS افت اندک طبیعی است.`
          : 'Normalized against this phase’s physiological baseline rather than a static yearly average.'}
      </p>
    </div>
  )
}
