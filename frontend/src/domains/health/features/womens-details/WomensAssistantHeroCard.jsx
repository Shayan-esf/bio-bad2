import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { CYCLE_PHASES, toPersianDecimal } from '../../lib/womens/womens-model.js'

/**
 * WomensAssistantHeroCard
 * AI physiological assistant header card with phase insight and quick action
 */
export default function WomensAssistantHeroCard({
  day = 14,
  cycleLength = 28,
  phase = 'ovulation',
  hrv = 58,
  temp = 36.6,
  hasLoggedToday = false,
  onOpenLog = () => {}
}) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const phaseData = CYCLE_PHASES[phase] || CYCLE_PHASES.ovulation

  const handleOpenAssistant = () => {
    nav('/assistant', {
      state: {
        initialPrompt: phaseData.assistantPrompt,
        context: {
          topic: 'womens_health',
          cycleDay: day,
          phase: phaseData.id,
          hrv,
          temp
        }
      }
    })
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 relative overflow-hidden text-start mb-4">
      {/* 1. Ambient Glow Spots */}
      <div className="absolute -top-10 -right-8 w-36 h-32 bg-[#FFE4E8] dark:bg-rose-950/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -top-8 -left-4 w-32 h-32 bg-[#EEE9FF] dark:bg-purple-950/20 rounded-full blur-2xl pointer-events-none" />

      {/* 2. Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/50 dark:border-rose-900/30 flex items-center justify-center text-rose-500 shadow-xs shrink-0">
            <span className="text-[17px]">✨</span>
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-[#0A090A] dark:text-white m-0 leading-tight">
              {isFa ? 'تحلیل چرخه و انرژی زیستی' : 'Cycle & Bio-Energy Insights'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block mt-0.5">
              {isFa ? 'دستیار هوشمند سلامت بانوان' : 'Women’s Health Assistant'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAssistant}
          className="w-10 h-10 rounded-2xl bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 text-[#0A090A] dark:text-white border border-slate-200/60 dark:border-white/10 flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-xs"
          title={isFa ? 'گفت‌وگو با مربی درباره فاز چرخه' : 'Ask coach about cycle'}
        >
          <Icon name="messageSquare" size={17} className="opacity-80" />
        </button>
      </div>

      {/* 3. Assistant Message Glass Panel */}
      <div className="relative z-10 rounded-2xl rounded-ss-none bg-white/70 dark:bg-slate-800/60 backdrop-blur-md border border-white/90 dark:border-white/10 p-3.5 shadow-xs">
        <h5 className="text-[12px] font-bold text-[#0A090A] dark:text-white m-0 leading-snug">
          {isFa ? `روز ${toPersianDigits(day)} — ${phaseData.titleFa}` : `Day ${day} — ${phaseData.titleEn}`}
        </h5>
        <p className="text-[10.5px] text-[#777677] dark:text-slate-300 leading-[1.65] m-0 mt-1">
          {isFa ? phaseData.descriptionFa : phaseData.descriptionEn}
        </p>

        {/* Metric Badges */}
        <div className="flex items-center gap-2 flex-wrap mt-3">
          <div className="px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-[10.5px] font-bold flex items-center gap-1.5 border border-rose-200/40 dark:border-rose-800/30">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
            <span>{isFa ? `روز ${toPersianDigits(day)} از ${toPersianDigits(cycleLength)}` : `Day ${day}/${cycleLength}`}</span>
          </div>

          <div
            className="px-2.5 py-1 rounded-xl text-[10.5px] font-bold flex items-center gap-1.5 border"
            style={{
              backgroundColor: phaseData.bg,
              color: phaseData.color,
              borderColor: phaseData.border
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: phaseData.color }} />
            <span>{isFa ? phaseData.name : phaseData.titleEn}</span>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300 text-[10.5px] font-bold flex items-center gap-1.5 border border-purple-200/40 dark:border-purple-800/30">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
            <span>HRV: {toPersianDigits(hrv)} {isFa ? 'میلی‌ثانیه' : 'ms'}</span>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 text-[10.5px] font-bold flex items-center gap-1.5 border border-amber-200/40 dark:border-amber-800/30">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
            <span>{isFa ? `${toPersianDecimal(temp, 1)}° سانتی‌گراد` : `${temp}°C`}</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-3.5 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#777677] dark:text-slate-400 font-medium">
            {hasLoggedToday
              ? (isFa ? 'علائم امروز ثبت شده است' : 'Logged for today')
              : (isFa ? 'هنوز نشانه‌ای برای امروز ثبت نشده' : 'No symptoms logged yet')}
          </span>
          <button
            type="button"
            onClick={onOpenLog}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform cursor-pointer"
          >
            <Icon name="plus" size={13} />
            <span>{hasLoggedToday ? (isFa ? 'ویرایش علائم' : 'Edit Log') : (isFa ? 'ثبت علائم امروز' : 'Log Today')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
