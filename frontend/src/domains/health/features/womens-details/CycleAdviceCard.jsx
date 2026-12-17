import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  PHASE_ADVICE
} from '../../lib/womens/womens-model.js'

/**
 * CycleAdviceCard («بایدها و نبایدها»)
 * 1:1 port of Flutter `CycleAdviceCard` from `cycle_cards.dart`.
 * Two distinct tinted blocks:
 * 1. «این‌ها کمک می‌کنند» (#10B981) with white chip badges for each action
 * 2. «این‌ها را کم کن» (#FF4D6D) with white chip badges for items to minimize
 */
export default function CycleAdviceCard({
  day = 14,
  cycleLength = 28
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phaseConfig = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation
  const advice = PHASE_ADVICE[phaseKey] || PHASE_ADVICE.ovulation

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'بایدها و نبایدها' : 'Dos & Don’ts'}
        icon="clipboard"
        tone="mint"
        showOpen={false}
        className="mb-3.5!"
        actions={
          <div
            className="px-2.5 py-1 rounded-full text-[10px] font-extrabold"
            style={{
              backgroundColor: `${phaseConfig.color}1F`,
              color: phaseConfig.color
            }}
          >
            {isFa ? `فاز ${phaseConfig.name}` : phaseConfig.name}
          </div>
        }
      />

      {/* 2. Dos Block (Emerald) */}
      <div
        className="p-3 rounded-[18px] mb-2.5 text-start transition-all"
        style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)' }}
      >
        <div className="flex items-center gap-1.5 mb-2.5 text-[#10B981]">
          <Icon name="checkCircle" size={15} />
          <span className="text-[11.5px] font-extrabold">
            {isFa ? 'این‌ها کمک می‌کنند' : 'Helpful Actions'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {advice.dos.map((item, idx) => (
            <div
              key={idx}
              className="px-2.5 py-2 rounded-[12px] bg-white dark:bg-slate-800 shadow-2xs border border-slate-100 dark:border-white/5 flex items-center gap-1.5"
            >
              <div style={{ color: '#10B981' }}>
                <Icon name={item.icon || 'check'} size={14} />
              </div>
              <span className="text-[10.5px] font-bold text-[#0A090A] dark:text-slate-100">
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Don'ts Block (Red/Period) */}
      <div
        className="p-3 rounded-[18px] text-start transition-all"
        style={{ backgroundColor: 'rgba(255, 77, 109, 0.08)' }}
      >
        <div className="flex items-center gap-1.5 mb-2.5 text-[#FF4D6D]">
          <Icon name="xCircle" size={15} />
          <span className="text-[11.5px] font-extrabold">
            {isFa ? 'این‌ها را کم کن' : 'Things to Minimize'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {advice.donts.map((item, idx) => (
            <div
              key={idx}
              className="px-2.5 py-2 rounded-[12px] bg-white dark:bg-slate-800 shadow-2xs border border-slate-100 dark:border-white/5 flex items-center gap-1.5"
            >
              <div style={{ color: '#FF4D6D' }}>
                <Icon name={item.icon || 'x'} size={14} />
              </div>
              <span className="text-[10.5px] font-bold text-[#0A090A] dark:text-slate-100">
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
