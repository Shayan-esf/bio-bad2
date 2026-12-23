import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

const CALLOUT_STYLES = {
  warn: 'border-amber-500/25 bg-amber-500/[0.07] text-amber-900 dark:text-amber-200',
  tip: 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-900 dark:text-emerald-200',
  data_gap: 'border-slate-500/25 bg-slate-500/[0.07] text-[var(--label-2)]',
  info: 'border-blue-500/20 bg-blue-500/[0.06] text-[var(--label)]',
}

function ChecklistBlock({ block }) {
  const [checked, setChecked] = useState(() =>
    (block.items || []).map(item => Boolean(item.done))
  )

  return (
    <div className="rounded-2xl border border-black/[0.06] bg-white/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
      {block.title && (
        <h4 className="mb-2 text-xs font-extrabold text-[var(--label)]">{block.title}</h4>
      )}
      <ul className="space-y-2">
        {(block.items || []).map((item, idx) => {
          const isDone = checked[idx]
          return (
            <li key={idx}>
              <button
                type="button"
                onClick={() => setChecked(prev => prev.map((v, i) => (i === idx ? !v : v)))}
                className="flex w-full items-start gap-2.5 text-start text-xs leading-5"
              >
                <span
                  className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border transition-colors ${
                    isDone
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-black/20 dark:border-white/25'
                  }`}
                >
                  {isDone && <Icon name="check" style={{ fontSize: 10 }} />}
                </span>
                <span className={isDone ? 'line-through text-[var(--label-3)]' : 'text-[var(--label)]'}>
                  {item.text}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function StructuredBlocksRenderer({ blocks, isFa = true }) {
  if (!Array.isArray(blocks) || blocks.length === 0) return null

  return (
    <div dir={isFa ? 'rtl' : 'ltr'} className="space-y-3">
      {blocks.map((block, idx) => {
        if (!block || !block.type) return null

        if (block.type === 'kpi_grid') {
          return (
            <section key={idx} className="space-y-1.5">
              {block.title && <h4 className="text-xs font-extrabold text-[var(--label-2)]">{block.title}</h4>}
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(block.items || []).map((item, i) => (
                  <div key={i} className="min-w-0 rounded-xl border border-black/[0.06] bg-white/80 px-3 py-2.5 dark:border-white/[0.08] dark:bg-white/[0.04]">
                    <dt className="truncate text-[10px] text-[var(--label-2)]">{item.label}</dt>
                    <dd className="mt-1 flex items-baseline gap-1.5">
                      <span className="truncate text-sm font-black tabular-nums">{item.value}</span>
                      {item.delta && (
                        <span className="shrink-0 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          {item.delta}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )
        }

        if (block.type === 'comparison_bars') {
          const maxVal = Math.max(...(block.items || []).map(i => Number(i.value) || 0), 1)
          return (
            <section key={idx} className="rounded-2xl border border-black/[0.06] bg-white/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
              {block.title && <h4 className="mb-2.5 text-xs font-extrabold">{block.title}</h4>}
              <div className="space-y-2.5">
                {(block.items || []).map((item, i) => {
                  const pct = Math.max(4, Math.min(100, Math.round(((Number(item.value) || 0) / maxVal) * 100)))
                  return (
                    <div key={i}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[var(--label-2)]">{item.label}</span>
                        <span className="font-bold tabular-nums">
                          {item.value}{block.unit ? ` ${block.unit}` : ''}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.08]">
                        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        }

        if (block.type === 'table') {
          return (
            <section key={idx} className="overflow-hidden rounded-2xl border border-black/[0.07] dark:border-white/[0.08]">
              {block.title && (
                <h4 className="border-b border-black/[0.05] bg-black/[0.02] px-3 py-2 text-xs font-extrabold dark:border-white/[0.06] dark:bg-white/[0.03]">
                  {block.title}
                </h4>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-black/[0.03] text-[11px] font-bold text-[var(--label-2)] dark:bg-white/[0.04]">
                    <tr>
                      {(block.columns || []).map((col, ci) => (
                        <th key={ci} className="whitespace-nowrap px-3 py-2 text-start">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    {(block.rows || []).map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-3 py-2 align-top text-[var(--label)]">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )
        }

        if (block.type === 'callout') {
          const cls = CALLOUT_STYLES[block.tone] || CALLOUT_STYLES.info
          return (
            <aside key={idx} className={`rounded-xl border p-3 text-xs leading-6 ${cls}`}>
              {block.title && <p className="mb-0.5 font-extrabold">{block.title}</p>}
              <p>{block.text}</p>
            </aside>
          )
        }

        if (block.type === 'checklist') {
          return <ChecklistBlock key={idx} block={block} />
        }

        if (block.type === 'timeline') {
          return (
            <section key={idx} className="rounded-2xl border border-black/[0.06] bg-white/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
              {block.title && <h4 className="mb-2 text-xs font-extrabold">{block.title}</h4>}
              <ol className="space-y-2 border-s-2 border-blue-500/25 ps-3">
                {(block.items || []).map((item, i) => (
                  <li key={i} className="text-xs">
                    <span className="font-bold text-[var(--label)]">{item.label}</span>
                    {item.detail && <p className="mt-0.5 text-[11px] text-[var(--label-2)]">{item.detail}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )
        }

        if (block.type === 'text') {
          return <p key={idx} className="text-xs leading-6 text-[var(--label)]">{block.text}</p>
        }

        return null
      })}
    </div>
  )
}
