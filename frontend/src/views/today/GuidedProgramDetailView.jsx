import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import ExerciseDifficulty from '@shared/ui/ExerciseDifficulty.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits as digits } from '@shared/lib/i18n/persian-date.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { Media, Thumb } from '@domains/media/index.js'
import { getGuidedProgramCollection } from '@domains/today/features/guided-programs/guided-programs-data.js'
import { getProgramCover } from '@domains/today/features/guided-programs/program-covers.js'
import GuidedProgramSession from '@domains/today/features/guided-programs/GuidedProgramSession.jsx'
import { trackedProgramTitle, useProgramChangeConfirmation } from '@domains/today/features/ProgramChangeConfirmation.jsx'
import { buildGuidedTimeline } from '@domains/today/features/guided-programs/lower-back-routine.js'
import { buildRoutineSchedule } from '@domains/today/features/guided-programs/routine-schedule.js'
import './guided-program-detail.css'
import '../workout/ActiveWorkout.css'

function GuidedDetailHeader({ title, onBack, onShare }) {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 16)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <div className={`guided-detail-header${scrolled ? ' is-scrolled' : ''}`}>
      <PageHeader title={title} sticky={false} onBack={onBack} onShare={onShare} />
    </div>
  )
}

export default function GuidedProgramDetailView({ collectionId }) {
  const { programId } = useParams()
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const state = useStore(s => s.S)
  const update = useStore(s => s.update)
  const [search, setSearch] = useSearchParams()
  const [expanded, setExpanded] = useState(null)
  const { confirm, modal } = useProgramChangeConfirmation()

  const collection = getGuidedProgramCollection(collectionId)
  const program = collection.programs.find(item => item.id === programId)
  if (!program) return <Navigate to={collection.route} replace />

  const ready = program.exercises.length > 0
  const playing = search.get('play') === '1' && ready
  const progressKey = `${collectionId}:${program.id}`
  const savedProgress = state.guidedProgress?.[progressKey]
  const routineStart = state.guidedRoutineStarts?.[progressKey]
  const routineSchedule = collectionId === 'pain-relief' ? buildRoutineSchedule(routineStart || new Date()) : []
  const timeline = ready ? buildGuidedTimeline(program) : []
  const totalExerciseSteps = timeline.filter(item => item.kind === 'exercise').length
  const doneCount = savedProgress?.completedMovements?.length || 0
  const hasResume = Boolean(ready && savedProgress && !savedProgress.finished && (savedProgress.position > 0 || doneCount > 0))
  const isTrackedGuided = state.trackedProgram?.type === 'guided' && state.trackedProgram.collectionId === collectionId && state.trackedProgram.programId === program.id
  const canAbandon = Boolean(savedProgress || isTrackedGuided)
  const [confirmAbandon, setConfirmAbandon] = useState(false)
  const resumePct = totalExerciseSteps > 0 ? Math.min(100, Math.round((doneCount / totalExerciseSteps) * 100)) : 0

  const abandonProgram = () => {
    update(s => {
      if (s.guidedProgress) delete s.guidedProgress[progressKey]
      if (s.trackedProgram?.type === 'guided' && s.trackedProgram.collectionId === collectionId && s.trackedProgram.programId === program.id) {
        s.trackedProgram = null
      }
    }, 'now')
    setConfirmAbandon(false)
    toast('انصراف از تمرین ثبت شد')
    back()
  }

  const back = () => nav(collection.route)
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: program.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast('لینک برنامه کپی شد')
    } catch (error) {
      if (error?.name !== 'AbortError') toast('اشتراک‌گذاری انجام نشد')
    }
  }

  const start = async () => {
    if (state.active) { toast('ابتدا تمرین فعال را تمام یا متوقف کن.'); return }
    const current = state.trackedProgram
    if (current && (current.type !== 'guided' || current.collectionId !== collectionId || current.programId !== program.id) &&
      !await confirm({ currentTitle: trackedProgramTitle(state), nextTitle: program.title })) return
    if (state.guidedProgress?.[progressKey]?.finished &&
      !await confirm({ currentTitle: program.title, nextTitle: program.title, restart: true })) return
    update(s => {
      if (s.guidedProgress?.[progressKey]?.finished) {
        s.guidedProgress[progressKey] = {
          position: 0,
          remaining: buildGuidedTimeline(program)[0]?.seconds || 0,
          skipped: 0,
          completedMovements: [],
          finished: false,
          updatedAt: Date.now(),
        }
      }
      if (collectionId === 'pain-relief' && !s.guidedRoutineStarts?.[progressKey]) {
        s.guidedRoutineStarts = { ...(s.guidedRoutineStarts || {}), [progressKey]: Date.now() }
      }
      s.trackedProgram = { type: 'guided', collectionId, programId: program.id }
    }, 'now')
    setSearch({ play: '1' }, { replace: true })
  }

  if (playing && state.trackedProgram?.type === 'guided' && state.trackedProgram.programId === program.id) {
    return (
      <GuidedProgramSession
        key={program.id}
        program={program}
        collectionId={collectionId}
        onExit={() => setSearch({}, { replace: true })}
      />
    )
  }

  const rounds = program.rounds || 2

  return (
    <div className="narrow guided-detail" dir="rtl">
      {modal}
      <GuidedDetailHeader title={program.title} onBack={back} onShare={share} />

      <section className={`guided-hero${collectionId === 'pain-relief' ? ' guided-hero-pain' : ''}`} aria-labelledby="guided-title">
        <img className="guided-hero-cover" src={getProgramCover(program)} alt="" fetchPriority="high" />
        <div className="guided-hero-shade" />
        <div className="guided-hero-copy">
          <div className="guided-hero-tags">
            <span>{program.targetArea}</span>
            <span>{program.level}</span>
          </div>
          <h1 id="guided-title">{program.title}</h1>
          <div className="guided-hero-meta">
            {collectionId === 'pain-relief' && <span className="guided-hero-official">محتوای رسمی بیوپاد</span>}
            <div className="guided-hero-meta-items">
            <span><Icon name="clock" size={14} />{digits(program.minutes)} دقیقه</span>
            <span><Icon name="list" size={14} />{digits(ready ? program.exercises.length : program.exerciseCount)} حرکت</span>
            <span><Icon name="stretch" size={14} />{program.equipment}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="guided-content">
        {hasResume && (
          <div className="guided-resume-card">
            <div className="guided-resume-top">
              <div>
                <strong>تمرین ناتمام داری</strong>
                <span>{digits(doneCount)} از {digits(totalExerciseSteps)} بخش انجام شده ({digits(resumePct)}٪)</span>
              </div>
              <button type="button" className="guided-resume-btn" onClick={start}>
                ادامه
                <Icon name="chevronLeft" size={15} />
              </button>
            </div>
            <div className="guided-resume-track" aria-hidden="true">
              <span style={{ inlineSize: `${resumePct}%` }} />
            </div>
          </div>
        )}

        <p className="guided-description">{program.description}</p>

        {ready && (
          <>
            <div className="guided-format" aria-label="پیشنهاد اجرای تمرین">
              <div className="guided-format-tile">
                <CardIcon name="repeat" tone="indigo" size="md" aria-hidden="true" />
                <strong>{digits(rounds)} دور</strong>
                <span>ساختار روتین</span>
              </div>
              <div className="guided-format-tile">
                <CardIcon name="timer" tone="mint" size="md" aria-hidden="true" />
                <strong>{digits(program.restSeconds || 15)} ثانیه</strong>
                <span>استراحت بین حرکات</span>
              </div>
              <div className="guided-format-tile">
                <CardIcon name="pause" tone="amber" size="md" aria-hidden="true" />
                <strong>ملایم و تعاملی</strong>
                <span>قابل مکث در هر لحظه</span>
              </div>
            </div>

            {collectionId === 'pain-relief' ? (
              <section className="guided-routine-plan" aria-labelledby="guided-routine-title">
                <div className="guided-routine-head">
                  <CardIcon name="calendar" tone="blue" size="md" aria-hidden="true" />
                  <div><h2 id="guided-routine-title">برنامه پیشنهادی برای ساختن روتین</h2><p>{routineStart ? 'بر اساس روزی که این برنامه را شروع کردی' : 'اگر امروز شروع کنی، جلسه‌هایت این روزها هستند'}</p></div>
                </div>
                <div className="guided-routine-summary"><strong>{digits(4)} جلسه</strong><span>در طول {digits(8)} روز · هر جلسه {digits(program.minutes)} دقیقه</span></div>
                <ol className="guided-routine-days">
                  {routineSchedule.map(({ offset, index, label }) => (
                    <li key={offset} className={index === 0 ? 'is-first' : undefined}>
                      <span className="guided-routine-day-number">{digits(index + 1)}</span>
                      <span><strong>{index === 0 ? 'جلسه اول' : `جلسه ${digits(index + 1)}`}</strong><small>{label}</small></span>
                      {index === 0 && !routineStart && <em>امروز</em>}
                    </li>
                  ))}
                </ol>
                <p className="guided-routine-note">این یک پیشنهاد شروع است، نه وعده درمان. بین جلسه‌ها به بدنت فرصت استراحت بده؛ اگر درد بیشتر شد یا علائم جدید داشتی، تمرین را متوقف کن و با متخصص سلامت مشورت کن.</p>
              </section>
            ) : program.frequency && <p className="guided-frequency">{program.frequency}</p>}

            <div className="guided-section-heading">
              <h2>حرکات تمرین</h2>
              <span>برای دیدن آموزش روی هر حرکت ضربه بزن</span>
            </div>

            <ol className="guided-exercises">
              {program.exercises.map((exercise) => {
                const open = expanded === exercise.id
                const catalogueExercise = EXIDX[exercise.exerciseId]
                const panelId = `guided-exercise-${exercise.id}`
                const sets = Math.max(1, exercise.sets || 1)
                const setsBadge = sets > 1
                  ? `${digits(sets)} ست × ${digits(exercise.seconds)} ثانیه`
                  : `${digits(exercise.seconds)} ثانیه`

                return (
                  <li key={exercise.id}>
                    <button
                      type="button"
                      className="guided-exercise-row"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setExpanded(open ? null : exercise.id)}
                    >
                      <span className="guided-exercise-thumb">
                        <Thumb ex={catalogueExercise} />
                      </span>
                      <span className="guided-exercise-copy">
                        <span className="guided-exercise-title">{exercise.title}</span>
                        <span className="guided-exercise-sub">
                          <span className="guided-exercise-pill">{setsBadge}</span>
                          <span className="guided-exercise-dose">{exercise.dose}</span>
                        </span>
                      </span>
                      <ExerciseDifficulty level={exercise.difficulty || catalogueExercise?.difficulty} />
                      <Icon name={open ? 'chevronUp' : 'chevronDown'} size={15} />
                    </button>

                    <div id={panelId} hidden={!open} className="guided-exercise-instructions">
                      {open && (
                        <div className="guided-exercise-media">
                          <Media ex={catalogueExercise} />
                        </div>
                      )}
                      <div className="guided-exercise-cue">
                        <Icon name="lightbulb" size={15} />
                        <p>{exercise.cue}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>

            <div className="guided-care-note">
              <Icon name="shieldCheck" size={18} />
              <p>در دامنهٔ راحت حرکت کن. اگر درد بیشتر شد یا درد تازه، گزگز یا بی‌حسی ایجاد شد، تمرین را متوقف کن.</p>
            </div>

            <details className="guided-safety">
              <summary>
                <span>پیش از شروع بخوان</span>
                <Icon name="chevronDown" size={15} />
              </summary>
              <div className="guided-safety-body">
                <p>این جلسه برای حرکت ملایم در گرفتگی عمومی کمر است و نسخهٔ درمانی نیست. اگر بیماری تشخیص‌داده‌شدهٔ کمر یا جراحی اخیر داری، با نظر متخصص تمرین کن. ضعف یا بی‌حسی هر دو پا، بی‌حسی ناحیهٔ تناسلی یا تغییر کنترل ادرار و مدفوع نیاز به ارزیابی فوری پزشکی دارد.</p>
                <p>کشش‌ها را بدون فشار، ۲۰ تا ۳۰ ثانیه نگه‌دار؛ باقی زمان هر بخش را رها کن و نفس بکش. در استراحت پایانی هر دور، در وضعیت راحت بمان.</p>
                <a href="https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/" target="_blank" rel="noopener noreferrer">
                  راهنمای حرکات کمر · NHS inform
                </a>
              </div>
            </details>
          </>
        )}

        {!ready && <p className="guided-care-note">حرکات این برنامه هنوز آمادهٔ اجرا نیست.</p>}

        {canAbandon && (
          <div className="guided-abandon-wrap">
            {!confirmAbandon ? (
              <button
                type="button"
                className="guided-abandon-btn"
                onClick={() => setConfirmAbandon(true)}
              >
                <Icon name="xmark" size={15} />
                <span>انصراف از تمرین</span>
              </button>
            ) : (
              <div className="guided-abandon-confirm">
                <p>پیشرفت این تمرین پاک شود و از آن انصراف دهی؟</p>
                <div className="guided-abandon-actions">
                  <button type="button" className="guided-abandon-cancel" onClick={() => setConfirmAbandon(false)}>
                    بازگشت
                  </button>
                  <button type="button" className="guided-abandon-submit" onClick={abandonProgram}>
                    بله، انصراف از تمرین
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="guided-start-dock">
        <button type="button" disabled={!ready} onClick={start}>
          <Icon name="play" size={18} />
          شروع تمرین
        </button>
      </div>
    </div>
  )
}
