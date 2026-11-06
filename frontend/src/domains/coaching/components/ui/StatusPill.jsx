import Icon from '@shared/ui/Icon.jsx'

const TONES = new Set(['neutral', 'amber', 'rose', 'ok', 'accent'])

export default function StatusPill({ tone = 'neutral', icon, className, children, ...rest }) {
  const classes = ['status-pill']
  if (TONES.has(tone) && tone !== 'neutral') classes.push(`is-${tone}`)
  if (className) classes.push(className)

  return (
    <span className={classes.join(' ')} {...rest}>
      {icon ? <Icon name={icon} size={12} /> : null}
      {children}
    </span>
  )
}
