import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '@shared/api/api.js'
import Icon from '@shared/ui/Icon.jsx'
import { fmtNum } from '@shared/lib/i18n/format.js'

export function ConfettiCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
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
            setTelemetry({ id: w.id, result: res })
          }
        })
        .catch(() => {})
    }
    return () => { mounted = false }
  }, [w.id])

  const report = telemetry?.id === w.id ? telemetry?.result : null
  const totalSets = report?.totalEntries ?? inlineVisionSets.length
  if (!(totalSets > 0)) return null

  const values = key => inlineVisionSets.map(set => set[key]).filter(Number.isFinite)
  const average = key => {
    const measured = values(key)
    return measured.length ? measured.reduce((sum, value) => sum + value, 0) / measured.length : null
  }
  const reps = values('completedReps')
  const metrics = [
    { label: isFa ? 'امتیاز فرم' : 'Form score', value: report?.summary?.averageFormScore ?? average('formScore'), percent: true },
    { label: isFa ? 'دامنهٔ حرکت' : 'Range of motion', value: report?.summary?.averageRomPct ?? average('averageRomPct'), percent: true },
    { label: isFa ? 'تکرار ثبت‌شده' : 'Tracked reps', value: report?.summary?.totalReps ?? (reps.length ? reps.reduce((sum, value) => sum + value, 0) : null) },
  ].filter(metric => Number.isFinite(metric.value))

  return <section className="workout-recap-card finish-vision-card">
    <header className="workout-recap-heading">
      <h3>{isFa ? 'تحلیل تکنیک با دوربین' : 'Camera technique report'}</h3>
      <span className="small muted">{isFa ? `${fmtNum(totalSets)} ست` : `${fmtNum(totalSets)} sets`}</span>
    </header>
    {metrics.length > 0 && <dl className="workout-recap-metrics">
      {metrics.map(({ label, value, percent }) => <div key={label}>
        <dt>{label}</dt>
        <dd>{fmtNum(Math.round(value))}{percent && (isFa ? '٪' : '%')}</dd>
      </div>)}
    </dl>}
    {report?.coachingFeedback && <p className="small muted">{report.coachingFeedback}</p>}
  </section>
}
