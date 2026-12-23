import { memo } from 'react'
import { renderInlineSpans } from './renderInlineSpans.jsx'

export const FormattedAssistantMessage = memo(function FormattedAssistantMessage({ text, isFa = true }) {
  if (!text) return null
  const lines = text.split('\n')
  const blocks = []
  let currentList = []
  let listType = null

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({
        type: listType,
        items: [...currentList]
      })
      currentList = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed) {
      flushList()
      continue
    }

    // Heading 3: ### Heading
    if (trimmed.startsWith('### ')) {
      flushList()
      blocks.push({
        type: 'h3',
        content: trimmed.slice(4)
      })
      continue
    }

    // Heading 2: ## Heading
    if (trimmed.startsWith('## ')) {
      flushList()
      blocks.push({
        type: 'h2',
        content: trimmed.slice(3)
      })
      continue
    }

    // Callout / blockquote: > text
    if (trimmed.startsWith('> ')) {
      flushList()
      const content = trimmed.slice(2).trim()
      const tone = /(?:هشدار|احتیاط|توجه|⚠️)/.test(content)
        ? 'warn'
        : /(?:نکته|پیشنهاد|💡)/.test(content)
          ? 'tip'
          : 'info'
      blocks.push({ type: 'callout', tone, content })
      continue
    }

    // Markdown table: | a | b |
    if (trimmed.startsWith('|') && trimmed.endsWith('|') && i + 1 < lines.length && /^\|\s*[-:|\s]+\|$/.test(lines[i + 1].trim())) {
      flushList()
      const parseRow = line => line.trim().slice(1, -1).split('|').map(c => c.trim())
      const columns = parseRow(trimmed)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        rows.push(parseRow(lines[i]))
        i++
      }
      i -= 1
      blocks.push({ type: 'table', columns, rows })
      continue
    }

    // List item: - item or * item or 1. item
    const item = trimmed.match(/^([-*•]|[\d۰-۹٠-٩]+[.)])\s+(.+)/)
    if (item) {
      const type = /[.)]$/.test(item[1]) ? 'ol' : 'ul'
      if (listType !== type) flushList()
      listType = type
      currentList.push(item[2])
      continue
    }

    // Fallback normal paragraph
    flushList()
    blocks.push({
      type: 'p',
      content: trimmed
    })
  }

  flushList()

  return (
    <div className="space-y-3 leading-relaxed">
      {blocks.map((block, idx) => {
        if (block.type === 'h2') {
          return (
            <h2 key={idx} className="text-[15px] font-black text-purple-700 dark:text-purple-300 mt-3 mb-1 flex items-center gap-1.5 border-b border-black/5 dark:border-white/5 pb-1">
              <span className="w-1.5 h-3.5 rounded-full bg-purple-500 shrink-0" />
              <span>{renderInlineSpans(block.content, isFa)}</span>
            </h2>
          )
        }

        if (block.type === 'h3') {
          return (
            <h3 key={idx} className="text-[13.5px] font-black text-[var(--label)] mt-2 mb-0.5 flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-purple-400 shrink-0" />
              <span>{renderInlineSpans(block.content, isFa)}</span>
            </h3>
          )
        }

        if (block.type === 'callout') {
          const cls = block.tone === 'warn'
            ? 'border-amber-500/25 bg-amber-500/[0.07] text-amber-900 dark:text-amber-200'
            : block.tone === 'tip'
              ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-900 dark:text-emerald-200'
              : 'border-blue-500/20 bg-blue-500/[0.06] text-[var(--label)]'
          return (
            <aside key={idx} className={`rounded-xl border p-2.5 text-xs leading-6 ${cls}`}>
              {renderInlineSpans(block.content, isFa)}
            </aside>
          )
        }

        if (block.type === 'table') {
          return (
            <div key={idx} className="overflow-x-auto rounded-xl border border-black/[0.07] dark:border-white/[0.08]">
              <table className="w-full text-start text-xs">
                <thead className="bg-black/[0.03] text-[11px] font-bold text-[var(--label-2)] dark:bg-white/[0.04]">
                  <tr>
                    {block.columns.map((col, ci) => (
                      <th key={ci} className="whitespace-nowrap px-3 py-2 text-start">{renderInlineSpans(col, isFa)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {block.rows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3 py-2 align-top">{renderInlineSpans(cell, isFa)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }

        if (block.type === 'ul' || block.type === 'ol') {
          const List = block.type
          return (
            <List key={idx} className={`space-y-1.5 ps-5 text-sm ${block.type === 'ol' ? 'list-decimal' : 'list-disc'}`}>
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineSpans(item, isFa)}</li>
              ))}
            </List>
          )
        }

        return (
          <p key={idx} dir="auto" className="text-sm text-[var(--label)] leading-relaxed font-normal">
            {renderInlineSpans(block.content, isFa)}
          </p>
        )
      })}
    </div>
  )
})
