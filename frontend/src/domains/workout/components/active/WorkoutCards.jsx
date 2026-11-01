import Icon from '@shared/ui/Icon.jsx'
import SwipeCards from '@shared/ui/SwipeCards.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { ExerciseBlock } from './WorkoutBlock.jsx'
import FocusView from './FocusView.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

// Card view: one unit at a time with Prev/Next and swipe. The preview of the adjacent card is
// drawn with the same wiring (inert), so a card does not grow or shrink as it lands.
export default function WorkoutCards({
  A, unit, unitIdx, units, isSuperset, cur, chipRow, focusMode, timer, work, navigateUnit,
  ssTitle, ssSub, unpairAt, bindExRef, bindSetRef, blockProps, pairAt, onPairPrev, onPairNext,
  focusPointerEpoch, selectFocusEntry, advanceFocusUnit,
}) {
  return <>
    {/* The chips stand in for "Exercise 2 / 5": the number is on the current chip, and the
        others say what is done and what is waiting (#323). */}
    {chipRow || <div className="muted small" style={{ marginBottom: 6 }}>{isSuperset ? t('Superset {0} / {1}', unitIdx + 1, units.length) : t('Exercise {0} / {1}', unitIdx + 1, units.length)}</div>}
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
            <div className="ss-hd">
              <span className="row ss-hd-label"><Icon name="link" />{ssTitle(adjacent)}</span>
              <span className="row ss-hd-trail">
                <span className="tag ss-sub">{ssSub(adjacent)}</span>
                <Button size="xs" variant="ghost" icon="xmark" title={t('Unpair')} onClick={() => unpairAt(adjacent[0])}>{t('Unpair')}</Button>
              </span>
            </div>
            {adjacent.map((idx, k) => <div key={idx} className="ss-ex" data-exidx={idx}>
              {k > 0 && <div className="ss-amp">+</div>}
              <ExerciseBlock entryIdx={idx} compact {...blockProps(idx)} />
            </div>)}
          </div>
        ) : <ExerciseBlock entryIdx={adjacent[0]}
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
        <div className="ss-hd">
          <span className="row ss-hd-label"><Icon name="link" />{ssTitle(unit)}</span>
          <span className="row ss-hd-trail">
            <span className="tag ss-sub">{ssSub(unit)}</span>
            <Button size="xs" variant="ghost" icon="xmark" title={t('Unpair')} onClick={() => unpairAt(cur)}>{t('Unpair')}</Button>
          </span>
        </div>
        {unit.map((idx, k) => {
          const entry = A.entries[idx]
          return <div key={idx} ref={el => bindExRef(entry, el)} className="ss-ex" data-exidx={idx}>
            {k > 0 && <div className="ss-amp">+</div>}
            <ExerciseBlock entryIdx={idx} compact onSetRowRef={(setIdx, el) => bindSetRef(entry, setIdx, el)}
              {...blockProps(idx)} />
          </div>
        })}
      </div>
    ) : (
      <ExerciseBlock entryIdx={cur} onPairPrev={onPairPrev} onPairNext={onPairNext} {...blockProps(cur)} />
    )}
    </SwipeCards>
  </>
}
