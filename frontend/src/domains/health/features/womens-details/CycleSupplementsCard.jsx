import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import WomensIllustratedIcon from './WomensIllustratedIcon.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  getSupplementsFor
} from '../../lib/womens/womens-model.js'

/**
 * CycleSupplementsCard («مکمل و دارو»)
 * 1:1 port of Flutter `CycleSupplementsCard` from `cycle_care_cards.dart`.
 * Phase and mode-synchronized supplements, next-dose alert banner,
 * interactive accordion with dosage timings, rationale, and clinical caution boxes.
 */
export default function CycleSupplementsCard({
  day = 14,
  cycleLength = 28,
  mode = 'track',
  takenSupplements = [],
  onToggleSupplement = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phaseConfig = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.follicular
  const accent = mode === 'pregnant' ? '#FF4D6D' : phaseConfig.color

  const items = getSupplementsFor(phaseKey, mode)
  const coreItems = items.filter((item) => item.core)
  const doneCount = items.filter((item) => takenSupplements.includes(item.id)).length
  const coreDone = coreItems.length > 0 && coreItems.every((item) => takenSupplements.includes(item.id))
  const nextItem = items.find((item) => !takenSupplements.includes(item.id)) || items[0]

  const [expandedId, setExpandedId] = useState(null)

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'مکمل و دارو' : 'Supplements & Medicine'}
        iconNode={<WomensIllustratedIcon name="pill" size={23} />}
        tone={mode === 'pregnant' ? 'pink' : 'purple'}
        showOpen={false}
        className="mb-1.5!"
        actions={
          <div
            className="px-2.5 py-1 rounded-full text-[9.5px] font-extrabold"
            style={{ backgroundColor: `${accent}1F`, color: accent }}
          >
            {isFa
              ? `${toPersianDigits(doneCount)} از ${toPersianDigits(items.length)} دوز`
              : `${doneCount} of ${items.length} doses`}
          </div>
        }
      />

      <p className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-400 m-0 mb-3">
        {mode === 'pregnant'
          ? (isFa ? 'فهرست دوران بارداری — دوزهای روزانه‌ی پیش از زایمان.' : 'Prenatal daily regimen.')
          : (isFa
              ? `برای ${phaseConfig.titleFa}${mode === 'conceive' ? '، به‌همراه دوزهای پیش از بارداری' : ''}.`
              : `For ${phaseConfig.titleEn}${mode === 'conceive' ? ' with pre-pregnancy support' : ''}.`)}
      </p>

      {/* 2. Next Dose Alert Box */}
      <div
        className="p-3 rounded-[14px] flex items-center gap-2 mb-2.5 transition-all"
        style={{
          background: coreDone
            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.14) 0%, rgba(16, 185, 129, 0.04) 100%)'
            : `linear-gradient(135deg, ${accent}24 0%, ${accent}0A 100%)`
        }}
      >
        <div style={{ color: coreDone ? '#10B981' : accent }}>
          <Icon name={coreDone ? 'checkCircle' : 'bell'} size={15} />
        </div>
        <span
          className="text-[10.5px] font-bold truncate flex-1"
          style={{ color: coreDone ? '#10B981' : 'inherit' }}
        >
          {coreDone
            ? (isFa ? 'دوزهای اصلی امروز کامل شد.' : 'Core doses for today completed.')
            : (isFa
                ? `بعدی: ${nextItem.name} ${nextItem.dose} — ${nextItem.when}`
                : `Next: ${nextItem.name} ${nextItem.dose} — ${nextItem.when}`)}
        </span>
      </div>

      {/* 3. Supplement Rows */}
      <div className="space-y-2 mb-2.5">
        {items.map((item) => {
          const isTaken = takenSupplements.includes(item.id)
          const isOpen = expandedId === item.id

          return (
            <div
              key={item.id}
              onClick={() => toggleExpand(item.id)}
              className="p-3 rounded-[16px] transition-all cursor-pointer border select-none"
              style={{
                backgroundColor: isTaken ? `${item.color}12` : 'var(--surface-2, #F7F7F7)',
                borderColor: isOpen ? `${item.color}4D` : 'transparent',
              }}
            >
              <div className="flex items-center gap-2.5">
                {/* 34x34 Illustrated Icon Squircle */}
                <div className="w-[34px] h-[34px] rounded-[11px] bg-white dark:bg-slate-800 border border-black/[0.05] dark:border-white/10 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex items-center justify-center shrink-0">
                  <WomensIllustratedIcon name={item.icon || 'pill'} size={19} />
                </div>

                {/* Name, Dose & When */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[11.5px] font-extrabold truncate ${
                        isTaken ? 'line-through opacity-70 text-[#777677]' : 'text-[#0A090A] dark:text-white'
                      }`}
                    >
                      {item.name}
                    </span>
                    <span
                      className="text-[10px] font-bold"
                      style={{ color: item.color }}
                    >
                      {item.dose}
                    </span>
                    {!item.core && (
                      <span className="px-1.5 py-0.5 rounded-[5px] bg-[#ECECEE] dark:bg-slate-700 text-[#777677] dark:text-slate-300 text-[7.5px] font-bold">
                        {isFa ? 'اختیاری' : 'Optional'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 mt-0.5 text-[9px] text-[#777677] dark:text-slate-400">
                    <Icon name="clock" size={11} />
                    <span className="truncate">{item.when}</span>
                  </div>
                </div>

                {/* 28x28 Circular Check Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleSupplement(item.id)
                  }}
                  className="w-[28px] h-[28px] rounded-full flex items-center justify-center shrink-0 transition-all border cursor-pointer focus:outline-none"
                  style={{
                    backgroundColor: isTaken ? item.color : '#FFFFFF',
                    borderColor: isTaken ? item.color : '#ECECEE',
                    color: isTaken ? '#FFFFFF' : '#ECECEE'
                  }}
                >
                  <Icon name="check" size={15} />
                </button>
              </div>

              {/* Accordion Expandable Section */}
              {isOpen && (
                <div className="pt-2.5 mt-2 border-t border-black/5 dark:border-white/5 space-y-2">
                  <p className="text-[10px] leading-relaxed text-[#777677] dark:text-slate-300 m-0">
                    {item.why}
                  </p>

                  {item.caution && (
                    <div className="p-2.5 rounded-[11px] bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
                      <Icon name="warning" size={13} className="text-amber-500 shrink-0 mt-0.5" />
                      <span className="text-[9.5px] leading-relaxed text-[#0A090A] dark:text-slate-200">
                        {item.caution}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* 4. Medical Disclaimer Box */}
      <div className="p-3 rounded-[14px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 flex items-start gap-2">
        <Icon name="info" size={14} className="text-[#777677] dark:text-slate-400 shrink-0 mt-0.5" />
        <p className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-400 m-0">
          {isFa
            ? 'این دوزها راهنمای عمومی بزرگسالان است. اگر دارویی می‌خوری، بیماری زمینه‌ای داری یا باردار هستی، پیش از شروع با پزشکت مشورت کن.'
            : 'General guidance. Consult your physician before taking new supplements.'}
        </p>
      </div>
    </div>
  )
}
