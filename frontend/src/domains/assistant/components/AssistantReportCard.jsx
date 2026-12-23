import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { StructuredBlocksRenderer } from './StructuredBlocksRenderer.jsx'

export function AssistantReportCard({ report, blocks = [], confidence = null, sources = [], isFa = true, onCopy }) {
  const [expanded, setExpanded] = useState(true)
  const [copied, setCopied] = useState(false)

  if (!report && (!blocks || blocks.length === 0)) return null

  const title = report?.title || (isFa ? 'گزارش تحلیلی' : 'Analytical report')
  const periodLabel = report?.periodDays
    ? (isFa ? `${report.periodDays} روز اخیر` : `Last ${report.periodDays} days`)
    : null

  const confBadge = confidence?.level === 'high'
    ? { label: isFa ? 'داده کامل' : 'High confidence', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' }
    : confidence?.level === 'low'
      ? { label: isFa ? 'داده ناقص' : 'Limited data', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' }
      : { label: isFa ? 'داده متوسط' : 'Partial data', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300' }

  const handleCopyMarkdown = () => {
    const md = report?.markdown || ''
    if (!md) return
    if (onCopy) onCopy(md)
    else navigator.clipboard?.writeText(md).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section
      dir={isFa ? 'rtl' : 'ltr'}
      className="overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-b from-indigo-500/[0.06] to-transparent dark:border-indigo-400/20"
    >
      <header className="flex items-center justify-between gap-2 border-b border-black/[0.05] px-3.5 py-3 dark:border-white/[0.08]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-600/12 text-indigo-600 dark:text-indigo-300">
            <Icon name="chartLine" style={{ fontSize: 16 }} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-black text-[var(--label)]">{title}</h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px]">
              {periodLabel && <span className="text-[var(--label-2)]">{periodLabel}</span>}
              {confidence && (
                <span className={`rounded-full px-2 py-0.5 font-bold ${confBadge.cls}`}>
                  {confBadge.label}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {report?.markdown && (
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="flex h-8 items-center gap-1 rounded-lg border border-black/[0.07] bg-white/80 px-2 text-[10.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)] dark:border-white/[0.1] dark:bg-white/[0.05]"
            >
              <Icon name={copied ? 'check' : 'copy'} style={{ fontSize: 12 }} />
              <span>{copied ? (isFa ? 'کپی شد' : 'Copied') : (isFa ? 'کپی گزارش' : 'Copy')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded(v => !v)}
            aria-label={expanded ? 'Collapse report' : 'Expand report'}
            className="grid h-8 w-8 place-items-center rounded-lg hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
          >
            <Icon name={expanded ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 13 }} />
          </button>
        </div>
      </header>

      {expanded && (
        <div className="space-y-3 p-3.5">
          <StructuredBlocksRenderer blocks={blocks} isFa={isFa} />
          {sources.length > 0 && (
            <footer className="flex flex-wrap items-center gap-1.5 border-t border-black/[0.05] pt-2.5 text-[10px] text-[var(--label-3)] dark:border-white/[0.07]">
              <span>{isFa ? 'منابع:' : 'Sources:'}</span>
              {sources.map((s, i) => (
                <span key={i} className="rounded-md bg-black/[0.04] px-1.5 py-0.5 dark:bg-white/[0.06]">
                  {s.label}
                </span>
              ))}
            </footer>
          )}
        </div>
      )}
    </section>
  )
}
