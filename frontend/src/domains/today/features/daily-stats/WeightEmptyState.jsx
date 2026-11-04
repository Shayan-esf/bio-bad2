import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { bwSheet, goalSheet } from '@app/sheets.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function WeightEmptyState({ isFa, targetW, unit, nav }) {
  return (
    <section className="card card-energy rounded-3xl bg-[var(--surface)] border border-amber-500/20 dark:border-amber-400/15 !p-3.5 sm:!p-4 transition-all shadow-xs relative overflow-hidden">
      <div className="flex items-center justify-between gap-3">
        {/* Title & Context */}
        <div
          className={`flex items-center gap-2.5 min-w-0 ${nav ? 'cursor-pointer group' : ''}`}
          onClick={() => nav && nav('/weight-trend')}
          title={nav ? (isFa ? 'مشاهده روند وزن' : t('View details')) : undefined}
        >
          <CardIcon
            name="scale"
            tone="peach"
            size="sm"
            className="group-hover:scale-105 transition-transform shrink-0"
          />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-[15px] font-extrabold text-[var(--label)] m-0 leading-tight truncate group-hover:text-amber-500 transition-colors">
              {isFa ? 'تغییرات وزن بدن' : t('Body weight')}
            </h2>
            <p className="text-[11.5px] text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
              {targetW
                ? (isFa ? `وزن هدف: ${toPersianDigits(fmtNum(targetW))} ${unit}` : `${t('Goal')}: ${fmtNum(targetW)} ${unit}`)
                : (isFa ? 'برای شروع پایش روند، اولین وزن را ثبت کنید' : 'Log your first weight to start tracking')}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            onClick={e => {
              e.stopPropagation()
              goalSheet()
            }}
            title={isFa ? 'تنظیم وزن هدف' : t('Goal')}
            aria-label={t('Goal')}
          >
            <Icon name="target" style={{ fontSize: 13 }} />
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 active:scale-95 transition-all shadow-xs cursor-pointer border-0 shrink-0"
            onClick={e => {
              e.stopPropagation()
              bwSheet()
            }}
            title={isFa ? 'ثبت وزن' : t('Log body weight')}
            aria-label={t('Log body weight')}
          >
            <Icon name="plus" style={{ fontSize: 11 }} />
            <span>{isFa ? 'ثبت وزن' : t('Log')}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
