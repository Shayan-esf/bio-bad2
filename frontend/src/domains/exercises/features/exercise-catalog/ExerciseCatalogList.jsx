import { t, exerciseNameFor, exerciseNameClass } from '../../../../lib/i18n/i18n.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { MUSCLE_NAME } from '../../../../lib/exercise/muscles.js'
import { isFav } from '../../../../lib/exercise/favourites.js'
import { bestWeightFor } from '../../../../lib/history/history.js'
import { exerciseDetailSheet, addToRoutineSheet, customExSheet } from '../../../../sheets.jsx'
import { Thumb } from '../../../../components/media/Media.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { Button } from '../../../../components/ui/controls.jsx'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'

export default function ExerciseCatalogList({ S, exercises, shown, moreRef, onMore, similar, q }) {
  const visible = exercises.slice(0, shown)
  const isCards = S?.exerciseView === 'cards'

  return (
    <>
      <div className={'list' + (isCards ? ' ex-grid' : '')}>
        <div className="item ex-new pt-2" {...tappable(() => customExSheet(null, null, (q || '').trim()))}>
          <div className="thumb thumb-x "><Icon name="plusCircle" /></div>
          <div className="grow">
            <div className="tt">{t('Create your own exercise')}</div>
            <div className="ss">{t('name + body part, and a photo or video if you like')}</div>
          </div>
        </div>

        {visible.map(e => {
          const best = bestWeightFor(S, e.id)
          return (
            <div key={e.id} className="item" {...tappable(() => exerciseDetailSheet(e))}>
              <Thumb ex={e} />
              <div className="grow">
                <div className={`tt ${exerciseNameClass(e)}`}>
                  {isFav(S, e.id) && <Icon name="bookmarkFill" className="fav-star" />}
                  {exerciseNameFor(e)}
                </div>
                <div className="ss capitalize">
                  {t(MUSCLE_NAME[e.tg] || e.tg || e.bp)} · {t(e.eq)}
                </div>
              </div>
              {best > 0 && <span className="tag acc">{fmtNum(best)}</span>}
              <Button size="sm" variant="tinted" icon="plus" onClick={ev => { ev.stopPropagation(); addToRoutineSheet(e) }}>
                {t('Plan')}
              </Button>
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
