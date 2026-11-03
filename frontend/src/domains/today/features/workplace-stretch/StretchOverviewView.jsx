import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ExerciseGifPreview } from './ExerciseGifPreview.jsx'

export default function StretchOverviewView({
  routine,
  catalogExercises,
  figure,
  isFa,
  handleStartRunner,
  handleOpenDetail,
}) {
  return (
    <div className="space-y-4">
      {/* Highlight Info Box */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-500/10 via-blue-500/5 to-transparent border border-sky-500/20 flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 text-sm font-bold mt-0.5">
          <Icon name="sparkles" size={16} />
        </div>
        <div className="text-xs space-y-1">
          <span className="font-extrabold text-[var(--label)] block">
            {routine.suitableTimeLabel} • حرکات رسمی کاتالوگ
          </span>
          <p className="text-[var(--label-2)] leading-relaxed m-0">
            {routine.desc}
          </p>
        </div>
      </div>

      {/* Start Guided Stretch Action Button */}
      <button
        type="button"
        onClick={() => handleStartRunner(0)}
        className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
      >
        <Icon name="play" size={16} />
        <span>شروع کشش هدایت‌شده با گیف و تایمر ({toPersianDigits(routine.durationMin)} دقیقه)</span>
      </button>

      {/* Catalog Exercise Cards with Live GIF/Video previews */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between text-xs text-[var(--label-3)] px-1 font-bold">
          <span>حرکات کاتالوگ ({toPersianDigits(catalogExercises.length)} حرکت)</span>
          <span>لمس هر حرکت برای مشاهده و شروع</span>
        </div>

        {catalogExercises.map((ex, idx) => (
          <div
            key={ex.exerciseId || idx}
            onClick={() => handleStartRunner(idx)}
            className="group p-3 rounded-2xl bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs hover:shadow-xs"
          >
            {/* Animated GIF/Video thumbnail from Catalog */}
            <div className="flex items-center gap-3 min-w-0">
              <ExerciseGifPreview
                def={ex.def}
                figure={figure}
                name={ex.name}
                index={idx}
                isFa={isFa}
              />

              <div className="min-w-0">
                <div className="font-extrabold text-xs sm:text-[13.5px] text-[var(--label)] truncate group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  {ex.name}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[var(--label-3)] mt-0.5 truncate">
                  <span>هدف: {ex.target}</span>
                  {ex.bodyPart && (
                    <span className="opacity-75">• {ex.bodyPart}</span>
                  )}
                </div>
                {ex.customTipFa && (
                  <div className="text-[11px] text-[var(--label-2)] truncate mt-1 opacity-90">
                    {ex.customTipFa}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full whitespace-nowrap">
                {toPersianDigits(ex.durationSec)} ثانیه
              </span>

              {/* Info Button for Full Exercise Sheet */}
              {ex.def && (
                <button
                  type="button"
                  onClick={e => handleOpenDetail(e, ex.def)}
                  className="w-7 h-7 rounded-full bg-[var(--surface-3)] hover:bg-sky-500 hover:text-white flex items-center justify-center text-xs text-[var(--label-2)] transition-colors cursor-pointer"
                  title="اطلاعات حرکت در کاتالوگ"
                  aria-label="اطلاعات حرکت"
                >
                  <Icon name="info" size={12} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}