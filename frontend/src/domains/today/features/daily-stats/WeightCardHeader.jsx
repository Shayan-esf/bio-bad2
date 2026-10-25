import { t } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { bwSheet, goalSheet, weighInsSheet, bwDeltaColor } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function WeightCardHeader({
  nav,
  isFa,
  isLoggedToday,
  latest,
  unit,
  delta,
  targetW,
  goalDelta,
  hasData,
}) {
  return (
    <div className="relative z-10 flex flex-col gap-2.5">
      {/* 1. Top Bar: Title & Action Controls */}
      <div className="flex items-center justify-between gap-2 w-full">
        <div
          className={`flex items-center gap-2.5 min-w-0 ${nav ? 'cursor-pointer group' : ''}`}
          onClick={() => nav && nav('/weight-trend')}
          title={nav ? (isFa ? 'مشاهده صفحه تخصصی جزئیات وزن' : t('View details')) : undefined}
        >
          <CardIcon
            name="scale"
            tone="peach"
            size="sm"
            className="group-hover:scale-105 transition-transform shrink-0"
          />

          <h2 className="text-sm sm:text-[15px] font-extrabold text-[var(--label)] m-0 leading-tight truncate group-hover:text-amber-500 transition-colors">
            {isFa ? 'تغییرات وزن بدن' : t('Body weight')}
          </h2>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 flex-none shrink-0">
          <button
            type="button"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            onClick={e => { e.stopPropagation(); goalSheet() }}
            title={isFa ? 'تنظیم وزن هدف' : t('Goal')}
            aria-label={t('Goal')}
          >
            <Icon name="target" style={{ fontSize: 13 }} />
          </button>

          {hasData && (
            <button
              type="button"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
              onClick={e => { e.stopPropagation(); nav ? nav('/weight-trend') : weighInsSheet() }}
              title={isFa ? 'صفحه تخصصی روند وزن' : t('History')}
              aria-label={t('History')}
            >
              <Icon name="chartLine" style={{ fontSize: 13 }} />
            </button>
          )}

          <button
            type="button"
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 active:scale-95 transition-all shadow-xs cursor-pointer border-0 shrink-0"
            onClick={e => { e.stopPropagation(); bwSheet() }}
            title={isFa ? 'ثبت وزن' : t('Log body weight')}
            aria-label={t('Log body weight')}
          >
            <Icon name="plus" style={{ fontSize: 11 }} />
            <span>{isFa ? (isLoggedToday ? 'افزودن' : 'ثبت وزن') : t('Log')}</span>
          </button>
        </div>
      </div>

      {/* 2. Hero Metric & Logged Status Row */}
      <div className="flex items-center justify-between gap-3 pt-0.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            {latest ? (
              <span className="text-2xl sm:text-3xl font-black text-[var(--label)] tabular-nums leading-none tracking-tight">
                {isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)}{' '}
                <span className="text-xs font-bold text-[var(--label-2)]">{unit}</span>
              </span>
            ) : (
              <span className="text-base font-bold text-[var(--label-3)]">
                {isFa ? 'هنوز ثبت نشده' : 'No entries'}
              </span>
            )}

            {delta != null && (
              <span
                className="inline-flex items-center gap-0.5 text-[11px] font-black tabular-nums px-1.5 py-0.5 rounded-md"
                style={{
                  backgroundColor: delta > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                  color: bwDeltaColor(delta, latest?.w),
                }}
              >
                <Icon name={delta > 0 ? 'arrowUp' : 'arrowDown'} style={{ fontSize: 10 }} />
                <span>{delta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(delta)) : fmtNum(delta)}</span>
              </span>
            )}
          </div>

          {/* Goal Context Subtitle */}
          <div className="flex items-center gap-1.5 mt-1 text-[11px] sm:text-xs text-[var(--label-2)] truncate">
            {targetW ? (
              <span className="truncate">
                {isFa ? `هدف: ${toPersianDigits(fmtNum(targetW))} ${unit}` : `${t('Goal')}: ${fmtNum(targetW)} ${unit}`}
                {goalDelta != null && (
                  <span className="ms-1 font-semibold text-[var(--label-3)]">
                    ({goalDelta > 0 ? `${toPersianDigits(fmtNum(goalDelta))} ${unit} اضافه` : `${toPersianDigits(fmtNum(Math.abs(goalDelta)))} ${unit} تا هدف`})
                  </span>
                )}
              </span>
            ) : (
              <button
                type="button"
                className="text-[var(--label-3)] hover:text-amber-500 transition-colors p-0 border-0 bg-transparent cursor-pointer inline-flex items-center gap-1 text-[11px]"
                onClick={() => goalSheet()}
              >
                <span>{isFa ? 'هدف مشخص نشده (تنظیم هدف)' : 'No target set (Set goal)'}</span>
                <Icon name="chevronRight" size={10} className="rtl:rotate-180" />
              </button>
            )}
          </div>
        </div>

        {/* Status Pill Badge */}
        <div className="shrink-0">
          {isLoggedToday ? (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {isFa ? 'ثبت امروز' : t('Logged today')}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {isFa ? 'امروز ثبت نشده' : t('Not logged today')}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
