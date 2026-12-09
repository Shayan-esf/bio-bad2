import SwipeCards from '@shared/ui/SwipeCards.jsx'
import { ExerciseBlock } from './WorkoutBlock.jsx'
import FocusView from './FocusView.jsx'
import SupersetHeader from './SupersetHeader.jsx'

// Card view: one unit at a time with Prev/Next and swipe. The preview of the adjacent card is
// drawn with the same wiring (inert), so a card does not grow or shrink as it lands.
export default function WorkoutCards({
  A, unit, unitIdx, units, isSuperset, cur, focusMode, timer, work, navigateUnit,
  ssTitle, ssSub, unpairAt, bindExRef, bindSetRef, blockProps, pairAt, onPairPrev, onPairNext,
  focusPointerEpoch, selectFocusEntry, advanceFocusUnit,
}) {
  return <>
    <SwipeCards index={unitIdx} count={units.length} revision={A}
      timerKey={timer && `${timer.endsAt}:${timer.forIdx ?? ''}`} workKey={work?.endsAt}
      onNavigate={navigateUnit} renderPreview={direction => {
        // The card slid in shows what the card itself will: in the editor, no hold to start
        // and no plates to load; in a session, the progression line, or the card grows by it
        // the moment it lands. It gets the card's own wiring for that — the preview is inert,
        // so none of it can be pressed. That includes a superset's header with its Unpair, and a
        // lone exercise's "Make superset" buttons when Settings shows them: without them the
        // header's words moved over, or the card grew by a row, as it landed.
        const adjacent = units[unitIdx + direction] || []
        if (!adjacent.length) return null
        return adjacent.length > 1 ? (
          <div className="ss-card">
            <SupersetHeader title={ssTitle(adjacent)} rest={ssSub(adjacent)} onUnpair={() => unpairAt(adjacent[0])} />
            {adjacent.map((idx, k) => <div key={idx} className="ss-ex" data-exidx={idx}>
              {k > 0 && <div className="ss-amp">+</div>}
              <ExerciseBlock entryIdx={idx} compact highlightSet={k === 0} {...blockProps(idx)} />
            </div>)}
          </div>
        ) : <ExerciseBlock entryIdx={adjacent[0]} highlightSet
          onPairPrev={adjacent[0] > 0 ? () => pairAt(adjacent[0] - 1, adjacent[0]) : null}
          onPairNext={adjacent[0] < A.entries.length - 1 ? () => pairAt(adjacent[0], adjacent[0] + 1) : null}
          {...blockProps(adjacent[0])} />
      }}>
    {focusMode ? (
      <FocusView entryIdx={cur} unit={unit}
        onSelectEntry={selectFocusEntry} onAdvanceUnit={advanceFocusUnit} pointerEpoch={focusPointerEpoch}
        onPairPrev={onPairPrev} onPairNext={onPairNext} onUnpair={() => unpairAt(cur)}
        {...blockProps(cur)} />
    ) : isSuperset ? (
      <div className="ss-card">
        <SupersetHeader title={ssTitle(unit)} rest={ssSub(unit)} onUnpair={() => unpairAt(cur)} />
        {unit.map((idx, k) => {
          const entry = A.entries[idx]
          return <div key={idx} ref={el => bindExRef(entry, el)} className="ss-ex" data-exidx={idx}>
            {k > 0 && <div className="ss-amp">+</div>}
            <ExerciseBlock entryIdx={idx} compact showRestTimer={idx === cur} onSetRowRef={(setIdx, el) => bindSetRef(entry, setIdx, el)}
              {...blockProps(idx)} />
          </div>
        })}
      </div>
    ) : (
      <ExerciseBlock entryIdx={cur} showRestTimer onPairPrev={onPairPrev} onPairNext={onPairNext} {...blockProps(cur)} />
    )}
    </SwipeCards>
  </>
}
