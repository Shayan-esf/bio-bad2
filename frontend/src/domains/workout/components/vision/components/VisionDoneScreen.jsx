import Icon from '@shared/ui/Icon.jsx';
import { CARD, OVERLAY } from '../lib/vision-chrome.js';

export default function VisionDoneScreen({ totalSets, lastSummary, onClose }) {
  return (
    <div className={OVERLAY}>
      <div className={CARD} role="dialog" aria-modal="true">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-emerald-400/25 dark:bg-emerald-500/20 blur-3xl" />

        <div className="relative flex flex-col items-center gap-5 text-center">
          <div className="grid place-items-center w-16 h-16 rounded-[22px] text-white
            bg-gradient-to-br from-emerald-500 to-teal-400 shadow-xl shadow-emerald-500/30
            animate-[popIn_0.45s_cubic-bezier(.34,1.56,.64,1)]">
            <Icon name="trophy" size={30} />
          </div>

          <div>
            <h2 className="text-[23px] font-black tracking-tight">تمرین تموم شد!</h2>
            <p className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
              همه {totalSets} ست با موفقیت ثبت شد
            </p>
          </div>

          {lastSummary && (
            <div className="grid w-full grid-cols-2 gap-2">
              <div className="rounded-2xl bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06] px-3 py-2.5">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">تکرار ست آخر</div>
                <div className="text-[20px] font-black tabular-nums">{lastSummary.completedReps}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06] px-3 py-2.5">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">میانگین دامنه</div>
                <div className="text-[20px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                  {lastSummary.averageRomPct}%
                </div>
              </div>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full h-12 rounded-2xl text-white text-[14px] font-black
              bg-gradient-to-l from-emerald-600 to-teal-400
              shadow-lg shadow-emerald-500/25 hover:brightness-105 active:scale-[0.99] transition"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
}
