import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  PHASE_TRAINING
} from '../../lib/womens/womens-model.js'

/**
 * CycleTrainingLoadCard («سقف فشار امروز»)
 * 1:1 port of Flutter `CycleTrainingLoadCard` from `cycle_program_cards.dart`.
 * Calculates daily training strain ceiling (0-20 scale), target load interval,
 * whole-cycle comparative ceiling row, and phase-specific athletic guidance.
 */
export default function CycleTrainingLoadCard({
  day = 14,
  cycleLength = 28,
  hrv = 66
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phaseConfig = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation
  const plan = PHASE_TRAINING[phaseKey] || PHASE_TRAINING.ovulation
  const [targetLow, targetHigh] = plan.target

  const phaseKeys = ['period', 'follicular', 'ovulation', 'luteal', 'pms']

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'سقف فشار امروز' : 'Daily Training Load Ceiling'}
        icon="dumbbell"
        tone="amber"
        showOpen={false}
        className="mb-3!"
        actions={
          <div
            className="px-2.5 py-1 rounded-full text-[9px] font-extrabold"
            style={{
              backgroundColor: `${phaseConfig.color}1F`,
              color: phaseConfig.color
            }}
          >
            {isFa ? `خودکار با فاز ${phaseConfig.name}` : `Auto: ${phaseConfig.name}`}
          </div>
        }
      />

      {/* 2. Target Range & Ceilings */}
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[24px] font-black leading-tight text-[#0A090A] dark:text-white">
            {toPersianDigits(targetLow)}–{toPersianDigits(targetHigh)}
          </span>
          <span className="text-[9.5px] text-[#777677] dark:text-slate-400">
            {isFa ? 'بازه‌ی هدف، از ۲۰' : 'Target range, of 20'}
          </span>
        </div>

        <span className="text-[9.5px] text-[#777677] dark:text-slate-400">
          {isFa
            ? `سقف ${toPersianDigits(plan.ceiling)} • HRV ${toPersianDigits(hrv)}`
            : `Ceiling ${plan.ceiling} • HRV ${hrv}`}
        </span>
      </div>

      {/* 3. 0-20 Visual Load Bar (RTL: 0 at start/right, 20 at end/left) */}
      <div className="relative w-full h-[26px] mb-3">
        {/* Full Track */}
        <div className="absolute top-[8px] inset-x-0 h-[10px] rounded-[5px] bg-[#ECECEE] dark:bg-slate-800" />

        {/* Struck-out / past ceiling indicator (end/left side in RTL) */}
        <div
          className="absolute top-[8px] h-[10px] rounded-e-[5px] bg-[#FF4D6D]/14"
          style={{
            insetInlineEnd: 0,
            width: `${((20 - plan.ceiling) / 20) * 100}%`
          }}
        />

        {/* Active Target Range Fill */}
        <div
          className="absolute top-[6px] h-[14px] rounded-[7px] transition-all duration-300"
          style={{
            backgroundColor: phaseConfig.color,
            insetInlineStart: `${(targetLow / 20) * 100}%`,
            width: `${((targetHigh - targetLow) / 20) * 100}%`
          }}
        />

        {/* Ceiling Boundary Marker Line */}
        <div
          className="absolute top-[2px] w-[2px] h-[22px] bg-[#FF4D6D] z-10 transition-all duration-300"
          style={{
            insetInlineStart: `calc(${(plan.ceiling / 20) * 100}% - 1px)`
          }}
        />
      </div>

      {/* 4. Ceilings across the whole cycle */}
      <span className="text-[10px] font-bold text-[#777677] dark:text-slate-400 block mb-1.5">
        {isFa ? 'سقف در طول چرخه' : 'Ceiling across entire cycle'}
      </span>

      <div className="grid grid-cols-5 gap-1.5 mb-3">
        {phaseKeys.map((pKey) => {
          const cfg = CYCLE_PHASES[pKey]
          const pPlan = PHASE_TRAINING[pKey]
          const isActive = pKey === phaseKey

          return (
            <div
              key={pKey}
              className="py-1.5 px-1 rounded-[12px] flex flex-col items-center justify-center transition-all border"
              style={{
                backgroundColor: isActive ? `${cfg.color}1F` : 'var(--surface-2, #F7F7F7)',
                borderColor: isActive ? cfg.color : 'transparent'
              }}
            >
              {/* Proportional indicator mark */}
              <div
                className="h-[3px] rounded-[2px] mb-1.5"
                style={{
                  width: `${(18 * pPlan.ceiling) / 20}px`,
                  backgroundColor: cfg.color
                }}
              />

              <span
                className={`text-[11px] font-black ${
                  isActive ? '' : 'text-[#0A090A] dark:text-slate-200'
                }`}
                style={{ color: isActive ? cfg.color : undefined }}
              >
                {toPersianDigits(pPlan.ceiling)}
              </span>

              <span className="text-[8px] text-[#777677] dark:text-slate-400 truncate max-w-full">
                {cfg.name}
              </span>
            </div>
          )
        })}
      </div>

      {/* 5. Phase Strategy Guidance Box */}
      <div
        className="p-3 rounded-[16px] text-start transition-all"
        style={{ backgroundColor: `${phaseConfig.color}12` }}
      >
        <div className="flex items-center gap-1.5 mb-1.5">
          <div style={{ color: phaseConfig.color }}>
            <Icon name="flag" size={14} />
          </div>

          <h5
            className="text-[11px] font-extrabold m-0"
            style={{ color: phaseConfig.color }}
          >
            {plan.headline}
          </h5>
        </div>

        <p className="text-[10px] leading-relaxed text-[#0A090A] dark:text-slate-200 m-0 mb-2">
          {plan.detail}
        </p>

        <div className="flex items-center gap-1.5 text-[9.5px] font-bold text-[#777677] dark:text-slate-400">
          <Icon name="activity" size={13} />
          <span>{plan.session}</span>
        </div>
      </div>
    </div>
  )
}
