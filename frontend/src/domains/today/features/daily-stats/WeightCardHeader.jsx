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
    <div className="relative z-10 flex items-start justify-between gap-3">
      <div
        className={`flex items-start gap-3 min-w-0 ${nav ? 'cursor-pointer group' : ''}`}
        onClick={() => nav && nav('/weight-trend')}
        title={nav ? (isFa ? 'مشاهده صفحه تخصصی جزئیات وزن' : t('View details')) : undefined}
      >
        <CardIcon
          name="scale"
          tone="peach"
          size="md"
          className="group-hover:scale-105 transition-transform shrink-0"
        />

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Preserves exact text "Body weight" for Home.weight-card.test.jsx */}
            <h2 className="text-[15px] font-extrabold text-[var(--label)] m-0 leading-tight group-hover:text-amber-500 transition-colors">
              {isFa ? 'تغییرات وزن بدن' : t('Body weight')}
            </h2>

            {isLoggedToday ? (
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {isFa ? 'ثبت امروز' : t('Logged today')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                {isFa ? 'امروز ثبت نشده' : t('Not logged today')}
              </span>
            )}
          </div>

          {/* Hero Weight Metric */}
          <div className="mt-1 flex items-baseline gap-2 flex-wrap">
            {latest ? (
              <span className="text-[26px] sm:text-[28px] font-black text-[var(--label)] tabular-nums leading-none tracking-tight">
                {isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)}{' '}
                <span className="text-xs font-bold text-[var(--label-2)]">{unit}</span>
              </span>
            ) : (
              <span className="text-lg font-bold text-[var(--label-3)]">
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

          {/* Context Subtitle */}
          <div className="flex items-center gap-1.5 mt-1 text-[11.5px] text-[var(--label-2)] flex-wrap">
            {targetW ? (
              <span>
                {isFa ? `هدف: ${toPersianDigits(fmtNum(targetW))} ${unit}` : `${t('Goal')}: ${fmtNum(targetW)} ${unit}`}
                {goalDelta != null && (
                  <span className="ms-1 font-semibold text-[var(--label-3)]">
                    ({goalDelta > 0 ? `${toPersianDigits(fmtNum(goalDelta))} ${unit} اضافه` : `${toPersianDigits(fmtNum(Math.abs(goalDelta)))} ${unit} تا هدف`})
                  </span>
                )}
              </span>
            ) : (
              <span className="text-[var(--label-3)]">
                {isFa ? 'هدف مشخص نشده' : 'No target set'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-1.5 flex-none shrink-0">
        <button
          type="button"
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
          onClick={e => { e.stopPropagation(); goalSheet() }}
          title={isFa ? 'تنظیم وزن هدف' : t('Goal')}
          aria-label={t('Goal')}
        >
          <Icon name="target" style={{ fontSize: 13 }} />
        </button>

        {hasData && (
          <button
            type="button"
            className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            onClick={e => { e.stopPropagation(); nav ? nav('/weight-trend') : weighInsSheet() }}
            title={isFa ? 'صفحه تخصصی روند وزن' : t('History')}
            aria-label={t('History')}
          >
            <Icon name="chartLine" style={{ fontSize: 13 }} />
          </button>
        )}

        <button
          type="button"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 active:scale-95 transition-all shadow-xs cursor-pointer border-0"
          onClick={e => { e.stopPropagation(); bwSheet() }}
          title={isFa ? 'ثبت وزن' : t('Log body weight')}
          aria-label={t('Log body weight')}
        >
          <Icon name="plus" style={{ fontSize: 12 }} />
          <span>{isFa ? (isLoggedToday ? 'افزودن' : 'ثبت وزن') : t('Log')}</span>
        </button>
      </div>
    </div>
  )
}
