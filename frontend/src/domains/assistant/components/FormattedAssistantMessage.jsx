import { renderInlineSpans } from './renderInlineSpans.jsx'

export function FormattedAssistantMessage({ text, isFa = true }) {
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
}
