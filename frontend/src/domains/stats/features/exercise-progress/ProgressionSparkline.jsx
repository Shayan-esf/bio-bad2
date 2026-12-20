import { t } from '@shared/lib/i18n/i18n.js'
import TrendPlot from '../TrendPlot.jsx'

export default function ProgressionSparkline({ points, unit, isFa, title, name }) {
  const total = Math.round((points.at(-1).value - points[0].value) * 100) / 100
  const signed = (value, format) => (value > 0 ? '+' : '') + format(value) + ' ' + unit
  return (
    <TrendPlot points={points} unit={unit} isFa={isFa} color="#10a67c"
      label={t("Select workout session")}
      renderReadout={({ selected, delta, readout, format }) => (
        <div className="flex flex-col gap-1 text-xs text-[var(--label-2)]">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <strong className="text-[13px] text-[var(--label)]">{title}{name && ` · ${name}`}</strong>
            {points.length > 2 && (
              <span>{t("Overall")} <bdi dir="ltr" className="font-bold">{signed(total, format)}</bdi></span>
            )}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 tabular-nums">
            <span>{selected.label} · <bdi dir="ltr" className="font-bold text-[var(--label)]">{readout}</bdi></span>
            {delta != null && (
              <span className="flex items-center gap-1">
                {t("vs previous")}
                <bdi dir="ltr" className={delta > 0 ? 'font-bold text-emerald-700 dark:text-emerald-300' : 'font-bold'}>
                  {delta === 0 ? (t("No change")) : signed(delta, format)}
                </bdi>
              </span>
            )}
          </div>
        </div>
      )}
    />
  )
}
