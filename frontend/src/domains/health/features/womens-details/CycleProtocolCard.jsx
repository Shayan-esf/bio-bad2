import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import WomensIllustratedIcon from './WomensIllustratedIcon.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  PHASE_PROTOCOLS
} from '../../lib/womens/womens-model.js'

/**
 * CycleProtocolCard («دستور امروز»)
 * 1:1 port of Flutter `CycleProtocolCard` from `cycle_program_cards.dart`.
 * Phase-specific lifestyle prescription: nutrition, caffeine ceiling, and training directives
 * with expandable reasoning accordion and one-tap checklist buttons.
 */
export default function CycleProtocolCard({
  day = 14,
  cycleLength = 28
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phaseConfig = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation
  const items = PHASE_PROTOCOLS[phaseKey] || PHASE_PROTOCOLS.ovulation

  const [openIndex, setOpenIndex] = useState(0)
  const [doneItems, setDoneItems] = useState({})

  const toggleCheck = (idx, e) => {
    e.stopPropagation()
    setDoneItems((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }))
  }

  const toggleOpen = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx))
  }

  const doneCount = Object.keys(doneItems).filter((k) => doneItems[k]).length

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'دستور امروز' : 'Today’s Protocol'}
        iconNode={<WomensIllustratedIcon name="clipboard" size={23} />}
        tone="purple"
        showOpen={false}
        className="mb-3!"
        actions={
          <span className="text-[10px] font-bold text-[#777677] dark:text-slate-400">
            {isFa
              ? `${toPersianDigits(doneCount)} از ${toPersianDigits(items.length)} انجام شد`
              : `${doneCount} of ${items.length} done`}
          </span>
        }
      />

      {/* 2. Protocol Rows List */}
      <div className="space-y-2">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx
          const isDone = !!doneItems[idx]

          const iconName = (() => {
            if (item.id === 'diet' || item.title?.includes('تغذیه')) return 'apple'
            if (item.id === 'caffeine' || item.title?.includes('کافئین')) return 'coffee'
            return 'dumbbell'
          })()

          return (
            <div
              key={item.id || idx}
              onClick={() => toggleOpen(idx)}
              className="p-3 rounded-[16px] border text-start transition-all cursor-pointer select-none"
              style={{
                backgroundColor: isDone
                  ? `${phaseConfig.color}14`
                  : 'var(--surface-2, #F7F7F7)',
                borderColor: isOpen
                  ? `${phaseConfig.color}59`
                  : 'transparent',
                borderWidth: '1px'
              }}
            >
              {/* Top row */}
              <div className="flex items-center gap-2.5">
                {/* Illustrated Icon Squircle */}
                <div className="w-9 h-9 rounded-[12px] bg-white dark:bg-slate-800 border border-black/[0.05] dark:border-white/10 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex items-center justify-center shrink-0">
                  <WomensIllustratedIcon name={iconName} size={20} />
                </div>

                {/* Title & Value */}
                <div className="flex-1 min-w-0">
                  <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mb-0.5">
                    {item.title}
                  </span>

                  <span
                    className={`text-[11.5px] font-extrabold truncate block ${
                      isDone ? 'line-through opacity-75' : 'text-[#0A090A] dark:text-white'
                    }`}
                    style={{
                      color: isDone ? phaseConfig.color : undefined,
                      textDecorationColor: phaseConfig.color
                    }}
                  >
                    {item.value}
                  </span>
                </div>

                {/* Circular Check Button */}
                <button
                  type="button"
                  onClick={(e) => toggleCheck(idx, e)}
                  className="w-[26px] h-[26px] rounded-full flex items-center justify-center shrink-0 border transition-all cursor-pointer focus:outline-none"
                  style={{
                    backgroundColor: isDone ? phaseConfig.color : '#FFFFFF',
                    borderColor: isDone ? phaseConfig.color : '#ECECEE',
                    color: isDone ? '#FFFFFF' : '#ECECEE'
                  }}
                >
                  <Icon name="check" size={13} />
                </button>
              </div>

              {/* Expandable Reasoning Detail */}
              {isOpen && (
                <div className="pt-2 mt-2 border-t border-black/5 dark:border-white/5 transition-all">
                  <p className="text-[10px] leading-relaxed text-[#777677] dark:text-slate-300 m-0">
                    {item.detail}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
