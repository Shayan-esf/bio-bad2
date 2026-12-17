import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  DAY_LOADS,
  getReliefFor as reliefFor,
  CYCLE_RED_FLAGS,
  MOCK_COMPANIONS
} from '../../lib/womens/womens-model.js'

/**
 * CycleCareCompanionCard («همراه این روزها»)
 * 1:1 port of Delband `CycleCareCompanionCard`, `_LoadTile`, `_ReliefRow`, and `_RedFlags`
 * from `cycle_care_cards.dart`.
 */
export default function CycleCareCompanionCard({
  day = 14,
  cycleLength = 28,
  activeLoad = null,
  doneRelief,
  companions = MOCK_COMPANIONS,
  onSelectLoad = () => {},
  onToggleRelief,
  onOpenAskHelp = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phaseObj = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.period

  const [localDone, setLocalDone] = useState([])
  const [redFlagsOpen, setRedFlagsOpen] = useState(false)

  const currentLoadObj = activeLoad
    ? DAY_LOADS.find((l) => l.id === activeLoad) || null
    : null
  const accent = currentLoadObj?.color || phaseObj.color || '#FF4D6D'
  const actions = currentLoadObj ? reliefFor(phaseKey, currentLoadObj.id) : []
  const isHeavy = currentLoadObj?.id === 'hard' || currentLoadObj?.id === 'rough'
  const hasReachableCompanion = (companions || []).some((c) => !c.pending)

  const doneSet = Array.isArray(doneRelief) ? doneRelief : localDone

  const handleToggle = (actionId) => {
    if (typeof onToggleRelief === 'function') {
      onToggleRelief(actionId)
    } else {
      setLocalDone((prev) =>
        prev.includes(actionId) ? prev.filter((x) => x !== actionId) : [...prev, actionId]
      )
    }
  }

  const doneCount = actions.filter((a) => doneSet.includes(a.id) || doneSet.includes(a.title)).length

  return (
    <div className="rounded-[24px] bg-gradient-to-bl from-white to-[#FFF7F9] dark:from-slate-900 dark:to-rose-950/20 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'همراه این روزها' : 'Care Companion'}
        icon="heart"
        tone="pink"
        showOpen={false}
        className="mb-3!"
      />

      {/* 2. Prompt: How hard is today? */}
      <span className="text-[11px] font-bold text-[#0A090A] dark:text-white block mb-2.5">
        {isFa ? 'امروز چقدر سخته؟' : 'How hard is today?'}
      </span>

      {/* 3. 4 Day Load Buttons */}
      <div className="grid grid-cols-4 gap-1.5 mb-3">
        {DAY_LOADS.map((load) => {
          const isSelected = activeLoad === load.id
          return (
            <button
              key={load.id}
              type="button"
              onClick={() => onSelectLoad(load.id)}
              aria-pressed={isSelected}
              className={`py-2.5 px-1.5 rounded-[14px] flex flex-col items-center justify-center border-[1.5px] transition-all cursor-pointer select-none active:scale-95 focus:outline-none ${
                isSelected ? '' : 'bg-[#F7F7F7] dark:bg-slate-800/80 border-transparent'
              }`}
              style={
                isSelected
                  ? {
                      backgroundColor: `${load.color}1F`,
                      borderColor: load.color
                    }
                  : undefined
              }
            >
              <div
                className={`transition-transform duration-200 ${isSelected ? 'scale-115' : 'scale-100'}`}
                style={{ color: isSelected ? load.color : '#777677' }}
              >
                <Icon name={load.icon} size={20} />
              </div>

              <span
                className={`mt-1.5 text-[10.5px] truncate max-w-full ${
                  isSelected ? 'font-extrabold' : 'font-semibold text-[#5E5D60] dark:text-slate-300'
                }`}
                style={{ color: isSelected ? load.color : undefined }}
              >
                {isFa ? load.labelFa : load.labelEn}
              </span>
            </button>
          )
        })}
      </div>

      {/* 4. Relief Actions List (shown once user answers «امروز چقدر سخته؟») */}
      {currentLoadObj && (
        <div className="mt-3.5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold text-[#0A090A] dark:text-white">
              {isHeavy
                ? (isFa ? 'بیایید امروز را کوچک‌تر کنیم.' : "Let's make today lighter.")
                : (isFa ? 'چیزهایی که امروز کمک می‌کنند' : 'What helps today')}
            </span>

            <span className="text-[9.5px] font-bold text-[#777677] dark:text-slate-400">
              {isFa
                ? `${toPersianDigits(doneCount)} از ${toPersianDigits(actions.length)}`
                : `${doneCount} of ${actions.length}`}
            </span>
          </div>

          <div className="space-y-[7px] mb-3">
            {actions.map((action) => {
              const isDone = doneSet.includes(action.id) || doneSet.includes(action.title)

              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => handleToggle(action.id)}
                  className={`w-full p-[11px] rounded-[16px] border flex items-start gap-2.5 text-start transition-all cursor-pointer select-none focus:outline-none ${
                    isDone ? '' : 'bg-white dark:bg-slate-800/80 border-[#ECECEE] dark:border-white/10'
                  }`}
                  style={
                    isDone
                      ? {
                          backgroundColor: `${accent}1A`,
                          borderColor: `${accent}59`
                        }
                      : undefined
                  }
                >
                  <div
                    className="shrink-0 mt-0.5"
                    style={{ color: isDone ? accent : '#777677' }}
                  >
                    <Icon name={action.icon} size={16} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <span
                        className={`text-[11px] font-extrabold ${
                          isDone ? 'line-through opacity-75' : 'text-[#0A090A] dark:text-white'
                        }`}
                        style={{
                          textDecorationColor: isDone ? accent : undefined
                        }}
                      >
                        {action.title}
                      </span>

                      <span className="px-1.5 py-0.5 rounded-[7px] bg-[#F7F7F7] dark:bg-slate-700/80 text-[8px] font-bold text-[#777677] dark:text-slate-300">
                        {isFa ? `${toPersianDigits(action.minutes)} دقیقه` : `${action.minutes}m`}
                      </span>
                    </div>

                    <p className="text-[9.5px] leading-[1.8] text-[#777677] dark:text-slate-300 m-0 mb-1">
                      {action.detail}
                    </p>

                    <span
                      className="text-[8.5px] font-extrabold"
                      style={{ color: accent }}
                    >
                      {action.strength}
                    </span>
                  </div>

                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-[1.5px] transition-all mt-0.5"
                    style={{
                      backgroundColor: isDone ? accent : 'transparent',
                      borderColor: isDone ? accent : '#ECECEE',
                      color: isDone ? '#FFFFFF' : '#ECECEE'
                    }}
                  >
                    <Icon name="check" size={13} />
                  </div>
                </button>
              )
            })}
          </div>

          {/* 5. Ask Companion for Help (only on hard / rough days with a connected companion) */}
          {isHeavy && hasReachableCompanion && (
            <button
              type="button"
              onClick={onOpenAskHelp}
              className="w-full h-[44px] rounded-[15px] text-white text-[11.5px] font-extrabold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer shadow-xs mb-3"
              style={{ backgroundColor: accent }}
            >
              <Icon name="heart" size={16} />
              <span>{isFa ? 'از همراهت کمک بخواه' : 'Ask Companion for Help'}</span>
            </button>
          )}
        </div>
      )}

      {/* 6. Collapsible Clinical Red Flags Accordion (exact Delband _RedFlags) */}
      <div className="rounded-[16px] bg-[#F7F7F7] dark:bg-slate-800/70 p-3">
        <button
          type="button"
          onClick={() => setRedFlagsOpen((o) => !o)}
          aria-expanded={redFlagsOpen}
          className="w-full flex items-center justify-between gap-2 text-start cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
        >
          <div className="flex items-center gap-2">
            <div className="text-[#FF4D6D] shrink-0">
              <Icon name="alertCircle" size={14} />
            </div>
            <span className="text-[10.5px] font-extrabold text-[#0A090A] dark:text-white">
              {isFa ? 'کِی باید به پزشک مراجعه کنی؟' : 'When should you see a doctor?'}
            </span>
          </div>

          <div
            className={`text-[#777677] dark:text-slate-400 transition-transform duration-200 ${
              redFlagsOpen ? 'rotate-180' : ''
            }`}
          >
            <Icon name="chevronDown" size={18} />
          </div>
        </button>

        {redFlagsOpen && (
          <div className="mt-2.5 pt-2.5 border-t border-black/5 dark:border-white/5">
            <p className="text-[9.5px] leading-[1.9] text-[#777677] dark:text-slate-400 m-0 mb-2.5">
              {isFa
                ? 'درد شدید قاعدگی «طبیعی» نیست که باید تحملش کرد. اگر یکی از این‌ها را داری، وقت گرفتن ارزشش را دارد:'
                : 'Severe period pain is not something you just have to endure. If any of these apply, it is worth scheduling a visit:'}
            </p>
            <div className="space-y-2">
              {CYCLE_RED_FLAGS.map((flag, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <div className="text-[#FF4D6D] shrink-0 mt-0.5">
                    <Icon name={flag.icon} size={13} />
                  </div>
                  <p className="text-[9.5px] leading-[1.85] text-[#0A090A] dark:text-slate-200 m-0">
                    {flag.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
