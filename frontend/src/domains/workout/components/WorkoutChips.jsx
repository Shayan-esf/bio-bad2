import { useEffect, useRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { exOr } from '../../exercises/lib/exercises.js'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { exerciseChips } from '../../exercises/lib/exercise-chips.js'
import { revealChip } from '@shared/hooks/use-sheet-keyboard.js'
import { t } from '@shared/lib/i18n/i18n.js'

// The chip row at the top of a running workout (#323, the "coloured dots" of #163): one numbered
// chip per exercise, a superset as one chip, filled as far as it is done (empty, half, full), so
// the state reads without the colour too. The current one wears the accent ring. A tap jumps
// there; what "there" means is the view's call (onPick), since Cards, List and Focus each go to
// an exercise differently.
//
// The row has one fixed height whatever happens in it, so ticking a set or typing a weight never
// moves the page under your thumb, and it scrolls sideways on its own (the .chips strip rules in
// index.css), never the page.
// Functions, so each word is a literal t() call the string checks can see.
const STATE_WORD = { done: () => t('Finished'), partial: () => t('Started'), todo: () => t('Not started yet') }

export default function WorkoutChips({ entries, cur, onPick }) {
  const strip = useRef(null)
  const chips = exerciseChips(entries, cur)
  const curKey = chips.find(c => c.current)?.key
  // Keep the current chip in view along the strip, as the filter strips do (useRevealActiveChip):
  // after a tap, a swipe to the next card, or the marker moving on. Only the strip scrolls.
  useEffect(() => {
    const el = strip.current
    const chip = el?.querySelector?.('[aria-current]')
    if (chip) revealChip(el, chip)
  }, [curKey, chips.length])
  if (!chips.length) return null
  return <nav ref={strip} className="chips wchips" aria-label={t('Exercises in this workout')}>
    {chips.map(c => {
      const names = c.unit.map(idx => exerciseNameText(exOr(entries[idx].id))).join(' + ')
      const label = c.unit.length > 1
        ? t('Superset {0}: {1} ({2})', c.n, names, STATE_WORD[c.state]())
        : c.isAdded
          ? t('Added exercise {0}: {1} ({2})', c.n, names, STATE_WORD[c.state]())
          : c.isReplaced
            ? t('Replaced exercise {0}: {1} ({2})', c.n, names, STATE_WORD[c.state]())
            : t('Exercise {0}: {1} ({2})', c.n, names, STATE_WORD[c.state]())
      const cls = 'wchip ' + c.state + (c.current ? ' cur' : '') + (c.isAdded ? ' is-added' : '') + (c.isReplaced ? ' is-replaced' : '')
      return <button key={c.key} type="button" className={cls}
        data-unit-key={c.key} aria-current={c.current ? 'step' : undefined} aria-label={label} title={names}
        onClick={() => onPick(c)}>
        {c.isAdded && <span className="wchip-sym add" aria-hidden="true">+</span>}
        <span className="wchip-num">{c.n}</span>
        {c.isReplaced && <Icon name="swap" className="wchip-icn swap" />}
        {c.unit.length > 1 && <Icon name="link" className="wchip-icn link" />}
      </button>
    })}
  </nav>
}
