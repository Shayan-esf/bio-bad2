export default function MetricTile({ label, value, unit, attention = false, className }) {
  const classes = ['metric-tile']
  if (attention) classes.push('is-attention')
  if (className) classes.push(className)

  return (
    <div className={classes.join(' ')}>
      <span className="metric-tile__label">{label}</span>
      <span className="metric-tile__value">
        {value}
        {unit ? <span className="metric-tile__unit">{unit}</span> : null}
      </span>
    </div>
  )
}
