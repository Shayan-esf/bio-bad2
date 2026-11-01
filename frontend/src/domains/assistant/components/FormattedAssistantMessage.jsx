import Icon from '@shared/ui/Icon.jsx'
import { AssistantStructuredCardDispatcher } from './AssistantUiBank.jsx'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { Thumb } from '@domains/media/index.js'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { findExerciseInText } from '../lib/assistant-exercise-matcher.js'
import { renderInlineSpans } from './renderInlineSpans.jsx'

export function FormattedAssistantMessage({ text, exercises = [], isFa = true }) {
  if (!text) return null
  const lines = text.split('\n')
  const blocks = []
  let currentList = []

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({
        type: 'list',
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
    if (/^[-*•]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const itemContent = trimmed.replace(/^[-*•]\s+/, '').replace(/^\d+\.\s+/, '')
      currentList.push(itemContent)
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

        if (block.type === 'list') {
          return (
            <ul key={idx} className="space-y-1.5 my-1.5 ps-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2 text-[12.5px] text-[var(--label)] leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500/70 mt-1.5 shrink-0" />
                  <span className="min-w-0 flex-1">{renderInlineSpans(item, isFa)}</span>
                </li>
              ))}
            </ul>
          )
        }

        return (
          <p key={idx} className="text-[13px] text-[var(--label)] leading-relaxed font-normal">
            {renderInlineSpans(block.content, isFa)}
          </p>
        )
      })}

      {/* Render Structured Embedded Cards (Dispatcher) */}
      <AssistantStructuredCardDispatcher text={text} isFa={isFa} />
    </div>
  )
}
