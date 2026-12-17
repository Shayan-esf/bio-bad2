import { createContext, useContext } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import './health-card.css'
import './health-widgets.css'

const HealthCardToneContext = createContext(null)

const HEALTH_SPRITE = { heartPulse: 0, heart: 0 }

const HEALTH_PHOTO_ICONS = {
  scale: 'body-scale',
  flame: 'workout-flame',
  steps: 'steps-activity',
  thermometer: 'skin-thermometer',
  sensors: 'sensors-hub',
  clock: 'clock-timer',
  moon: 'crescent-moon',
  gauge: 'speed-gauge',
}

const HEALTH_HEADER_ICONS = new Set(['moon', 'heartPulse', 'heart', 'oxygen', 'flame', 'steps', 'thermometer', 'gauge', 'scale', 'sensors', 'clock'])

const ICON_COLOR_TONE_MAP = {
  '#8d5bea': 'purple',
  '#7c3aed': 'purple',
  '#f59e0b': 'amber',
  '#d97706': 'amber',
  '#f97316': 'orange',
  '#ea580c': 'orange',
  '#ff5664': 'rose',
  '#e11d48': 'rose',
  '#dc2626': 'rose',
  '#ff5c8a': 'pink',
  '#0ea5e9': 'blue',
  '#0284c7': 'blue',
  '#2f6be0': 'blue',
  '#61c8f7': 'cyan',
  '#6366f1': 'indigo',
  '#10b981': 'emerald',
  '#079b76': 'emerald',
  '#0d9488': 'teal',
}

const VARIANT_TONE_MAP = {
  sleep: 'purple',
  heart: 'rose',
  oxygen: 'blue',
  temperature: 'amber',
  steps: 'amber',
  calories: 'orange',
  hrv: 'cyan',
  pressure: 'indigo',
  body: 'emerald',
  cycle: 'pink',
  sync: 'emerald',
  'sync-warn': 'amber',
  'sync-alert': 'rose',
  'sync-sky': 'blue',
}

function resolveHealthIconTone(tone, iconColor, fallback) {
  if (tone) return VARIANT_TONE_MAP[tone] || tone
  const normalizedColor = typeof iconColor === 'string' ? iconColor.trim().toLowerCase() : ''
  if (normalizedColor && ICON_COLOR_TONE_MAP[normalizedColor]) {
    return ICON_COLOR_TONE_MAP[normalizedColor]
  }
  if (fallback) return VARIANT_TONE_MAP[fallback] || fallback
  return 'purple'
}

const STATUS_STYLES = {
  good: {
    bg: 'bg-[#EEF9F5] dark:bg-emerald-500/15',
    text: 'text-[#079B76] dark:text-emerald-300',
    dot: 'bg-[#079B76] dark:bg-emerald-400',
  },
  normal: {
    bg: 'bg-[#EFFBEA] dark:bg-emerald-500/15',
    text: 'text-[#16A234] dark:text-emerald-300',
    dot: 'bg-[#16A234] dark:bg-emerald-400',
  },
  warning: {
    bg: 'bg-[#FFF8E8] dark:bg-amber-500/15',
    text: 'text-[#D49200] dark:text-amber-300',
    dot: 'bg-[#F2AD00] dark:bg-amber-400',
  },
  alert: {
    bg: 'bg-[#FEECEC] dark:bg-rose-500/15',
    text: 'text-[#DC2626] dark:text-rose-300',
    dot: 'bg-[#EF4444] dark:bg-rose-400',
  },
  info: {
    bg: 'bg-[#EBF6FF] dark:bg-sky-500/15',
    text: 'text-[#0284C7] dark:text-sky-300',
    dot: 'bg-[#0EA5E9] dark:bg-sky-400',
  },
  locked: {
    bg: 'bg-[#155DFC]/10 dark:bg-blue-500/20',
    text: 'text-[#155DFC] dark:text-blue-300',
    dot: 'bg-[#155DFC] dark:bg-blue-400',
  },
  neutral: {
    bg: 'bg-[#F3F4F6] dark:bg-white/10',
    text: 'text-[#4B5563] dark:text-slate-300',
    dot: 'bg-[#9CA3AF] dark:bg-slate-400',
  },
}

/**
 * Shared Delband-style glassmorphic health card container.
 * Preserves `.card` and tone classes for backward compatibility with tests and layout rules.
 */
export function HealthCardShell({
  variant = 'sleep',
  toneClass = '',
  dataTone,
  warmWash = false,
  onClick,
  disabled = false,
  className = '',
  children,
}) {
  const interactive = Boolean(onClick && !disabled)

  return (
    <article
      className={`card ${toneClass} health-card-surface ${interactive ? 'health-card-surface--interactive' : ''} ${className}`.trim()}
      data-tone={dataTone || toneClass}
      data-health-variant={variant}
      onClick={interactive ? onClick : undefined}
    >
      <div className="health-card-glow card-decor" aria-hidden="true" />
      {warmWash && <div className="health-card-warm-wash card-decor" aria-hidden="true" />}
      <div className="health-card-body">
        <HealthCardToneContext.Provider value={toneClass || dataTone || variant}>
          {children}
        </HealthCardToneContext.Provider>
      </div>
    </article>
  )
}

/**
 * Delband _HealthHeader: 40x40 frosted icon tile + crisp title/note + 32x32 circular open arrow.
 */
export function HealthCardHeader({
  title,
  subtitle = null,
  icon,
  iconNode = null,
  iconColor,
  tone,
  whiteIconTile = false,
  openLabel,
  onOpen,
  showOpen = true,
  openDisabled = false,
  trailing = null,
  share = false,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const arrowIcon = isFa ? 'chevronLeft' : 'chevronRight'
  const cardTone = useContext(HealthCardToneContext)
  const resolvedTone = resolveHealthIconTone(tone, iconColor, cardTone)

  return (
    <header className="hc-head flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <CardIcon name={icon} tone={resolvedTone} size="md" aria-hidden="true">
          {iconNode || (icon === 'oxygen' ? <img src="/assets/health-icons/oxygen-text.svg" alt="" width="25" height="25" /> : Object.hasOwn(HEALTH_PHOTO_ICONS, icon) ? <img src={`/assets/health-icons/${HEALTH_PHOTO_ICONS[icon]}.png`} alt="" width="25" height="25" /> : Object.hasOwn(HEALTH_SPRITE, icon) ? <span aria-hidden="true" style={{ display: 'block', width: 25, height: 25, flex: 'none', backgroundImage: 'url(/assets/health-icons/health-sprite.png)', backgroundSize: '300% 200%', backgroundPosition: `${(HEALTH_SPRITE[icon] % 3) * 50}% ${Math.floor(HEALTH_SPRITE[icon] / 3) * 100}%` }} /> : HEALTH_HEADER_ICONS.has(icon) ? (
            <img src={`/assets/health-icons/${icon}.svg`} alt="" width="25" height="25" />
          ) : null)}
        </CardIcon>
        <div className="min-w-0 flex-1 text-start">
          <h3 className="m-0 text-[18px] font-extrabold leading-[1.5] tracking-[-0.02em] text-[#0A090A] dark:text-slate-50 truncate">
            {title}
          </h3>
          {subtitle && (
            <span className="text-[10.5px] font-medium text-[#777677] dark:text-slate-400 block mt-0.5 leading-tight">
              {subtitle}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {trailing}
        {showOpen && (
          <button
            type="button"
            className="health-back-circle"
            aria-label={openLabel || title}
            title={openLabel || title}
            disabled={openDisabled}
            onClick={(e) => {
              e.stopPropagation()
              if (!openDisabled) onOpen?.(e)
            }}
          >
            <Icon name={arrowIcon} size={13} />
          </button>
        )}
      </div>
    </header>
  )
}

/**
 * Delband HealthStatusBadge / _StatusTag: rounded-full semantic capsule with 6px status dot.
 */
export function HealthStatusPill({ label, tone = 'good', showDot = true, icon = null, className = '' }) {
  const style = STATUS_STYLES[tone] || STATUS_STYLES.neutral
  return (
    <span
      className={`hc-pill inline-flex items-center gap-1.5 h-[28px] px-2.5 rounded-full text-[10.5px] font-semibold leading-none shrink-0 ${style.bg} ${style.text} ${className}`.trim()}
    >
      {icon ? (
        <Icon name={icon} size={11} />
      ) : showDot ? (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} aria-hidden="true" />
      ) : null}
      <span className="truncate max-w-[140px]">{label}</span>
    </span>
  )
}

/**
 * Delband Metric Lockup Row: Hero Persian numeral + muted unit on start, Status Pill on end.
 */
export function HealthMetricRow({
  value,
  unit,
  caption,
  badge,
  statusLabel,
  statusTone = 'good',
  statusIcon = null,
  statusShowDot = true,
  className = '',
}) {
  return (
    <div className={`hc-reading ${className}`} data-empty={value === '--'}>
      <div className="hc-copy">
        <div className="hc-lockup">
          <strong className="hc-number">{value}</strong>
          {unit && <span className="hc-unit">{unit}</span>}
        </div>
        {caption && <p className="hc-caption">{caption}</p>}
        {badge}
      </div>
      <div className="hc-side">
        {statusLabel && <HealthStatusPill label={statusLabel} tone={statusTone} icon={statusIcon} showDot={statusShowDot} />}
      </div>
    </div>
  )
}

export function HealthEmpty({ caption, isFa }) {
  return (
    <div className="widget-empty">
      <strong>{isFa ? 'بدون داده' : 'No data'}</strong>
      <span className="sr-only" aria-hidden="true">--</span>
      <div>{caption}</div>
    </div>
  )
}

/**
 * Gradient four-point sparkle icon matching Delband's assistant-sparkle / today-tip-stars.
 */
export function HealthSparkleIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 mt-0.5"
    >
      <defs>
        <linearGradient id="hc-sparkle-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8323F3" />
          <stop offset="55%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#41B0F1" />
        </linearGradient>
      </defs>
      <path
        d="M11 3.5L12.7 8.3L17.5 10L12.7 11.7L11 16.5L9.3 11.7L4.5 10L9.3 8.3L11 3.5Z"
        fill="url(#hc-sparkle-grad)"
      />
      <path
        d="M18 14L18.9 16.4L21.3 17.3L18.9 18.2L18 20.6L17.1 18.2L14.7 17.3L17.1 16.4L18 14Z"
        fill="url(#hc-sparkle-grad)"
        opacity="0.85"
      />
    </svg>
  )
}

/**
 * Delband _Tip / Insight Subcard: full-width nested surface with gradient sparkle and full-wrap copy.
 */
export function HealthInsightTip({ text, className = '' }) {
  if (!text) return null
  return (
    <div className={`health-tip-box mt-3.5 ${className}`.trim()}>
      <HealthSparkleIcon size={18} />
      <p className="m-0 flex-1 text-[11.5px] font-medium leading-[1.7] text-[#27272A] dark:text-slate-200 text-start">
        {text}
      </p>
    </div>
  )
}

/**
 * Clean, understated inline metric tiles for Health cards.
 */
export function HealthInlineStats({ items = [], className = '' }) {
  const visible = items.filter(({ value }) => value != null && !['--', '—', ''].includes(value))
  if (!visible.length) return null
  return (
    <dl className={`hc-stats ${className}`}>
      {visible.map(({label, value, dotColor, valueColor}) => (
        <div key={label}>
          <dt>{dotColor && <i style={{ backgroundColor: dotColor }} />}{label}</dt>
          <dd style={{ color: valueColor }}><bdi>{value}</bdi></dd>
        </div>
      ))}
    </dl>
  )
}

export function HealthGhostChart({ caption }) {
  return caption ? <div className="hc-empty">{caption}</div> : null
}

/**
 * Delband _PeriodSwitch: Daily / Weekly segmented toggle pill.
 */
export function HealthPeriodSwitch({ period = 'daily', onChange, isFa = true }) {
  return (
    <div
      role="tablist"
      aria-label={isFa ? 'بازه نمایش شاخص‌های سلامت' : 'Health metrics period'}
      className="inline-flex items-center p-1 rounded-[12px] bg-[#EFEFF2] dark:bg-white/[0.08] border border-black/[0.03] dark:border-white/[0.06] h-[36px] min-w-[148px]"
    >
      {[
        { id: 'daily', label: isFa ? 'روزانه' : 'Daily' },
        { id: 'weekly', label: isFa ? 'هفتگی' : 'Weekly' },
      ].map((opt) => {
        const selected = period === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange?.(opt.id)}
            className={`flex-1 h-full px-3 rounded-[8px] text-[12px] transition-all cursor-pointer ${
              selected
                ? 'bg-white dark:bg-slate-900 text-[#0A090A] dark:text-white font-bold shadow-xs'
                : 'text-[#777677] dark:text-slate-400 font-medium hover:text-[#0A090A] dark:hover:text-slate-200'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Deterministic Health Status Summary Card (no AI): shows computed physiological readiness state
 * with a clean frosted summary panel and tone-matched vitality shield emblem.
 */
export function HealthAssistantSummaryCard({
  headline,
  description,
  subtitle,
  tone = 'neutral',
  actionLabel,
  onAction,
  isFa = true,
}) {
  const variant =
    tone === 'warning'
      ? 'sync-warn'
      : tone === 'alert'
        ? 'sync-alert'
        : 'sync-sky'

  const iconColor =
    tone === 'warning'
      ? '#D97706'
      : tone === 'alert'
        ? '#DC2626'
        : '#0284C7'

  return (
    <section
      className="health-card-surface health-assistant-card text-start"
      data-health-variant={variant}
    >
      <div className="health-card-glow card-decor" aria-hidden="true" />
      <div className="health-card-body">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon
              name="sparkles"
              tone={resolveHealthIconTone(null, iconColor, variant)}
              size="md"
              style={{ width: 40, height: 40 }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="text-[14px] font-extrabold text-[#0A090A] dark:text-white truncate">
                {isFa ? 'وضعیت سلامت' : 'Health Status'}
              </div>
              {subtitle && (
                <div className="text-[10.5px] font-medium text-[#777677] dark:text-slate-400 truncate">
                  {subtitle}
                </div>
              )}
            </div>
          </div>

          {onAction && (
            <button
              type="button"
              onClick={onAction}
              aria-label={actionLabel || (isFa ? 'راهنمای اتصال پایشگر' : 'Tracker guide')}
              className="health-back-circle shrink-0"
            >
              <Icon name="sensors" size={14} />
            </button>
          )}
        </div>

        {/* Clean calm status panel */}
        <div className="hc-summary-copy">
          <p className="m-0 text-[16px] font-extrabold leading-snug text-[#0A090A] dark:text-white">
            {headline}
          </p>
          <p className="m-0 mt-1 text-[13px] font-medium leading-[1.85] text-[var(--hc-muted)]">
            {description}
          </p>
        </div>
      </div>
    </section>
  )
}
