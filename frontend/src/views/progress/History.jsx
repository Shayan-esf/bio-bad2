import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { t, tn, baseLang, getLang, exerciseNameFor, exerciseNameClass } from '../../lib/i18n/i18n.js'
import { toPersianDigits, formatPersianDateShort } from '../../lib/i18n/persian-date.js'
import { fmtNum } from '../../lib/i18n/format.js'
import { EXIDX, exOr } from '../../lib/exercise/exercises.js'
import { MUSCLE_NAME, MUSCLES, canonicalMuscle } from '../../lib/exercise/muscles.js'
import { bestWeightFor, completedRepsOf } from '../../lib/history/history.js'
import { best1RM } from '../../lib/progression/onerm.js'
import { WorkoutRow, DayNoteRow, workoutDetailSheet, logPastWorkoutSheet, exerciseHistorySheet } from '../../sheets.jsx'
import { Thumb } from '../../components/media/Media.jsx'
import { Button, Segmented } from '../../components/ui/controls.jsx'
import { tappable } from '../../lib/hooks/use-sheet-keyboard.js'
import Icon from '../../components/ui/Icon.jsx'
import { dayNoteOf } from '../../lib/workout/day-notes.js'

// Newest first: every workout, and in between them the days off you left a note on (#261). A
// note on a day that has a workout too stays in the day sheet; the workout speaks for that day.
export function historyRows(S) {
  const trained = new Set((S.workouts || []).map(w => w?.d))
  const notes = Object.keys(S.dayNotes || {}).filter(d => !trained.has(d)).map(d => ({ d, note: dayNoteOf(S, d) })).filter(x => x.note)
  const rows = [...(S.workouts || []).map(w => ({ d: w.d, w })), ...notes]
  // Stable, so workouts keep the order they are stored in (by day, then start) within a day.
  return rows.map((r, i) => [r, i]).sort((a, b) => (a[0].d < b[0].d ? 1 : a[0].d > b[0].d ? -1 : b[1] - a[1])).map(([r]) => r)
}

export default function History() {
  const nav = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const unit = S?.unit || 'kg'
  const workouts = S?.workouts || []
  const count = workouts.length

  const initialTab = searchParams.get('tab') === 'records' ? 'records' : 'sessions'
  const [activeTab, setActiveTab] = useState(initialTab)
  const [q, setQ] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState('all')

  const switchTab = tab => {
    setActiveTab(tab)
    setSearchParams(tab === 'records' ? { tab: 'records' } : {})
  }

  const rows = useMemo(() => historyRows(S), [S])

  // Extract all unique exercises with their best records, 1RM, session-over-session history.
  // `targetMuscle` is canonicalised here (the dataset's `tg`/`bp` are free text: "upper legs",
  // "lats", "pectorals") so the muscle filter compares against the body map's own slugs.
  const exerciseRecords = useMemo(() => {
    if (!workouts.length) return []

    const chronological = [...workouts].sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : 0))
    const exMap = new Map()

    for (const w of chronological) {
      for (const entry of w.entries || []) {
        if (!entry.id) continue
        const exId = entry.id
        if (!exMap.has(exId)) {
          const snap = entry.muscleSnapshot || {}
          exMap.set(exId, {
            id: exId,
            name: EXIDX[exId] ? exerciseNameFor(exOr(exId)) : (snap.n || entry.n || exId),
            targetMuscle: canonicalMuscle(EXIDX[exId]?.tg) || canonicalMuscle(EXIDX[exId]?.bp)
              || canonicalMuscle(snap.tg) || '',
            eq: EXIDX[exId]?.eq || snap.eq || '',
            bestWeight: 0,
            bestReps: 0,
            best1rm: 0,
            sessions: 0,
            totalSets: 0,
            totalVolume: 0,
            lastDate: w.d,
            sessionHistory: [],
          })
        }

        const record = exMap.get(exId)
        record.sessions += 1
        record.lastDate = w.d

        let sessionMaxW = 0
        let sessionMaxR = 0
        let sessionDoneSets = 0
        let sessionVolume = 0

        for (const set of entry.sets || []) {
          if (set && set.done) {
            const wVal = Number(set.w || 0)
            const rVal = Number(completedRepsOf(set) || 0)
            sessionDoneSets += 1
            sessionVolume += (wVal * rVal)
            record.totalSets += 1
            record.totalVolume += (wVal * rVal)

            if (wVal > sessionMaxW || (wVal === sessionMaxW && rVal > sessionMaxR)) {
              sessionMaxW = wVal
              sessionMaxR = rVal
            }
            if (wVal > record.bestWeight || (wVal === record.bestWeight && rVal > record.bestReps)) {
              record.bestWeight = wVal
              record.bestReps = rVal
            }
          }
        }

        if (sessionDoneSets > 0 || sessionMaxW > 0) {
          record.sessionHistory.push({
            date: w.d,
            maxW: sessionMaxW,
            maxR: sessionMaxR,
            sets: sessionDoneSets,
            volume: sessionVolume,
          })
        }
      }
    }

    for (const [id, rec] of exMap.entries()) {
      const e1 = best1RM(S, id)
      if (e1 && e1.est > 0) {
        rec.best1rm = Math.round(e1.est * 10) / 10
      }
      if (!rec.bestWeight) {
        const bwBest = bestWeightFor(S, id)
        if (bwBest > 0) rec.bestWeight = bwBest
      }

      const h = rec.sessionHistory
      if (h.length >= 2) {
        const curr = h[h.length - 1]
        const prev = h[h.length - 2]
        rec.diffWeight = Math.round((curr.maxW - prev.maxW) * 10) / 10
        rec.diffSets = curr.sets - prev.sets
        rec.diffReps = curr.maxR - prev.maxR
      } else {
        rec.diffWeight = null
        rec.diffSets = null
        rec.diffReps = null
      }
    }

    return [...exMap.values()].sort((a, b) => {
      const aVal = a.best1rm || a.bestWeight || 0
      const bVal = b.best1rm || b.bestWeight || 0
      if (bVal !== aVal) return bVal - aVal
      return b.sessions - a.sessions
    })
  }, [workouts, S])

  // Filtered exercises by muscle & search
  const filteredExercises = useMemo(() => {
    return exerciseRecords.filter(rec => {
      const matchQ = !q.trim() || rec.name.toLowerCase().includes(q.toLowerCase().trim())
      const matchMuscle = selectedMuscle === 'all' || rec.targetMuscle === selectedMuscle
      return matchQ && matchMuscle
    })
  }, [exerciseRecords, q, selectedMuscle])

  // Only muscles the records actually contain, in the body map's head-to-toe order, so every
  // chip can return something instead of the old fixed list where six of seven never matched.
  const muscleChips = useMemo(() => {
    const present = new Set(exerciseRecords.map(r => r.targetMuscle).filter(Boolean))
    return [
      { id: 'all', label: isFa ? 'همه عضلات' : t('All') },
      ...MUSCLES.filter(m => present.has(m)).map(m => ({ id: m, label: t(MUSCLE_NAME[m] || m) })),
    ]
  }, [exerciseRecords, isFa])

  // Aggregate metrics
  const overloadProgressCount = exerciseRecords.filter(r => (r.diffWeight > 0 || r.diffSets > 0)).length
  const top1RM = Math.max(0, ...exerciseRecords.map(r => r.best1rm || r.bestWeight || 0))
  const totalSetsSum = exerciseRecords.reduce((acc, r) => acc + r.totalSets, 0)
  const topLiftRecord = exerciseRecords[0]

  const num = v => (isFa ? toPersianDigits(v) : v)
  const weight = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  return (
    <div className="narrow">
      {/* Top Header */}
      <div className="hdr flex items-center mb-3">
        <button
          className="iconbtn"
          onClick={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
          aria-label={t('Back')}
        >
          <Icon name="chevronLeft" />
        </button>
        <div style={{ flex: 1, marginInlineStart: 12 }}>
          <h1 className="text-2xl font-black m-0">
            {activeTab === 'records'
              ? (isFa ? 'پیشرفت و رکوردهای تمرینی' : t('Exercise progression & PRs'))
              : (isFa ? 'تاریخچه جلسات' : t('Workout history'))}
          </h1>
          <div className="sub text-xs text-[var(--label-3)]">
            {activeTab === 'records'
              ? (isFa ? `${toPersianDigits(exerciseRecords.length)} حرکت پایششده · پایش اضافهبار تدریجی و ۱RM` : `${exerciseRecords.length} tracked exercises`)
              : (isFa ? `${toPersianDigits(count)} جلسه تمرینی ثبتشده` : tn('{0} workout', '{0} workouts', count))}
          </div>
        </div>
      </div>

      {/* Segmented Top Tabs — the app's own .seg rail, not a bespoke pill box */}
      <Segmented
        className="rec-tabs"
        value={activeTab}
        onChange={switchTab}
        options={[
          { value: 'records', label: isFa ? 'پیشرفت و رکوردها' : t('Progress & PRs'), icon: 'dumbbell' },
          { value: 'sessions', label: isFa ? 'سابقه جلسات' : t('Workouts log'), icon: 'calendar' },
        ]}
      />

      {/* TAB 1: EXERCISE PROGRESSION & PRs */}
      {activeTab === 'records' && (
        <div className="rec-page">
          {exerciseRecords.length > 0 && (
            <>
              {/* Overview: three hero readings on one card, per the Hero Value & Denominator rule */}
              <div className="card card-activity card-spec">
                <div className="card-spec-header">
                  <div className="card-spec-header-right">
                    <span className="card-icon-squircle mint">
                      <Icon name="trophy" />
                    </span>
                    <div>
                      <h2 className="card-spec-title" style={{ margin: 0 }}>
                        {isFa ? 'خلاصه رکوردها' : t('Records overview')}
                      </h2>
                      <div className="card-spec-sub">
                        {isFa
                          ? `بر پایه ${toPersianDigits(totalSetsSum)} ست ثبتشده`
                          : `From ${totalSetsSum} completed sets`}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rec-overview">
                  <div className="rec-overview-cell">
                    <span className="rec-overview-lbl">
                      <Icon name="arrowUp" name="arrowUp" />
                      {isFa ? 'اضافهبار موفق' : t('Overload progressed')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num accent">{num(overloadProgressCount)}</span>
                      <span className="rec-overview-unit">{isFa ? 'حرکت' : t('lifts')}</span>
                    </span>
                    <span className="rec-overview-sub">{isFa ? 'وزنه یا ست بیشتر از جلسه قبل' : t('Weight or sets up')}</span>
                  </div>

                  <span className="rec-overview-sep" aria-hidden="true" />

                  <div className="rec-overview-cell">
                    <span className="rec-overview-lbl">
                      <Icon name="target" />
                      {isFa ? 'برترین ۱RM تخمینی' : t('Top estimated 1RM')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num">{top1RM > 0 ? weight(top1RM) : '—'}</span>
                      {top1RM > 0 && <span className="rec-overview-unit">{unit}</span>}
                    </span>
                    <span className="rec-overview-sub">
                      {topLiftRecord?.name ? (isFa ? `در ${topLiftRecord.name}` : topLiftRecord.name) : (isFa ? 'ثبتشده' : t('Recorded'))}
                    </span>
                  </div>

                  <span className="rec-overview-sep" aria-hidden="true" />

                  <div className="rec-overview-cell">
                    <span className="rec-overview-lbl">
                      <Icon name="dumbbell" />
                      {isFa ? 'حرکات پایششده' : t('Tracked exercises')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num">{num(exerciseRecords.length)}</span>
                      <span className="rec-overview-unit">{isFa ? 'حرکت' : t('exercises')}</span>
                    </span>
                    <span className="rec-overview-sub">{isFa ? `${toPersianDigits(totalSetsSum)} ست انجامشده` : `${totalSetsSum} sets`}</span>
                  </div>
                </div>

                <div className="card-spec-insight">
                  <Icon name="sparkles" />
                  <span>
                    {overloadProgressCount > 0
                      ? (isFa
                          ? `${toPersianDigits(overloadProgressCount)} حرکت را نسبت به جلسه پیشین ارتقا دادهاید؛ همین ریتم افزایش تدریجی، موتور رشد بلندمدت است.`
                          : `${overloadProgressCount} lifts moved up since their previous session — that steady progression is what drives long-term gains.`)
                      : (isFa
                          ? 'برای فعال شدن موتور اضافهبار تدریجی، در جلسه بعد یک تکرار یا یک پله وزنه به یکی از حرکات اصلی اضافه کنید.'
                          : t('Add a rep or a small weight step to a main lift next session to start the overload curve.'))}
                  </span>
                </div>
              </div>

              {/* Search & Muscle Filters */}
              <div className="flex flex-col gap-2.5">
                <div className="rec-search">
                  <Icon name="magnifier" />
                  <input
                    type="text"
                    value={q}
                    onChange={e => setQ(e.target.value)}
                    placeholder={isFa ? 'جستجو در نام حرکت تمرینی…' : t('Search exercise…')}
                    className="input"
                    aria-label={isFa ? 'جستجوی حرکت' : t('Search exercise')}
                  />
                  {q && (
                    <button
                      type="button"
                      onClick={() => setQ('')}
                      className="rec-search-clear"
                      aria-label={isFa ? 'پاک کردن جستجو' : t('Clear search')}
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Muscle Filter Pill Chips — the app's own .chip / .chips vocabulary */}
                <div className="chips">
                  {muscleChips.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMuscle(m.id)}
                      className={'chip' + (selectedMuscle === m.id ? ' on' : '')}
                      aria-pressed={selectedMuscle === m.id}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exercise Progression Cards List */}
              {filteredExercises.length > 0 ? (
                <div className="rec-list">
                  {filteredExercises.map(rec => {
                    const isBw = EXIDX[rec.id]?.eq === 'bodyweight' || EXIDX[rec.id]?.eq === 'assisted'
                    const gained = rec.diffWeight > 0 || rec.diffSets > 0 || (rec.diffWeight === 0 && rec.diffReps > 0)

                    return (
                      <div
                        key={rec.id}
                        className={'rec-row' + (gained ? ' progressed' : '')}
                        {...tappable(() => exerciseHistorySheet(rec.id))}
                        title={isFa ? 'مشاهده نمودار و سابقه حرکت' : t('View history')}
                      >
                        {/* Name, tags & best record */}
                        <div className="rec-row-top">
                          <div className="rec-row-id">
                            <Thumb ex={exOr(rec.id)} className="rec-row-thumb" />
                            <div style={{ minWidth: 0 }}>
                              <div className={`rec-row-name ${exerciseNameClass(exOr(rec.id))}`}>{rec.name}</div>
                              <div className="rec-row-tags">
                                {rec.targetMuscle && (
                                  <span className="rec-tag muscle">{t(MUSCLE_NAME[rec.targetMuscle] || rec.targetMuscle)}</span>
                                )}
                                {rec.eq && <span className="rec-tag eq">{t(rec.eq)}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="rec-row-pr">
                            {rec.bestWeight > 0 ? (
                              <>
                                <span className="rec-row-pr-val">
                                  <span className="rec-row-pr-num">{weight(rec.bestWeight)}</span>
                                  <span className="rec-row-pr-unit">{unit}</span>
                                </span>
                                <span className="rec-row-pr-cap">
                                  {rec.bestReps > 1 ? (isFa ? `در ${num(rec.bestReps)} تکرار` : `${rec.bestReps} reps`) : ''}
                                </span>
                              </>
                            ) : isBw ? (
                              <span className="rec-row-bw">{isFa ? 'وزن بدن' : t('Bodyweight')}</span>
                            ) : rec.bestReps > 0 ? (
                              <>
                                <span className="rec-row-pr-val">
                                  <span className="rec-row-pr-num">{num(rec.bestReps)}</span>
                                  <span className="rec-row-pr-unit">{isFa ? 'تکرار' : t('reps')}</span>
                                </span>
                              </>
                            ) : (
                              <span className="rec-row-pr-num" style={{ color: 'var(--label-3)' }}>—</span>
                            )}
                          </div>
                        </div>

                        {/* Session-over-session delta strip */}
                        <div className="rec-delta">
                          <div className="rec-delta-main">
                            {rec.diffWeight > 0 ? (
                              <span className="rec-delta-chip up">
                                <Icon name="arrowUp" />
                                {isFa ? `${weight(rec.diffWeight)}+ ${unit}` : `+${fmtNum(rec.diffWeight)} ${unit}`}
                              </span>
                            ) : rec.diffWeight < 0 ? (
                              <span className="rec-delta-chip down">
                                <Icon name="arrowDown" />
                                {isFa ? `${weight(Math.abs(rec.diffWeight))}− ${unit}` : `${fmtNum(rec.diffWeight)} ${unit}`}
                              </span>
                            ) : null}

                            {rec.diffSets > 0 && (
                              <span className="rec-delta-chip up">
                                <Icon name="arrowUp" />
                                {isFa ? `${num(rec.diffSets)}+ ست` : `+${rec.diffSets} sets`}
                              </span>
                            )}

                            {rec.diffWeight === 0 && rec.diffSets === 0 && rec.diffReps > 0 && (
                              <span className="rec-delta-chip up">
                                <Icon name="arrowUp" />
                                {isFa ? `${num(rec.diffReps)}+ تکرار` : `+${rec.diffReps} reps`}
                              </span>
                            )}

                            {rec.sessionHistory.length >= 2 && rec.diffWeight === 0 && rec.diffSets === 0 && rec.diffReps === 0 && (
                              <span className="rec-delta-note">{isFa ? 'تثبیت رکورد در جلسه اخیر' : t('Maintained in last workout')}</span>
                            )}

                            {rec.sessionHistory.length === 1 && (
                              <span className="rec-delta-note">{isFa ? 'جلسه اول · مبنای شروع ثبت شد' : t('Baseline session recorded')}</span>
                            )}
                          </div>

                          <span className="rec-delta-link">
                            {isFa ? 'نمودار' : t('Chart')}
                            <Icon name="chevronRight" />
                          </span>
                        </div>

                        {/* Timeline of recent sessions */}
                        {rec.sessionHistory.length > 1 && (
                          <div className="rec-timeline">
                            <span className="rec-timeline-lbl">{isFa ? 'روند جلسات:' : 'Timeline:'}</span>
                            {rec.sessionHistory.slice(-4).map((sh, idx, arr) => (
                              <span key={idx} className="rec-tl-node">
                                <span className={'rec-tl-val' + (sh.maxW > 0 ? '' : ' muted')}>
                                  {isFa ? formatPersianDateShort(sh.date) : sh.date.slice(5)}
                                  {' · '}
                                  {sh.maxW > 0
                                    ? (isFa ? `${weight(sh.maxW)} ${unit}` : `${fmtNum(sh.maxW)} ${unit}`)
                                    : (isFa ? `${num(sh.maxR)} تکرار` : `${sh.maxR} reps`)}
                                </span>
                                {idx < arr.length - 1 && <span className="rec-tl-sep">←</span>}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="card card-spec rec-empty">
                  <div className="card-spec-empty">
                    <div className="card-spec-empty-icon">
                      <Icon name="magnifier" />
                    </div>
                    <div className="card-spec-empty-title">
                      {isFa ? 'حرکتی با این مشخصات یافت نشد' : t('No matching exercises')}
                    </div>
                    <div className="card-spec-empty-sub">
                      {isFa ? 'فیلتر عضلات یا عبارت جستجو را تغییر دهید.' : t('Try another search or filter.')}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {exerciseRecords.length === 0 && (
            <div className="card card-spec">
              <div className="card-spec-empty">
                <div className="card-spec-empty-icon mint">
                  <Icon name="dumbbell" />
                </div>
                <div className="card-spec-empty-title">
                  {isFa ? 'هنوز رکوردی ثبت نشده است' : t('No exercise records yet')}
                </div>
                <div className="card-spec-empty-sub">
                  {isFa
                    ? 'با تکمیل اولین جلسه تمرین، بهترین وزنهها، تخمین ۱RM و نمودار اضافهبار حرکات در اینجا محاسبه میشود.'
                    : t('Complete your first workout to see best weights, 1RM progression, and personal records here.')}
                </div>
                <button type="button" className="card-spec-empty-btn" onClick={() => nav('/')}>
                  <Icon name="play" />
                  <span>{isFa ? 'رفتن به تمرین امروز' : t('Start workout')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SESSIONS LOG */}
      {activeTab === 'sessions' && (
        <>
          <Button
            icon="plus"
            variant="tinted"
            onClick={logPastWorkoutSheet}
            style={{ marginBottom: 14, width: '100%' }}
          >
            {isFa ? 'ثبت جلسه تمرینی گذشته' : t('Log a past workout')}
          </Button>

          {rows.length ? (
            <div className="list">
              {rows.map(r =>
                r.w ? (
                  <WorkoutRow key={r.w.id} w={r.w} onClick={() => workoutDetailSheet(r.w)} />
                ) : (
                  <DayNoteRow key={'note-' + r.d} iso={r.d} note={r.note} />
                )
              )}
            </div>
          ) : (
            <div className="card-spec-empty">
              <div className="card-spec-empty-icon mint">
                <Icon name="history" />
              </div>
              <div className="card-spec-empty-title">
                {isFa ? 'هنوز جلسهای ثبت نشده است' : t('No workouts yet')}
              </div>
              <div className="card-spec-empty-sub">
                {isFa
                  ? 'پس از اتمام یا ثبت اولین جلسه تمرینی، سابقه جلسات و یادداشتهای روزهای استراحت در اینجا نمایش داده میشود.'
                  : t('Your first workout will land here.')}
              </div>
              <button
                type="button"
                className="card-spec-empty-btn"
                onClick={logPastWorkoutSheet}
              >
                <Icon name="plus" />
                <span>{isFa ? 'ثبت جلسه تمرینی گذشته' : t('Log a past workout')}</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}