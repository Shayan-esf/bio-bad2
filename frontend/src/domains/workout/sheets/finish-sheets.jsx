// Moved verbatim out of src/app/sheets.jsx (P4). Finishing a session: the summary sheet, its share card and the commit of the edits.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX, betterWeight, beatsWeight, isCustomEx } from '@domains/exercises/lib/exercises.js'
import { fmtDate, fmtNum, fmtVol, fmtDur } from '@shared/lib/i18n/format.js'
import { bestWeightFor, bestWeightForEntry, workoutVolume, setsDone, setsDoneActive, setUnitsTotal, setLabel, workSetsDone } from '@domains/workout/lib/history/history.js'
import { beep } from '@app/lib/sound.js'
import { t, tn, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import { WorkoutMediaSection } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { exerciseMuscleSnapshot, loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { is1RMRecord } from '@domains/workout/lib/progression/onerm.js'
import { entryDbLoad } from '@domains/exercises/lib/dumbbells.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { buildCompletedWorkout, sessionEnd } from '@domains/workout/lib/finish-workout.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { refillAfter } from '@domains/workout/lib/rotation.js'
import { isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { finishCompare, finishCardio } from '@domains/workout/lib/finish-compare.js'
import { api } from '@shared/api/api.js'
import { backfillEnd, completeBackfill } from '@domains/workout/lib/history/backfill.js'
import { sameWorkout, rebuildPrHistory } from '@domains/workout/lib/workout-date.js'
import { stampWorkout } from '@domains/sync/lib/sync-merge.js'
import { ShareWorkoutImage } from '@domains/workout/sheets/detail-sheets.jsx'
import { saveWorkoutEdits } from '@domains/workout/sheets/index.js'
import { confirmSheet, menuSheet } from '@app/sheets.jsx'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const snd = () => S().sound

export function setsLine(sets, unit) {
  const ws = new Set(sets.map(s => s.w))
  const reps = s => s.r + (s.f ? ' ' + t('F') : '')
  if (ws.size === 1) {
    const w0 = sets[0].w
    return (w0 > 0 ? fmtNum(w0) + ' ' + unit + ' × ' : '') + sets.map(reps).join(', ')
  }
  return sets.map(s => (s.w > 0 ? fmtNum(s.w) + '×' : '') + reps(s)).join(' · ')
}

export const TREND = { 1: ['arrowUp', 'var(--green)'], 0: ['minus', 'var(--text-2)'], [-1]: ['arrowDown', 'var(--orange)'] }

export function LastAndNext({ st, w }) {
  const rows = finishCompare(st, w)
  if (!rows.length) return null
  const isFa = baseLang(getLang()) === 'fa'
  const nextWord = { up: t('step up'), hold: t('same again'), down: t('lighter'), deload: t('deload') }
  return (
    <div className="finish-card finish-progression-card">
      <div className="finish-card-header">
        <span className="card-icon-squircle mini blue">
          <Icon name="chartLine" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{t('Last time and next time')}</div>
          <div className="finish-card-sub">
            {isFa ? 'مقایسه عملکرد و پیشنهاد وزنه جلسه بعد' : 'Session comparison & next targets'}
          </div>
        </div>
      </div>
      <div className="finish-compare-list">
        {rows.map(row => {
          const ex = EXIDX[row.id]
          const tr = row.trend == null ? null : TREND[row.trend]
          return (
            <div key={row.id} className="finish-compare-item">
              <div className="finish-compare-row-top">
                <span className={'tt ' + exerciseNameClass(ex)} style={{ fontWeight: 700, fontSize: 14 }}>
                  {ex ? exerciseNameFor(ex) : row.id}
                </span>
                {tr ? (
                  <span
                    className={`finish-trend-badge ${row.trend > 0 ? 'up' : row.trend < 0 ? 'down' : 'hold'}`}
                    style={{ color: tr[1] }}
                    aria-label={row.trend > 0 ? t('Up on last time') : row.trend < 0 ? t('Down on last time') : t('Same as last time')}
                  >
                    <Icon name={tr[0]} />
                  </span>
                ) : (
                  <span className="tag nocap" style={{ fontSize: 10.5 }}>{t('First time')}</span>
                )}
              </div>
              <div className="finish-compare-lines">
                <div className="finish-compare-line today">
                  <span className="finish-line-tag">{t('Today')}</span>
                  <span className="finish-line-val">{isFa ? toPersianDigits(setsLine(row.today, st.unit)) : setsLine(row.today, st.unit)}</span>
                </div>
                {row.last && (
                  <div className="finish-compare-line last">
                    <span className="finish-line-tag dim">{t('Last time')}</span>
                    <span className="finish-line-val dim">{isFa ? toPersianDigits(setsLine(row.last, st.unit)) : setsLine(row.last, st.unit)}</span>
                  </div>
                )}
                {row.next && (
                  <div className="finish-compare-line next">
                    <span className="finish-line-tag accent">{t('Next time')}</span>
                    <span className="finish-line-val accent">
                      {row.next.w != null ? (isFa ? `${toPersianDigits(fmtNum(row.next.w))} ${st.unit}` : `${fmtNum(row.next.w)} ${st.unit}`) : ''}
                      {row.next.w != null && row.next.r != null ? ' × ' : ''}
                      {row.next.r != null ? (isFa ? toPersianDigits(row.next.r) : row.next.r) : ''}
                      {' · '}
                      {nextWord[row.next.kind]}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function CardioDone({ st, w }) {
  const rows = finishCardio(w)
  if (!rows.length) return null
  return (
    <div className="finish-card finish-cardio-card">
      <div className="finish-card-header">
        <span className="card-icon-squircle mini orange">
          <Icon name="activity" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{t('Cardio')}</div>
        </div>
      </div>
      <div className="finish-compare-list">
        {rows.map((row, i) => {
          const ex = EXIDX[row.id]
          return (
            <div key={i} className="finish-compare-item">
              <span className={'tt ' + exerciseNameClass(ex)} style={{ fontWeight: 700, fontSize: 14 }}>
                {ex ? exerciseNameFor(ex) : row.id}
              </span>
              <div className="finish-cardio-detail">
                {row.sets.map(x => setLabel(row.id, x, row.target, speedUnitOf(st))).join('  ·  ')}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ConfettiCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = canvas.offsetWidth || 340)
    let height = (canvas.height = canvas.offsetHeight || 220)
    const colors = ['#10B981', '#34D399', '#F59E0B', '#FBBF24', '#8B5CF6', '#06B6D4', '#FB7185']
    const particles = []
    for (let i = 0; i < 46; i++) {
      particles.push({
        x: width * 0.5 + (Math.random() - 0.5) * 50,
        y: 35,
        vx: (Math.random() - 0.5) * 8.5,
        vy: -Math.random() * 6 - 2.5,
        size: Math.random() * 5 + 3.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 12,
        opacity: 1,
      })
    }

    let animId
    let start = Date.now()
    const loop = () => {
      const elapsed = Date.now() - start
      if (elapsed > 2800) {
        ctx.clearRect(0, 0, width, height)
        return
      }
      ctx.clearRect(0, 0, width, height)
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.22
        p.vx *= 0.98
        p.rotation += p.vr
        if (elapsed > 1800) p.opacity = Math.max(0, 1 - (elapsed - 1800) / 1000)

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rotation * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.opacity
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.3)
        ctx.restore()
      })
      animId = requestAnimationFrame(loop)
    }
    loop()

    return () => {
      if (animId) cancelAnimationFrame(animId)
    }
  }, [])

  return <canvas ref={canvasRef} className="finish-confetti-canvas" aria-hidden="true" />
}

export function WorkoutVisionSummaryCard({ w, isFa }) {
  const [telemetry, setTelemetry] = useState(null)
  const [loading, setLoading] = useState(true)

  const inlineVisionSets = useMemo(() => {
    const list = []
    w.entries?.forEach(e => {
      e.sets?.forEach((s, idx) => {
        if (s.vision) {
          list.push({ exerciseId: e.id, setIndex: idx, ...s.vision })
        }
      })
    })
    return list
  }, [w])

  useEffect(() => {
    let mounted = true
    if (w.id) {
      api(`/api/vision/analytics?workoutId=${encodeURIComponent(w.id)}`)
        .then(res => {
          if (mounted && res?.ok && res.totalEntries > 0) {
            setTelemetry(res)
          }
        })
        .catch(() => {})
        .finally(() => {
          if (mounted) setLoading(false)
        })
    } else {
      setLoading(false)
    }
    return () => { mounted = false }
  }, [w.id])

  const hasData = (telemetry && telemetry.totalEntries > 0) || inlineVisionSets.length > 0
  if (!hasData && !loading) {
    return (
      <div className="finish-card finish-vision-card" style={{ background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.08), rgba(6, 182, 212, 0.03))', border: '1px solid rgba(20, 184, 166, 0.2)' }}>
        <div className="finish-card-header">
          <span className="card-icon-squircle mini teal" style={{ background: 'rgba(20, 184, 166, 0.15)', color: '#0d9488' }}>
            <Icon name="camera" />
          </span>
          <div className="finish-card-header-text">
            <div className="finish-card-title">{isFa ? 'مربی بینایی هوشمند (AI Vision)' : 'AI Vision Coach'}</div>
            <div className="finish-card-sub">
              {isFa ? 'آنالیز بیومکانیک و تصحیح زوایای مفاصل با دوربین' : 'Biomechanical angle tracking & rep counting'}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, padding: '4px 2px' }}>
          {isFa
            ? 'در تمرین بعدی با لمس آیکون دوربین در سربرگ هر حرکت، هوش مصنوعی زوایای مفاصل، دامنه نوسان (ROM) و شمارش دقیق تکرارها را به صورت زنده ارزیابی می‌کند.'
            : 'During your next workout, tap the camera icon on any exercise to get real-time joint angle evaluation, ROM tracking, and automatic rep counting.'}
        </div>
      </div>
    )
  }

  const summary = telemetry?.summary || {}
  const totalVisionSets = telemetry?.totalEntries || inlineVisionSets.length
  const avgFormScore = summary.averageFormScore ?? Math.round(
    inlineVisionSets.reduce((sum, s) => sum + (s.formScore || s.averageRomPct || 85), 0) / (inlineVisionSets.length || 1)
  )
  const avgRomPct = summary.averageRomPct ?? Math.round(
    inlineVisionSets.reduce((sum, s) => sum + (s.averageRomPct || 90), 0) / (inlineVisionSets.length || 1)
  )
  const totalReps = summary.totalReps ?? inlineVisionSets.reduce((sum, s) => sum + (s.completedReps || 0), 0)
  const feedback = telemetry?.coachingFeedback || (
    avgFormScore >= 90
      ? (isFa ? 'تکنیک و پایداری مفاصل در این جلسه در بالاترین سطح استاندارد بود.' : 'Outstanding biomechanical form and joint stability.')
      : avgFormScore >= 75
        ? (isFa ? 'دامنه نوسان مطلوب بود. روی کنترل سرعت فاز منفی تمرکز کنید.' : 'Good range of motion. Keep tension during the eccentric phase.')
        : (isFa ? 'دامنه حرکتی برخی تکرارها ناقص بود. وزنه‌ها را کنترل‌شده‌تر جابجا کنید.' : 'Incomplete ROM detected on some reps. Prioritize control over load.')
  )

  const scoreColor = avgFormScore >= 85 ? '#10b981' : avgFormScore >= 70 ? '#f59e0b' : '#ef4444'

  return (
    <div className="finish-card finish-vision-card" style={{ background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.12), rgba(14, 165, 233, 0.05))', border: '1px solid rgba(20, 184, 166, 0.25)' }}>
      <div className="finish-card-header">
        <span className="card-icon-squircle mini teal" style={{ background: 'rgba(20, 184, 166, 0.2)', color: '#0d9488' }}>
          <Icon name="camera" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{isFa ? 'گزارش تکنیک هوش مصنوعی (AI Vision)' : 'AI Vision Technique Report'}</div>
          <div className="finish-card-sub">
            {isFa ? `${toPersianDigits(totalVisionSets)} ست پایش زنده با دوربین` : `${totalVisionSets} sets tracked with live camera`}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999, background: `${scoreColor}18`, border: `1px solid ${scoreColor}40`, color: scoreColor, fontWeight: 900, fontSize: 13 }}>
          <Icon name="checkCircle" style={{ fontSize: 13 }} />
          <span>{isFa ? `${toPersianDigits(avgFormScore)}٪` : `${avgFormScore}%`}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, margin: '12px 0 10px' }}>
        <div style={{ padding: '8px 10px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--sep)', textAlign: 'center' }}>
          <div style={{ fontSize: 10, color: 'var(--label-3)', fontWeight: 700 }}>{isFa ? 'نمره بیومکانیک' : 'Form Score'}</div>
          <div style={{ fontSize: 15, fontWeight: 900, color: scoreColor, marginTop: 2 }}>
            {isFa ? `${toPersianDigits(avgFormScore)}٪` : `${avgFormScore}%`}
          </div>
        </div>
        <div style={{ padding: '8px 10px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--sep)', textAlign: 'center' }}>
          <div style={{ fontSize: 10, color: 'var(--label-3)', fontWeight: 700 }}>{isFa ? 'میانگین ROM' : 'Avg ROM'}</div>
          <div style={{ fontSize: 15, fontWeight: 900, color: '#0d9488', marginTop: 2 }}>
            {isFa ? `${toPersianDigits(avgRomPct)}٪` : `${avgRomPct}%`}
          </div>
        </div>
        <div style={{ padding: '8px 10px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--sep)', textAlign: 'center' }}>
          <div style={{ fontSize: 10, color: 'var(--label-3)', fontWeight: 700 }}>{isFa ? 'تکرار مانیتورشده' : 'Tracked Reps'}</div>
          <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--label)', marginTop: 2 }}>
            {isFa ? toPersianDigits(totalReps) : totalReps}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '9px 12px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)', fontSize: 11.5, color: 'var(--label)', lineHeight: 1.6 }}>
        <Icon name="sparkles" style={{ fontSize: 14, color: '#0d9488', flexShrink: 0, marginTop: 2 }} />
        <span>{feedback}</span>
      </div>
    </div>
  )
}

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
              {w.vol > 0 ? t('Volume') : hasCardioOnly ? t('Cardio') : hasBodyweightOnly ? (isFa ? 'وزن بدن' : t('Bodyweight')) : isMobility ? (isFa ? 'موبیلیتی' : t('Mobility')) : t('Volume')}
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
            onClick={() => closeThenNav(close, '/home')}
            className="finish-hero-done-btn"
          >
            <Icon name="check" />
            <span>{t('Nice!')}</span>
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

export function finishWorkout() {
  if (S().active?.editingWorkoutId) { saveWorkoutEdits(); return }
  const A = S().active
  if (!A) return
  const done = setsDoneActive(A)
  const total = setUnitsTotal(A.entries)
  if (!done) { confirmSheet({ title: t('Nothing logged yet'), message: t('You haven’t checked off any sets. Finish the workout anyway?'), confirmText: t('Finish anyway'), onConfirm: doFinishWorkout }); return }
  if (done < total) { confirmSheet({ title: t('Finish early?'), message: tn('{0} set still unchecked. Finish the workout now?', '{0} sets still unchecked. Finish the workout now?', total - done), confirmText: t('Finish workout'), onConfirm: doFinishWorkout }); return }
  doFinishWorkout()
}

export function finishWorkoutSheet({ onDiscard } = {}) {
  if (S().active?.editingWorkoutId) { saveWorkoutEdits(); return }
  const A = S().active
  if (!A) return
  const done = setsDoneActive(A)
  const total = setUnitsTotal(A.entries)
  menuSheet({
    title: !done ? t('Nothing logged yet') : done < total ? t('Finish early?') : t('Finish workout?'),
    subtitle: !done ? t('You haven’t checked off any sets. Finish the workout anyway?')
      : done < total ? tn('{0} set still unchecked. Finish the workout now?', '{0} sets still unchecked. Finish the workout now?', total - done) : null,
    sections: [
      { items: [{ icon: 'flag', accent: true, label: t('Finish and save'), onClick: doFinishWorkout }] },
      { items: [onDiscard && { icon: 'trash', danger: true, label: t('Discard workout'), onClick: onDiscard }] },
    ],
  })
}

export function doFinishWorkout() {
  const st = S()
  const A = st.active
  if (!A) return
  const past = !!A.backfill
  const prs = []
  const e1prs = []
  // A workout logged into the past is held against the history before it, the way an edit of a
  // saved one is (rebuildPrHistory, below): it gains a badge it leads with, and a later session
  // it outdoes loses its own. It used to report none at all while the editor's Save awarded them
  // (QA 1.3.9). The confirmed weights are left alone either way.
  if (!past) A.entries.forEach(e => {
    const loads = e.sets.filter(s => s.done && !isWarmupRow(s)).map(s => s.w).filter(w => w > 0)
    const mx = loads.length ? loads.reduce((a, b) => betterWeight(e.id, a, b)) : 0
    // Held against history read the way this session logged a dumbbell weight (lib/exercise/dumbbells.js).
    if (beatsWeight(e.id, mx, bestWeightFor(st, e.id, entryDbLoad(e)))) prs.push(e.id)
    // A heavier estimate without a heavier top set is its own kind of progress —
    // same weight for more reps. Reported separately so it can't be read as a load PR.
    const rec = is1RMRecord(st, e.id, e)
    if (rec && !prs.includes(e.id)) e1prs.push({ id: e.id, ...rec })
  })
  const w = buildCompletedWorkout(A, {
    end: past ? backfillEnd(A) : sessionEnd(A),
    prs,
    snapshotFor: e => isCustomEx(EXIDX[e.id]) ? exerciseMuscleSnapshot(EXIDX[e.id]) : null,
  })
  w.vol = workoutVolume(w)
  let shown = w
  update(s => {
    if (past) {
      // Its start and end are in the past; the stamp says when it was logged, which is what a
      // merge after a reset elsewhere asks of it (lib/sync/sync-merge.js sinceReset).
      stampWorkout(w)
      const replaced = A.backfill.replaceId ? s.workouts.find(x => x.id === A.backfill.replaceId) : null
      const touched = [...new Set([...(replaced?.entries || []), ...w.entries].map(e => e?.id).filter(id => id != null))]
      s.workouts = rebuildPrHistory(completeBackfill(s.workouts, A, w), touched, w)
      shown = s.workouts.find(x => x === w || (w.id != null && x.id === w.id)) || w
      prs.push(...[...(shown.prs || [])])
    } else {
      w.entries.forEach(e => {
        const mx = bestWeightForEntry(e)
        if (mx > 0 && beatsWeight(e.id, mx, (s.exWeights[e.id] || {}).w || 0)) s.exWeights[e.id] = { w: mx, d: w.d }
      })
      s.workouts.push(w)
    }
    s.active = null
    // A rotation pass this app manages starts its next pass the moment the last session lands
    // (lib/workout/rotation.js). A planner's queue is left alone: it completes and waits for its writer.
    refillAfter(s, w)
  })
  useStore.getState().autoBackupNow()
  useUI.getState().stopRest()
  // A hold still counting (a plank left unchecked, then Finish early) goes with the workout, as
  // on Discard: its bar is app-wide and would chime over the summary, and its callback writes
  // into s.active, which is gone. What it held is not logged, like any set left unchecked.
  useUI.getState().stopWork()
  beep(snd(), 880, 0.15); beep(snd(), 1100, 0.15, 0.18); beep(snd(), 1320, 0.3, 0.36)
  ui().openSheet(close => <FinishSummary w={shown} prs={prs} e1prs={e1prs} close={close} />, { kind: 'center', cls: 'workout-finish-center', locked: true })
}
