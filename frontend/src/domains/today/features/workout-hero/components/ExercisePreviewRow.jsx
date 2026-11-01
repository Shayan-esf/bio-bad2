import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import ExerciseGifPreview from './ExerciseGifPreview.jsx'

export default function ExercisePreviewRow({ ex, index, figure, isFa, unit }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => ex.def && exerciseDetailSheet(ex.def)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          if (ex.def) exerciseDetailSheet(ex.def)
        }
      }}
      title={isFa ? 'مشاهده فرم، ویدیو و جزئیات حرکت' : t('View exercise details')}
      className="flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] active:scale-[0.99] border border-black/6 dark:border-white/8 hover:border-blue-500/30 transition-all cursor-pointer select-none text-start shadow-2xs group"
    >
      {/* 1. Exercise Animated GIF / Video Media */}
      <ExerciseGifPreview
        def={ex.def}
        figure={figure}
        name={ex.name}
        index={index}
        isFa={isFa}
      />

      {/* 2. Exercise Info & Planned Metrics */}
      <div className="flex-1 min-w-0 flex flex-col justify-center py-0.5">
        {/* Exercise Name */}
        <h4 className="text-[13px] sm:text-[13.5px] font-black text-[var(--label)] leading-snug line-clamp-1 m-0">
          {ex.name}
        </h4>

        {/* Clean Inline Metrics Row */}
        <div className="flex items-center gap-2 mt-1 text-[11px] font-semibold text-[var(--label-2)] tabular-nums flex-wrap">
          {/* Sets × Reps */}
          <span className="font-black text-emerald-600 dark:text-emerald-400">
            {isFa
              ? `${toPersianDigits(ex.sets)} ست × ${toPersianDigits(ex.reps)} تکرار`
              : `${ex.sets} sets × ${ex.reps} reps`}
          </span>

          {/* Target Weight (if any) */}
          {ex.weight != null && ex.weight > 0 && (
            <span className="text-[var(--label-3)] flex items-center gap-1">
              <span>•</span>
              <span className="font-bold text-[var(--label-1)]">
                {isFa
                  ? `${toPersianDigits(ex.weight)} ${unit === 'kg' ? 'ک‌گ' : unit || 'ک‌گ'}`
                  : `${ex.weight} ${unit || 'kg'}`}
              </span>
            </span>
          )}

          {/* Rest duration */}
          {ex.restSec > 0 && (
            <span className="text-[var(--label-3)] flex items-center gap-1">
              <span>•</span>
              <span className="text-[10.5px]">
                {isFa ? `${toPersianDigits(ex.restSec)} ثانیه` : `${ex.restSec}s`}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* 3. Action / Details Chevron Indicator */}
      <div className="shrink-0 flex items-center justify-center ps-0.5">
        <div className="w-7 h-7 rounded-full bg-[var(--surface-2)] group-hover:bg-blue-500/15 group-hover:text-blue-600 dark:group-hover:text-blue-400 text-[var(--label-3)] flex items-center justify-center transition-all">
          <Icon name="chevronRight" style={{ fontSize: 13 }} className="rtl:rotate-180" />
        </div>
      </div>
    </div>
  )
}
