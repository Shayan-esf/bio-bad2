import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * WomensAssistantHeroCard
 * 1:1 port of Flutter `SleepDetailAssistantCard` for women's health screen.
 * Ambient top glows, smart assistant title group, insight panel with 3 metric chips,
 * and dedicated symptom action button below.
 */
export default function WomensAssistantHeroCard({
  day = 14,
  cycleLength = 28,
  phase = 'ovulation',
  hrv = 58,
  hasLoggedToday = false,
  onOpenLog = () => {}
}) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const phaseData = typeof phase === 'string' ? (CYCLE_PHASES[phase] || CYCLE_PHASES.ovulation) : (phase || CYCLE_PHASES.ovulation)

  const handleOpenAssistant = () => {
    nav('/assistant', {
      state: {
        initialPrompt: phaseData.assistantPrompt,
        context: {
          topic: 'womens_health',
          cycleDay: day,
          phase: phaseData.id,
          hrv
        }
      }
    })
  }

  const actionText = hasLoggedToday
    ? (isFa ? 'مشاهده و ویرایش ثبت امروز' : 'View & Edit Today’s Log')
    : (isFa ? 'ثبت علائم امروز' : 'Log Today’s Symptoms')

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-white dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 relative overflow-hidden text-start mb-4">
      {/* 1. Ambient Glow Spots matching Flutter _DetailGlow */}
      <div className="absolute -top-8 -right-8 w-36 h-32 bg-[#EEE9FF] dark:bg-purple-950/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -top-8 -left-2 w-32 h-32 bg-[#FFF5E5] dark:bg-amber-950/20 rounded-full blur-2xl pointer-events-none" />

      {/* 2. Top Header Row: Chat badge (left) + Title group (middle) + Sparkle badge (right) */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-[#8323F3] flex items-center justify-center shrink-0 shadow-2xs">
            <Icon name="sparkles" size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0 leading-tight">
              {isFa ? 'دستیار هوشمند دلبند' : 'Delband Smart Assistant'}
            </h4>
            <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mt-0.5 font-medium">
              {isFa ? 'تحلیل اختصاصی سلامت' : 'Personalized Health Analysis'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAssistant}
          className="px-2.5 py-1.5 rounded-xl bg-[#F7F7F7] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#0A090A] dark:text-white text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-2xs"
          title={isFa ? 'گفت‌وگو با دستیار' : 'Chat with assistant'}
        >
          <Icon name="messageSquare" size={12} className="opacity-70" />
          <span>{isFa ? 'گفت‌وگو' : 'Chat'}</span>
        </button>
      </div>

      {/* 3. Assistant Message Glass Panel matching Flutter AssistantMessageGlassPanel */}
      <div className="relative z-10 rounded-2xl bg-[#F7F7F7]/80 dark:bg-slate-800/60 backdrop-blur-sm border border-slate-200/50 dark:border-white/5 p-3.5 shadow-2xs">
        <h5 className="text-[12px] font-semibold text-[#0A090A] dark:text-white m-0 leading-[1.33]">
          {isFa ? `روز ${toPersianDigits(day)} چرخه — فاز ${phaseData.titleFa || phaseData.name}` : `Day ${day} — ${phaseData.titleEn}`}
        </h5>
        <p className="text-[10px] text-[#777677] dark:text-slate-300 leading-[1.6] m-0 mt-1 font-normal">
          {isFa ? phaseData.descriptionFa : phaseData.descriptionEn}
        </p>

        {/* 3 Metric Pills matching Flutter _SleepAssistantMetrics */}
        <div className="flex items-center gap-2 flex-wrap mt-3">
          <div className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-[#0A090A] dark:text-slate-200 text-[10px] font-bold border border-slate-200/60 dark:border-white/10 shadow-2xs">
            {isFa ? `روز ${toPersianDigits(day)}` : `Day ${day}`}
          </div>

          <div
            className="px-2.5 py-1 rounded-full text-[10px] font-bold border"
            style={{
              backgroundColor: `${phaseData.color || '#FF4D6D'}1A`,
              borderColor: `${phaseData.color || '#FF4D6D'}33`,
              color: phaseData.color || '#FF4D6D'
            }}
          >
            {isFa ? `فاز ${phaseData.titleFa || phaseData.name}` : phaseData.titleEn}
          </div>

          <div className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-[#0A090A] dark:text-slate-200 text-[10px] font-bold border border-slate-200/60 dark:border-white/10 shadow-2xs">
            HRV {toPersianDigits(hrv)}
          </div>
        </div>
      </div>

      {/* 4. Action Button below message matching Flutter _SleepAssistantActionButton */}
      <div className="mt-3">
        <button
          type="button"
          onClick={onOpenLog}
          className="w-full h-[40px] rounded-[14px] bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200/70 dark:border-white/10 text-[#0A090A] dark:text-white text-[11.5px] font-extrabold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-2xs"
        >
          <Icon name="editNote" size={15} className="text-[#8323F3]" />
          <span>{actionText}</span>
        </button>
      </div>
    </div>
  )
}
