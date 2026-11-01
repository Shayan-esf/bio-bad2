import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { ExerciseBlock } from './WorkoutBlock.jsx'
import { exOr } from '../../../exercises/lib/exercises.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'

// List view: every unit of the session stacked, the current one marked and the finished ones
// foldable. Each row is the same ExerciseBlock the card view draws, with its own wiring.
export default function WorkoutList({
  A, units, cur, collapsed, opened, collapseOn, finished, setUnitOpen, focusUnit, unpairAt,
  bindExRef, bindSetRef, blockProps, dense, pairAt, listRef, ssTitle, ssSub,
}) {
  return (
    <div className="workout-list" data-testid="workout-list" ref={listRef}>
      {units.map((u, ui) => {
        const multi = u.length > 1
        const isCur = u.includes(cur)
        const isCollapsed = collapsed.has(u.join('-'))
        // Finished and tapped open again: it says it can fold back, and does on a tap.
        const reopened = collapseOn && !isCur && !isCollapsed && opened.has(u.join('-')) && finished(u)
        return <section key={u.join('-')} className={'wl-unit' + (isCur ? ' cur' : '')} data-exidx={u[0]} data-unit-key={u.join('-')}>
          <div className="wl-hd">
            <span className="muted small">{multi ? t('Superset {0} / {1}', ui + 1, units.length) : t('Exercise {0} / {1}', ui + 1, units.length)}</span>
            <span className="row" style={{ gap: 6 }}>
              {reopened && <button className="chip" aria-expanded="true" aria-controls={'workout-unit-' + u.join('-')}
                onClick={() => setUnitOpen(u.join('-'), false)}>{t('Fold away')}</button>}
              {isCur
                ? <span className="tag acc">{t('Current')}</span>
                : <button className="chip" onClick={() => focusUnit(u[0])}>{t('Set current')}</button>}
            </span>
          </div>
          <div id={'workout-unit-' + u.join('-')}>
          {/* One line per exercise, and the line is the way back in: a tap opens the sets again
              to fix a number, without making it the current exercise. */}
          {isCollapsed ? <button type="button" className="wl-summary" aria-expanded="false" title={t('Show the sets')}
            onClick={() => setUnitOpen(u.join('-'), true)}>
            {u.map(idx => <span key={idx} className="row between" style={{ gap: 8 }}>
              <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{exerciseNameFor(exOr(A.entries[idx].id))}</span>
              <span className="tag acc nocap"><Icon name="check" />{t('{0} sets', A.entries[idx].sets.length)}</span>
            </span>)}
          </button> : multi ? (
            <div className="ss-card">
              <div className="ss-hd">
                <span className="row ss-hd-label"><Icon name="link" />{ssTitle(u)}</span>
                <span className="row ss-hd-trail">
                  <span className="tag ss-sub">{ssSub(u)}</span>
                  <Button size="xs" variant="ghost" icon="xmark" title={t('Unpair')} onClick={() => unpairAt(u[0])}>{t('Unpair')}</Button>
                </span>
              </div>
              {u.map((idx, k) => {
                const entry = A.entries[idx]
                return <div key={idx} ref={el => bindExRef(entry, el)} className="ss-ex" data-exidx={idx}>
                  {k > 0 && <div className="ss-amp">+</div>}
                  <ExerciseBlock entryIdx={idx} compact dense={dense} onSetRowRef={(setIdx, el) => bindSetRef(entry, setIdx, el)}
                    {...blockProps(idx)} />
                </div>
              })}
            </div>
          ) : (
            <ExerciseBlock entryIdx={u[0]} dense={dense}
              onPairPrev={u[0] > 0 ? () => pairAt(u[0] - 1, u[0]) : null}
              onPairNext={u[0] < A.entries.length - 1 ? () => pairAt(u[0], u[0] + 1) : null}
              {...blockProps(u[0])} />
          )}
          </div>
        </section>
      })}
    </div>
  )
}
