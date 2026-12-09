import { useEffect, useRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { exOr } from '../../exercises/lib/exercises.js'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { exerciseChips } from '../../exercises/lib/exercise-chips.js'
import { revealChip } from '@shared/hooks/use-sheet-keyboard.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { useUI } from '@store/ui/useUI.js'
import WorkoutOverviewSheet from './WorkoutOverviewSheet.jsx'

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

export default function WorkoutChips({ entries, cur, onPick, showChips, listMode, navigateUnit, sessionId, onMove, onToggleLight }) {
  const strip = useRef(null)
  const chips = exerciseChips(entries, cur)
  const current = chips.find(c => c.current)
  const curKey = current?.key
  const namesOf = chip => chip.unit.map(idx => exerciseNameText(exOr(entries[idx].id))).join(' + ')
  const pickerActions = useRef(null)
  useEffect(() => {
    pickerActions.current = { onPick, onMove, onToggleLight }
  }, [onPick, onMove, onToggleLight])
  const openPicker = () => useUI.getState().openSheet(close => (
    <WorkoutOverviewSheet sessionId={sessionId} close={close}
      onPick={chip => pickerActions.current?.onPick(chip)}
      onMove={onMove && ((index, direction) => pickerActions.current?.onMove(index, direction))}
      onToggleLight={onToggleLight && (() => pickerActions.current?.onToggleLight())} />
  ))
  // Keep the current chip in view along the strip, as the filter strips do (useRevealActiveChip):
  // after a tap, a swipe to the next card, or the marker moving on. Only the strip scrolls.
  useEffect(() => {
    const el = strip.current
    const chip = el?.querySelector?.('[aria-current]')
    if (chip) revealChip(el, chip)
  }, [curKey, chips.length, showChips])
  if (!current) return null
  const hasArrows = !listMode && chips.length > 1
  const rtl = document.documentElement?.dir === 'rtl'
  const position = t('Exercise {0} of {1}', fmtNum(current.n), fmtNum(chips.length))
  const currentName = exerciseNameText(exOr(entries[cur].id))
  const step = (direction, label, icon, disabled) => (
    <button type="button" className="workout-nav-step" aria-label={label} title={label}
      disabled={disabled} onClick={() => navigateUnit(direction)}>
      <Icon name={icon} /><span>{label}</span>
    </button>
  )

  return <div className="workout-exercise-nav">
    {hasArrows && step(-1, t('Prev'), rtl ? 'chevronRight' : 'chevronLeft', current.n === 1)}
    {showChips ? <>
      <button type="button" className="workout-exercise-picker" onClick={openPicker}
        aria-haspopup="dialog" aria-label={`${t('Exercises in this workout')} · ${position} · ${currentName}`}>
        <span><small>{position}</small><strong>{currentName}</strong></span>
        <Icon name="chevronDown" />
      </button>
      <nav ref={strip} className="chips wchips" aria-label={t('Exercises in this workout')}>
        {chips.map(c => {
          const names = namesOf(c)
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
            <span className="wchip-num">{fmtNum(c.n)}</span>
            {c.isReplaced && <Icon name="swap" className="wchip-icn swap" />}
            {c.unit.length > 1 && <Icon name="link" className="wchip-icn link" />}
          </button>
        })}
      </nav>
    </> : <span className="workout-nav-position">{current.unit.length > 1
      ? t('Superset {0} / {1}', fmtNum(current.n), fmtNum(chips.length))
      : t('Exercise {0} / {1}', fmtNum(current.n), fmtNum(chips.length))}</span>}
    {hasArrows && step(1, t('Next'), rtl ? 'chevronLeft' : 'chevronRight', current.n === chips.length)}
  </div>
}
