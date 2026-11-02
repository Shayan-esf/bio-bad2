import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES
} from '../../lib/womens/womens-model.js'

/**
 * CycleTrainingLoadCard
 * Hormone-driven training load ceilings and periodization advice for athletes
 */
export default function CycleTrainingLoadCard({
  day = 14,
  cycleLength = 28
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation

  const loadTiers = [
    { id: 'period', name: 'پریود', ceiling: 45, color: '#FF4D6D', desc: 'موبیلیتی، حرکات کششی، ریکاوری فعال' },
    { id: 'follicular', name: 'فولیکولار', ceiling: 85, color: '#10B981', desc: 'هایپرتروفی، افزایش بار تمرینی، ست‌های پرحجم' },
    { id: 'ovulation', name: 'تخمک‌گذاری', ceiling: 100, color: '#00B4D8', desc: 'اوج رکورد، توان انفجاری (احتیاط رباط‌ها)' },
    { id: 'luteal', name: 'لوتئال', ceiling: 70, color: '#8B5CF6', desc: 'تکرارهای کنترل‌شده، ثبات ریتم و تمپو' },
    { id: 'pms', name: 'PMS', ceiling: 55, color: '#FFB703', desc: 'کاهش فشار عصبی، ورزش ملایم، یوگا' }
  ]

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center shrink-0">
            <Icon name="activity" size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'سقف بار تمرینی و پریودایزیشن' : 'Training Load Periodization'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block">
              {isFa ? 'هماهنگی با متابولیسم و فاز هورمونی' : 'Metabolic Phase Synchronization'}
            </span>
          </div>
        </div>

        <span
          className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg"
          style={{ backgroundColor: phase.bg, color: phase.color }}
        >
          {toPersianDigits(phase.trainingIntensityPct)}٪ {isFa ? 'توان مجاز' : 'Target Load'}
        </span>
      </div>

      {/* 2. Load Ceiling Comparison Bars */}
      <div className="space-y-2 mb-3.5">
        {loadTiers.map((tier) => {
          const isCurrentPhase = tier.id === phaseKey
          return (
            <div key={tier.id} className="text-[10px]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`font-bold ${isCurrentPhase ? 'text-[#0A090A] dark:text-white font-extrabold' : 'text-[#777677] dark:text-slate-400'}`}>
                  {tier.name}
                  {isCurrentPhase && (
                    <span className="ms-1.5 text-[9px] px-1.5 py-0.2 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300">
                      {isFa ? 'فاز فعلی' : 'Current'}
                    </span>
                  )}
                </span>
                <span className="font-extrabold text-slate-700 dark:text-slate-300">
                  {toPersianDigits(tier.ceiling)}٪
                </span>
              </div>

              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${tier.ceiling}%`,
                    backgroundColor: isCurrentPhase ? tier.color : '#CBD5E1',
                    opacity: isCurrentPhase ? 1 : 0.4
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* 3. Physiological training insight */}
      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-white/5 p-3 flex items-start gap-2.5">
        <Icon name="shield" size={15} className="text-emerald-500 shrink-0 mt-0.5" />
        <div className="text-[10.5px] leading-relaxed text-[#777677] dark:text-slate-300">
          <span className="font-bold text-slate-800 dark:text-slate-200 block mb-0.5">
            {isFa ? phase.trainingStrategyFa : phase.trainingStrategyEn}
          </span>
          <span>
            {phaseKey === 'ovulation' && (
              isFa
                ? 'استروژن بالا ممکن است سفتی رباط‌های زانو را اندکی کاهش دهد؛ گرم‌کردن دقیق و پوشیدن کفش با ثبات را رعایت کن.'
                : 'High estrogen can increase ligament laxity; ensure thorough joint warm-up.'
            )}
            {phaseKey === 'follicular' && (
              isFa
                ? 'سطح گلیکوژن به سرعت بازیابی می‌شود و حساسیت به انسولین در بالاترین حد است؛ بهترین زمان افزایش وزنه و ست‌های پرفشار.'
                : 'Rapid glycogen replenishment and insulin sensitivity; ideal for progressive overload.'
            )}
            {phaseKey === 'luteal' && (
              isFa
                ? 'به دلیل افزایش دمای پایه و متابولیسم، اتلاف آب بیشتر است؛ نوشیدن مایعات الکترولیتی حین تمرین توصیه می‌شود.'
                : 'Slightly higher core temperature; prioritize hydration and electrolytes.'
            )}
            {phaseKey === 'period' && (
              isFa
                ? 'هدف حفظ تحرک بدون وارد کردن بار فرساینده به سیستم عصبی مرکزی است؛ کشش سبک عضلات همسترینگ و فیله کمر بسیار مؤثر است.'
                : 'Maintain mobility without draining CNS resources; light yoga and walking.'
            )}
            {phaseKey === 'pms' && (
              isFa
                ? 'تنظیم تنفس و استراحت کافی میان ست‌ها از ترشح بیش از حد کورتیزول جلوگیری می‌کند.'
                : 'Avoid chronic CNS fatigue; allow generous rest between sets.'
            )}
          </span>
        </div>
      </div>
    </div>
  )
}
