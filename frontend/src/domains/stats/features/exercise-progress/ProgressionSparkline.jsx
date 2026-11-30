import TrendPlot from '../TrendPlot.jsx'

export default function ProgressionSparkline({ values = [], unit, isFa = true }) {
  const points = values.map((value, i) => ({
    value,
    label: (isFa ? 'جلسهٔ ' : 'Session ') + (i + 1).toLocaleString(isFa ? 'fa-IR' : 'en-US'),
  }))
  return <TrendPlot points={points} unit={unit} isFa={isFa} color="#10a67c"
    label={isFa ? 'انتخاب جلسهٔ تمرین' : 'Select workout session'} />
}
