import Icon from '@shared/ui/Icon.jsx'
import { AssistantStructuredCardDispatcher } from '@domains/assistant/components/AssistantUiBank.jsx'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { Thumb } from '@domains/media/components/Media.jsx'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { findExerciseInText } from '@domains/assistant/lib/assistant-exercise-matcher.js'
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

    // Headings: ### or ## or #
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/)
    if (headingMatch) {
      flushList()
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2]
      })
      continue
    }

    // Bullet or numbered items: •, -, *, 1., 2., etc.
    const bulletMatch = trimmed.match(/^([•\-\*]|\d+[\.\)])\s+(.*)$/)
    if (bulletMatch) {
      currentList.push({
        marker: bulletMatch[1],
        content: bulletMatch[2]
      })
      continue
    }

    flushList()
    blocks.push({
      type: 'p',
      text: trimmed
    })
  }
  flushList()

  return (
    <div className="flex flex-col gap-2.5 text-[13.5px] leading-relaxed text-start select-text" dir="auto">
      {/* UI Component Bank Dispatcher: Renders specialized interactive cards */}
      <AssistantStructuredCardDispatcher text={text} exercises={exercises} isFa={isFa} />

      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <div
              key={idx}
              className="font-black text-[14px] text-blue-700 dark:text-blue-300 pt-1 pb-0.5 border-b border-black/[0.04] dark:border-white/[0.06]"
            >
              {renderInlineSpans(block.text, isFa)}
            </div>
          )
        }

        if (block.type === 'list') {
          return (
            <div key={idx} className="flex flex-col gap-2 my-1">
              {block.items.map((item, itemIdx) => {
                const itemEx = findExerciseInText(item.content)

                // If this list item references an exercise, render it as an interactive exercise card!
                if (itemEx) {
                  const exName = exerciseNameFor(itemEx) || itemEx.n
                  const muscleKey = itemEx.tg || itemEx.bp
                  const muscleName = t(MUSCLE_NAME[muscleKey] || muscleKey)

                  return (
                    <div
                      key={itemIdx}
                      role="button"
                      tabIndex={0}
                      onClick={() => exerciseDetailSheet(itemEx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          exerciseDetailSheet(itemEx)
                        }
                      }}
                      dir={isFa ? 'rtl' : 'ltr'}
                      className="w-full flex items-start gap-3 p-3 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white/95 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-[#171827]/90 border border-blue-200/80 dark:border-blue-900/60 shadow-2xs hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-xs transition-all active:scale-[0.985] cursor-pointer text-start group select-none"
                      aria-label={isFa ? `مشاهده ویدیو و جزئیات حرکت ${exName}` : `View details for ${exName}`}
                    >
                      {/* Exercise Animated Thumbnail */}
                      <div className="flex-shrink-0 w-11 h-11 rounded-xl overflow-hidden bg-white dark:bg-black/50 border border-blue-200/80 dark:border-white/10 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform mt-0.5">
                        <Thumb ex={itemEx} />
                      </div>

                      <div className="flex-1 flex flex-col min-w-0">
                        <div className="text-[13px] leading-relaxed text-[var(--label)] group-hover:text-blue-950 dark:group-hover:text-white transition-colors">
                          {renderInlineSpans(item.content, isFa)}
                        </div>

                        {/* Interactive Footer Pill */}
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-blue-100/70 dark:border-white/[0.06] pt-1.5">
                          <span className="text-[10.5px] font-black text-blue-800 dark:text-blue-300 bg-blue-100/80 dark:bg-blue-950/80 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                            <Icon name="dumbbell" style={{ fontSize: 10 }} />
                            <span>{exName}</span>
                            {muscleName && <span className="opacity-75 font-normal">({muscleName})</span>}
                          </span>

                          <span className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400 flex items-center gap-1 group-hover:underline">
                            <span>{isFa ? 'مشاهده جزئیات و ویدیو' : 'View video & details'}</span>
                            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                }

                return (
                  <div
                    key={itemIdx}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-blue-50/60 dark:bg-white/[0.03] border border-blue-100/70 dark:border-white/[0.06]"
                  >
                    <span className="flex-shrink-0 mt-2 w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                    <div className="flex-1 text-[13px] leading-relaxed text-[var(--label)]">
                      {renderInlineSpans(item.content, isFa)}
                    </div>
                  </div>
                )
              })}
            </div>
          )
        }

        return (
          <p key={idx} className="m-0 leading-relaxed text-[var(--label)]">
            {renderInlineSpans(block.text, isFa)}
          </p>
        )
      })}
    </div>
  )
}
