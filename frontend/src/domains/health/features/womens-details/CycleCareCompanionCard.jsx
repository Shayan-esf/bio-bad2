import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  DAY_LOADS,
  getReliefFor,
  CYCLE_RED_FLAGS
} from '../../lib/womens/womens-model.js'

/**
 * CycleCareCompanionCard («همراه این روزها»)
 * 1:1 port of Flutter `CycleCareCompanionCard` from `cycle_care_cards.dart`.
 * Asks how heavy today is, adjusts relief options with minute-costs,
 * offers a one-tap partner assistance request when load is heavy,
 * and includes the clinical red flags accordion.
 */
export default function CycleCareCompanionCard({
  day = 14,
  cycleLength = 28,
  activeLoad = 'normal',
  onSelectLoad = () => {},
  onOpenAskHelp = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phaseConfig = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.follicular

  const currentLoadObj = DAY_LOADS.find((l) => l.id === activeLoad) || DAY_LOADS[1]
  const accent = currentLoadObj ? currentLoadObj.color : phaseConfig.color
  const isHeavy = activeLoad === 'hard' || activeLoad === 'rough'

  const actions = getReliefFor(phaseKey, activeLoad)
  const [doneRelief, setDoneRelief] = useState({})
  const [redFlagsOpen, setRedFlagsOpen] = useState(false)

  const toggleRelief = (id) => {
    setDoneRelief((prev) => ({
      ...prev,
      [id]: !prev[id]
    }))
  }

  const doneCount = Object.keys(doneRelief).filter((k) => doneRelief[k]).length

  return (
    <div className="rounded-[24px] bg-gradient-to-bl from-white to-[#FFF7F9] dark:from-slate-900 dark:to-pink-950/20 border border-pink-100/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center gap-2 mb-2.5">
        <div
          className="w-[26px] h-[26px] rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${accent}24`, color: accent }}
        >
          <Icon name="heart" size={14} />
        </div>

        <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa ? 'همراه این روزها' : 'Daily Care & Companion'}
        </h4>
      </div>

      {/* 2. Load Question */}
      <span className="text-[11px] font-bold text-[#0A090A] dark:text-white block mb-2">
        {isFa ? 'امروز چقدر سخته؟' : 'How heavy is today?'}
      </span>

      {/* 3. Load Tiles 4-Column Grid */}
      <div className="grid grid-cols-4 gap-1.5 mb-3.5">
        {DAY_LOADS.map((load) => {
          const selected = load.id === activeLoad
          return (
            <button
              key={load.id}
              type="button"
              onClick={() => onSelectLoad(load.id)}
              className="py-2.5 px-1 rounded-[14px] flex flex-col items-center justify-center transition-all cursor-pointer border select-none focus:outline-none"
              style={{
                backgroundColor: selected ? `${load.color}1F` : 'var(--surface-2, #F7F7F7)',
                borderColor: selected ? load.color : 'transparent',
                borderWidth: selected ? '1.5px' : '1px'
              }}
            >
              <div
                className={`transition-transform duration-200 ${selected ? 'scale-115' : 'scale-100'}`}
                style={{ color: selected ? load.color : '#777677' }}
              >
                <Icon name={load.icon || 'smile'} size={19} />
              </div>

              <span
                className={`mt-1.5 text-[9px] truncate max-w-full text-center ${
                  selected ? 'font-extrabold' : 'font-medium'
                }`}
                style={{ color: selected ? load.color : '#777677' }}
              >
                {load.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* 4. Relief Actions Section */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#0A090A] dark:text-white">
            {isHeavy
              ? (isFa ? 'بیایید امروز را کوچک‌تر کنیم.' : 'Let us make today smaller.')
              : (isFa ? 'چیزهایی که امروز کمک می‌کنند' : 'Things that help today')}
          </span>

          <span className="text-[9.5px] font-bold text-[#777677] dark:text-slate-400">
            {isFa
              ? `${toPersianDigits(doneCount)} از ${toPersianDigits(actions.length)}`
              : `${doneCount} of ${actions.length}`}
          </span>
        </div>

        {actions.map((act) => {
          const isDone = !!doneRelief[act.id]

          return (
            <div
              key={act.id}
              onClick={() => toggleRelief(act.id)}
              className="p-3 rounded-[16px] border flex items-start gap-2.5 transition-all cursor-pointer select-none"
              style={{
                backgroundColor: isDone ? `${accent}1A` : '#FFFFFF',
                borderColor: isDone ? `${accent}59` : 'var(--border, #ECECEE)'
              }}
            >
              <div
                className="shrink-0 mt-0.5"
                style={{ color: isDone ? accent : '#777677' }}
              >
                <Icon name={act.icon || 'shield'} size={16} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`text-[11px] font-extrabold truncate ${
                      isDone ? 'line-through opacity-70' : 'text-[#0A090A] dark:text-white'
                    }`}
                    style={{ textDecorationColor: accent }}
                  >
                    {act.title}
                  </span>

                  <span className="px-1.5 py-0.5 rounded-[7px] bg-[var(--surface-2,#F7F7F7)] text-[8px] font-bold text-[#777677] dark:text-slate-300">
                    {isFa ? `${toPersianDigits(act.minutes)} دقیقه` : `${act.minutes} min`}
                  </span>
                </div>

                <p className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-400 m-0 mt-1">
                  {act.detail}
                </p>

                <span
                  className="text-[8.5px] font-extrabold block mt-1"
                  style={{ color: accent }}
                >
                  {act.strength}
                </span>
              </div>

              <button
                type="button"
                className="w-[24px] h-[24px] rounded-full flex items-center justify-center shrink-0 border transition-all cursor-pointer mt-0.5 focus:outline-none"
                style={{
                  backgroundColor: isDone ? accent : '#FFFFFF',
                  borderColor: isDone ? accent : '#ECECEE',
                  color: isDone ? '#FFFFFF' : '#ECECEE'
                }}
              >
                <Icon name="check" size={13} />
              </button>
            </div>
          )
        })}

        {/* Ask Companion Button on Heavy Days */}
        {isHeavy && (
          <button
            type="button"
            onClick={onOpenAskHelp}
            className="w-full h-[44px] rounded-[15px] text-white flex items-center justify-center gap-2 text-[11.5px] font-extrabold shadow-md active:scale-98 transition-all cursor-pointer mt-2"
            style={{ backgroundColor: accent }}
          >
            <Icon name="heart" size={16} />
            <span>{isFa ? 'از همراهت کمک بخواه' : 'Ask companion for support'}</span>
          </button>
        )}
      </div>

      {/* 5. Clinical Red Flags Accordion */}
      <div className="rounded-[16px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 p-3 select-none">
        <button
          type="button"
          onClick={() => setRedFlagsOpen((prev) => !prev)}
          className="w-full flex items-center justify-between text-start cursor-pointer focus:outline-none"
        >
          <div className="flex items-center gap-2">
            <div className="text-[#FF4D6D]">
              <Icon name="cross" size={14} />
            </div>
            <span className="text-[10.5px] font-extrabold text-[#0A090A] dark:text-white">
              {isFa ? 'کِی باید به پزشک مراجعه کنی؟' : 'When to see a doctor?'}
            </span>
          </div>

          <div
            className={`text-[#777677] transition-transform duration-200 ${
              redFlagsOpen ? 'rotate-180' : 'rotate-0'
            }`}
          >
            <Icon name="chevronDown" size={16} />
          </div>
        </button>

        {redFlagsOpen && (
          <div className="pt-2.5 mt-2 border-t border-black/5 dark:border-white/5 space-y-2">
            {CYCLE_RED_FLAGS.map((flag) => (
              <div key={flag.id} className="flex items-start gap-2 text-start">
                <div className="text-[#FF4D6D] shrink-0 mt-0.5">
                  <Icon name={flag.icon || 'warning'} size={13} />
                </div>
                <span className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-300">
                  {flag.text}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
