import { useEffect, useMemo, useRef, useState } from 'react'

import { useStore } from '@store/core/useStore.js'

import { isCardio, allExercises, smOf, exOr, isAssisted, isCustomEx, figureOf } from '@domains/exercises/lib/exercises.js'


import { fmtDate, fmtNum, exerciseNameText, fmtVol, uid, exCount } from '@shared/lib/i18n/format.js'

import { lastEntryFor, bestWeightFor, setLabel, modeOf } from '@domains/workout/lib/history/history.js'




import { t, tn, instrFor, instrTranslated, descFor, exerciseNameFor, exerciseNameClass, getLang, useLang, baseLang } from '@shared/lib/i18n/i18n.js'

import { nav } from '@app/lib/nav.js'

import { Media, Thumb } from '@domains/media/index.js'



import LineChart from '@shared/ui/charts/LineChart.jsx'



import Icon from '@shared/ui/Icon.jsx'

import { Button, Segmented } from '@shared/ui/controls.jsx'

import { glyphOf, DEFAULT_GLYPH } from '@app/lib/glyphs.js'

import BodyMap from '@shared/ui/charts/BodyMap.jsx'



import { sameMuscleFirst } from '@domains/exercises/lib/similar-exercises.js'

import { MUSCLE_NAME, canonicalMuscle } from '@domains/exercises/lib/muscles.js'

import { exerciseHistory } from '@domains/exercises/lib/exercise-history.js'

import { isBellEx, currentDbLoad } from '@domains/exercises/lib/dumbbells.js'





import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'


import { tappable } from '@shared/hooks/use-sheet-keyboard.js'


import { isFav, toggleFav } from '@domains/exercises/lib/favourites.js'




import { useUI } from '@store/ui/useUI.js'


const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

import { trainedBy } from './trained-by.js'

import { customExSheet, deleteCustomEx } from './custom-exercise.jsx'

import { exConfigSheet } from './ex-config.jsx'

import { OneRM, ExerciseToolsSection } from './exercise-tools.jsx'

import { ExerciseDetailHistory } from './exercise-detail-history.jsx'

import { exerciseSettingsSheet, exerciseSettingsFor } from './exercise-settings.jsx'

import { POLICY_NAME } from '@domains/workout/lib/progression/progression.js'

import { fmtRest } from '@domains/workout/lib/progression/duration.js'

export { OneRM }



export function detailTags(ex, { includeHelpers = true } = {}) {
  const seen = new Set()
  const out = []
  const add = (label, extra) => {
    const k = String(label || '').trim().toLocaleLowerCase()
    if (!k || seen.has(k)) return false
    seen.add(k)
    out.push({ key: out.length, label, ...extra })
    return true
  }
  add(t(ex.bp), { acc: true })
  if (ex.bp === 'cardio') add(t(MUSCLE_NAME['cardiovascular system']), { icon: 'figureStrength' })
  else for (const s of (ex.primaries?.length ? ex.primaries : (ex.tg ? [ex.tg] : [])).filter(trainedBy(ex))) add(t(MUSCLE_NAME[s] || s), { icon: 'figureStrength' })
  add(t(ex.eq), { icon: 'kettlebell' })
  if (!includeHelpers) return out
  let helpers = 0
  for (const s of (ex.secondaries?.length ? ex.secondaries : smOf(ex)).filter(trainedBy(ex))) {
    if (helpers >= 3) break
    if (add(t(MUSCLE_NAME[s] || s))) helpers++
  }
  return out
}

export function ExerciseDetail({ ex, close, routineSpecs }) {
  useLang() // the description and steps arrive in their own chunk the first time a sheet asks
  const isFa = baseLang(getLang()) === 'fa'
  const st = useStore(s => s.S)
  const last = lastEntryFor(st, ex.id)
  const best = bestWeightFor(st, ex.id, currentDbLoad(st, ex.id))
  const fav = isFav(st, ex.id)
  const flipFav = () => {
    let on = false
    update(s => { on = toggleFav(s, ex.id) })
    toast(on ? t('Added to favourites') : t('Removed from favourites'))
  }

  const primaryMuscles = useMemo(() => {
    const list = ex.primaries?.length ? ex.primaries : (ex.tg ? [ex.tg] : (ex.bp ? [ex.bp] : []))
    return list.filter(Boolean)
  }, [ex])

  const secondaryMuscles = useMemo(() => {
    const priSlugs = primaryMuscles.map(canonicalMuscle).filter(Boolean)
    const raw = ex.secondaries?.length ? ex.secondaries : smOf(ex)
    const list = Array.isArray(raw) ? raw : (raw ? [raw] : [])
    return list.filter(m => {
      const slug = canonicalMuscle(m)
      return slug && !priSlugs.includes(slug)
    })
  }, [ex, primaryMuscles])

  const muscleLoad = useMemo(() => {
    const load = {}
    primaryMuscles.forEach(m => {
      const slug = canonicalMuscle(m)
      if (slug) load[slug] = 10
    })
    secondaryMuscles.forEach(m => {
      const slug = canonicalMuscle(m)
      if (slug && !load[slug]) load[slug] = 2
    })
    return load
  }, [primaryMuscles, secondaryMuscles])

  const similarExs = useMemo(() => {
    const all = allExercises(st)
    let list = sameMuscleFirst(all, ex)
    if (list.length < 4 && ex.bp) {
      const bpList = all.filter(e => e && e.id !== ex.id && e.bp === ex.bp && !list.some(s => s.id === e.id))
      list = [...list, ...bpList]
    }
    return list.slice(0, 6)
  }, [st, ex])

  const showPlateLoading = modeOf({ id: ex.id }) === 'reps'
  const showDumbbellLoad = isBellEx(ex)
  const showOneRM = !isCardio(ex) && !isAssisted(ex)

  const isUserPersonalCustom = (st?.customEx || []).some(c => c && c.id === ex?.id)
  const isAdminAdded = !isUserPersonalCustom && !!(ex?.adminAdded || ex?.createdBy || ex?.source === 'admin' || ex?.custom)

  const [scrolled, setScrolled] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    const sheet = rootRef.current?.closest('.sheet')
    if (!sheet) return
    const onScroll = () => setScrolled(sheet.scrollTop > 12)
    onScroll()
    sheet.addEventListener('scroll', onScroll, { passive: true })
    return () => sheet.removeEventListener('scroll', onScroll)
  }, [ex?.id])

  const cfg = exerciseSettingsFor(st, ex)
  const activeRest = cfg.restSec > 0 ? cfg.restSec : (st.restSec || 90)
  const settingsTiles = [
    {
      label: isFa ? 'زمان استراحت' : 'REST TIMER',
      value: fmtRest(activeRest),
    },
    {
      label: isFa ? 'الگوی پیشرفت' : 'PROGRESSION',
      value: t(POLICY_NAME[cfg.prog] || cfg.prog),
    },
  ]

  return <div ref={rootRef} className="exdetail-fullscreen">
    <div className={'exdetail-header' + (scrolled ? ' scrolled' : '')}>
      <div className="exdetail-header-text">
        <h3 className={'exdetail-name ' + exerciseNameClass(ex)}>{exerciseNameFor(ex, false)}</h3>
        {!scrolled && ex?.n && exerciseNameFor(ex, false).toLowerCase() !== ex.n.toLowerCase() && (
          <div className="exdetail-sub capitalize">
            <bdi dir="ltr">{ex.n}</bdi>
          </div>
        )}
        {!scrolled && isAdminAdded && (
          <div className="exdetail-admin-badge">
            <Icon name="crown" size={13} />
            <span>{isFa ? 'اضافه شده توسط ادمین' : 'Added by Admin'}</span>
          </div>
        )}
      </div>
      <div className="exdetail-header-actions">
        <button
          className={'iconbtn fav-btn exdetail-fav-btn' + (fav ? ' on active' : '')}
          aria-pressed={fav}
          aria-label={fav ? t('Remove from favourites') : t('Add to favourites')}
          onClick={flipFav}
        >
          <Icon name={fav ? 'bookmarkFill' : 'bookmark'} />
        </button>
        <button
          type="button"
          className="iconbtn exdetail-back-btn"
          aria-label={t('Back')}
          onClick={close}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={18} />
        </button>
      </div>
    </div>

    <div className="exdetail-body">

    {routineSpecs?.length > 0 && (
      <section className="my-3 rounded-2xl bg-[var(--surface-2)] p-3">
        <h4 className="mb-2 text-xs font-bold">{isFa ? 'مشخصات حرکت در این برنامه' : 'In this routine'}</h4>
        <dl className="flex flex-wrap gap-x-5 gap-y-2">
          {routineSpecs.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs text-[var(--label-2)]">{label}</dt>
              <dd className="m-0 text-sm font-bold tabular-nums"><bdi>{value}</bdi></dd>
            </div>
          ))}
        </dl>
      </section>
    )}
    <div className="exdetail-media">
      <Media ex={ex} />
    </div>

    <div className="exdetail-tags">
      {detailTags(ex, { includeHelpers: false }).map(tg => (
        <span key={tg.key} className={'tag exdetail-tag' + (tg.acc ? ' acc primary' : '')}>
          {tg.icon && <Icon name={tg.icon} size={13} />}
          <span>{tg.label}</span>
        </span>
      ))}
    </div>

    <div className="exdetail-actions">
      <Button variant="primary" icon="plus" onClick={() => addToRoutineSheet(ex)}>
        {t('Add to my plan')}
      </Button>
    </div>

    {descFor(ex) && <div className="exdetail-note">{descFor(ex)}</div>}

    {instrFor(ex).length > 0 && (
      <div className="exdetail-steps-section">
        <h4 className="sec" style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '18px 0 10px' }}>
          <Icon name="sparkles" size={16} />
          <span>{t('How to')}</span>
          {getLang() !== 'en' && !instrTranslated(ex) && (
            <span className="dim" style={{ fontSize: 11, fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>
              · {t('instructions in English')}
            </span>
          )}
        </h4>
        <ol className="exdetail-steps-list steps-list">
          {instrFor(ex).map((s, i) => (
            <li key={i} className="exdetail-step-item">
              <span className="exdetail-step-badge">{isFa ? toPersianDigits(i + 1) : (i + 1)}</span>
              <span className="exdetail-step-text">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    )}

    {(best > 0 || last) && (
      <div className="exdetail-pr-card">
        <div className="exdetail-pr-card-header">
          <div className="exdetail-pr-trophy">
            <Icon name="trophy" size={15} />
          </div>
          <div className="exdetail-pr-title">
            <span>{isFa ? 'رکورد و عملکرد اخیر' : 'Records & Performance'}</span>
          </div>
          {best > 0 && (
            <div className="exdetail-pr-val">
              <span className="exdetail-pr-num">{fmtNum(best)}</span>
              <span className="exdetail-pr-unit">{st.unit}</span>
            </div>
          )}
        </div>
        {last && (
          <div className="exdetail-pr-last">
            <div className="exdetail-pr-last-date">
              <Icon name="clock" size={12} />
              <span>{t('last')} {fmtDate(last.d)}</span>
            </div>
            <div className="exdetail-pr-last-sets">
              {last.sets.map(s => setLabel(ex.id, s, last.target, speedUnitOf(st))).join(' · ')}
            </div>
          </div>
        )}
      </div>
    )}

    {isCustomEx(ex) && (
      <div className="exdetail-custom-actions">
        <Button icon="pencil" style={{ flex: 1 }} onClick={() => { close(); customExSheet(ex) }}>{t('Edit')}</Button>
        <Button variant="danger" icon="trash" style={{ flex: 1 }} onClick={() => deleteCustomEx(ex, close)}>{t('Delete')}</Button>
      </div>
    )}

    {/* Exact muscle targeting section matching anatomical breakdown */}
    {(primaryMuscles.length > 0 || secondaryMuscles.length > 0) && (
      <div className="ex-muscle-section">
        <div className="ex-muscle-header">
          <Icon name="figureStrength" size={17} />
          <h4 className="sec" style={{ margin: 0 }}>{t('Muscles')}</h4>
        </div>
        <div className="ex-bodymap-wrap">
          <BodyMap
            load={muscleLoad}
            thresholds={[{ at: 1, level: 2 }, { at: 10, level: 4 }]}
            body={figureOf(st)}
            className="ex-bodymap"
          />
        </div>
        <div className="ex-muscle-breakdown">
          {primaryMuscles.length > 0 && (
            <div className="ex-muscle-group primary">
              <div className="ex-muscle-heading">
                <span className="ex-muscle-dot primary" />
                <span className="ex-muscle-title">{t('Primary target')}</span>
              </div>
              <div className="ex-muscle-chips">
                {primaryMuscles.map((m, i) => {
                  const slug = canonicalMuscle(m)
                  const name = t(MUSCLE_NAME[slug] || MUSCLE_NAME[m] || m)
                  const rawEn = MUSCLE_NAME[slug] || m
                  return (
                    <div key={i} className="ex-muscle-chip primary">
                      <span className="ex-muscle-name">{name}</span>
                      {getLang() === 'fa' && rawEn && rawEn.toLowerCase() !== name.toLowerCase() && (
                        <span className="ex-muscle-en" dir="ltr">{rawEn}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          {secondaryMuscles.length > 0 && (
            <div className="ex-muscle-group secondary">
              <div className="ex-muscle-heading">
                <span className="ex-muscle-dot secondary" />
                <span className="ex-muscle-title">{t('Also trains')}</span>
              </div>
              <div className="ex-muscle-chips">
                {secondaryMuscles.map((m, i) => {
                  const slug = canonicalMuscle(m)
                  const name = t(MUSCLE_NAME[slug] || MUSCLE_NAME[m] || m)
                  const rawEn = MUSCLE_NAME[slug] || m
                  return (
                    <div key={i} className="ex-muscle-chip secondary">
                      <span className="ex-muscle-name">{name}</span>
                      {getLang() === 'fa' && rawEn && rawEn.toLowerCase() !== name.toLowerCase() && (
                        <span className="ex-muscle-en" dir="ltr">{rawEn}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    )}

    {/* Parameters: Tempo & Rest */}
    {(ex.tempo || ex.rest) && (
      <div className="exdetail-params-grid">
        {ex.tempo && (
          <div className="exdetail-param-tile">
            <div className="exdetail-param-icon tempo">
              <Icon name="speedometer" size={16} />
            </div>
            <div className="exdetail-param-body">
              <div className="exdetail-param-label">{isFa ? 'ریتم و تمپو (Tempo)' : 'Tempo'}</div>
              <div className="exdetail-param-value" dir="ltr">{ex.tempo}</div>
            </div>
          </div>
        )}
        {ex.rest && (
          <div className="exdetail-param-tile">
            <div className="exdetail-param-icon rest">
              <Icon name="hourglass" size={16} />
            </div>
            <div className="exdetail-param-body">
              <div className="exdetail-param-label">{isFa ? 'زمان استراحت پیشنهادی' : 'Default Rest'}</div>
              <div className="exdetail-param-value">
                {isFa ? `${toPersianDigits(ex.rest)} ثانیه` : `${ex.rest}s`}
              </div>
            </div>
          </div>
        )}
      </div>
    )}

    {/* Coaching cues */}
    {(() => {
      const cuesList = Array.isArray(ex.cues) ? ex.cues : (isFa ? ex.cues?.fa : (ex.cues?.en || ex.cues?.fa)) || []
      return cuesList.length > 0 && (
        <div className="exdetail-cues-section">
          <h4 className="sec" style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '14px 0 8px' }}>
            <Icon name="sparkles" size={15} style={{ color: 'var(--green, #10b981)' }} />
            <span>{isFa ? 'نکات کلیدی اجرا (Form Cues)' : 'Form Cues'}</span>
          </h4>
          <div className="exdetail-cues-list">
            {cuesList.map((cue, i) => (
              <div key={i} className="exdetail-cue-card good">
                <span className="exdetail-cue-icon good">
                  <Icon name="check" size={12} />
                </span>
                <span className="exdetail-cue-text">{cue}</span>
              </div>
            ))}
          </div>
        </div>
      )
    })()}

    {/* Common mistakes */}
    {(() => {
      const mistakesList = Array.isArray(ex.mistakes) ? ex.mistakes : (isFa ? ex.mistakes?.fa : (ex.mistakes?.en || ex.mistakes?.fa)) || []
      return mistakesList.length > 0 && (
        <div className="exdetail-cues-section">
          <h4 className="sec" style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '14px 0 8px' }}>
            <Icon name="alert" size={15} style={{ color: 'var(--red, #ef4444)' }} />
            <span>{isFa ? 'اشتباهات رایج (Common Mistakes)' : 'Common Mistakes'}</span>
          </h4>
          <div className="exdetail-cues-list">
            {mistakesList.map((mis, i) => (
              <div key={i} className="exdetail-cue-card warn">
                <span className="exdetail-cue-icon warn">
                  <Icon name="xmark" size={12} />
                </span>
                <span className="exdetail-cue-text">{mis}</span>
              </div>
            ))}
          </div>
        </div>
      )
    })()}

    {/* Source / Guide Reference URL */}
    {ex.url && (
      <div style={{ margin: '14px 0 8px' }}>
        <a
          href={ex.url}
          target="_blank"
          rel="noopener noreferrer"
          className="exdetail-ref-link"
        >
          <Icon name="link" size={14} />
          <span>{isFa ? 'مشاهده ویدیوی مرجع و راهنما' : 'View Reference Guide'}</span>
          <Icon name="external" size={12} />
        </a>
      </div>
    )}

    <ExerciseToolsSection
      ex={ex}
      showPlateLoading={showPlateLoading}
      showDumbbellLoad={showDumbbellLoad}
      showOneRM={showOneRM}
    />

    <button
      type="button"
      className="exdetail-settings-btn exdetail-card-btn"
      onClick={() => exerciseSettingsSheet(ex)}
    >
      <div className="exdetail-card-top">
        <span className="exdetail-card-ico" aria-hidden="true">
          <Icon name="slider" size={18} />
        </span>
        <span className="exdetail-card-title">
          {isFa ? 'تنظیمات این حرکت' : 'Settings for this exercise'}
        </span>
        <span className="exdetail-card-chev" aria-hidden="true">
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} />
        </span>
      </div>
      <div className="exdetail-card-tiles">
        {settingsTiles.map((tile, idx) => (
          <div key={idx} className="exdetail-card-tile">
            <span className="exdetail-card-tile-label">{tile.label}</span>
            <b className="exdetail-card-tile-val"><bdi>{tile.value}</bdi></b>
          </div>
        ))}
      </div>
    </button>

    {/* Inline Exercise History Section right above Similar Exercises */}
    <ExerciseDetailHistory
      ex={ex}
      onAddToRoutine={() => addToRoutineSheet(ex)}
    />

    {/* Similar Exercises Cards Section */}
    {similarExs.length > 0 && (
      <div className="ex-similar-section">
        <h4 className="sec">{t('Similar exercises')}</h4>
        <div className="similar-cards-grid">
          {similarExs.map(item => (
            <div key={item.id} className="similar-card" {...tappable(() => { close(); exerciseDetailSheet(item) })}>
              <div className="similar-card-thumb">
                <Thumb ex={item} />
              </div>
              <div className="similar-card-info">
                <div className={`similar-card-name ${exerciseNameClass(item)}`}>{exerciseNameFor(item)}</div>
                <div className="similar-card-sub">{t(MUSCLE_NAME[item.tg] || item.tg || item.bp)} · {t(item.eq)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}

    {/* The catalogue is community-edited (catalogue/README.md): a wrong muscle, a clumsy step or a
        missing translation is one tap from an issue that already names the exercise. */}
    {!isCustomEx(ex) && !ex.missing && <a className="small dim exfix-link" target="_blank" rel="noopener"
      href={'https://github.com/DuarteSantos8/openGym/issues/new?template=exercise.yml&exercise=' + encodeURIComponent(ex.id + ', ' + ex.n)}>
      <Icon name="pencil" /> {t('Suggest a fix for this exercise')}</a>}
    </div>
  </div>
}

export const exerciseDetailSheet = (ex, routineSpecs) =>
  ui().openSheet(close => <ExerciseDetail ex={ex} close={close} routineSpecs={routineSpecs} />, { cls: 'exdetail-sheet-full' })

export function ExerciseHistory({ exId }) {
  const st = useStore(s => s.S)
  const ex = exOr(exId)
  const h = useMemo(() => exerciseHistory(st, exId), [st.workouts, exId])
  const [curve, setCurve] = useState('top')
  const isFa = baseLang(getLang()) === 'fa'
  const onE1 = curve === 'e1rm' && h.e1rmPoints.length > 0
  const unit = h.metric === 'weight' ? st.unit : h.metric === 'reps' ? t('reps') : h.metric === 'sec' ? 's' : t('min')
  const e1Best = useMemo(() => Math.max(0, ...h.e1rmPoints.map(p => p.y)), [h])
  if (!h.total) return <>
    <h3 className={exerciseNameClass(ex)}>{exerciseNameFor(ex)}</h3>
    <div className="empty"><div className="ico"><Icon name="history" /></div>{t('No sessions logged yet')}</div>
  </>
  return <>
    <h3 className={exerciseNameClass(ex)} style={{ marginBottom: 2 }}>{exerciseNameFor(ex)}</h3>
    <div className="muted small" style={{ marginBottom: 10 }}>{t('Exercise history')} · {tn('{0} session', '{0} sessions', h.total)}</div>
    {/* Only reps work with a load produces an estimate, so the toggle is absent for the rest. */}
    {h.e1rmPoints.length > 0 && h.metric === 'weight' && <Segmented className="seg-range" value={curve} onChange={setCurve}
      options={[{ value: 'top', label: t('Top set') }, { value: 'e1rm', label: t('Est. 1RM') }]} />}
    <div className="chart" style={{ marginTop: 8 }}>
      <LineChart points={onE1 ? h.e1rmPoints : h.points} h={140} unit={onE1 ? st.unit : unit} color="var(--blue)" />
    </div>
    <div className="small row" style={{ margin: '6px 0 4px', gap: 5 }}>
      <Icon name="trophy" style={{ fontSize: 14, color: 'var(--yellow)' }} />
      {t('Best:')} <b className="accent">{fmtNum(onE1 ? e1Best : h.best)} {onE1 ? st.unit : unit}</b>
    </div>
    <h4 className="sec">{h.sessions.length < h.total ? t('Last {0} sessions', h.sessions.length) : t('Sessions')}</h4>
    <div className="list exhist-list">
      {h.sessions.map(s => {
        const formatVal = v => (isFa ? toPersianDigits(v) : v)
        return (
          <div key={s.id} className={'item exhist-card' + (s.pr ? ' is-pr' : '')}>
            <div className="exhist-head">
              <div className="tt exhist-date">
                <span>{fmtDate(s.d, true)}</span>
                {s.pr && <span className="pr"><Icon name="trophy" />PR</span>}
              </div>
              {s.value != null && s.value > 0 && (
                <b className="exhist-hero-val">{fmtNum(s.value)} <span className="exhist-hero-unit">{unit}</span></b>
              )}
            </div>

            <div className="ss exhist-sets-row">
              {s.sets.map((x, idx) => (
                <span key={idx} className="exhist-set-item">
                  {idx > 0 && <span className="exhist-set-sep" aria-hidden="true">{'  ·  '}</span>}
                  <span className="exhist-set-chip">{formatVal(setLabel(exId, x, s.target, speedUnitOf(st)))}</span>
                </span>
              ))}
            </div>

            {(s.volume > 0 || s.e1rm != null) && (
              <div className="exhist-stats">
                {s.volume > 0 && (
                  <span className="exhist-stat-pill">
                    <Icon name="layers" aria-hidden="true" />
                    <span>{t('Volume')} {fmtVol(s.volume, st.unit)}</span>
                  </span>
                )}
                {s.e1rm != null && (
                  <span className="exhist-stat-pill is-e1rm">
                    <Icon name="bolt" aria-hidden="true" />
                    <span>{t('Est. 1RM')} {fmtNum(s.e1rm)} {st.unit}</span>
                  </span>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  </>
}

export const exerciseHistorySheet = exId => ui().openSheet(close => <ExerciseHistory exId={exId} close={close} />)

export function AddToRoutine({ ex, close }) {
  const st = useStore(s => s.S)
  const pick = rid => {
    close()
    const isNew = rid === '_new'
    exConfigSheet(ex, null, cfg => {
      update(s => {
        let r = isNew ? { id: uid(), name: t('New routine'), emoji: DEFAULT_GLYPH, ex: [] } : s.routines.find(x => x.id === rid)
        if (isNew) s.routines.push(r)
        if (r) r.ex.push({ id: ex.id, ...cfg })
      })
      const r = isNew ? S().routines[S().routines.length - 1] : st.routines.find(x => x.id === rid)
      toast(t('“{0}” added to {1}', exerciseNameText(ex), r ? r.name : t('routine')))
      if (isNew && r) nav('/plan/r/' + r.id)
    }, null, isNew ? null : st.routines.find(x => x.id === rid))
  }
  return <>
    <h3 className={exerciseNameClass(ex)}>{t('Add “{0}”', exerciseNameFor(ex))}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Pick a routine. Sets, reps and weight come next.')}</div>
    <div className="list">
      {st.routines.map(r => <div key={r.id} className="item" {...tappable(() => pick(r.id))}>
        <span className="lrow-i"><Icon name={glyphOf(r.emoji)} /></span>
        <div className="grow"><div className="tt">{r.name}</div><div className="ss">{exCount(r.ex.length)}</div></div>
        {r.ex.some(e => e.id === ex.id) && <span className="tag">{t('already in')}</span>}<Icon name="plus" className="chev" />
      </div>)}
      <div className="item" {...tappable(() => pick('_new'))}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="plusCircle" /></span>
        <div className="grow"><div className="tt">{t('New routine')}</div><div className="ss">{t('Create one and start with this exercise')}</div></div><Icon name="plus" className="chev" /></div>
    </div>
  </>
}

export const addToRoutineSheet = ex => ui().openSheet(close => <AddToRoutine ex={ex} close={close} />)
