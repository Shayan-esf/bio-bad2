import { t, baseLang, getLang, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { MUSCLE_NAME } from '../../lib/muscles.js'
import { isFav } from '../../lib/favourites.js'
import { bestWeightFor } from '../../../workout/lib/history/history.js'
import { exerciseDetailSheet, addToRoutineSheet, customExSheet } from '@app/sheets.jsx'
import { Thumb } from '../../../media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'

export default function ExerciseCatalogList({ S, exercises, shown, moreRef, onMore, similar, q, onlyFavs, onClearFavs }) {
  const visible = exercises.slice(0, shown)
  const isCards = S?.exerciseView === 'cards'
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <>
      <div className={'list' + (isCards ? ' ex-grid exercise-catalog-grid' : '')}>
        <div
          className="item ex-new group !my-1 !flex !flex-row !items-center !gap-3 !rounded-2xl !border !border-dashed !border-blue-500/35 !bg-blue-500/[0.04] hover:!bg-blue-500/[0.08] dark:!border-blue-400/35 dark:!bg-blue-400/[0.08] dark:hover:!bg-blue-400/[0.12] !px-3 !py-2.5 transition-all active:scale-[0.99] cursor-pointer"
          {...tappable(() => customExSheet(null, null, (q || '').trim()))}
        >
          <div className="thumb thumb-x !flex !h-11 !w-11 !shrink-0 !items-center !justify-center !rounded-xl !bg-blue-500/12 dark:!bg-blue-400/15">
            <IllustratedIcon name="plusBlue" size={26} />
          </div>
          <div className="grow min-w-0">
            <div className="tt !text-[13.5px] !font-extrabold !text-[var(--label)] truncate">
              {t('Create your own exercise')}
            </div>
            <div className="ss !text-[11.5px] !text-[var(--label-2)] truncate">
              {isFa ? 'نام، عضله و تصویر دلخواه' : 'Name, muscle & media'}
            </div>
          </div>
          <Icon
            name={isFa ? 'chevronLeft' : 'chevronRight'}
            size={15}
            className="shrink-0 text-blue-500/70 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
          />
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

      {exercises.length === 0 && similar.length === 0 && (
        <div
          className="mt-3 flex flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed border-blue-500/35 dark:border-blue-400/35 bg-white dark:bg-[var(--surface-2)] px-6 py-10 text-center shadow-xs"
          dir={isFa ? 'rtl' : 'ltr'}
        >
          <div className="mb-3.5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/12 dark:bg-blue-400/15 ring-1 ring-blue-500/15 dark:ring-blue-400/20">
            <IllustratedIcon name={onlyFavs ? 'bookmarkBlue' : 'searchBlue'} size={36} />
          </div>
          <div className="text-[15.5px] font-black text-[var(--label)]">
            {onlyFavs
              ? (isFa ? 'حرکتی نشان نشده است' : 'No bookmarked exercises')
              : (isFa ? 'حرکتی پیدا نشد' : t('No match'))}
          </div>
          <div className="mt-1.5 max-w-[270px] text-[12.5px] leading-relaxed text-[var(--label-2)]">
            {onlyFavs
              ? (isFa ? 'روی آیکون نشان در صفحه هر حرکت بزنید تا اینجا نمایش داده شود.' : 'Tap the bookmark icon on any exercise to save it here.')
              : (isFa ? 'فیلترها یا عبارت جست‌وجو را تغییر دهید.' : 'Try changing your filters or search query.')}
          </div>
          {onlyFavs && onClearFavs && (
            <div className="mt-5">
              <Button size="sm" variant="tinted" onClick={onClearFavs}>
                {isFa ? 'مشاهده همه حرکات' : 'Show all exercises'}
              </Button>
            </div>
          )}
        </div>
      )}

      {shown < exercises.length && (
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <Button ref={moreRef} onClick={onMore}>{t('Show more')}</Button>
        </div>
      )}

      {similar.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h4 className="sec similar-label">{exercises.length ? t('Similar exercises') : t('No exact match. These come close:')}</h4>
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
