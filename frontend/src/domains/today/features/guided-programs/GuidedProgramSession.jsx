import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { ActiveWorkoutHud, WorkoutSessionClock } from '@domains/workout/index.js'
import { toPersianDigits as digits } from '@shared/lib/i18n/persian-date.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { Media, Thumb } from '@domains/media/index.js'
import { buildGuidedTimeline } from './lower-back-routine.js'
import '@views/today/guided-session.css'

const clock = seconds => digits(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`)

const ENGLISH_EXERCISE_TITLES = {
  'pelvic-tilt': 'Gentle Supine Pelvic Rotation',
  'cat-cow': 'Cat-Cow',
}

export default function GuidedProgramSession({ program, collectionId, onExit }) {
  const timeline = useMemo(() => buildGuidedTimeline(program), [program])
  const saved = useStore.getState().S.guidedProgress?.[`${collectionId}:${program.id}`]

  const [position, setPosition] = useState(() => {
    const pos = saved?.position || 0
    return pos >= 0 && pos <= timeline.length ? pos : 0
  })
  const [remaining, setRemaining] = useState(() => saved?.remaining ?? timeline[0]?.seconds ?? 0)
  const [stepDuration, setStepDuration] = useState(() => {
    const base = timeline[saved?.position || 0]?.seconds || 0
    return Math.max(base, saved?.remaining ?? base)
  })
  const [paused, setPaused] = useState(() => Boolean(saved))
  const [skipped, setSkipped] = useState(() => saved?.skipped || 0)
  const [elapsedSeconds, setElapsedSeconds] = useState(() => saved?.elapsedSeconds || 0)
  const [endedEarly, setEndedEarly] = useState(() => Boolean(saved?.endedEarly))
  const [endPosition, setEndPosition] = useState(() => saved?.endedEarly ? saved.position : null)
  const [completedMovements, setCompletedMovements] = useState(() => new Set(saved?.completedMovements || []))
  const [headerCompact, setHeaderCompact] = useState(false)
  const headerRef = useRef(null)
  const mediaRef = useRef(null)

  useEffect(() => {
    if (!headerCompact) return undefined
    // Let the HUD folding animation finish before correcting any covered media.
    const timer = window.setTimeout(() => {
      const header = headerRef.current?.getBoundingClientRect()
      const media = mediaRef.current?.getBoundingClientRect()
      if (!header || !media || media.bottom <= header.bottom) return
      const overlap = media.top - header.bottom
      if (overlap < 0) window.scrollBy({ top: overlap, behavior: 'auto' })
    }, 240)
    return () => window.clearTimeout(timer)
  }, [headerCompact])

  const step = timeline[position]
  const finished = !step
  const finishedAt = useRef(saved?.finishedAt || null)
  if (finished && !finishedAt.current) finishedAt.current = Date.now()
  const roundCount = Math.max(1, program.rounds || 1)
  const totalExerciseSteps = useMemo(
    () => timeline.filter(item => item.kind === 'exercise').length,
    [timeline],
  )

  const discarded = useRef(false)
  const snapshot = useRef(null)
  snapshot.current = {
    position: endedEarly ? endPosition : position,
    remaining,
    skipped,
    elapsedSeconds,
    endedEarly,
    finishedAt: finishedAt.current,
    completedMovements: [...completedMovements],
    finished,
    updatedAt: Date.now(),
  }

  useEffect(() => {
    const save = () => {
      if (discarded.current) return
      useStore.getState().update(s => {
      s.guidedProgress = { ...(s.guidedProgress || {}), [`${collectionId}:${program.id}`]: snapshot.current }
      }, 'now')
    }
    const onPageHide = () => save()
    window.addEventListener('pagehide', onPageHide)
    return () => { window.removeEventListener('pagehide', onPageHide); save() }
  }, [collectionId, program.id])

  useEffect(() => {
    useStore.getState().update(s => {
      s.guidedProgress = { ...(s.guidedProgress || {}), [`${collectionId}:${program.id}`]: snapshot.current }
    }, 'now')
  }, [position, paused, finished, collectionId, program.id])

  useEffect(() => {
    const onVisibility = () => { if (document.hidden) setPaused(true) }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    if (paused || finished) return undefined
    const timer = window.setInterval(() => {
      setRemaining(value => Math.max(0, value - 1))
      setElapsedSeconds(value => value + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [paused, finished, position])

  useEffect(() => {
    if (remaining > 0 || finished) return
    if (step.kind === 'exercise') {
      setCompletedMovements(current => new Set(current).add(position))
    }
    const nextPos = position + 1
    const nextSec = timeline[nextPos]?.seconds || 0
    setPosition(nextPos)
    setRemaining(nextSec)
    setStepDuration(nextSec)
  }, [remaining, finished, position, step, timeline])

  const jumpTo = nextPos => {
    const clamped = Math.max(0, Math.min(timeline.length, nextPos))
    const nextSec = timeline[clamped]?.seconds || 0
    setPosition(clamped)
    setRemaining(nextSec)
    setStepDuration(nextSec)
  }

  const goNextExercise = () => {
    const nextPosition = timeline.findIndex((item, index) => index > position && item.kind === 'exercise')
    if (nextPosition < 0) return
    if (step?.kind === 'exercise') setSkipped(value => value + 1)
    jumpTo(nextPosition)
  }

  const completeCurrentExercise = () => {
    if (!step || isRest) return
    setCompletedMovements(current => new Set(current).add(position))
    jumpTo(position + 1)
  }

  const confirmFinishEarly = () => useUI.getState().openSheet(close => (
    <div className="gs-finish-confirm" dir="rtl">
      <span className="gs-finish-confirm-icon"><Icon name="checkCircle" size={24} /></span>
      <h3>پایان زودهنگام تمرین؟</h3>
      <p>تا اینجا {digits(completedMovements.size)} از {digits(totalExerciseSteps)} حرکت را کامل کرده‌ای. با پایان تمرین، حرکات باقی‌مانده انجام‌نشده ثبت می‌شوند.</p>
      <button type="button" className="gs-btn gs-btn-primary" onClick={close}>ادامه تمرین</button>
      <button type="button" className="gs-btn gs-btn-outline" onClick={() => { close(); setEndPosition(position); setEndedEarly(true); jumpTo(timeline.length) }}>پایان تمرین</button>
    </div>
  ))

  const extendTime = (extra = 15) => {
    if (finished) return
    setRemaining(value => value + extra)
    setStepDuration(value => Math.max(value, remaining) + extra)
  }

  const restartCurrentStep = () => {
    if (!step) return
    setRemaining(step.seconds)
    setStepDuration(step.seconds)
  }

  const isRest = step?.kind === 'rest'
  const nextExerciseStep = timeline.slice(position + 1).find(item => item.kind === 'exercise')
  const safeDuration = Math.max(1, stepDuration || step?.seconds || 1)
  const stepProgress = step ? Math.min(1, Math.max(0, (safeDuration - remaining) / safeDuration)) : 1

  const remainingTotalSeconds = useMemo(() => {
    if (finished) return 0
    const tail = timeline.slice(position + 1).reduce((sum, item) => sum + item.seconds, 0)
    return remaining + tail
  }, [finished, timeline, position, remaining])

  // The workout HUD works with individual entries; represent each timed exercise
  // as an entry so repeated rounds stay in their real chronological order.
  const exercisePositions = timeline.reduce((positions, item, index) => {
    if (item.kind === 'exercise') positions.push(index)
    return positions
  }, [])
  const currentEntry = finished ? exercisePositions.length - 1 : Math.max(0, exercisePositions.findLastIndex(index => index <= position))
  const hudWorkout = {
    name: program.title,
    entries: exercisePositions.map(index => ({ sets: [{ done: completedMovements.has(index) }] })),
  }
  const pickHudEntry = index => {
    if (exercisePositions[index] !== undefined) jumpTo(exercisePositions[index])
  }
  const openExercisePicker = () => useUI.getState().openSheet(close => (
    <div className="gs-hud-sheet" dir="rtl">
      <h3>انتخاب حرکت</h3>
      <div className="gs-hud-sheet-list">
        {exercisePositions.map((timelineIndex, index) => {
          const item = timeline[timelineIndex]
          return <button type="button" key={timelineIndex} aria-current={index === currentEntry ? 'step' : undefined}
            onClick={() => { close(); pickHudEntry(index) }}>
            <span>{item.exercise.title}</span>
            <small>دور {digits(item.round)} · حرکت {digits(item.exerciseIndex + 1)}</small>
          </button>
        })}
      </div>
    </div>
  ))
  const confirmDiscard = () => useUI.getState().openSheet(close => (
    <div className="gs-finish-confirm" dir="rtl">
      <span className="gs-finish-confirm-icon gs-finish-confirm-icon--danger"><Icon name="trash" size={24} /></span>
      <h3>انصراف از تمرین؟</h3>
      <p>پیشرفت این جلسه پاک می‌شود و در صورت شروع دوباره، تمرین از ابتدا خواهد بود.</p>
      <button type="button" className="gs-btn gs-btn-primary" onClick={close}>ادامه تمرین</button>
      <button type="button" className="gs-btn gs-btn-outline gs-discard-confirm" onClick={() => {
        discarded.current = true
        useStore.getState().update(s => {
          if (s.guidedProgress) delete s.guidedProgress[`${collectionId}:${program.id}`]
          if (s.trackedProgram?.type === 'guided' && s.trackedProgram.collectionId === collectionId && s.trackedProgram.programId === program.id) s.trackedProgram = null
        }, 'now')
        close()
        onExit()
      }}>انصراف از تمرین</button>
    </div>
  ))
  const openHudMenu = () => useUI.getState().openSheet(close => (
    <div className="gs-session-menu" dir="rtl">
      <div className="gs-session-menu-heading">
        <CardIcon name="stretch" tone="mint" size="md" aria-hidden="true" />
        <div><strong>این تمرین</strong><small>{program.title}</small></div>
      </div>
      <h3>مدیریت جلسه</h3>
      <div className="gs-session-menu-group">
        <button type="button" onClick={() => { close(); setPaused(value => !value) }}>
          <span className="gs-session-menu-icon"><Icon name={paused ? 'play' : 'pause'} size={18} /></span>
          <span>{paused ? 'ادامه تمرین' : 'توقف موقت'}</span>
        </button>
        <button type="button" onClick={() => { close(); openExercisePicker() }}>
          <span className="gs-session-menu-icon"><Icon name="list" size={18} /></span>
          <span>انتخاب حرکت</span>
        </button>
        <button type="button" onClick={() => { close(); restartCurrentStep() }}>
          <span className="gs-session-menu-icon"><Icon name="reset" size={18} /></span>
          <span>شروع دوباره این مرحله</span>
        </button>
      </div>
      <button type="button" className="gs-session-menu-discard" onClick={() => { close(); confirmDiscard() }}>
        <span className="gs-session-menu-icon"><Icon name="trash" size={18} /></span>
        <span>انصراف از تمرین</span>
      </button>
    </div>
  ))
  const hudNavigation = !finished && (
    <div className="workout-exercise-nav">
      <button type="button" className="workout-nav-step" onClick={() => pickHudEntry(currentEntry - 1)} disabled={currentEntry === 0} aria-label="حرکت قبلی">
        <Icon name="chevronRight" /><span>قبلی</span>
      </button>
      <button type="button" className="workout-exercise-picker gs-hud-picker" onClick={openExercisePicker} aria-haspopup="dialog" aria-label="انتخاب حرکت">
        <span><small>حرکت {digits(step.exerciseIndex + 1)} از {digits(program.exercises.length)} · دور {digits(step.round)} از {digits(roundCount)}</small>
          <strong>{isRest ? 'استراحت' : step.exercise.title}</strong></span>
        <Icon name="chevronDown" />
      </button>
      <button type="button" className="workout-nav-step" onClick={() => pickHudEntry(currentEntry + 1)} disabled={currentEntry >= exercisePositions.length - 1} aria-label="حرکت بعدی">
        <Icon name="chevronLeft" /><span>بعدی</span>
      </button>
    </div>
  )

  const activeCatalogEx = step ? EXIDX[step.exercise.exerciseId] : null
  const nextCatalogEx = nextExerciseStep ? EXIDX[nextExerciseStep.exercise.exerciseId] : null

  return (
    <main className="narrow guided-session" dir="rtl" data-kind={finished ? 'done' : step.kind}>
      {!finished && <div ref={headerRef} className="gs-header-wrap active-workout">
        <ActiveWorkoutHud
          A={hudWorkout}
          editing={false}
          cur={currentEntry}
          listMode={false}
          chipRow={hudNavigation}
          onExit={onExit}
          exitLabel="بازگشت"
          onOpenMenu={openHudMenu}
          onPickEntry={pickHudEntry}
          onCompactChange={setHeaderCompact}
        />
      </div>}

      {finished ? (
        <section className="gs-done" role="status">
          <div className={`gs-done-illustration${endedEarly ? ' is-early' : ''}`} aria-hidden="true">
            <span className="gs-done-orbit gs-done-orbit-outer" />
            <span className="gs-done-orbit gs-done-orbit-inner" />
            <span className="gs-done-spark gs-done-spark-one">✦</span>
            <span className="gs-done-spark gs-done-spark-two">✦</span>
            <span className="gs-done-spark gs-done-spark-three">✧</span>
            <span className="gs-done-medal">
              <svg viewBox="0 0 64 64" fill="none">
                {endedEarly
                  ? <path d="M22 32h20" />
                  : <path d="m18 32 9 9 19-20" />}
              </svg>
            </span>
          </div>
          <span className="gs-done-eyebrow">{endedEarly ? 'جلسه ثبت شد' : 'یک قدم برای حال بهتر'}</span>
          <h1>{endedEarly ? 'تمرین زودتر پایان یافت' : 'جلسه به پایان رسید'}</h1>
          <p>
            {endedEarly
              ? 'تمرین را زودتر به پایان رساندی؛ حرکات باقی‌مانده انجام‌نشده ماندند.'
              : skipped
              ? `${digits(skipped)} بخش حرکتی را رد کردی. با توجه به راحتی بدنت پیش برو.`
              : 'حرکات امروز را با آرامش انجام دادی. چند نفس عمیق بکش و بدنت را رها کن.'}
          </p>
          <div className="gs-done-stats">
            <div>
              <strong>{digits(completedMovements.size)} <small>/ {digits(totalExerciseSteps)}</small></strong>
              <span>بخش تکمیل‌شده</span>
            </div>
            <div>
              <strong>{digits(skipped)}</strong>
              <span>حرکت ردشده</span>
            </div>
            <div>
              <strong dir="ltr">{clock(elapsedSeconds)}</strong>
              <span>مدت تمرین</span>
            </div>
          </div>
          {collectionId === 'pain-relief' && (
            <div className="gs-followup">
              <div className="gs-followup-head">
                <CardIcon name="calendar" tone="blue" size="md" aria-hidden="true" />
                <div><h2>برای ادامه مسیر</h2><p>اگر علائمت بدتر نشد، ۳ نوبت پیشنهادی در هفته پیش رو</p></div>
              </div>
              <div className="gs-followup-days">
                {[2, 4, 6].map((offset, index) => {
                  const date = new Date(finishedAt.current)
                  date.setDate(date.getDate() + offset)
                  const label = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
                  return <div key={offset}><span>جلسه {digits(index + 1)}</span><strong>{label}</strong></div>
                })}
              </div>
              <p className="gs-followup-note">این یک پیشنهاد منعطف است، نه برنامه درمانی. اگر درد یا علائم بیشتر شد، تمرین را متوقف کن و از متخصص کمک بگیر؛ زمان بهبود برای هر فرد متفاوت است.</p>
            </div>
          )}
          <button type="button" className="gs-btn gs-btn-primary" onClick={onExit}>
            بازگشت به برنامه
          </button>
        </section>
      ) : (
        <div className="gs-body">
          {/* Hero visual stage — large, clear GIF or calm rest breathing preview */}
          <section ref={mediaRef} className="gs-visual-stage" aria-label={isRest ? 'استراحت بین حرکات' : 'نمایش حرکت'}>
            {isRest ? (
              <div className="gs-rest-card">
                <div className="gs-rest-orb" aria-hidden="true">
                  <span className="gs-rest-orb-ring" />
                  <span className="gs-rest-orb-core"><Icon name="heart" size={34} /></span>
                </div>
                <div className="gs-rest-copy">
                  <span className="gs-rest-tag">استراحت و تنفس آرام</span>
                  <h1>نفس بگیر و رها کن</h1>
                  <p>شانه‌ها را رها کن، نفس عمیق بکش و برای حرکت بعدی آماده شو.</p>
                </div>
                {nextExerciseStep && (
                  <div className="gs-rest-upnext">
                    <span className="gs-rest-upnext-thumb">
                      <Thumb ex={nextCatalogEx} />
                    </span>
                    <div className="gs-rest-upnext-copy">
                      <span>حرکت بعدی</span>
                      <strong>{nextExerciseStep.exercise.title}</strong>
                    </div>
                    <span className="gs-rest-upnext-sec">{digits(nextExerciseStep.seconds)} ثانیه</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="gs-media-frame">
                <Media key={step.exercise.id} ex={activeCatalogEx} />
              </div>
            )}
          </section>

          {/* Current movement and round */}
          {!isRest && (
            <section className="gs-identity" aria-live="polite">
              <div className="gs-title-block">
                <h1 title={step.exercise.title}>{step.exercise.title}</h1>
                {(ENGLISH_EXERCISE_TITLES[step.exercise.id] || activeCatalogEx?.n) && (
                  <p className="gs-title-en" dir="ltr">{ENGLISH_EXERCISE_TITLES[step.exercise.id] || activeCatalogEx.n}</p>
                )}
              </div>
              {roundCount > 1 && (
                <span className="gs-set-pill is-current">دور {digits(step.round)}</span>
              )}
            </section>
          )}

          {/* Interactive inline timer & transport controls — accessible above the fold, NOT fixed */}
          <section className="gs-player-card" data-paused={paused || undefined} aria-label="کنترل زمان و حرکت">
            <div className="gs-player-heading">
              <CardIcon name="timer" tone={isRest ? 'mint' : 'blue'} size="md" aria-hidden="true" />
              <div><strong>{isRest ? 'زمان استراحت' : 'زمان این حرکت'}</strong><span>با ریتم خودت ادامه بده</span></div>
              <span className="gs-player-status"><span aria-hidden="true" />{paused ? 'متوقف' : 'در حال اجرا'}</span>
            </div>
            <div className="gs-timer-row">
              <button type="button" className="gs-ring-wrap" onClick={() => setPaused(value => !value)} aria-label={paused ? 'ادامه تمرین' : 'توقف تمرین'}>
                <progress
                  className="gs-progress-ring"
                  value={Math.round(stepProgress * 100)}
                  max={100}
                  style={{ '--value': Math.round(stepProgress * 100) }}
                  aria-label={isRest ? 'پیشرفت زمان استراحت' : 'پیشرفت زمان حرکت'}
                  aria-valuetext={`${clock(remaining)} باقی‌مانده`}
                />
                <div className="gs-ring-center" aria-hidden="false">
                  <span className="gs-ring-caption">
                    {paused ? 'تمرین متوقف' : isRest ? 'زمان استراحت' : 'زمان حرکت'}
                  </span>
                  <div className="guided-timer" role="timer" aria-label="زمان باقی‌مانده" dir="ltr">
                    {clock(remaining)}
                  </div>
                  <span className="gs-ring-action" aria-hidden="true"><Icon name={paused ? 'play' : 'pause'} size={14} /></span>
                </div>
              </button>

              <div className="gs-quick-adjust">
                <div className="gs-timer-hint"><strong>{paused ? 'آماده‌ای؟' : 'آرام و پیوسته'}</strong><span>{paused ? 'برای ادامه روی تایمر بزن' : 'برای مکث روی تایمر بزن'}</span></div>
                <button
                  type="button"
                  className="gs-chip-btn"
                  onClick={() => extendTime(15)}
                  aria-label="افزودن ۱۵ ثانیه"
                >
                  <Icon name="plus" size={18} />
                  <span>{digits(15)} ثانیه</span>
                </button>
                <button
                  type="button"
                  className="gs-chip-btn"
                  onClick={isRest ? () => jumpTo(position + 1) : restartCurrentStep}
                  aria-label={isRest ? (nextExerciseStep ? 'حرکت بعدی' : 'پایان تمرین') : 'شروع مجدد تایمر این بخش'}
                >
                  <Icon name={isRest ? 'chevronLeft' : 'reset'} size={18} />
                  <span>{isRest ? (nextExerciseStep ? 'حرکت بعدی' : 'پایان تمرین') : 'از اول'}</span>
                </button>
              </div>
            </div>

          </section>

          {/* Execution cue card */}
          {!isRest && (
            <section className="gs-cue-card" aria-label="نحوه اجرای حرکت">
              <div className="gs-cue-head">
                <span className="gs-cue-title">
                  <CardIcon name="lightbulb" tone="blue" size="sm" aria-hidden="true" />
                  نحوه اجرا
                </span>
                {step.exercise.dose && <span className="gs-dose-pill">{step.exercise.dose}</span>}
              </div>
              <p className="gs-cue-text">{step.exercise.cue}</p>
            </section>
          )}

          <div className="active-workout gs-control-wrap">
            <div className="workout-ctrl-card gs-control-card">
              <WorkoutSessionClock label="مدت زمان تمرین" value={clock(elapsedSeconds)} paused={paused} onToggle={() => setPaused(value => !value)} />
              <div className="workout-actions-grid gs-session-actions">
                <button type="button" className="btn-workout-action add" onClick={goNextExercise} disabled={!nextExerciseStep}>
                  <span>حرکت بعدی</span>
                </button>
                <button type="button" className="btn-workout-action rest" onClick={completeCurrentExercise} disabled={isRest}>
                  <span>انجام دادم</span>
                </button>
              </div>
          {/* Collapsible session details & footer — inspired by ActiveWorkoutControls */}
          <details className="workout-session-details">
            <summary>
              <span>جزئیات و راهنمای ایمنی جلسه</span>
              <Icon name="chevronDown" size={15} className="gs-details-chevron" />
            </summary>
            <div className="workout-session-details-body">
              <div className="gs-stats-strip">
                <div className="gs-stat-pill">
                  <span>تکمیل‌شده</span>
                  <strong>{digits(completedMovements.size)} / {digits(totalExerciseSteps)}</strong>
                </div>
                <div className="gs-stat-pill">
                  <span>رد شده</span>
                  <strong>{digits(skipped)}</strong>
                </div>
                <div className="gs-stat-pill">
                  <span>زمان باقی‌مانده</span>
                  <strong dir="ltr">{clock(remainingTotalSeconds)}</strong>
                </div>
              </div>
              <p className="gs-safety">
                <Icon name="shieldCheck" size={15} />
                <span>با افزایش درد، گزگز یا بروز علائم تازه، تمرین را فوراً متوقف کن و به بدنت فشار نیاور.</span>
              </p>
            </div>
          </details>
          <button type="button" className="btn-workout-finish early" onClick={confirmFinishEarly}>
            <span className="finish-content">
              <span className="finish-leading"><span className="finish-title">پایان زودهنگام تمرین</span></span>
              <span className="finish-progress-capsule">{digits(completedMovements.size)} از {digits(totalExerciseSteps)} حرکت</span>
            </span>
          </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
