import { useState } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function ScienceNoteCard({
  entry,
  compact = false,
  defaultExpanded = false,
  onAskAssistant = null,
  kicker = '',
  className = '',
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  if (!entry) return null

  const isStrong = entry.evidenceLevel === 'strong'
  const hasDetails = Boolean(entry.protocolFa || entry.cautionFa)
  const tone = isStrong ? 'mint' : 'blue'

  return (
    <article
      data-testid="science-note-card"
      dir="rtl"
      className={`card ${isStrong ? 'card-activity' : 'card-stress'} card-spec overflow-hidden text-start ${compact ? '!p-4' : '!p-5'} ${className}`.trim()}
    >
      {/* Header: Illustrated 3D Icon + Kicker/Title + Evidence Pill */}
      <div className="flex items-start gap-3">
        <CardIcon
          name={isStrong ? 'bookOpen' : 'lightbulb'}
          tone={tone}
          size="sm"
          aria-hidden="true"
        />

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-bold text-[var(--label-3)]">
              {kicker || 'نکتهٔ علمی مستند'}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold leading-none ${
                isStrong
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/14 text-amber-700 dark:text-amber-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isStrong ? 'bg-emerald-500' : 'bg-amber-500'}`}
                aria-hidden="true"
              />
              {isStrong ? 'شواهد قوی' : 'شواهد متوسط'}
            </span>
          </div>

          <h4 className={`m-0 ${compact ? 'text-[13.5px]' : 'text-[15px]'} font-black leading-snug text-[var(--label-1)]`}>
            {entry.titleFa}
          </h4>
        </div>
      </div>

      {/* Summary Body */}
      <p className={`m-0 mt-3 ${compact ? 'text-[12.5px]' : 'text-[13px]'} leading-[1.7] text-[var(--label-2)]`}>
        {entry.summaryFa}
      </p>

      {/* Expandable Protocol & Caution Section */}
      {hasDetails && (
        <div className="mt-3">
          <button
            type="button"
            data-testid="science-note-toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded(v => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border-0 bg-[var(--surface-2)] px-3 py-1.5 text-[11.5px] font-bold text-[var(--brand-blue)] transition-colors hover:bg-[var(--surface-3)] cursor-pointer"
          >
            <span>{expanded ? 'بستن جزئیات علمی' : 'پروتکل عملی و نکات احتیاطی'}</span>
            <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={12} />
          </button>

          {expanded && (
            <div data-testid="science-note-details" className="mt-2.5 space-y-2">
              {entry.protocolFa && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3 text-[12px] leading-relaxed text-[var(--label-1)]">
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-300">پروتکل عملی: </span>
                  {entry.protocolFa}
                </div>
              )}
              {entry.cautionFa && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 text-[12px] leading-relaxed text-[var(--label-1)]">
                  <span className="font-extrabold text-amber-700 dark:text-amber-300">نکتهٔ احتیاطی: </span>
                  {entry.cautionFa}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Structured Citation & Assistant Footer */}
      {(entry.citation || onAskAssistant) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--sep)]/70 bg-[var(--surface-2)]/75 px-3 py-2">
          {entry.citation && (
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <Icon name="book" size={13} className="shrink-0 text-[var(--label-3)]" aria-hidden="true" />
              <span className="shrink-0 text-[10.5px] font-bold text-[var(--label-3)]">منبع:</span>
              <span
                className="min-w-0 flex-1 truncate text-end text-[10.5px] font-medium text-[var(--label-2)]"
                dir="ltr"
                title={entry.citation}
              >
                {entry.citation}
              </span>
            </div>
          )}

          {onAskAssistant && (
            <button
              type="button"
              data-testid="science-note-ask"
              onClick={() => onAskAssistant(entry)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border-0 bg-blue-500/12 px-2.5 py-1 text-[11px] font-bold text-blue-600 transition-colors hover:bg-blue-500/20 dark:text-blue-400 active:scale-95 cursor-pointer"
            >
              <Icon name="sparkles" size={12} />
              <span>از مربی هوشمند بپرس</span>
            </button>
          )}
        </div>
      )}
    </article>
  )
}
