import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import RoutineIllustration, { ROUTINE_ILLUSTRATIONS } from '@shared/ui/RoutineIllustration.jsx'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WorkoutDetailHero({ w = {}, st = {}, dur, totalSets, routineGlyph, isFa, qualityEval = {} }) {
  const rawVol = Number.isFinite(w.vol) ? w.vol : (Number.isFinite(w.v) ? w.v : 0)
  const volFormatted = rawVol > 0 ? (isFa ? toPersianDigits(fmtNum(rawVol)) : fmtNum(rawVol)) : null

  return (
    <div className="card card-activity wd-hero-card mb-3 p-4 sm:p-5 relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="card-icon-squircle blue wd-hero-squircle w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 text-xl sm:text-2xl shadow-xs">
            {ROUTINE_ILLUSTRATIONS.includes(routineGlyph)
              ? <RoutineIllustration name={routineGlyph} size={33} />
              : <IllustratedIcon name={routineGlyph || 'workoutSession'} size={34} />}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug tracking-tight break-words m-0">
              {w.name}
            </h3>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-1.5">
              <span>{fmtDate(w.d, true)}</span>
              {w.bw && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span>{isFa ? toPersianDigits(fmtNum(w.bw)) : fmtNum(w.bw)} {st.unit}</span>
                </>
              )}
            </div>
          </div>
        </div>
        {w.prs && w.prs.length > 0 && (
          <span className="pr wd-pr-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 self-start mt-0.5 bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/40 dark:border-amber-700/40 shadow-xs">
            <IllustratedIcon name="trophy" size={18} />
            <span>{isFa ? toPersianDigits(w.prs.length) : w.prs.length} PR</span>
          </span>
        )}
      </div>

      {/* 4 Metric Tiles: Duration, Volume, Sets, Quality/Score */}
      <div className="wd-stat-tiles-grid grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 mt-3">
        <div className="wd-stat-tile p-2.5 sm:p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-white/5 flex flex-col justify-between gap-1.5 min-w-0 min-h-[70px]">
          <div className="wd-tile-lbl flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            <IllustratedIcon name="workoutDuration" className="shrink-0" size={23} />
            <span className="truncate">{t('Duration')}</span>
          </div>
          <div className="wd-tile-val text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-tight break-words min-w-0" title={dur || '–'}>
            {dur || '–'}
          </div>
        </div>

        <div className="wd-stat-tile p-2.5 sm:p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-white/5 flex flex-col justify-between gap-1.5 min-w-0 min-h-[70px]">
          <div className="wd-tile-lbl flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            <IllustratedIcon name="workoutVolume" className="shrink-0" size={23} />
            <span className="truncate">{t('Volume')}</span>
          </div>
          <div className="wd-tile-val flex flex-wrap items-baseline gap-x-1 gap-y-0.5 min-w-0 leading-tight">
            {volFormatted ? (
              <>
                <span className="text-[14px] sm:text-[16px] font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                  {volFormatted}
                </span>
                <span className="wd-tile-unit text-[10.5px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {st.unit}
                </span>
              </>
            ) : (
              <span className="text-slate-400 text-sm">—</span>
            )}
          </div>
        </div>

        <div className="wd-stat-tile p-2.5 sm:p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-white/5 flex flex-col justify-between gap-1.5 min-w-0 min-h-[70px]">
          <div className="wd-tile-lbl flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
            <IllustratedIcon name="workoutSets" className="shrink-0" size={23} />
            <span className="truncate">{t('Sets')}</span>
          </div>
          <div className="wd-tile-val text-[15px] sm:text-[17px] font-extrabold text-slate-900 dark:text-slate-100 min-w-0 leading-tight">
            {totalSets ? (isFa ? toPersianDigits(totalSets) : fmtNum(totalSets)) : '–'}
          </div>
        </div>

        <div className="wd-stat-tile wd-stat-score-tile p-2.5 sm:p-3 rounded-xl bg-gradient-to-br from-slate-50/70 to-amber-50/40 dark:from-slate-800/40 dark:to-amber-950/20 border border-amber-300/30 dark:border-amber-700/30 flex flex-col justify-between gap-1.5 min-w-0 min-h-[70px]">
          <div className="wd-tile-lbl flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-amber-700 dark:text-amber-400">
            <IllustratedIcon name="sparkles" className="shrink-0" size={23} />
            <span className="truncate">{t("Score")}</span>
          </div>
          <div className="wd-tile-val wd-score-tile-val flex items-baseline gap-1 min-w-0 leading-tight">
            {qualityEval.scoreFormatted ? (
              <>
                <span className="text-[15px] sm:text-[17px] font-extrabold text-amber-600 dark:text-amber-400 tracking-tight">
                  {isFa ? toPersianDigits(qualityEval.scoreFormatted) : qualityEval.scoreFormatted}
                </span>
                <span className="wd-tile-sub-score text-[10.5px] sm:text-xs font-semibold text-slate-400 dark:text-slate-500">
                  {t("/10")}
                </span>
              </>
            ) : (
              <span className="text-slate-400 text-sm">—</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
