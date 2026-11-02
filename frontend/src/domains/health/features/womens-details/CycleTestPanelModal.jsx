import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { CYCLE_PHASES, CYCLE_MODES } from '../../lib/womens/womens-model.js'

/**
 * CycleTestPanelModal
 * Fast simulator panel allowing direct jumping between phases, exact days, and modes.
 * Matches Delband's cycle_test_panel.dart.
 */
export default function CycleTestPanelModal({
  isOpen = false,
  currentDay = 14,
  cycleLength = 28,
  currentPhase = 'ovulation',
  currentMode = 'track',
  onSelectDay = () => {},
  onSelectMode = () => {},
  onClose = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  if (!isOpen) return null

  const phaseMidDays = {
    period: 3,
    follicular: 8,
    ovulation: 14,
    luteal: 20,
    pms: 26
  }

  const phaseHighlights = {
    period: 'کارت «روزهای پریود» و ثبت شدت خونریزی',
    follicular: 'کارت «پنجره‌ی باروری» پیش از باز شدن',
    ovulation: 'پنجره‌ی باروری در اوج، به‌همراه تأیید تخمک‌گذاری',
    luteal: 'کارت «آماده‌شدن برای پریود» و تأیید دمایی',
    pms: 'کارت «شدت علائم امروز» و مدیریت خلق'
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200 dark:border-white/10 shadow-2xl p-4 text-start max-h-[85vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-white/5">
            <div>
              <h3 className="text-[14px] font-black text-[#0A090A] dark:text-white m-0">
                {isFa ? 'شبیه‌ساز و پرش سریع به فازهای چرخه' : 'Cycle Test Simulator'}
              </h3>
              <p className="text-[10.5px] text-[#777677] dark:text-slate-400 m-0 mt-0.5">
                {isFa ? 'مشاهده بلادرنگ تغییر رفتار کارت‌ها در هر فاز' : 'Jump directly across states & phases'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 flex items-center justify-center"
            >
              <Icon name="x" size={14} />
            </button>
          </div>

          {/* 1. Fast Phase Jumper */}
          <div className="mb-4">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-2">
              {isFa ? 'انتخاب مستقیم فاز هورمونی:' : 'Jump to phase:'}
            </span>
            <div className="space-y-1.5">
              {Object.entries(CYCLE_PHASES).map(([key, ph]) => {
                const isCurrent = currentPhase === key
                const targetDay = phaseMidDays[key] || 1
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onSelectDay(targetDay)
                      if (currentMode === 'pregnant') onSelectMode('track')
                    }}
                    className={`w-full p-2.5 rounded-xl border text-start flex items-center justify-between transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/60 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/50 dark:border-white/5 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: ph.color }}
                        />
                        <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white">
                          {isFa ? ph.nameFa : ph.nameEn}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          ({isFa ? `روز ${toPersianDigits(targetDay)}` : `Day ${targetDay}`})
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                        {isFa ? phaseHighlights[key] : ph.nameEn}
                      </span>
                    </div>

                    {isCurrent && (
                      <span className="text-[10px] font-bold text-rose-500 bg-rose-100 dark:bg-rose-900/60 px-2 py-0.5 rounded-md">
                        {isFa ? 'فعال' : 'Active'}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Exact Day Stepper / Slider */}
          <div className="mb-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                {isFa ? 'روز دقیق چرخه:' : 'Exact Day:'}
              </span>
              <span className="text-[13px] font-black text-rose-500">
                {isFa ? `روز ${toPersianDigits(currentDay)} از ${toPersianDigits(cycleLength)}` : `Day ${currentDay}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentDay <= 1}
                onClick={() => onSelectDay(Math.max(1, currentDay - 1))}
                className="w-7 h-7 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-700 dark:text-white disabled:opacity-30 cursor-pointer"
              >
                -
              </button>
              <input
                type="range"
                min="1"
                max={cycleLength}
                value={currentDay}
                onChange={(e) => onSelectDay(Number(e.target.value))}
                className="flex-1 accent-rose-500 cursor-pointer"
              />
              <button
                type="button"
                disabled={currentDay >= cycleLength}
                onClick={() => onSelectDay(Math.min(cycleLength, currentDay + 1))}
                className="w-7 h-7 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-700 dark:text-white disabled:opacity-30 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* 3. Mode Switcher */}
          <div className="mb-4">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1.5">
              {isFa ? 'حالت کاربری (Mode):' : 'Active Mode:'}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {CYCLE_MODES.map((m) => {
                const isSel = currentMode === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMode(m.id)}
                    className={`p-2 rounded-xl border text-center text-[11px] font-extrabold transition-all cursor-pointer ${
                      isSel
                        ? 'bg-rose-500 border-rose-500 text-white shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200/50 dark:border-white/5 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {isFa ? m.titleFa : m.titleEn}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Close */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-white text-[11.5px] font-bold"
            >
              {isFa ? 'بستن پنل تست' : 'Close Panel'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
