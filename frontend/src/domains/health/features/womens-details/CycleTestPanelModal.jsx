import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  CYCLE_PHASES,
  CYCLE_MODES,
  OVULATION_SHIFT_DAY,
  calculateCyclePhase
} from '../../lib/womens/womens-model.js'

const PHASE_ORDER = ['period', 'follicular', 'ovulation', 'luteal', 'pms']

const PHASE_SHOWS = {
  period: 'کارت «روزهای پریود» و ثبت شدت خونریزی',
  follicular: 'کارت «پنجره‌ی باروری» پیش از باز شدن',
  ovulation: 'پنجره‌ی باروری در اوج، به‌همراه تأیید تخمک‌گذاری',
  luteal: 'کارت «آماده‌شدن برای پریود» و تأیید دمایی تخمک‌گذاری',
  pms: 'کارت «شدت علائم امروز» و مقایسه با چرخه‌های قبل'
}

function firstDayOf(phaseKey, cycleLength) {
  for (let d = 1; d <= cycleLength; d++) {
    if (calculateCyclePhase(d, cycleLength) === phaseKey) return d
  }
  return 1
}

function midDayOf(phaseKey, cycleLength) {
  const days = []
  for (let d = 1; d <= cycleLength; d++) {
    if (calculateCyclePhase(d, cycleLength) === phaseKey) days.push(d)
  }
  return days.length === 0 ? 1 : days[Math.floor(days.length / 2)]
}

/**
 * CycleTestPanelModal («دسترسی سریع به چرخه»)
 * 1:1 port of Delband's `lib/features/womens/widgets/cycle_test_panel.dart`.
 */
export default function CycleTestPanelModal({
  isOpen = false,
  currentDay = 2,
  cycleLength = 28,
  currentPhase = 'period',
  currentMode = 'track',
  onSelectDay = () => {},
  onSelectMode = () => {},
  onClose = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  if (!isOpen) return null

  const resolvedPhaseKey =
    typeof currentPhase === 'string' && CYCLE_PHASES[currentPhase]
      ? currentPhase
      : calculateCyclePhase(currentDay, cycleLength)
  const phaseObj = CYCLE_PHASES[resolvedPhaseKey] || CYCLE_PHASES.period

  const modeColors = {
    track: '#8B5CF6',
    conceive: '#00B4D8',
    prevent: '#10B981',
    pregnant: '#FF4D6D'
  }

  return (
    <AnimatePresence>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs"
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 28 }}
          transition={{ duration: 0.22 }}
          className="w-full max-w-[440px] bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-[28px] shadow-2xl px-5 pt-3 pb-5 text-start max-h-[86vh] overflow-y-auto"
        >
          {/* Sheet handle */}
          <div className="w-10 h-1 rounded-full bg-[#ECECEE] dark:bg-slate-700 mx-auto mb-4" />

          {/* Header */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-[15px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'دسترسی سریع به چرخه' : 'Quick Cycle Switcher'}
            </h3>
            <span
              className="px-2.5 py-1 rounded-full text-[9.5px] font-extrabold shrink-0"
              style={{ backgroundColor: `${phaseObj.color}1F`, color: phaseObj.color }}
            >
              {isFa
                ? `روز ${toPersianDigits(currentDay)} • ${phaseObj.name}`
                : `Day ${currentDay} • ${phaseObj.titleEn}`}
            </span>
          </div>

          <p className="text-[10px] leading-[1.9] text-[#777677] dark:text-slate-400 m-0 mb-4">
            {isFa
              ? 'هر انتخاب، کل اپ را روی همان روز می‌برد — این صفحه و کارت سلامت.'
              : 'Every change updates both this page and the summary card together.'}
          </p>

          {/* 1. Phases */}
          <div className="mb-3.5">
            <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white block mb-2">
              {isFa ? 'فازها' : 'Phases'}
            </span>
            <div className="space-y-1.5">
              {PHASE_ORDER.map((key) => {
                const ph = CYCLE_PHASES[key]
                const active = key === resolvedPhaseKey
                const fromDay = firstDayOf(key, cycleLength)
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onSelectDay(midDayOf(key, cycleLength))
                      if (currentMode === 'pregnant') onSelectMode('track')
                    }}
                    className="w-full p-2.5 rounded-[15px] text-start flex items-center gap-2.5 transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? `${ph.color}17` : 'var(--surface-2, #F7F7F7)',
                      border: `1px solid ${active ? ph.color : 'transparent'}`
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: ph.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <span
                        className="text-[11.5px] font-extrabold block"
                        style={{ color: active ? ph.color : undefined }}
                      >
                        {isFa ? ph.name : ph.titleEn}
                      </span>
                      <span className="text-[9px] leading-[1.7] text-[#777677] dark:text-slate-400 block mt-0.5">
                        {isFa ? PHASE_SHOWS[key] : ph.titleEn}
                      </span>
                    </div>
                    <span className="text-[9px] font-bold text-[#777677] dark:text-slate-400 shrink-0">
                      {isFa ? `از روز ${toPersianDigits(fromDay)}` : `Day ${fromDay}+`}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Exact day slider */}
          <div className="mb-3.5">
            <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white block mb-1.5">
              {isFa ? 'روز دقیق' : 'Exact Day'}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentDay <= 1}
                onClick={() => onSelectDay(Math.max(1, currentDay - 1))}
                className="w-[34px] h-[34px] rounded-full bg-[#F7F7F7] dark:bg-slate-800 flex items-center justify-center text-[#0A090A] dark:text-white disabled:opacity-35 cursor-pointer"
                aria-label="روز قبل"
              >
                <Icon name="minus" size={16} />
              </button>
              <input
                type="range"
                min="1"
                max={cycleLength}
                value={currentDay}
                onChange={(e) => onSelectDay(Number(e.target.value))}
                style={{ accentColor: phaseObj.color }}
                className="flex-1 cursor-pointer"
              />
              <button
                type="button"
                disabled={currentDay >= cycleLength}
                onClick={() => onSelectDay(Math.min(cycleLength, currentDay + 1))}
                className="w-[34px] h-[34px] rounded-full bg-[#F7F7F7] dark:bg-slate-800 flex items-center justify-center text-[#0A090A] dark:text-white disabled:opacity-35 cursor-pointer"
                aria-label="روز بعد"
              >
                <Icon name="plus" size={16} />
              </button>
            </div>
          </div>

          {/* 3. Page Modes */}
          <div className="mb-3.5">
            <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white block mb-2">
              {isFa ? 'حالت صفحه' : 'Page Mode'}
            </span>
            <div className="flex flex-wrap gap-2">
              {CYCLE_MODES.map((m) => {
                const active = currentMode === m.id
                const col = modeColors[m.id] || '#FF4D6D'
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMode(m.id)}
                    className="px-3 py-2 rounded-[12px] text-[10px] inline-flex items-center gap-1.5 transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? `${col}1F` : 'var(--surface-2, #F7F7F7)',
                      border: `1px solid ${active ? col : 'transparent'}`,
                      color: active ? col : '#777677',
                      fontWeight: active ? 800 : 500
                    }}
                  >
                    <Icon name={m.icon} size={13} />
                    <span>{isFa ? (m.shortLabelFa || m.labelFa) : m.id}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 4. Shortcuts */}
          <div className="mb-4">
            <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white block mb-2">
              {isFa ? 'میان‌بُرها' : 'Shortcuts'}
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'روز اول پریود', day: 1 },
                { label: 'روز پرش دما', day: OVULATION_SHIFT_DAY },
                { label: 'روز آخر چرخه', day: cycleLength },
                { label: 'بازگشت به امروز', day: 2 }
              ].map((sc) => (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => onSelectDay(sc.day)}
                  className="px-3 py-2 rounded-[12px] bg-[#F7F7F7] dark:bg-slate-800 text-[10px] font-bold text-[#0A090A] dark:text-slate-200 cursor-pointer active:scale-95 transition-transform"
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full h-[48px] rounded-[16px] bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] text-[13px] font-extrabold cursor-pointer active:scale-[0.99] transition-transform"
          >
            {isFa ? 'بستن' : 'Close'}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
