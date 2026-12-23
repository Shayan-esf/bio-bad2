import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { StructuredBlocksRenderer } from './StructuredBlocksRenderer.jsx'

export function AssistantStagedFlow({ stages = [], isFa = true }) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (!Array.isArray(stages) || stages.length === 0) return null
  const safeIdx = Math.min(activeIndex, stages.length - 1)
  const current = stages[safeIdx]

  return (
    <section
      dir={isFa ? 'rtl' : 'ltr'}
      className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white/75 dark:border-white/[0.08] dark:bg-white/[0.03]"
    >
      <nav className="flex gap-1.5 overflow-x-auto border-b border-black/[0.05] p-2 dark:border-white/[0.07]" aria-label="Response stages">
        {stages.map((stage, idx) => {
          const isActive = idx === safeIdx
          return (
            <button
              key={stage.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-black/[0.04] text-[var(--label-2)] hover:bg-black/[0.07] dark:bg-white/[0.06] dark:hover:bg-white/[0.1]'
              }`}
            >
              {stage.title}
            </button>
          )
        })}
      </nav>

      <div className="space-y-3 p-3.5">
        {current?.summary && (
          <p className="text-xs font-semibold text-[var(--label-2)]">{current.summary}</p>
        )}
        <StructuredBlocksRenderer blocks={current?.blocks || []} isFa={isFa} />

        {stages.length > 1 && (
          <div className="flex items-center justify-between border-t border-black/[0.05] pt-2.5 dark:border-white/[0.07]">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setActiveIndex(i => Math.max(0, i - 1))}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-[var(--label-2)] disabled:opacity-40"
            >
              <span>{isFa ? 'مرحله قبل' : 'Previous'}</span>
            </button>
            <span className="text-[10px] font-bold text-[var(--label-3)] tabular-nums">
              {isFa ? `${safeIdx + 1} از ${stages.length}` : `${safeIdx + 1} / ${stages.length}`}
            </span>
            <button
              type="button"
              disabled={safeIdx === stages.length - 1}
              onClick={() => setActiveIndex(i => Math.min(stages.length - 1, i + 1))}
              className="flex items-center gap-1 rounded-lg bg-blue-600/10 px-2.5 py-1 text-[11px] font-bold text-blue-700 disabled:opacity-40 dark:text-blue-300"
            >
              <span>{isFa ? 'مرحله بعد' : 'Next'}</span>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
