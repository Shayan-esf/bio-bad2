import { useRef, useEffect } from 'react'

/**
 * 3D Faceted Sparkling Gem Component
 * Faithfully mirrors Delband Flutter's `subscription_gem.dart` procedural 3D diamond engine:
 * - Octagonal crown table, upper kite/triangle facets, girdle rim, and lower pavilion tapering to culet point.
 * - Dynamic normal-based facet lighting reacting to rotation.
 * - Ambient radial glow aura + soft drop shadow.
 * - Specular sparkle star highlights orbiting facet vertices.
 * - Interactive swipe/drag rotation with inertia.
 */
export default function SubscriptionGem({
  tier = 'plus',
  color,
  size = 110,
  interactive = true,
  autoRotate = true,
  className = '',
  style = {},
}) {
  const canvasRef = useRef(null)
  const angleRef = useRef(0.2)
  const pitchRef = useRef(0.18)
  const velRef = useRef(0.008)
  const dragRef = useRef({ active: false, startX: 0, startY: 0, lastX: 0 })
  const wakeRef = useRef(null)
  const sparklesRef = useRef([
    { progress: 0.1, facetIdx: 2, scale: 0.8 },
    { progress: 0.45, facetIdx: 5, scale: 1.1 },
    { progress: 0.8, facetIdx: 1, scale: 0.6 },
  ])

  // Tier Color Palettes
  const palette = getTierPalette(tier, color)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let inView = true
    let lastFrameTime = 0
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 2, 2) : 2
    canvas.width = size * dpr
    canvas.height = size * dpr

    const isVisible = () => inView && (typeof document === 'undefined' || !document.hidden)
    const needsLoop = () => autoRotate || dragRef.current.active

    const schedule = () => {
      if (animId || !isVisible() || !needsLoop()) return
      animId = requestAnimationFrame(render)
    }

    const stop = () => {
      if (!animId) return
      cancelAnimationFrame(animId)
      animId = 0
    }

    const render = (time = 0) => {
      animId = 0
      if (time && !dragRef.current.active && lastFrameTime && time - lastFrameTime < 32) {
        schedule()
        return
      }
      if (time) lastFrameTime = time
      // Animation update
      if (!dragRef.current.active && autoRotate) {
        angleRef.current += velRef.current
        // Smoothly decay extra velocity to base speed
        velRef.current += (0.007 - velRef.current) * 0.04
      }

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, size, size)

      const cx = size / 2
      const cy = size / 2 - 2
      const r = size * 0.38

      // 1. Ambient Radial Glow Aura
      const glowGrad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.5)
      glowGrad.addColorStop(0, palette.glowCore)
      glowGrad.addColorStop(0.5, palette.glowMid)
      glowGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = glowGrad
      ctx.beginPath()
      ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2)
      ctx.fill()

      // 2. Soft Contact Drop Shadow
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(cx, cy + r * 1.08, r * 0.72, r * 0.18, 0, 0, Math.PI * 2)
      const shadowGrad = ctx.createRadialGradient(cx, cy + r * 1.08, 0, cx, cy + r * 1.08, r * 0.72)
      shadowGrad.addColorStop(0, 'rgba(0,0,0,0.35)')
      shadowGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = shadowGrad
      ctx.fill()
      ctx.restore()

      // 3. 3D Diamond Geometry Generation
      const rot = angleRef.current
      const pitch = pitchRef.current
      const numSides = 8

      // Vertices in 3D: [x, y, z]
      // Table vertices (top octagon)
      const tableRadius = r * 0.52
      const tableY = -r * 0.52
      const tableVerts = []
      for (let i = 0; i < numSides; i++) {
        const a = (i / numSides) * Math.PI * 2 + rot
        tableVerts.push(project3D(tableRadius * Math.cos(a), tableY, tableRadius * Math.sin(a), pitch, cx, cy))
      }

      // Girdle vertices (equator ring)
      const girdleRadius = r * 0.88
      const girdleY = -r * 0.04
      const girdleVerts = []
      for (let i = 0; i < numSides; i++) {
        const a = ((i + 0.5) / numSides) * Math.PI * 2 + rot
        girdleVerts.push(project3D(girdleRadius * Math.cos(a), girdleY, girdleRadius * Math.sin(a), pitch, cx, cy))
      }

      // Culet point (bottom cone tip)
      const culetPoint = project3D(0, r * 0.95, 0, pitch, cx, cy)

      // Light Vector
      const lx = 0.35
      const ly = -0.7
      const lz = 0.6
      const lLen = Math.sqrt(lx * lx + ly * ly + lz * lz)
      const light = [lx / lLen, ly / lLen, lz / lLen]

      // Draw Pavilion Facets (Bottom triangles: girdle[i] -> girdle[i+1] -> culet)
      for (let i = 0; i < numSides; i++) {
        const next = (i + 1) % numSides
        const p1 = girdleVerts[i]
        const p2 = girdleVerts[next]
        const p3 = culetPoint

        const normZ = (p2.x - p1.x) * (p3.y - p1.y) - (p2.y - p1.y) * (p3.x - p1.x)
        if (normZ < 0) {
          const depthShade = Math.sin((i / numSides) * Math.PI * 2 + rot) * 0.25 + 0.75
          ctx.beginPath()
          ctx.moveTo(p1.x, p1.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.lineTo(p3.x, p3.y)
          ctx.closePath()

          const pavGrad = ctx.createLinearGradient(p1.x, p1.y, p3.x, p3.y)
          pavGrad.addColorStop(0, colorWithAlpha(palette.dark, 0.95 * depthShade))
          pavGrad.addColorStop(1, colorWithAlpha(palette.mid || palette.primary, 0.85 * depthShade))
          ctx.fillStyle = pavGrad
          ctx.fill()
          ctx.strokeStyle = colorWithAlpha(palette.light, 0.3)
          ctx.lineWidth = 0.6
          ctx.stroke()
        }
      }

      // Draw Crown Facets (Upper triangles connecting table and girdle)
      for (let i = 0; i < numSides; i++) {
        const next = (i + 1) % numSides
        const t1 = tableVerts[i]
        const t2 = tableVerts[next]
        const g1 = girdleVerts[i]

        // Triangle 1: table[i] -> table[next] -> girdle[i]
        const normZ1 = (t2.x - t1.x) * (g1.y - t1.y) - (t2.y - t1.y) * (g1.x - t1.x)
        if (normZ1 < 0) {
          const facing = Math.cos((i / numSides) * Math.PI * 2 + rot)
          const bright = Math.max(0.2, Math.min(1.0, 0.55 + facing * 0.45))
          ctx.beginPath()
          ctx.moveTo(t1.x, t1.y)
          ctx.lineTo(t2.x, t2.y)
          ctx.lineTo(g1.x, g1.y)
          ctx.closePath()

          ctx.fillStyle = colorWithAlpha(palette.primary, 0.85 * bright)
          ctx.fill()
          ctx.strokeStyle = colorWithAlpha(palette.highlight, 0.5 * bright)
          ctx.lineWidth = 0.7
          ctx.stroke()
        }

        // Triangle 2: table[next] -> girdle[next] -> girdle[i]
        const g2 = girdleVerts[next]
        const normZ2 = (g2.x - t2.x) * (g1.y - t2.y) - (g2.y - t2.y) * (g1.x - t2.x)
        if (normZ2 > 0) {
          const facing = Math.sin(((i + 0.5) / numSides) * Math.PI * 2 + rot)
          const bright = Math.max(0.3, Math.min(1.0, 0.6 + facing * 0.4))
          ctx.beginPath()
          ctx.moveTo(t2.x, t2.y)
          ctx.lineTo(g2.x, g2.y)
          ctx.lineTo(g1.x, g1.y)
          ctx.closePath()

          ctx.fillStyle = colorWithAlpha(palette.light, 0.9 * bright)
          ctx.fill()
          ctx.strokeStyle = colorWithAlpha(palette.highlight, 0.6 * bright)
          ctx.lineWidth = 0.7
          ctx.stroke()
        }
      }

      // Draw Table (Flat Top Octagon)
      ctx.beginPath()
      tableVerts.forEach((v, idx) => {
        if (idx === 0) ctx.moveTo(v.x, v.y)
        else ctx.lineTo(v.x, v.y)
      })
      ctx.closePath()

      const tableGrad = ctx.createLinearGradient(
        tableVerts[0].x, tableVerts[0].y,
        tableVerts[4].x, tableVerts[4].y
      )
      tableGrad.addColorStop(0, colorWithAlpha(palette.highlight, 0.95))
      tableGrad.addColorStop(0.45, colorWithAlpha(palette.primary, 0.9))
      tableGrad.addColorStop(1, colorWithAlpha(palette.light, 0.85))

      ctx.fillStyle = tableGrad
      ctx.fill()
      ctx.strokeStyle = colorWithAlpha('#ffffff', 0.8)
      ctx.lineWidth = 1.0
      ctx.stroke()

      // 4. Traveling Specular Star Sparkles
      sparklesRef.current.forEach((sp, idx) => {
        sp.progress = (sp.progress + 0.012) % 1.0
        const v = tableVerts[(sp.facetIdx + idx * 3) % numSides]
        if (v) {
          const sparkleAlpha = Math.sin(sp.progress * Math.PI)
          if (sparkleAlpha > 0.1) {
            const sparkleRadius = sp.scale * Math.max(2.5, (size / 100) * (9 + sparkleAlpha * 5))
            drawSparkle(ctx, v.x, v.y, sparkleRadius, sparkleAlpha)
          }
        }
      })

      ctx.restore()
      schedule()
    }

    wakeRef.current = () => {
      if (!animId && isVisible()) animId = requestAnimationFrame(render)
    }

    let io = null
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
        if (inView) schedule()
        else stop()
      }, { threshold: 0.05 })
      io.observe(canvas)
    }

    const onVisibility = () => {
      if (isVisible()) schedule()
      else stop()
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibility)
    }

    render(0)

    return () => {
      stop()
      wakeRef.current = null
      if (io) io.disconnect()
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility)
      }
    }
  }, [tier, color, size, autoRotate, interactive])

  // Touch / Mouse Rotation Handlers
  const handlePointerDown = e => {
    if (!interactive) return
    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0
    dragRef.current = {
      active: true,
      startX: clientX,
      lastX: clientX,
    }
    wakeRef.current?.()
  }

  const handlePointerMove = e => {
    if (!interactive || !dragRef.current.active) return
    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0
    const dx = clientX - dragRef.current.lastX
    dragRef.current.lastX = clientX

    angleRef.current += dx * 0.015
    velRef.current = dx * 0.008
    wakeRef.current?.()
  }

  const handlePointerUp = () => {
    dragRef.current.active = false
  }

  return (
    <div
      className={`subscription-gem-wrap ${className}`}
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        userSelect: 'none',
        touchAction: interactive ? 'none' : 'auto',
        cursor: interactive ? 'grab' : 'default',
        ...style,
      }}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: size,
          height: size,
          display: 'block',
        }}
      />
    </div>
  )
}

/**
 * 3D isometric projection helper with pitch tilt
 */
function project3D(x, y, z, pitch, cx, cy) {
  const cosP = Math.cos(pitch)
  const sinP = Math.sin(pitch)
  const projY = y * cosP - z * sinP
  const projZ = y * sinP + z * cosP

  // Subtle perspective scale
  const perspective = 1 / (1 + projZ * 0.0018)
  return {
    x: cx + x * perspective,
    y: cy + projY * perspective,
    z: projZ,
  }
}

/**
 * 4-Point Specular Star Sparkle
 */
function drawSparkle(ctx, x, y, radius, alpha) {
  const safeAlpha = Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 0.8
  const safeRadius = Number.isFinite(radius) ? Math.max(0, radius) : 10
  ctx.save()
  ctx.fillStyle = `rgba(255, 255, 255, ${safeAlpha.toFixed(2)})`
  ctx.beginPath()

  const inner = safeRadius * 0.18
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    ctx.lineTo(x + Math.cos(a) * safeRadius, y + Math.sin(a) * safeRadius)
    ctx.lineTo(x + Math.cos(a + Math.PI / 4) * inner, y + Math.sin(a + Math.PI / 4) * inner)
  }
  ctx.closePath()
  ctx.fill()

  // Central bright nucleus
  ctx.fillStyle = `rgba(255, 255, 255, ${(safeAlpha * 0.9).toFixed(2)})`
  ctx.beginPath()
  ctx.arc(x, y, safeRadius * 0.22, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/**
 * Hex to RGBA utility with defensive fallback
 */
function colorWithAlpha(hex, alpha) {
  const safeAlpha = Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1
  if (!hex || typeof hex !== 'string') return `rgba(2, 132, 199, ${safeAlpha.toFixed(2)})`
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex
  let c = hex.replace('#', '')
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]
  const num = parseInt(c, 16) || 0
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  return `rgba(${r}, ${g}, ${b}, ${safeAlpha.toFixed(2)})`
}

/**
 * Palette configs for each Tier
 */
function getTierPalette(tier, customColor) {
  if (customColor && !['basic', 'plus', 'premium'].includes(tier)) {
    return {
      primary: customColor,
      mid: colorWithAlpha(customColor, 0.9),
      light: colorWithAlpha(customColor, 0.75),
      dark: colorWithAlpha(customColor, 0.4),
      highlight: '#ffffff',
      glowCore: colorWithAlpha(customColor, 0.45),
      glowMid: colorWithAlpha(customColor, 0.15),
    }
  }
  switch (tier) {
    case 'basic':
      return {
        primary: '#64748b',
        mid: '#64748b',
        light: '#94a3b8',
        dark: '#334155',
        highlight: '#f8fafc',
        glowCore: 'rgba(148, 163, 184, 0.35)',
        glowMid: 'rgba(100, 116, 139, 0.12)',
      }
    case 'premium':
      return {
        primary: '#8b5cf6',
        mid: '#7c3aed',
        light: '#c084fc',
        dark: '#581c87',
        highlight: '#faf5ff',
        glowCore: 'rgba(192, 132, 252, 0.45)',
        glowMid: 'rgba(139, 92, 246, 0.15)',
      }
    case 'plus':
    default:
      return {
        primary: '#0284c7',
        mid: '#0369a1',
        light: '#38bdf8',
        dark: '#075985',
        highlight: '#f0f9ff',
        glowCore: 'rgba(56, 189, 248, 0.45)',
        glowMid: 'rgba(2, 132, 199, 0.15)',
      }
  }
}
