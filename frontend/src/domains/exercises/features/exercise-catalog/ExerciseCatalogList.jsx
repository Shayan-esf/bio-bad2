import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { MUSCLE_NAME } from '../../lib/muscles.js'
import { isFav } from '../../lib/favourites.js'
import { bestWeightFor } from '../../../workout/lib/history/history.js'
import { exerciseDetailSheet, addToRoutineSheet, customExSheet } from '@app/sheets.jsx'
import { Thumb } from '../../../media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'

export default function ExerciseCatalogList({ S, exercises, shown, moreRef, onMore, similar, q }) {
  const visible = exercises.slice(0, shown)
  const isCards = S?.exerciseView === 'cards'

  return (
    <>
      <div className={'list' + (isCards ? ' ex-grid exercise-catalog-grid' : '')}>
        <div className="item ex-new pt-2" {...tappable(() => customExSheet(null, null, (q || '').trim()))}>
          <div className="thumb thumb-x "><Icon name="plusCircle" /></div>
          <div className="grow">
            <div className="tt">{t('Create your own exercise')}</div>
            <div className="ss">{t('name + body part, and a photo or video if you like')}</div>
          </div>
        </div>

        {visible.map(e => {
          const best = bestWeightFor(S, e.id)
          const name = exerciseNameFor(e)
          return (
            <div
              key={e.id}
              className={isCards ? 'item exercise-catalog-card' : 'item'}
              style={isCards ? { position: 'relative' } : undefined}
              {...(!isCards && tappable(() => exerciseDetailSheet(e)))}
            >
              {isCards && (
                <button
                  type="button"
                  className="exercise-catalog-card-details"
                  aria-label={name}
                  onClick={() => exerciseDetailSheet(e)}
                />
              )}
              <Thumb ex={e} />
              <div className="grow">
                <div className={`tt ${exerciseNameClass(e)}`}>
                  {isFav(S, e.id) && <Icon name="bookmarkFill" className="fav-star" />}
                  {name}
                </div>
                <div className="ss capitalize">
                  {t(MUSCLE_NAME[e.tg] || e.tg || e.bp)} · {t(e.eq)}
                </div>
              </div>
              {best > 0 && <span className="tag acc">{fmtNum(best)}</span>}
              {isCards ? (
                <button
                  type="button"
                  className="exercise-catalog-card-add"
                  style={{
                    position: 'absolute',
                    top: 4,
                    left: 4,
                    zIndex: 2,
                    display: 'grid',
                    placeItems: 'center',
                    width: 44,
                    height: 44,
                    padding: 0,
                    borderRadius: 12,
                    background: 'transparent',
                    color: '#242424',
                  }}
                  aria-label={`${t('Add to routine')} · ${name}`}
                  title={t('Add to routine')}
                  onClick={() => addToRoutineSheet(e)}
                >
                  <span className="exercise-catalog-card-add-face" aria-hidden="true">
                    <Icon name="plus" size={17} />
                  </span>
                </button>
              ) : (
                <Button size="sm" variant="tinted" icon="plus" onClick={ev => { ev.stopPropagation(); addToRoutineSheet(e) }}>
                  {t('Plan')}
                </Button>
              )}
            </div>
          )
        })}
      </div>

      {shown < exercises.length && (
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <Button ref={moreRef} onClick={onMore}>{t('Show more')}</Button>
        </div>
      )}

      {similar.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h4 className="sec">{t('Similar exercises')}</h4>
          <div className="list">
            {similar.map(e => (
              <div key={e.id} className="item" {...tappable(() => exerciseDetailSheet(e))}>
                <Thumb ex={e} />
                <div className="grow">
                  <div className={`tt ${exerciseNameClass(e)}`}>{exerciseNameFor(e)}</div>
                  <div className="ss capitalize">{t(MUSCLE_NAME[e.tg] || e.tg || e.bp)} · {t(e.eq)}</div>
                </div>
                <Button size="sm" variant="tinted" icon="plus" onClick={ev => { ev.stopPropagation(); addToRoutineSheet(e) }}>
                  {t('Plan')}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
