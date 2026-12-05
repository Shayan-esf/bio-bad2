import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DietProteinAnalyzerCard({ dayTotals, targetProtein, proteinProgress, proteinGap, onFixGap }) {
  return (
    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
      <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-base shrink-0 border border-emerald-500/30">
          ⚡
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-black text-[var(--label)]">پروتئین ورزشی روز:</span>
            <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(dayTotals.protein)} / {toPersianDigits(targetProtein)} گرم ({toPersianDigits(proteinProgress)}٪)
            </span>
          </div>
          <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-2 mt-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${proteinProgress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto shrink-0">
        <div className="text-right sm:text-left font-mono text-[11px]">
          {proteinGap > 0 ? (
            <span className="text-amber-600 dark:text-amber-400 font-bold">
              کسری: {toPersianDigits(proteinGap)}g پروتئین
            </span>
          ) : (
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              ✓ سقف پروتئین تامین شد
            </span>
          )}
        </div>

        {proteinGap > 0 && (
          <button
            type="button"
            onClick={onFixGap}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer shadow-xs active:scale-95 transition-all shrink-0 flex items-center gap-1"
          >
            <span>تامین کسری</span>
            <span className="text-xs">⚡</span>
          </button>
        )}
      </div>
    </div>
  )
}
