import { useEffect, useRef } from 'react'
import { rowOnScreen } from '../lib/workout-set-ops.js'

/**
 * Keeping the exercise you are on in view: the row-ref maps' stale-key cleanup, the superset card
 * centring, opening the list at the current unit, and the glide that reveals the unit a collapsed
 * list moved on from. `useRowRefs` stays with the screen (it registers before the swipe hint), and
 * the sheet-close handshake is injected so this domain file does not import from `@app/components`.
 */
export function useWorkoutScroll({ A, cur, isSuperset, listMode, workoutView, collapsed, setUnitOpen, update, exRefs, setRefs, afterScrollRestore, scrollRestorePending }) {
  useEffect(() => {
    const liveEntries = new Set(A.entries)
    for (const entry of exRefs.current.keys()) {
      if (!liveEntries.has(entry)) exRefs.current.delete(entry)
    }
    for (const entry of setRefs.current.keys()) {
      if (!liveEntries.has(entry)) setRefs.current.delete(entry)
    }
  })
  // What this render shows, for a scroll that may run after it (below): the store clones the
  // whole state on every write and the ref maps above are keyed by entry object, so an entry
  // kept from an earlier render can be a key nothing is under any more.
  const shown = useRef(null)
  shown.current = { entries: A.entries, cur }
  // The marker's index when the effect below last ran. The effect also runs on mount, when two
  // exercises are paired, on List → Cards and when a unit is moved up or down. Each of those used
  // to ask for the same scroll, and a sheet closing in the same tap (the weigh-in sheet a session
  // starts through, the exercise ⋯ menu, the Layout menu) undid it on the spot. Once the scroll
  // waits for that restore they would land, and a session started through the weigh-in sheet
  // would open with its header off screen. So a run the marker did not cause scrolls only a row
  // that is off screen, and never while a sheet is still putting the page back. Coming back to
  // the session with the row below the fold still brings it back, as it always did.
  const lastCur = useRef(null)
  useEffect(() => {
    // Judged by index alone. A unit moved up or down carries the marker's index with it, and
    // moveUnitAt records the new index here itself before this runs, so that reads as no move;
    // a superset of two rows of the same exercise still reads the tick from one to the other as
    // a move.
    const was = lastCur.current
    lastCur.current = cur
    const moved = was != null && was !== cur
    if (!isSuperset || listMode) return
    // A run the marker did not cause, with a sheet closing in the same tap, never scrolled: the
    // restore undid it. Keep that by not asking at all. Asking after the restore and then judging
    // the row would centre a first row that a tall first block (a note, "Last time", the
    // progression line) pushes partly under the tab bar, and scroll the header away.
    if (!moved && scrollRestorePending()) return
    // Rating the set (RIR or RPE, one picker) closes the sheet and ticks the set in one tap, and
    // the sheet's un-pin puts the page back where it stood, now and once more a frame later
    // (components/app/Modals.jsx). A scroll asked for in this same commit was undone a few ms later,
    // every time, and the partner's row stayed below the fold. With no sheet closing in the last
    // third of a second, afterScrollRestore runs this at once, as the tick always did.
    return afterScrollRestore(() => {
      const { entries, cur: at } = shown.current
      const entry = entries[at]
      const firstIncomplete = entry?.sets.findIndex(s => !s.done) ?? -1
      const setIdx = firstIncomplete >= 0 ? firstIncomplete : (entry?.sets.length ?? 0) - 1
      const el = (setIdx >= 0 && setRefs.current.get(entry)?.get(setIdx)) || exRefs.current.get(entry)
      if (!el || typeof el.scrollIntoView !== 'function') return
      if (!moved && rowOnScreen(el)) return
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }, [cur, isSuperset, listMode, A.entries.length])
  // The list opens at the exercise you are on, not at the top of the session (issue #224): you
  // switch to it mid-workout to look at what comes before and after. Only on the way in — once
  // the list is open, "current" moves because you tick rows in it, and a list that scrolls
  // itself under your thumb is worse than one that stays put. List ↔ Compact counts as a way
  // in: the rows change height, so the same scroll offset lands somewhere else.
  //
  // The scroll waits for the next frame rather than running in the effect itself. App.jsx
  // restores the route's remembered position in a frame it asked for during the same commit
  // (a back navigation), and a sheet closing (⋯ → Layout → List) puts the page back
  // where it was before the sheet opened, in an effect cleanup that runs before this one —
  // both would win over a scroll made right here. A frame asked for now runs after theirs.
  const listRef = useRef(null)
  const hdrRef = useRef(null)
  useEffect(() => {
    if (!listMode) return
    const schedule = callback => window.requestAnimationFrame
      ? window.requestAnimationFrame(callback)
      : window.setTimeout(callback, 0)
    const cancel = frame => window.cancelAnimationFrame
      ? window.cancelAnimationFrame(frame)
      : window.clearTimeout(frame)
    // scrollToUnit (below) clears the sticky header at whatever height it has right now.
    const frame = schedule(() => scrollToUnit(listRef.current?.querySelector('.wl-unit.cur')))
    return () => cancel(frame)
  }, [workoutView])

  // After the finished exercise folded away (toggle, above): the new current one is the next thing
  // to do, so if it now sits under the header or low on the screen with little more than its title
  // showing, it glides up under the header. Where it is already in reach the page stays put. Run
  // after a closing sheet has put the page back (the effort picker ticks the set as it closes).
  const revealCur = useRef(false)
  useEffect(() => {
    if (!revealCur.current) return
    revealCur.current = false
    if (!listMode) return
    return afterScrollRestore(() => {
      const el = listRef.current?.querySelector('.wl-unit.cur')
      if (!el || typeof el.getBoundingClientRect !== 'function') return
      const top = el.getBoundingClientRect().top
      const under = hdrRef.current?.getBoundingClientRect?.().bottom || 0
      const screen = window.innerHeight || 0
      if (!screen || (top >= under && top <= screen * 0.55)) return
      scrollToUnit(el, true)
    })
  }, [cur])
  // Brings a list unit to the top of the screen, under the pinned header. The header grows when
  // the name wraps and by the chip row, so the unit's scroll margin (index.css) is fed its height
  // as it is right now. A jump the eye should follow glides, unless the system asks for less motion.
  const scrollToUnit = (el, glide) => {
    if (!el || typeof el.scrollIntoView !== 'function') return
    const hdrH = hdrRef.current?.offsetHeight
    if (hdrH) listRef.current?.style.setProperty('--whdr-h', hdrH + 'px')
    const still = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView(glide && !still ? { block: 'start', behavior: 'smooth' } : { block: 'start' })
  }
  // A tap on a chip at the top (#323). Cards and Focus show one unit, so the chip makes it the one
  // on screen: the marker moves because you asked it to, never on its own. The list already shows
  // every unit, so there the chip only scrolls to it and leaves "Current" where it was, the same
  // as scrolling there by hand; the frame wait is the one opening the list uses (above).
  const pickChip = chip => {
    if (listMode) {
      // A folded unit opens as you jump to it: you tapped it to see it.
      if (chip.entry != null && chip.entry !== cur) {
        update(s => { if (s.active) s.active.cur = chip.entry })
      }
      if (collapsed.has(chip.key)) setUnitOpen(chip.key, true)
      const go = () => afterScrollRestore(() => scrollToUnit(listRef.current?.querySelector(`.wl-unit[data-unit-key="${chip.key}"]`), true))
      if (window.requestAnimationFrame) window.requestAnimationFrame(go)
      else window.setTimeout(go, 0)
      return
    }
    const target = chip.entry ?? (chip.unit.includes(cur) ? cur : chip.unit[0])
    if (target === cur) return
    update(s => { if (s.active) s.active.cur = target })
  }

  return { shown, lastCur, listRef, hdrRef, revealCur, scrollToUnit, pickChip }
}
