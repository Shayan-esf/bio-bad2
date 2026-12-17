import { womensAsset } from '../../lib/womens/womens-model.js'

const SVG_ICON_MAP = {
  apple: 'apple',
  utensils: 'apple',
  diet: 'apple',
  bolt: 'bolt',
  zap: 'bolt',
  pms: 'bolt',
  calendar: 'calendar',
  chart: 'chart',
  chartBar: 'chart',
  clipboard: 'clipboard',
  clock: 'clock',
  coffee: 'coffee',
  caffeine: 'coffee',
  dumbbell: 'dumbbell',
  workout: 'dumbbell',
  flame: 'flame',
  sun: 'flame',
  ovulation: 'flame',
  gauge: 'gauge',
  heart: 'heart',
  fertile: 'heart',
  heartPulse: 'heartPulse',
  hrv: 'heartPulse',
  activity: 'heartPulse',
  moon: 'moon',
  sleep: 'moon',
  luteal: 'moon',
  note: 'note',
  editNote: 'note',
  pill: 'pill',
  thermometer: 'thermometer',
  temperature: 'thermometer',
  trendingUp: 'trendingUp',
  follicular: 'trendingUp',
  trophy: 'trophy',
  timer: 'timer',
}

/**
 * Renders the project's non-3D glossy vector illustrated SVG icons
 * from `/assets/health-icons/*.svg` (or `women-lotus.svg` for lotus/period).
 */
export default function WomensIllustratedIcon({ name = 'heart', size = 22, className = '' }) {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/'
  const prefix = base.endsWith('/') ? base : `${base}/`

  const src =
    name === 'lotus' || name === 'period' || name === 'droplet' || name === 'drop'
      ? womensAsset('women-lotus.svg')
      : `${prefix}assets/health-icons/${SVG_ICON_MAP[name] || 'heart'}.svg`

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 object-contain select-none ${className}`.trim()}
      style={{ width: size, height: size }}
    />
  )
}
