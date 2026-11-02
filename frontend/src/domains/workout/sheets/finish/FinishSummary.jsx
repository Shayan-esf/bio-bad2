import { useMemo, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtDate, fmtNum, fmtVol, fmtDur } from '@shared/lib/i18n/format.js'
import { setsDone, workSetsDone } from '@domains/workout/lib/history/history.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import { WorkoutMediaSection } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'
import { ShareWorkoutImage } from '@domains/workout/sheets/detail-sheets.jsx'
import { ConfettiCanvas, WorkoutVisionSummaryCard } from './celebration.jsx'
import { LastAndNext, CardioDone } from './progression-cards.jsx'

const ui = () => useUI.getState()

export function FinishSummary({ w, prs, e1prs = [], close }) {
  const st = useStore(s => s.S)
  const update = useStore(s => s.update)
  const isFa = baseLang(getLang()) === 'fa'
  const durationStr = w.end && w.start && w.end > w.start ? fmtDur(w.end - w.start) : '—'
  const doneSets = setsDone(w)
  const workSets = workSetsDone(w)
  const warmupSets = Math.max(0, doneSets - workSets)
  const volStr = fmtVol(w.vol, st.unit)
  const prCount = (prs || []).length + (e1prs || []).length

  // Categorize workout context to adapt empty/zero states
  const hasCardioOnly = w.entries?.length > 0 && w.entries.every(e => EXIDX[e.id]?.cat === 'cardio' || EXIDX[e.id]?.subcat === 'cardio')
  const hasBodyweightOnly = w.entries?.length > 0 && !hasCardioOnly && w.entries.every(e => {
    const ex = EXIDX[e.id]
    return ex?.eq === 'bodyweight' || !e.sets?.some(s => s.w > 0)
  })
  const isMobility = w.name?.includes('موبیلیتی') || w.name?.includes('گرم کردن') || w.entries?.some(e => EXIDX[e.id]?.subcat === 'mobility' || EXIDX[e.id]?.subcat === 'stretch')

  // Top trained muscles from loadOfWorkouts
  const loadMap = useMemo(() => loadOfWorkouts([w]), [w])
  const topMuscles = useMemo(() => {
    return Object.entries(loadMap || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .filter(([, s]) => s > 0)
      .map(([slug]) => t(MUSCLE_NAME[slug] || slug))
  }, [loadMap])

  // Workout Quality / Feel Feedback
  const [feel, setFeel] = useState(w.feel || null)
  const selectFeel = (fId) => {
    const next = feel === fId ? null : fId
    setFeel(next)
    update(s => {
      const item = s.workouts.find(x => x.id === w.id || sameWorkout(x, w))
      if (item) item.feel = next
    })
    useStore.getState().autoBackupNow?.()
  }

  const FEEL_ITEMS = [
    { id: 'peak', label: isFa ? 'فراتر از انتظار' : 'Peak', icon: 'bolt', tone: 'emerald' },
    { id: 'good', label: isFa ? 'خوب و با تمرکز' : 'Focused', icon: 'check', tone: 'blue' },
    { id: 'normal', label: isFa ? 'معمولی و روتین' : 'Standard', icon: 'sparkles', tone: 'indigo' },
    { id: 'tough', label: isFa ? 'سنگین و پرفشار' : 'Heavy', icon: 'flame', tone: 'peach' },
  ]

  return (
    <div className="workout-finish-modal" role="dialog" aria-modal="true" aria-label={t('Workout complete!')}>
      {close && (
        <button
          type="button"
          className="finish-modal-close-btn"
          onClick={() => closeThenNav(close, '/home')}
          aria-label={t('Close')}
        >
          <Icon name="xmark" />
        </button>
      )}

      {/* BioPad Celebration Hero Header with Confetti */}
      <div className="finish-hero-section">
        <ConfettiCanvas />
        <div className={`finish-trophy-squircle ${prCount > 0 ? 'pr-burst' : ''}`}>
          <Icon name={prCount > 0 ? 'trophy' : (w.entries?.length ? 'dumbbell' : 'sparkles')} />
        </div>
        <div className="finish-hero-badge">
          {prCount > 0
            ? (isFa ? '🏆 جلسه رکوردشکن!' : '🏆 PR Breaker Session!')
            : w.vol > 3000
              ? (isFa ? '⚡ توان و بار فوق‌العاده' : '⚡ High Training Load')
              : doneSets > 0
                ? (isFa ? '✨ تمرین ثبت و ذخیره شد' : '✨ Session Saved')
                : (isFa ? 'جلسه به پایان رسید' : 'Workout Complete')}
        </div>
        <h2 className="finish-hero-title">{w.name || t('Workout complete!')}</h2>
        <div className="finish-hero-meta">
          <span className="finish-meta-chip">
            <Icon name="calendar" style={{ fontSize: 12, opacity: 0.7 }} />
            <span>{fmtDate(w.d, true)}</span>
          </span>
          {durationStr !== '—' && (
            <span className="finish-meta-chip">
              <Icon name="clock" style={{ fontSize: 12, opacity: 0.7 }} />
              <span>{isFa ? toPersianDigits(durationStr) : durationStr}</span>
            </span>
          )}
          {w.entries?.length > 0 && (
            <span className="finish-meta-chip">
              <Icon name="layers" style={{ fontSize: 12, opacity: 0.7 }} />
              <span>{isFa ? `${toPersianDigits(w.entries.length)} حرکت` : `${w.entries.length} exercises`}</span>
            </span>
          )}
        </div>
      </div>

      {/* 4-Metric Grid in BioPad Athletic Design (Gracefully handles all workout states) */}
      <div className="finish-metrics-grid">
        <div className="finish-metric-tile">
          <div className="finish-metric-top">
            <span className="card-icon-squircle mini blue finish-metric-squircle">
              <Icon name="clock" />
            </span>
            <span className="finish-metric-label">{t('Duration')}</span>
          </div>
          <div className="finish-metric-value">
            {isFa && durationStr !== '—' ? toPersianDigits(durationStr) : durationStr}
          </div>
          <div className="finish-metric-sub">
            {durationStr !== '—' ? (isFa ? 'زمان سپری‌شده' : 'Elapsed time') : (isFa ? 'ثبت مستقیم' : 'Direct log')}
          </div>
        </div>

        <div className="finish-metric-tile">
          <div className="finish-metric-top">
            <span className="card-icon-squircle mini mint finish-metric-squircle">
              <Icon name={hasCardioOnly ? 'figureRun' : hasBodyweightOnly ? 'person' : isMobility ? 'sparkles' : 'dumbbell'} />
            </span>
            <span className="finish-metric-label">
              {w.vol > 0 ? t('Volume') : hasCardioOnly ? t('Cardio') : hasBodyweightOnly ? (isFa ? 'نوع تمرین' : t('Type')) : isMobility ? (isFa ? 'نوع تمرین' : t('Type')) : t('Volume')}
            </span>
          </div>
          <div className="finish-metric-value">
            {w.vol > 0
              ? (isFa ? toPersianDigits(volStr) : volStr)
              : hasCardioOnly
                ? (isFa ? 'هوازی' : 'Cardio')
                : hasBodyweightOnly
                  ? (isFa ? 'وزن بدن' : 'Bodyweight')
                  : isMobility
                    ? (isFa ? 'موبیلیتی' : 'Mobility')
                    : '—'}
          </div>
          <div className="finish-metric-sub">
            {w.vol > 0
              ? (isFa ? 'مجموع بار وزنه‌ها' : 'Total lifted')
              : (isFa ? 'تمرکز بدون وزنه' : 'Body resistance')}
          </div>
        </div>

        <div className="finish-metric-tile">
          <div className="finish-metric-top">
            <span className="card-icon-squircle mini purple finish-metric-squircle">
              <Icon name="layers" />
            </span>
            <span className="finish-metric-label">{t('Sets')}</span>
          </div>
          <div className="finish-metric-value">
            {doneSets > 0
              ? (isFa ? `${toPersianDigits(doneSets)} ست` : `${doneSets} sets`)
              : (isFa ? '۰ ست' : '0 sets')}
          </div>
          <div className="finish-metric-sub">
            {doneSets > 0
              ? (isFa
                  ? `${toPersianDigits(workSets)} اصلی ${warmupSets > 0 ? `· ${toPersianDigits(warmupSets)} گرم‌کردن` : ''}`
                  : `${workSets} work ${warmupSets > 0 ? `· ${warmupSets} warm` : ''}`)
              : (isFa ? 'ستی ثبت نشد' : 'No logged sets')}
          </div>
        </div>

        <div className={`finish-metric-tile ${prCount > 0 ? 'pr-active' : ''}`}>
          <div className="finish-metric-top">
            <span className={`card-icon-squircle mini ${prCount > 0 ? 'orange' : 'lavender'} finish-metric-squircle`}>
              <Icon name={prCount > 0 ? 'trophy' : 'dumbbell'} />
            </span>
            <span className="finish-metric-label">
              {prCount > 0 ? t('PRs') : (isFa ? 'حرکات' : t('Exercises'))}
            </span>
          </div>
          <div className="finish-metric-value">
            {prCount > 0
              ? (isFa ? `${toPersianDigits(prCount)} رکورد` : `${prCount} PRs`)
              : (isFa ? `${toPersianDigits(w.entries?.length || 0)} حرکت` : `${w.entries?.length || 0} exercises`)}
          </div>
          <div className="finish-metric-sub">
            {prCount > 0
              ? (isFa ? 'بهترین رکوردهای جدید' : 'All-time best')
              : (isFa ? 'حرکات این جلسه' : 'Completed movements')}
          </div>
        </div>
      </div>

      {/* Workout Quality & Feel Selection Card */}
      <div className="finish-card finish-feel-card">
        <div className="finish-card-header">
          <span className="card-icon-squircle mini peach">
            <Icon name="bolt" />
          </span>
          <div className="finish-card-header-text">
            <div className="finish-card-title">{isFa ? 'کیفیت و احساس تمرین' : t('Workout Feel')}</div>
            <div className="finish-card-sub">
              {isFa ? 'بازخورد بدنی بعد از اتمام جلسه' : 'How was your intensity and energy today?'}
            </div>
          </div>
        </div>
        <div className="finish-feel-grid">
          {FEEL_ITEMS.map(item => {
            const active = feel === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`finish-feel-btn ${item.tone} ${active ? 'active' : ''}`}
                onClick={() => selectFeel(item.id)}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* AI Vision Technique & Biomechanics Summary Card */}
      <WorkoutVisionSummaryCard w={w} isFa={isFa} />

      {/* Personal Records Banner / List (if PRs exist) */}
      {(prs.length > 0 || e1prs.length > 0) && (
        <div className="finish-card finish-pr-card">
          <div className="finish-card-header">
            <span className="card-icon-squircle mini orange">
              <Icon name="trophy" />
            </span>
            <div className="finish-card-header-text">
              <div className="finish-card-title">{isFa ? 'رکوردهای شخصی جدید!' : t('New personal records!')}</div>
              <div className="finish-card-sub">
                {isFa ? `${toPersianDigits(prCount)} رکورد در این جلسه شکسته شد` : `${prCount} records achieved today`}
              </div>
            </div>
          </div>
          <div className="finish-pr-list">
            {prs.map(id => (
              <div key={id} className="finish-pr-row">
                <span className="finish-pr-badge">
                  <Icon name="trophy" style={{ fontSize: 11 }} />
                  <span>{t('New PR')}</span>
                </span>
                <span className={'tt ' + exerciseNameClass(EXIDX[id])} style={{ fontWeight: 700, fontSize: 14 }}>
                  {EXIDX[id] ? exerciseNameFor(EXIDX[id]) : id}
                </span>
              </div>
            ))}
            {e1prs.map(p => (
              <div key={p.id} className="finish-pr-row">
                <span className="finish-pr-badge e1rm">
                  <Icon name="chartLine" style={{ fontSize: 11 }} />
                  <span>{t('Best 1RM')}</span>
                </span>
                <span className={'tt ' + exerciseNameClass(EXIDX[p.id])} style={{ fontWeight: 700, fontSize: 14, flex: 1 }}>
                  {EXIDX[p.id] ? exerciseNameFor(EXIDX[p.id]) : p.id}
                </span>
                <span className="finish-pr-e1rm-val">
                  {isFa ? `${toPersianDigits(fmtNum(p.est))} ${st.unit}` : `${fmtNum(p.est)} ${st.unit}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Muscles Engaged / Trained Card with Highlighted Muscle Tags */}
      <div className="finish-card finish-muscles-card">
        <div className="finish-card-header">
          <span className="card-icon-squircle mini mint">
            <Icon name="activity" />
          </span>
          <div className="finish-card-header-text">
            <div className="finish-card-title">{t('What you just trained')}</div>
            <div className="finish-card-sub">
              {isFa ? 'توزیع فشار تمرینی روی عضلات بدن' : 'Muscle load and stimulation'}
            </div>
          </div>
        </div>
        <div className="finish-bodymap-box">
          <BodyMap load={loadMap} body={st.body} />
        </div>
        {topMuscles.length > 0 ? (
          <div className="finish-top-muscles-chips">
            <span className="finish-top-muscles-title">{isFa ? 'عضلات اصلی درگیر:' : 'Primary muscles:'}</span>
            <div className="finish-muscles-tags-row">
              {topMuscles.map(m => (
                <span key={m} className="finish-muscle-tag">{m}</span>
              ))}
            </div>
          </div>
        ) : (
          <div className="dim small text-center" style={{ textAlign: 'center', padding: '4px 0' }}>
            {isFa ? 'تحریک سبک بدون ثبت فشار مستقیم وزنه' : 'Light stimulation session'}
          </div>
        )}
      </div>

      {/* Exercises Summary List */}
      {w.entries && w.entries.length > 0 && (
        <div className="finish-card finish-exercises-summary-card">
          <div className="finish-card-header">
            <span className="card-icon-squircle mini blue">
              <Icon name="list" />
            </span>
            <div className="finish-card-header-text">
              <div className="finish-card-title">{isFa ? 'حرکات اجرا شده' : t('Exercises')}</div>
              <div className="finish-card-sub">
                {isFa ? `${toPersianDigits(w.entries.length)} حرکت در این برنامه` : `${w.entries.length} movements in this routine`}
              </div>
            </div>
          </div>
          <div className="finish-ex-list">
            {w.entries.map((entry, idx) => {
              const ex = EXIDX[entry.id]
              const dSets = (entry.sets || []).filter(s => s.done)
              const bestW = dSets.length ? Math.max(...dSets.map(s => s.w || 0)) : 0
              const totalReps = dSets.reduce((sum, s) => sum + (s.r || 0), 0)
              return (
                <div key={idx} className="finish-ex-item">
                  <div className="finish-ex-item-info">
                    <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                      <span className={'tt ' + exerciseNameClass(ex)} style={{ fontWeight: 700, fontSize: 13.5 }}>
                        {ex ? exerciseNameFor(ex) : entry.id}
                      </span>
                      {entry.replaced && (
                        <span className="finish-tag-badge replaced">
                          <Icon name="swap" style={{ fontSize: 9.5 }} />
                          <span>{isFa ? 'حرکت جایگزین' : t('Replaced')}</span>
                        </span>
                      )}
                      {entry.added && (
                        <span className="finish-tag-badge added">
                          <Icon name="plus" style={{ fontSize: 9.5 }} />
                          <span>{isFa ? 'حرکت اضافه' : t('Added')}</span>
                        </span>
                      )}
                    </div>
                    <span className="finish-ex-item-sub">
                      {dSets.length > 0 ? (
                        isFa
                          ? `${toPersianDigits(dSets.length)} ست ${bestW > 0 ? `· بیشترین: ${toPersianDigits(bestW)} ${st.unit}` : (totalReps > 0 ? `· مجموع ${toPersianDigits(totalReps)} تکرار` : '')}`
                          : `${dSets.length} sets ${bestW > 0 ? `· Top: ${bestW} ${st.unit}` : (totalReps > 0 ? `· ${totalReps} total reps` : '')}`
                      ) : (
                        isFa ? 'بدون ست ثبت‌شده' : 'No sets logged'
                      )}
                    </span>
                  </div>
                  {prs.includes(entry.id) && (
                    <span className="finish-pr-badge">
                      <Icon name="trophy" style={{ fontSize: 10 }} />
                      <span>{t('New PR')}</span>
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Progression Comparison */}
      <LastAndNext st={st} w={w} />

      {/* Cardio Summary */}
      <CardioDone st={st} w={w} />

      {/* Workout Media / Progress Photos */}
      <div className="finish-card finish-media-card">
        <WorkoutMediaSection w={w} hint />
      </div>

      {/* Celebratory CTA Action Buttons (Done + Share Image) */}
      <div className="finish-bottom-action">
        <div className="finish-actions-row">
          <Button
            variant="primary"
            icon="check"
            onClick={() => closeThenNav(close, '/home')}
            className="finish-hero-done-btn"
          >
            {t('Nice!')}
          </Button>
          <button
            type="button"
            className="btn tinted finish-share-btn"
            onClick={() => ui().openSheet(c2 => <ShareWorkoutImage w={w} nameOf={exerciseNameFor} close={c2} />)}
            title={isFa ? 'اشتراک‌گذاری خلاصه تمرین' : t('Share as image')}
          >
            <Icon name="share" />
            <span>{isFa ? 'اشتراک‌گذاری' : t('Share')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
