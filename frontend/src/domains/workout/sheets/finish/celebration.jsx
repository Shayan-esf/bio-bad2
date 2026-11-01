import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '@shared/api/api.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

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
