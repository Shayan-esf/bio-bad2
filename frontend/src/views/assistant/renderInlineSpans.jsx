import Icon from '@shared/ui/Icon.jsx'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { findExerciseInText } from '@domains/assistant/lib/assistant-exercise-matcher.js'
import { resolveExerciseFromCatalogue } from '@domains/assistant/lib/assistant-engine.js'

export function renderInlineSpans(str, isFa = true) {
  if (!str) return null
  const parts = str.split(/(\*\*.*?\*\*|\*.*?\*|\[(?:ex:|exercise:)?\s*[\w؀-ۿ\s-]{2,30}\])/g)
  return parts.map((part, i) => {
    if (!part) return null

    // Bracketed exercise chip: [پرس سینه] or [0025] or [ex:0025]
    if (part.startsWith('[') && part.endsWith(']')) {
      const cleanTerm = part.slice(1, -1).replace(/^(?:ex|exercise):\s*/, '').trim()
      const ex = resolveExerciseFromCatalogue(cleanTerm) || findExerciseInText(cleanTerm)
      if (ex) {
        const exName = exerciseNameFor(ex) || ex.n
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              exerciseDetailSheet(ex)
            }}
            className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-lg bg-blue-100/90 dark:bg-blue-900/60 hover:bg-blue-200 dark:hover:bg-blue-800 text-blue-900 dark:text-blue-100 font-extrabold text-[11.5px] shadow-2xs transition-all active:scale-95 cursor-pointer border border-blue-300/80 dark:border-blue-700/60 align-baseline group"
            title={isFa ? `مشاهده ویدیو و جزئیات ${exName}` : `View ${exName}`}
          >
            <Icon name="dumbbell" style={{ fontSize: 11 }} className="text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
            <span>{exName}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 9 }} className="opacity-70" />
          </button>
        )
      }
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const inner = part.slice(2, -2)
      return (
        <strong key={i} className="font-extrabold text-blue-950 dark:text-blue-100">
          <bdi>{inner}</bdi>
        </strong>
      )
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      const inner = part.slice(1, -1)
      return (
        <span key={i} className="font-bold text-[var(--label)]">
          <bdi>{inner}</bdi>
        </span>
      )
    }
    return <span key={i}>{part}</span>
  })
}
