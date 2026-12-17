import { useRef } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardHeader from '@shared/ui/CardHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'

const TONE_STYLES = {
  rose: {
    activeIcon: 'text-rose-600 dark:text-rose-400',
    focus: 'focus-visible:outline-rose-500',
    insightIcon: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
  },
  purple: {
    activeIcon: 'text-purple-600 dark:text-purple-400',
    focus: 'focus-visible:outline-purple-500',
    insightIcon: 'bg-purple-500/12 text-purple-600 dark:text-purple-400',
  },
  blue: {
    activeIcon: 'text-blue-600 dark:text-blue-400',
    focus: 'focus-visible:outline-blue-500',
    insightIcon: 'bg-blue-500/12 text-blue-600 dark:text-blue-400',
  },
  cyan: {
    activeIcon: 'text-cyan-600 dark:text-cyan-400',
    focus: 'focus-visible:outline-cyan-500',
    insightIcon: 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-400',
  },
  amber: {
    activeIcon: 'text-amber-600 dark:text-amber-400',
    focus: 'focus-visible:outline-amber-500',
    insightIcon: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
  },
  peach: {
    activeIcon: 'text-orange-600 dark:text-orange-400',
    focus: 'focus-visible:outline-orange-500',
    insightIcon: 'bg-orange-500/12 text-orange-600 dark:text-orange-400',
  },
  emerald: {
    activeIcon: 'text-emerald-600 dark:text-emerald-400',
    focus: 'focus-visible:outline-emerald-500',
    insightIcon: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  },
}

/**
 * Clean, accessible segmented tabs for biometric detail cards.
 * Elevated pill surface for the selected tab (no bottom underline),
 * single-row layout, and RTL-aware keyboard navigation.
 */
export function HeartCardTabs({
  options = [],
  value,
  onChange,
  ariaLabel,
  tone = 'rose',
  fullWidth = false,
  compact = false,
  className = '',
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const tabRefs = useRef([])
  const toneStyle = TONE_STYLES[tone] || TONE_STYLES.rose
  const hasSelectedMatch = options.some((opt) => opt.id === value)

  const activateTab = (nextIndex, shouldFocus = false) => {
    const nextOption = options[nextIndex]
    if (!nextOption) return
    onChange?.(nextOption.id)
    const nextEl = tabRefs.current[nextIndex]
    if (shouldFocus) nextEl?.focus()
    nextEl?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }

  const handleKeyDown = (event, index) => {
    if (!options.length) return
    const isRtl =
      (typeof document !== 'undefined' && document.documentElement.dir === 'rtl') || isFa

    let nextIndex = null
    if (event.key === 'ArrowRight') {
      nextIndex = isRtl
        ? (index - 1 + options.length) % options.length
        : (index + 1) % options.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = isRtl
        ? (index + 1) % options.length
        : (index - 1 + options.length) % options.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = options.length - 1
    }

    if (nextIndex == null || nextIndex === index) return
    event.preventDefault()
    activateTab(nextIndex, true)
  }

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      aria-label={ariaLabel}
      className={`${
        fullWidth ? 'flex w-full' : 'inline-flex'
      } items-center gap-1 p-1 rounded-2xl bg-slate-100/95 dark:bg-slate-800/85 border border-slate-200/75 dark:border-white/10 overflow-x-auto snap-x snap-proximity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none ${className}`.trim()}
    >
      {options.map((opt, idx) => {
        const isSelected = value === opt.id
        const isTabbable = isSelected || (!hasSelectedMatch && idx === 0)
        return (
          <button
            key={opt.id}
            ref={(el) => {
              tabRefs.current[idx] = el
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isTabbable ? 0 : -1}
            onClick={() => activateTab(idx, false)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`${
              fullWidth ? 'flex-1' : 'flex-none'
            } snap-start inline-flex items-center justify-center gap-1.5 ${
              compact ? 'min-h-[36px] px-3 py-1.5 text-[11.5px]' : 'min-h-[40px] px-3.5 py-2 text-[12px]'
            } rounded-xl font-bold leading-none whitespace-nowrap border border-transparent bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${
              toneStyle.focus
            } aria-selected:bg-white dark:aria-selected:bg-slate-900 aria-selected:text-slate-950 dark:aria-selected:text-white aria-selected:border-slate-300/80 dark:aria-selected:border-white/15 aria-selected:shadow-[0_1px_3px_rgba(15,23,42,0.09)] forced-colors:aria-selected:border-[Highlight] forced-colors:aria-selected:outline-1 forced-colors:aria-selected:outline-[Highlight]`}
          >
            {opt.icon && (
              <Icon
                name={opt.icon}
                size={compact ? 13 : 14}
                aria-hidden="true"
                className={isSelected ? toneStyle.activeIcon : 'opacity-75'}
              />
            )}
            <span>{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * Unified neutral AI insight subcard footer used across heart detail cards.
 */
export function HeartInsightBanner({ text, tone = 'rose', onClick }) {
  const toneStyle = TONE_STYLES[tone] || TONE_STYLES.rose
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full mt-3.5 p-3 rounded-2xl bg-slate-50/95 dark:bg-slate-800/50 hover:bg-slate-100/80 dark:hover:bg-slate-800/75 border border-slate-200/60 dark:border-white/8 flex items-center justify-between gap-2.5 text-start cursor-pointer transition-colors active:scale-[0.99]"
    >
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${toneStyle.insightIcon}`}>
          <Icon name="sparkles" size={14} />
        </span>
        <p className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-300 m-0 font-medium">
          {text}
        </p>
      </div>
      <Icon name="chevronLeft" size={14} className="text-slate-400 dark:text-slate-500 shrink-0" />
    </button>
  )
}

/**
 * Standardized card header for Heart Rate & Recovery detail cards using the shared
 * CardHeader (.card-header-core / .card-header-squircle) primitive with 18px title,
 * no subtitle, and an optional tab-control row underneath.
 */
export default function HeartCardHeader({
  title,
  icon,
  tone = 'rose',
  action = null,
  controls = null,
  className = '',
}) {
  return (
    <div className={`mb-3.5 ${className}`.trim()}>
      <CardHeader
        title={title}
        icon={icon}
        tone={tone}
        actions={action}
        showOpen={false}
        showSubtitle={false}
        className="mb-0!"
      />

      {controls && <div className="mt-3">{controls}</div>}
    </div>
  )
}
