import { t } from '@shared/lib/i18n/i18n.js'
import TrendPlot from '../TrendPlot.jsx'
import { fmtDate } from '@shared/lib/i18n/format.js'

export default function WeightSparkline({ list = [], targetW = null, unit = 'kg', isFa = true }) {
  const points = list.filter(row => Number(row?.w) > 0 && Number.isFinite(Number(row.w))).slice(-14).map((row, i) => ({
    value: Number(row.w),
    label: row.d ? fmtDate(row.d) : (i + 1).toLocaleString(isFa ? 'fa-IR' : 'en-US'),
  }))
  return <TrendPlot points={points} unit={unit} isFa={isFa} target={targetW} color="#eb791e"
    label={t("Select a weigh-in")} />
}
