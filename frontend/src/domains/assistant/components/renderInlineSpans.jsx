import Icon from '@shared/ui/Icon.jsx'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { findExerciseInText } from '../lib/assistant-exercise-matcher.js'
import { resolveExerciseFromCatalogue } from '../lib/assistant-engine.js'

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
            className="inline-flex items-center gap-1 my-0.5 mx-1 px-2.5 py-0.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-600 dark:text-sky-300 font-bold text-[12px] align-baseline transition-all active:scale-95 cursor-pointer shadow-2xs"
            title={isFa ? 'مشاهده جزئیات و آناتومی حرکت' : 'View exercise anatomy & form'}
          >
            <Icon name="info" style={{ fontSize: 11 }} className="shrink-0" />
            <span>{exName}</span>
          </button>
        )
      }
      return <span key={i} className="font-semibold text-purple-600 dark:text-purple-400">{part}</span>
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-extrabold text-[var(--label)]">
          {part.slice(2, -2)}
        </strong>
      )
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={i} className="italic text-[var(--label-2)]">
          {part.slice(1, -1)}
        </em>
      )
    }

    return part
  })
}
