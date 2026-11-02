import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { CYCLE_MODES } from '../../lib/womens/womens-model.js'

/**
 * CycleModeSelectorCard
 * 4 Life Situation Modes: Track (پایش), Conceive (اقدام), Prevent (پیشگیری), Pregnant (بارداری)
 */
export default function CycleModeSelectorCard({
  mode = 'track',
  onModeChange = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa ? 'هدف و وضعیت پایش چرخه' : 'Tracking Mode & Objective'}
        </h4>
        <span className="text-[10px] text-[#777677] dark:text-slate-400 font-medium">
          {isFa ? 'تنظیم رویکرد هوشمند' : 'Adaptive Focus'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {CYCLE_MODES.map((m) => {
          const isSelected = mode === m.id
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onModeChange(m.id)}
              className={`p-3 rounded-2xl text-start transition-all cursor-pointer border flex flex-col justify-between ${
                isSelected
                  ? 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-400 dark:border-rose-500/60 shadow-xs'
                  : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/60 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className={`text-[12px] font-extrabold ${isSelected ? 'text-rose-600 dark:text-rose-300' : 'text-[#0A090A] dark:text-white'}`}>
                  {m.labelFa}
                </span>
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-rose-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon name={m.icon} size={13} />
                </div>
              </div>
              <span className="text-[9.5px] text-[#777677] dark:text-slate-400 leading-snug">
                {m.descFa}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
