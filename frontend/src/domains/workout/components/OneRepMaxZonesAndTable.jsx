import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const fa = toPersianDigits

export default function OneRepMaxZonesAndTable({
  details,
  unit,
  selectedPct,
  setSelectedPct,
  activePctInfo,
  copied,
  onCopyChart,
}) {
  return (
    <>
      <div>
        <div className="text-[11.5px] font-black tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-between">
          <span>زون‌های تمرینی و هایپرتروفی (TRAINING ZONES)</span>
          <span className="text-[10.5px] text-slate-400 font-medium">درصد از ۱RM</span>
        </div>

        <div className="space-y-2.5">
          {details.zones.map(zone => (
            <div
              key={zone.key}
              className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-[140px]">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: zone.color }}
                />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {zone.label}
                  </div>
                  <div className="text-[10.5px] font-mono text-slate-400">
                    {zone.enLabel} ({zone.pctRange})
                  </div>
                </div>
              </div>

              <div className="flex-1 max-w-xs h-2 rounded-full bg-slate-200 dark:bg-slate-700/60 overflow-hidden relative mx-1">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${zone.gradient}`}
                  style={{
                    marginInlineStart: `${zone.minPct}%`,
                    width: `${zone.maxPct - zone.minPct}%`,
                  }}
                />
              </div>

              <div className="text-end font-mono font-black text-xs sm:text-sm text-slate-900 dark:text-white shrink-0">
                {fa(zone.minLoad)}–{fa(zone.maxLoad)} <span className="text-[10px] font-bold text-slate-400">{unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-white/5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11.5px] font-black tracking-wider uppercase text-slate-500 dark:text-slate-400">
            جدول درصدهای بار تمرینی (PERCENTAGE LOAD CHART)
          </span>
          <span className="text-[10.5px] text-blue-500 font-bold">برای انتخاب کلیک کنید</span>
        </div>

        <div className="grid grid-cols-6 gap-1.5 sm:gap-2 text-center">
          {details.pctTable.map(item => {
            const isSelected = selectedPct === item.pct
            return (
              <button
                key={item.pct}
                type="button"
                onClick={() => setSelectedPct(item.pct)}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm scale-[1.03]'
                    : item.pct === 100
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 font-black'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/60 dark:border-white/5 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <div className={`text-[10px] font-mono font-bold mb-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                  {item.pct}%
                </div>
                <div className="text-xs sm:text-sm font-black font-mono">
                  {fa(item.load)}
                </div>
              </button>
            )
          })}
        </div>

        {activePctInfo && (
          <motion.div
            key={activePctInfo.pct}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-3 rounded-xl bg-blue-500/8 dark:bg-blue-500/10 border border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
          >
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-lg bg-blue-600 text-white font-mono font-black text-xs">
                %{activePctInfo.pct}
              </span>
              <div>
                <span className="font-extrabold text-slate-900 dark:text-white">
                  هدف: {activePctInfo.repTarget}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 ms-1.5">
                  ({activePctInfo.focus})
                </span>
              </div>
            </div>

            {activePctInfo.plateMath ? (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                <Icon name="dumbbell" size={13} className="text-blue-500" />
                <span>هر طرف هالتر:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {fa(activePctInfo.plateMath.perSide)}kg ({activePctInfo.plateMath.text})
                </span>
              </div>
            ) : (
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {fa(activePctInfo.load)} {unit}
              </span>
            )}
          </motion.div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onCopyChart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all active:scale-[0.98] cursor-pointer"
          >
            <Icon name={copied ? 'check' : 'clipboard'} size={14} className={copied ? 'text-emerald-500' : ''} />
            <span>{copied ? 'جدول با موفقیت کپی شد' : 'کپی جدول لودها (Copy load chart)'}</span>
          </button>
        </div>
      </div>
    </>
  )
}
