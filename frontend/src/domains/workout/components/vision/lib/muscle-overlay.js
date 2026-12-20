import { canonicalMuscle, MUSCLE_NAME, MUSCLES, musclesOf } from '@domains/exercises/lib/muscles.js'
import { smOf } from '@domains/exercises/lib/exercises.js'
import { getLang, RTL_LANGS, t } from '@shared/lib/i18n/i18n.js'
import { calculateAngle } from '@domains/workout/lib/vision/biomechanics.js'

function groups(values) {
  const list = Array.isArray(values) ? values : [values]
  return [...new Set(list.map(canonicalMuscle).filter(key => MUSCLES.includes(key)))]
}

export function muscleTargets(ex = {}) {
  const main = ex.primaries?.length ? ex.primaries : ex.primaryMuscles || ex.primary
  let primary = groups(main?.length ? main : ex.tg)
  const helpers = ex.secondaries?.length ? ex.secondaries : ex.secondaryMuscles || ex.secondary || smOf(ex)
  const secondary = groups(helpers)
  if (!primary.length && (ex.muscleWeights || ex.muscleSnapshot || ex.muscleGroups || ex.muscles || ex.targetMuscles)) {
    const weights = musclesOf(ex)
    const keys = groups(Object.keys(weights))
    const max = Math.max(...keys.map(key => weights[key]))
    const weighted = ex.muscleWeights || ex.muscleSnapshot?.muscleWeights
    primary = keys.filter(key => weights[key] === max && (weighted || max === 1))
    secondary.push(...keys.filter(key => !primary.includes(key)))
  }
  if (!primary.length) secondary.push(...groups(ex.mg))
  if (!primary.length) primary = groups(ex.bp)
  return { primary, secondary: [...new Set(secondary)].filter(key => !primary.includes(key)) }
}

export const visibleTargets = targets => targets.primary.length ? targets.primary : targets.secondary

export const muscleNames = keys => keys.map(key => t(MUSCLE_NAME[key])).join(RTL_LANGS.has(getLang()) ? '، ' : ', ')

export const normalizeBody = body => (body === 'female' ? 'female' : 'male')

/**
 * Derive biomechanical calibration factors from the user's profile (gender, height, weight,
 * latest weigh-in, optional waist/hip measurements). Uses allometric scaling (r ∝ √(BMI / ref))
 * so muscle girth fits lean and muscular/heavier athletes accurately.
 */
export function resolveAthleteProfile(state = {}) {
  const prof = state?.profile || state || {}
  const rawGender = prof.gender || state?.body
  const body = rawGender === 'female' ? 'female' : 'male'

  const rawHeight = Number(prof.heightCm)
  const heightCm = Number.isFinite(rawHeight) && rawHeight >= 120 && rawHeight <= 230 ? rawHeight : null

  const bwList = Array.isArray(state?.bodyweight) ? state.bodyweight : []
  const latestBw = bwList.length ? Number(bwList[bwList.length - 1]?.w) : NaN
  const rawWeight = Number(prof.weightKg) || latestBw
  const weightKg = Number.isFinite(rawWeight) && rawWeight >= 30 && rawWeight <= 220 ? rawWeight : null

  let bmi = null
  let buildScale = 1
  if (heightCm && weightKg) {
    const hm = heightCm / 100
    bmi = Number((weightKg / (hm * hm)).toFixed(1))
    const refBmi = body === 'female' ? 21.5 : 23.0
    buildScale = Number(Math.max(.84, Math.min(1.24, Math.sqrt(bmi / refBmi))).toFixed(3))
  }

  const m = prof.bodyMeasurements || {}
  const waist = Number(m.waist)
  const hips = Number(m.hips)
  const chest = Number(m.chest)
  let waistPinchOverride = null
  if (Number.isFinite(waist) && waist > 40) {
    const ref = Number.isFinite(hips) && hips > waist ? hips : (Number.isFinite(chest) && chest > waist ? chest : null)
    if (ref) {
      const ratio = waist / ref // e.g. 0.70 hourglass vs 0.90 straight
      waistPinchOverride = Number(Math.max(.02, Math.min(.20, (0.94 - ratio) * .65)).toFixed(3))
    }
  }

  const heightScale = heightCm ? Number(Math.max(.85, Math.min(1.18, heightCm / 172)).toFixed(3)) : 1
  return { body, heightCm, weightKg, bmi, buildScale, heightScale, waistPinchOverride }
}

// Keep the last moving arm through the return phase so the rep pulse stays on it.
export function curlSide(pose, aspect, previous) {
  if (!pose.poseVisible || !pose.landmarks || pose.state === 'IDLE') return null
  const angles = [0, 1].map(offset => {
    const points = [11, 13, 15].map(index => pose.landmarks[index + offset])
    if (points.some(p => !p || (p.visibility ?? 1) < .6)) return null
    return calculateAngle(...points.map(p => ({ x: p.x * aspect, y: p.y })))
  })
  const [left, right] = angles
  if (left == null || right == null) return previous
  if (left < 125 && right < 125) return null
  if (Math.min(left, right) < 125 && Math.abs(left - right) > 35) return left < right ? 'L' : 'R'
  return previous
}

// Separate anatomical profiles for male and female physiques: distinct muscle proportions,
// chest geometry, waist curvature, glute/shoulder balance, and tissue shading tone.
export const BODY_PROFILES = {
  male: {
    waistPinch: .03,
    striationDepth: .34,
    baseAlpha: .48,
    palette: {
      deep: [76, 12, 30],
      edge: [118, 18, 42],
      mid: [188, 34, 54],
      active: [242, 86, 46],
      hot: [255, 198, 126],
      glow: [239, 68, 68],
      glowActive: [251, 146, 60],
      groove: 'rgba(54,6,20,',
    },
    limbScale: {
      deltoids: 1.12,
      biceps: 1.10,
      triceps: 1.10,
      forearm: 1.08,
      quadriceps: 1.06,
      hamstring: 1.04,
      adductors: 1.00,
      'hip-flexors': 1.00,
      gluteal: .96,
      calves: 1.06,
      tibialis: 1.00,
    },
    trunk: {
      // Male pectoralis major: 3 converging fan heads (clavicular, sternocostal, abdominal)
      chest: [
        { x: .09, y: .06, u: .93, v: .11, r: .058, shape: 'fan', taper: .48 },
        { x: .06, y: .19, u: .94, v: .14, r: .072, shape: 'fan', taper: .42 },
        { x: .09, y: .32, u: .91, v: .18, r: .064, shape: 'fan', taper: .38 },
      ],
      trapezius: [
        { x: .08, y: -.15, u: .91, v: .05, r: .088, shape: 'fan', taper: .45 },
        { x: .06, y: .04, u: .68, v: .22, r: .066, shape: 'fan', taper: .55 },
      ],
      'upper-back': [
        { x: .24, y: .62, u: .90, v: .12, r: .125, shape: 'fan', taper: .52 },
        { x: .30, y: .36, u: .88, v: .07, r: .095, shape: 'fan', taper: .50 },
      ],
      'lower-back': [
        { x: .22, y: .48, u: .24, v: .95, r: .085, shape: 'fusiform' },
      ],
      obliques: [
        { x: .91, y: .37, u: .76, v: .88, r: .082, shape: 'ribbon' },
        { x: .78, y: .45, u: .64, v: .85, r: .058, shape: 'ribbon' },
      ],
      serratus: [
        { x: .91, y: .25, u: .67, v: .34, r: .038, shape: 'teardrop' },
        { x: .92, y: .34, u: .67, v: .43, r: .038, shape: 'teardrop' },
        { x: .89, y: .43, u: .68, v: .52, r: .036, shape: 'teardrop' },
      ],
      // Sculpted 4-tier rectus abdominis blocks tapering slightly toward the pelvis
      abs: [
        { x: .24, y: .35, u: .24, v: .48, r: .072, shape: 'block' },
        { x: .23, y: .49, u: .22, v: .62, r: .070, shape: 'block' },
        { x: .21, y: .63, u: .20, v: .76, r: .066, shape: 'block' },
        { x: .19, y: .77, u: .16, v: .92, r: .058, shape: 'teardrop' },
      ],
    },
  },
  female: {
    waistPinch: .14,
    striationDepth: .24,
    baseAlpha: .44,
    palette: {
      deep: [82, 14, 38],
      edge: [130, 24, 56],
      mid: [198, 42, 74],
      active: [246, 98, 76],
      hot: [255, 208, 156],
      glow: [244, 63, 94],
      glowActive: [251, 146, 92],
      groove: 'rgba(64,10,28,',
    },
    limbScale: {
      deltoids: .85,
      biceps: .83,
      triceps: .83,
      forearm: .82,
      quadriceps: .97,
      hamstring: .98,
      adductors: .96,
      'hip-flexors': .95,
      gluteal: 1.16,
      calves: .92,
      tibialis: .90,
    },
    trunk: {
      // Female upper-pectoral / clavicular fan seated naturally above the bust line
      chest: [
        { x: .10, y: .06, u: .90, v: .10, r: .048, shape: 'fan', taper: .46 },
        { x: .12, y: .16, u: .88, v: .14, r: .052, shape: 'fan', taper: .40 },
      ],
      trapezius: [
        { x: .10, y: -.10, u: .88, v: .05, r: .066, shape: 'fan', taper: .42 },
        { x: .08, y: .05, u: .62, v: .20, r: .052, shape: 'fan', taper: .52 },
      ],
      'upper-back': [
        { x: .28, y: .58, u: .86, v: .13, r: .102, shape: 'fan', taper: .48 },
        { x: .34, y: .36, u: .84, v: .09, r: .078, shape: 'fan', taper: .46 },
      ],
      'lower-back': [
        { x: .21, y: .50, u: .23, v: .94, r: .072, shape: 'fusiform' },
      ],
      obliques: [
        { x: .86, y: .39, u: .78, v: .86, r: .068, shape: 'ribbon' },
      ],
      serratus: [
        { x: .87, y: .27, u: .65, v: .36, r: .030, shape: 'teardrop' },
        { x: .87, y: .36, u: .65, v: .45, r: .030, shape: 'teardrop' },
      ],
      // Sleek elongated athletic rectus abdominis lines following an hourglass waist
      abs: [
        { x: .21, y: .34, u: .19, v: .61, r: .060, shape: 'ribbon' },
        { x: .19, y: .62, u: .16, v: .89, r: .056, shape: 'teardrop' },
      ],
    },
  },
}

// Cool anatomical cyan-teal palette for secondary / stabilizer muscles so they clearly
// complement primary crimson target muscles without competing for visual focus.
const SECONDARY_PALETTE = {
  deep: [10, 52, 74],
  edge: [14, 92, 124],
  mid: [34, 168, 206],
  active: [56, 208, 238],
  hot: [186, 244, 255],
  glow: [34, 211, 238],
  glowActive: [103, 232, 249],
  groove: 'rgba(8,40,62,',
}

// Nominal anatomical limb-to-torso ratios so foreshortened limbs keep true girth.
const BONE_RATIO = {
  arm: .58,
  forearm: .50,
  thigh: .82,
  shin: .78,
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function mixColor(a, b, ratio) {
  const k = clamp(ratio, 0, 1)
  const r = Math.round(a[0] + (b[0] - a[0]) * k)
  const g = Math.round(a[1] + (b[1] - a[1]) * k)
  const bl = Math.round(a[2] + (b[2] - a[2]) * k)
  return `rgb(${r},${g},${bl})`
}

/**
 * Trace realistic anatomical muscle silhouettes rather than a single generic oval.
 * Local coordinates: origin at (0, 0), insertion at (length, 0).
 */
function traceContour(ctx, length, width, shape = 'fusiform', taper = .55) {
  ctx.beginPath()
  if (shape === 'teardrop') {
    // Broad rounded proximal head tapering smoothly into a slender distal tendon
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(length * .14, -width * 1.38, length * .46, -width * 1.18, length, 0)
    ctx.bezierCurveTo(length * .46, width * 1.18, length * .14, width * 1.38, 0, 0)
    return
  }
  if (shape === 'fan') {
    // Broad splayed origin (sternum / spine / iliac crest) converging into a focused insertion
    const w0 = width * 1.18
    const w1 = width * Math.max(.26, taper)
    ctx.moveTo(0, -w0 * .78)
    ctx.bezierCurveTo(length * .30, -w0 * 1.08, length * .74, -w1 * 1.18, length, -w1 * .18)
    ctx.quadraticCurveTo(length * 1.02, 0, length, w1 * .18)
    ctx.bezierCurveTo(length * .74, w1 * 1.18, length * .30, w0 * 1.08, 0, w0 * .78)
    ctx.quadraticCurveTo(-length * .05, 0, 0, -w0 * .78)
    return
  }
  if (shape === 'block') {
    // Sculpted anatomical muscle segment (e.g. rectus abdominis pack) with soft organic corners
    const w = width * 1.06
    ctx.moveTo(length * .14, -w * .94)
    ctx.bezierCurveTo(length * .42, -w * 1.12, length * .62, -w * 1.12, length * .86, -w * .92)
    ctx.quadraticCurveTo(length * 1.02, 0, length * .86, w * .92)
    ctx.bezierCurveTo(length * .62, w * 1.12, length * .42, w * 1.12, length * .14, w * .94)
    ctx.quadraticCurveTo(-length * .02, 0, length * .14, -w * .94)
    return
  }
  if (shape === 'ribbon') {
    // Elongated athletic band (obliques, sleek abs, tibialis)
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(length * .18, -width * 1.14, length * .82, -width * 1.08, length, 0)
    ctx.bezierCurveTo(length * .82, width * 1.08, length * .18, width * 1.14, 0, 0)
    return
  }
  // Default 'fusiform': sculpted spindle with realistic fuller proximal belly & distal taper
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(length * .22, -width * 1.32, length * .68, -width * 1.12, length, 0)
  ctx.bezierCurveTo(length * .68, width * 1.16, length * .22, width * 1.34, 0, 0)
}

function drawMuscleHead(ctx, start, end, radius, intensity, pulse, now, profile, opts = {}) {
  const dx = end.x - start.x
  const dy = end.y - start.y
  const length = Math.hypot(dx, dy)
  if (length < 5 || radius < 1.8) return

  const { shape = 'fusiform', taper = .52, tendonEnd = true, tendonStart = true } = opts
  const pal = profile.palette
  const act = Math.min(1, intensity * .85 + pulse * .65)
  const sec = now * .001
  const breath = .5 + .5 * Math.sin(sec * (2.2 + act * 2.4))
  // Realistic contraction swelling: belly thickens subtly at peak ROM & rep pulse
  const bulge = 1 + intensity * .13 + pulse * .11 + breath * .018
  const width = radius * bulge

  const deepColor = mixColor(pal.deep, pal.edge, act * .55)
  const edgeColor = mixColor(pal.edge, pal.mid, act * .72)
  const midColor = mixColor(pal.mid, pal.active, act)
  const hotColor = mixColor(pal.active, pal.hot, Math.min(1, act * 1.1))
  const glowColor = mixColor(pal.glow, pal.glowActive, act)

  ctx.save()
  ctx.translate(start.x, start.y)
  ctx.rotate(Math.atan2(dy, dx))

  // 1. Subcutaneous volumetric base — semi-translucent so user's skin/lighting integrates naturally
  ctx.globalAlpha = Math.min(.84, profile.baseAlpha + .24 * intensity + .15 * pulse + .02 * breath)
  const fill = ctx.createLinearGradient(0, -width * 1.25, 0, width * 1.25)
  fill.addColorStop(0, deepColor)
  fill.addColorStop(.24, hotColor)
  fill.addColorStop(.52, midColor)
  fill.addColorStop(.80, edgeColor)
  fill.addColorStop(1, deepColor)

  traceContour(ctx, length, width, shape, taper)
  ctx.fillStyle = fill
  ctx.shadowColor = glowColor
  ctx.shadowBlur = width * (.24 + act * .55 + breath * .12)
  ctx.fill()
  ctx.shadowBlur = 0

  // 2. Clipped anatomical details: fascicle grooves, myofibrils, tendon aponeurosis & contraction core
  if (typeof ctx.clip === 'function') {
    ctx.save()
    traceContour(ctx, length, width, shape, taper)
    ctx.clip()

    // Arterial oxygenation core inside the thickest portion of the muscle belly
    if (typeof ctx.createRadialGradient === 'function') {
      const cx = length * (shape === 'teardrop' ? .34 : .44)
      const coreR = Math.max(length * .38, width * 1.45)
      const core = ctx.createRadialGradient(cx, -width * .14, width * .08, cx, 0, coreR)
      core.addColorStop(0, `rgba(255,232,196,${(.16 + act * .42 + breath * .05).toFixed(3)})`)
      core.addColorStop(.48, `rgba(255,134,82,${(.08 + act * .24).toFixed(3)})`)
      core.addColorStop(1, 'rgba(255,80,60,0)')
      ctx.fillStyle = core
      ctx.fillRect(-width, -width * 1.8, length + width * 2, width * 3.6)

      // Silvery-white tendinous origin & insertion transitions (aponeurosis)
      const tendonPoints = []
      if (tendonStart) tendonPoints.push(0)
      if (tendonEnd) tendonPoints.push(length)
      for (const tx of tendonPoints) {
        const tr = Math.max(7, length * .19)
        const tendon = ctx.createRadialGradient(tx, 0, 0, tx, 0, tr)
        tendon.addColorStop(0, `rgba(248,236,228,${(.44 + act * .18).toFixed(3)})`)
        tendon.addColorStop(.55, `rgba(232,208,198,${(.18 + act * .08).toFixed(3)})`)
        tendon.addColorStop(1, 'rgba(220,190,180,0)')
        ctx.fillStyle = tendon
        ctx.fillRect(tx - tr, -width * 1.5, tr * 2, width * 3)
      }
    }

    // Subtle organic bio-contraction wave (only noticeable during active effort)
    if (act > .08) {
      const waveSpeed = .55 + act * .95
      const wavePos = ((sec * waveSpeed) % 1.45) - .22
      const wx = wavePos * length
      const band = Math.max(10, length * .22)
      const waveGrad = ctx.createLinearGradient(wx - band, 0, wx + band, 0)
      waveGrad.addColorStop(0, 'rgba(255,240,214,0)')
      waveGrad.addColorStop(.5, `rgba(255,242,218,${(.12 + act * .26 + pulse * .20).toFixed(3)})`)
      waveGrad.addColorStop(1, 'rgba(255,240,214,0)')
      ctx.fillStyle = waveGrad
      ctx.fillRect(wx - band, -width * 1.6, band * 2, width * 3.2)
    }

    // Realistic paired anatomical striations: dark epimysium micro-grooves + warm myofibrils
    ctx.lineCap = 'round'
    const strands = shape === 'block' ? 3 : 4
    for (let i = -strands; i <= strands; i++) {
      const ratio = i / strands
      const startY = shape === 'fan' ? width * ratio * .92 : 0
      const endY = shape === 'fan' ? width * ratio * taper * .32 : 0
      const bend = width * ratio * (shape === 'teardrop' ? 1.05 : .98)
      const centerWeight = 1 - Math.abs(ratio) * .5

      // Dark groove
      ctx.strokeStyle = `${pal.groove}${(profile.striationDepth * centerWeight).toFixed(3)})`
      ctx.lineWidth = Math.max(.5, width * .048)
      ctx.beginPath()
      ctx.moveTo(0, startY)
      ctx.bezierCurveTo(length * .25, bend * 1.08 + .9, length * .70, bend * .92 + .9, length, endY)
      ctx.stroke()

      // Fine warm fiber highlight just above each groove
      ctx.strokeStyle = `rgba(255,222,202,${((.14 + act * .24) * centerWeight).toFixed(3)})`
      ctx.lineWidth = Math.max(.45, width * (.032 + centerWeight * .018))
      ctx.beginPath()
      ctx.moveTo(0, startY)
      ctx.bezierCurveTo(length * .25, bend * 1.04, length * .70, bend * .90, length, endY)
      ctx.stroke()
    }

    // Soft 3D curved specular sheen along the upper anatomical ridge
    const sheen = ctx.createLinearGradient(0, -width * 1.05, 0, -width * .08)
    sheen.addColorStop(0, `rgba(255,244,236,${(.22 + act * .14).toFixed(3)})`)
    sheen.addColorStop(1, 'rgba(255,244,236,0)')
    ctx.fillStyle = sheen
    ctx.beginPath()
    ctx.moveTo(length * .10, -width * .14)
    ctx.bezierCurveTo(length * .28, -width * .98, length * .66, -width * .88, length * .90, -width * .14)
    ctx.bezierCurveTo(length * .62, -width * .44, length * .32, -width * .48, length * .10, -width * .14)
    ctx.fill()

    ctx.restore()
  } else {
    // Lightweight fallback striations for minimal canvas mocks
    ctx.strokeStyle = 'rgba(255,226,198,.48)'
    for (let i = -3; i <= 3; i++) {
      const bend = width * i * .34
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(length * .24, bend, length * .72, bend, length, 0)
      ctx.stroke()
    }
  }

  // 3. Soft organic contour edge (replaces thick cartoonish outline)
  traceContour(ctx, length, width, shape, taper)
  ctx.strokeStyle = `rgba(255,216,194,${(.22 + act * .24).toFixed(3)})`
  ctx.lineWidth = Math.max(.65, width * .036)
  ctx.stroke()

  ctx.restore()
}

/**
 * Compute perpendicular unit vector pointing toward the anatomical anterior (front) side
 * of a limb using the kinematic joint bend (elbow flexes anteriorly; knee flexes posteriorly),
 * returning both direction and a [0..1] side-projection weight so front-view straight limbs
 * stay centered while 3/4 and side-view limbs shift cleanly onto their anterior/posterior face.
 */
function limbNormal(a, b, nextJoint, invertBend, fallbackSign, torsoTurn = 1) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy)
  if (len < 1e-4) return { x: 0, y: 0, len: 0, weight: 0 }
  const px = -dy / len
  const py = dx / len
  let sign = fallbackSign
  let bendWeight = 0
  if (nextJoint) {
    const nx = nextJoint.x - b.x
    const ny = nextJoint.y - b.y
    const nLen = Math.hypot(nx, ny)
    if (nLen > len * .25) {
      const cross = (dx * ny - dy * nx) / (len * nLen)
      if (Math.abs(cross) > .20) {
        sign = (cross > 0 ? 1 : -1) * (invertBend ? -1 : 1)
        bendWeight = clamp((Math.abs(cross) - .18) * 1.8, 0, 1)
      }
    }
  }
  const turnWeight = clamp((.82 - torsoTurn) * 2.1, 0, 1)
  const weight = Math.max(bendWeight, turnWeight)
  return { x: px * sign, y: py * sign, len, weight }
}

function shinPosteriorNormal(knee, ankle, hip, heel, foot, fallbackSign, torsoTurn = 1) {
  const dx = ankle.x - knee.x
  const dy = ankle.y - knee.y
  const len = Math.hypot(dx, dy)
  if (len < 1e-4) return { x: 0, y: 0, weight: 0 }
  const px = -dy / len
  const py = dx / len
  let sign = fallbackSign
  let dirWeight = 0
  if (heel && foot) {
    const fx = heel.x - foot.x
    const fy = heel.y - foot.y
    const fLen = Math.hypot(fx, fy)
    if (fLen > len * .12) {
      const dot = (fx * px + fy * py) / fLen
      if (Math.abs(dot) > .25) {
        sign = dot > 0 ? 1 : -1
        dirWeight = clamp(Math.abs(dot) * 1.4, 0, 1)
      }
    }
  } else if (hip) {
    const hx = hip.x - knee.x
    const hy = hip.y - knee.y
    const hLen = Math.hypot(hx, hy)
    if (hLen > len * .3) {
      const dot = (hx * px + hy * py) / hLen
      if (Math.abs(dot) > .22) {
        sign = dot > 0 ? 1 : -1
        dirWeight = clamp((Math.abs(dot) - .18) * 1.8, 0, 1)
      }
    }
  }
  const turnWeight = clamp((.82 - torsoTurn) * 2.1, 0, 1)
  return { x: px * sign, y: py * sign, weight: Math.max(dirWeight, turnWeight) }
}

function estimateBodyScale(point) {
  const lSh = point(11)
  const rSh = point(12)
  const lHip = point(23)
  const rHip = point(24)
  const torsoSamples = []
  if (lSh && lHip) torsoSamples.push(Math.hypot(lSh.x - lHip.x, lSh.y - lHip.y))
  if (rSh && rHip) torsoSamples.push(Math.hypot(rSh.x - rHip.x, rSh.y - rHip.y))
  const torsoH = torsoSamples.length
    ? torsoSamples.reduce((s, v) => s + v, 0) / torsoSamples.length
    : null
  const shoulderW = lSh && rSh ? Math.hypot(lSh.x - rSh.x, lSh.y - rSh.y) : null
  const scale = torsoH || (shoulderW ? shoulderW * 1.45 : null)
  const torsoTurn = torsoH && shoulderW ? clamp(shoulderW / (torsoH * .60), .35, 1) : 1
  return { scale, torsoTurn, lSh, rSh, lHip, rHip }
}

// Compute foreshortening-resistant anatomical girth basis for a limb segment.
function limbGirthBasis(boneLen, bodyScale, ratio) {
  if (!bodyScale) return boneLen
  const expected = bodyScale * ratio
  return clamp(Math.max(boneLen, expected * .76), boneLen * .78, expected * 1.18)
}

function drawLimbGroup(ctx, key, offset, point, bodyInfo, profile, mirrored, intensity, pulse, now) {
  const mult = profile.limbScale[key] ?? 1
  const outSign = (offset ? -1 : 1) * (mirrored ? -1 : 1)
  const nose = point(0)

  // Determine anterior facing sign in side view from nose relative to shoulder midpoint
  const facingSign = (() => {
    const shMid = bodyInfo.lSh && bodyInfo.rSh
      ? { x: (bodyInfo.lSh.x + bodyInfo.rSh.x) / 2, y: (bodyInfo.lSh.y + bodyInfo.rSh.y) / 2 }
      : (bodyInfo.lSh || bodyInfo.rSh)
    if (nose && shMid && bodyInfo.torsoTurn < .65) {
      return nose.x >= shMid.x ? 1 : -1
    }
    return null
  })()

  const head = (start, end, radius, opts) =>
    drawMuscleHead(ctx, start, end, radius * mult, intensity, pulse, now, profile, opts)

  const segmentPoint = (a, b, f, nx = 0, ny = 0, shiftPx = 0) => ({
    x: a.x + (b.x - a.x) * f + nx * shiftPx,
    y: a.y + (b.y - a.y) * f + ny * shiftPx,
  })

  if (key === 'biceps' || key === 'triceps' || key === 'deltoids') {
    const sh = point(11 + offset)
    const el = point(13 + offset)
    if (!sh || !el) return
    const wr = point(15 + offset)
    const otherSh = point(12 - offset)
    const boneLen = Math.hypot(el.x - sh.x, el.y - sh.y)
    if (boneLen < 6) return
    const girth = limbGirthBasis(boneLen, bodyInfo.scale, BONE_RATIO.arm)
    // Unit lateral vector pointing outward from torso across the shoulder
    let outX = -(el.y - sh.y) / boneLen * outSign
    let outY = (el.x - sh.x) / boneLen * outSign
    if (otherSh) {
      const ox = sh.x - otherSh.x
      const oy = sh.y - otherSh.y
      const oLen = Math.hypot(ox, oy)
      if (oLen > 8) { outX = ox / oLen; outY = oy / oLen }
    }
    // Kinematic anterior normal: elbow always bends anteriorly toward the biceps
    const ant = limbNormal(sh, el, wr, false, facingSign ?? -outSign, bodyInfo.torsoTurn)
    const aw = ant.weight

    if (key === 'biceps') {
      // Sculpted anterior biceps (long head outer-anterior + short head inner-anterior)
      const antShift = girth * .065 * aw
      const latShift = girth * .032 * (1 - aw * .5)
      const hasDual = typeof ctx.clip === 'function'
      if (hasDual) {
        head(
          segmentPoint(sh, el, .14, ant.x * antShift + outX * latShift, ant.y * antShift + outY * latShift, 1),
          segmentPoint(sh, el, .90, ant.x * antShift * .55 + outX * latShift * .35, ant.y * antShift * .55 + outY * latShift * .35, 1),
          girth * .088,
          { shape: 'fusiform' },
        )
        head(
          segmentPoint(sh, el, .19, ant.x * antShift * .85 - outX * latShift, ant.y * antShift * .85 - outY * latShift, 1),
          segmentPoint(sh, el, .89, ant.x * antShift * .48 - outX * latShift * .35, ant.y * antShift * .48 - outY * latShift * .35, 1),
          girth * .078,
          { shape: 'fusiform' },
        )
      } else {
        head(
          segmentPoint(sh, el, .16, ant.x, ant.y, antShift),
          segmentPoint(sh, el, .91, ant.x, ant.y, antShift * .5),
          girth * .125,
          { shape: 'fusiform' },
        )
      }
      return
    }

    if (key === 'triceps') {
      // Posterior horseshoe: lateral head (outer-back) + long head (inner-back)
      const postShift = girth * .075 * Math.max(.35, aw)
      const latShift = girth * .036 * (1 - aw * .4)
      head(
        segmentPoint(sh, el, .10, -ant.x * postShift + outX * latShift, -ant.y * postShift + outY * latShift, 1),
        segmentPoint(sh, el, .84, -ant.x * postShift * .55 + outX * latShift * .35, -ant.y * postShift * .55 + outY * latShift * .35, 1),
        girth * .096,
        { shape: 'teardrop' },
      )
      head(
        segmentPoint(sh, el, .14, -ant.x * postShift * .9 - outX * latShift, -ant.y * postShift * .9 - outY * latShift, 1),
        segmentPoint(sh, el, .88, -ant.x * postShift * .5 - outX * latShift * .35, -ant.y * postShift * .5 - outY * latShift * .35, 1),
        girth * .090,
        { shape: 'teardrop' },
      )
      return
    }

    // Deltoids: 3-head teardrop shoulder cap converging cleanly at deltoid tuberosity
    const ins = segmentPoint(sh, el, .40, outX, outY, girth * .02)
    // Lateral acromial cap (main outer dome)
    head(
      segmentPoint(sh, el, -.09, outX, outY, girth * .055),
      ins,
      girth * .125,
      { shape: 'teardrop', tendonStart: false },
    )
    // Anterior clavicular head
    head(
      segmentPoint(sh, el, -.06, -outX * .42 + ant.x * .58, -outY * .42 + ant.y * .58, girth * .085),
      segmentPoint(sh, el, .36, ant.x * .25, ant.y * .25, girth * .02),
      girth * .092,
      { shape: 'teardrop', tendonStart: false },
    )
    // Posterior spinal head
    head(
      segmentPoint(sh, el, -.05, outX * .35 - ant.x * .55, outY * .35 - ant.y * .55, girth * .085),
      segmentPoint(sh, el, .35, -ant.x * .22, -ant.y * .22, girth * .02),
      girth * .088,
      { shape: 'teardrop', tendonStart: false },
    )
    return
  }

  if (key === 'forearm') {
    const el = point(13 + offset)
    const wr = point(15 + offset)
    if (!el || !wr) return
    const boneLen = Math.hypot(wr.x - el.x, wr.y - el.y)
    if (boneLen < 6) return
    const girth = limbGirthBasis(boneLen, bodyInfo.scale, BONE_RATIO.forearm)
    const px = -(wr.y - el.y) / boneLen * outSign
    const py = (wr.x - el.x) / boneLen * outSign
    // Brachioradialis (outer proximal bulge tapering finely into wrist)
    head(
      segmentPoint(el, wr, -.02, px, py, girth * .038),
      segmentPoint(el, wr, .86, px, py, girth * .01),
      girth * .095,
      { shape: 'teardrop' },
    )
    // Medial forearm flexors
    head(
      segmentPoint(el, wr, .05, -px, -py, girth * .036),
      segmentPoint(el, wr, .84, -px, -py, girth * .01),
      girth * .084,
      { shape: 'teardrop' },
    )
    return
  }

  if (key === 'quadriceps' || key === 'hamstring' || key === 'adductors' || key === 'hip-flexors' || key === 'gluteal') {
    const hip = point(23 + offset)
    const knee = point(25 + offset)
    if (!hip || !knee) return
    const ankle = point(27 + offset)
    const farHip = point(24 - offset)
    const boneLen = Math.hypot(knee.x - hip.x, knee.y - hip.y)
    if (boneLen < 8) return
    const girth = limbGirthBasis(boneLen, bodyInfo.scale, BONE_RATIO.thigh)
    let outX = -(knee.y - hip.y) / boneLen * outSign
    let outY = (knee.x - hip.x) / boneLen * outSign
    if (farHip) {
      const ox = hip.x - farHip.x
      const oy = hip.y - farHip.y
      const oLen = Math.hypot(ox, oy)
      if (oLen > 8) { outX = ox / oLen; outY = oy / oLen }
    }
    // Knee bends posteriorly (invertBend = true -> ant points toward quadriceps)
    const ant = limbNormal(hip, knee, ankle, true, facingSign ?? outSign, bodyInfo.torsoTurn)
    const aw = ant.weight

    if (key === 'quadriceps') {
      // Rectus femoris (central anterior spindle)
      head(
        segmentPoint(hip, knee, .04, ant.x, ant.y, girth * .045 * aw),
        segmentPoint(hip, knee, .90, ant.x, ant.y, girth * .025 * aw),
        girth * .092,
        { shape: 'fusiform' },
      )
      // Vastus lateralis (sweeping outer quad)
      head(
        segmentPoint(hip, knee, .08, outX * .82 + ant.x * .35 * aw, outY * .82 + ant.y * .35 * aw, girth * .095),
        segmentPoint(hip, knee, .86, outX * .55 + ant.x * .25 * aw, outY * .55 + ant.y * .25 * aw, girth * .055),
        girth * .108,
        { shape: 'teardrop' },
      )
      // Vastus medialis oblique (VMO teardrop above inner knee)
      head(
        segmentPoint(hip, knee, .36, -outX * .78 + ant.x * .35 * aw, -outY * .78 + ant.y * .35 * aw, girth * .078),
        segmentPoint(hip, knee, .93, -outX * .48 + ant.x * .25 * aw, -outY * .48 + ant.y * .25 * aw, girth * .045),
        girth * .090,
        { shape: 'teardrop' },
      )
      return
    }

    if (key === 'hamstring') {
      const postShift = girth * .065 * Math.max(.35, aw)
      const latShift = girth * .036 * (1 - aw * .4)
      // Biceps femoris (lateral posterior)
      head(
        segmentPoint(hip, knee, .08, -ant.x * postShift + outX * latShift, -ant.y * postShift + outY * latShift, 1),
        segmentPoint(hip, knee, .88, -ant.x * postShift * .55 + outX * latShift * .5, -ant.y * postShift * .55 + outY * latShift * .5, 1),
        girth * .095,
        { shape: 'fusiform' },
      )
      // Semitendinosus (medial posterior)
      head(
        segmentPoint(hip, knee, .10, -ant.x * postShift - outX * latShift, -ant.y * postShift - outY * latShift, 1),
        segmentPoint(hip, knee, .86, -ant.x * postShift * .55 - outX * latShift * .5, -ant.y * postShift * .55 - outY * latShift * .5, 1),
        girth * .088,
        { shape: 'fusiform' },
      )
      return
    }

    if (key === 'gluteal') {
      const isFemale = profile === BODY_PROFILES.female
      // Gluteus maximus (rounded posterior-lateral fan)
      head(
        segmentPoint(hip, knee, isFemale ? -.18 : -.16, -outX * .35 - ant.x * .55, -outY * .35 - ant.y * .55, girth * .085),
        segmentPoint(hip, knee, isFemale ? .26 : .22, outX * .45 - ant.x * .48, outY * .45 - ant.y * .48, girth * .075),
        girth * (isFemale ? .165 : .145),
        { shape: 'fan', taper: isFemale ? .68 : .56, tendonStart: false },
      )
      // Gluteus medius (upper outer hip shelf)
      head(
        segmentPoint(hip, knee, -.20, outX * .55, outY * .55, girth * .065),
        segmentPoint(hip, knee, .08, outX * .72, outY * .72, girth * .085),
        girth * (isFemale ? .110 : .092),
        { shape: 'teardrop', tendonStart: false },
      )
      return
    }

    if (key === 'adductors') {
      head(
        segmentPoint(hip, knee, .02, -outX, -outY, girth * .095),
        segmentPoint(hip, knee, .68, -outX, -outY, girth * .045),
        girth * .095,
        { shape: 'fan', taper: .42 },
      )
      return
    }

    // hip-flexors (iliopsoas / TFL)
    head(
      segmentPoint(hip, knee, -.10, ant.x * .45 - outX * .25, ant.y * .45 - outY * .25, girth * .05),
      segmentPoint(hip, knee, .32, ant.x * .35 + outX * .15, ant.y * .35 + outY * .15, girth * .03),
      girth * .100,
      { shape: 'teardrop' },
    )
    return
  }

  if (key === 'calves' || key === 'tibialis') {
    const knee = point(25 + offset)
    const ankle = point(27 + offset)
    if (!knee || !ankle) return
    const hip = point(23 + offset)
    const heel = point(29 + offset)
    const foot = point(31 + offset)
    const boneLen = Math.hypot(ankle.x - knee.x, ankle.y - knee.y)
    if (boneLen < 8) return
    const girth = limbGirthBasis(boneLen, bodyInfo.scale, BONE_RATIO.shin)
    const px = -(ankle.y - knee.y) / boneLen * outSign
    const py = (ankle.x - knee.x) / boneLen * outSign
    const post = shinPosteriorNormal(knee, ankle, hip, heel, foot, -(facingSign ?? outSign), bodyInfo.torsoTurn)
    const pw = post.weight

    if (key === 'calves') {
      // Twin gastrocnemius heads tapering into the Achilles tendon
      const postShift = girth * .06 * Math.max(.35, pw)
      const latShift = girth * .038 * (1 - pw * .4)
      // Medial head (slightly fuller & lower)
      head(
        segmentPoint(knee, ankle, .08, -px * latShift + post.x * postShift, -py * latShift + post.y * postShift, 1),
        segmentPoint(knee, ankle, .64, -px * latShift * .25 + post.x * postShift * .5, -py * latShift * .25 + post.y * postShift * .5, 1),
        girth * .086,
        { shape: 'teardrop' },
      )
      // Lateral head (slightly higher)
      head(
        segmentPoint(knee, ankle, .05, px * latShift + post.x * postShift, py * latShift + post.y * postShift, 1),
        segmentPoint(knee, ankle, .58, px * latShift * .25 + post.x * postShift * .5, py * latShift * .25 + post.y * postShift * .5, 1),
        girth * .080,
        { shape: 'teardrop' },
      )
      return
    }

    // tibialis anterior
    const antShift = girth * .045 * Math.max(.3, pw)
    head(
      segmentPoint(knee, ankle, .10, px * girth * .018 - post.x * antShift, py * girth * .018 - post.y * antShift, 1),
      segmentPoint(knee, ankle, .86, px * girth * .008 - post.x * antShift * .6, py * girth * .008 - post.y * antShift * .6, 1),
      girth * .078,
      { shape: 'ribbon' },
    )
  }
}

const POSTERIOR_ONLY = new Set(['upper-back', 'lower-back', 'gluteal', 'hamstring', 'calves', 'triceps'])
const ANTERIOR_ONLY = new Set(['chest', 'abs', 'serratus', 'quadriceps', 'hip-flexors', 'tibialis', 'biceps'])

/**
 * Determine whether the athlete is facing the camera ('front'), turned away ('back'),
 * or in side profile ('side') using raw (un-mirrored) MediaPipe landmark chirality:
 * facing camera => anatomical left (11/23) sits at larger x than right (12/24).
 */
export function detectBodyFacing(landmarks) {
  if (!landmarks) return 'unknown'
  const lSh = landmarks[11]
  const rSh = landmarks[12]
  const lHip = landmarks[23]
  const rHip = landmarks[24]
  const nose = landmarks[0]

  const isVis = (p, min = 0.5) => Boolean(p && (p.visibility ?? 1) >= min)

  const torsoSamples = []
  if (isVis(lSh) && isVis(lHip)) torsoSamples.push(Math.hypot(lSh.x - lHip.x, lSh.y - lHip.y))
  if (isVis(rSh) && isVis(rHip)) torsoSamples.push(Math.hypot(rSh.x - rHip.x, rSh.y - rHip.y))
  const torsoH = torsoSamples.length ? torsoSamples.reduce((a, b) => a + b, 0) / torsoSamples.length : null

  const shoulderDx = isVis(lSh) && isVis(rSh) ? lSh.x - rSh.x : null
  const hipDx = isVis(lHip) && isVis(rHip) ? lHip.x - rHip.x : null
  const shoulderW = shoulderDx != null ? Math.abs(shoulderDx) : null

  if (torsoH && shoulderW != null && shoulderW / Math.max(torsoH * .60, 1e-4) < .62) {
    return 'side'
  }

  let frontScore = 0
  let backScore = 0
  if (shoulderDx != null && Math.abs(shoulderDx) > .03) {
    if (shoulderDx > 0) frontScore += 2
    else backScore += 2
  }
  if (hipDx != null && Math.abs(hipDx) > .025) {
    if (hipDx > 0) frontScore += 1
    else backScore += 1
  }
  if (nose && isVis(lSh) && isVis(rSh) && Number.isFinite(nose.z) && Number.isFinite(lSh.z) && Number.isFinite(rSh.z)) {
    const shMidZ = (lSh.z + rSh.z) / 2
    if (nose.z < shMidZ - .04) frontScore += 1
    else if (nose.z > shMidZ + .04) backScore += 1
  }

  if (frontScore >= 2 && frontScore > backScore) return 'front'
  if (backScore >= 2 && backScore > frontScore) return 'back'
  return 'unknown'
}

export function isMuscleVisibleFromFacing(key, facing = 'unknown') {
  if (facing === 'front' && POSTERIOR_ONLY.has(key)) return false
  if (facing === 'back' && ANTERIOR_ONLY.has(key)) return false
  return true
}

export function getHiddenMuscleHint(keys = [], facing = 'unknown') {
  if (!keys?.length || (facing !== 'front' && facing !== 'back')) return null
  const hidden = keys.filter(key => !isMuscleVisibleFromFacing(key, facing))
  if (!hidden.length) return null
  const hasVisible = keys.some(key => isMuscleVisibleFromFacing(key, facing))
  if (hasVisible) return null
  if (facing === 'front') return t('To see back muscles, face away or turn sideways.')
  return t('To see front muscles, face the camera or turn sideways.')
}

export function drawMuscles(ctx, pose, primary, side, mirrored, pulse, video, body = 'male', secondary = [], athleteProfile = null) {
  if (!pose.poseVisible || pose.patternMismatch || !pose.landmarks) return
  const width = video?.videoWidth || ctx.canvas.width
  const height = video?.videoHeight || ctx.canvas.height
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const facing = detectBodyFacing(pose.landmarks)
  const resolvedBody = normalizeBody(body || athleteProfile?.body)
  const rawProfile = BODY_PROFILES[resolvedBody]
  const buildScale = Number.isFinite(athleteProfile?.buildScale)
    ? clamp(athleteProfile.buildScale, .84, 1.24)
    : 1
  const waistPinch = Number.isFinite(athleteProfile?.waistPinchOverride)
    ? athleteProfile.waistPinchOverride
    : rawProfile.waistPinch
  const baseProfile = buildScale === 1 && waistPinch === rawProfile.waistPinch
    ? rawProfile
    : {
      ...rawProfile,
      waistPinch,
      limbScale: Object.fromEntries(
        Object.entries(rawProfile.limbScale).map(([k, v]) => [k, v * buildScale]),
      ),
    }

  const point = index => {
    const p = pose.landmarks[index]
    if (!p || (p.visibility ?? 1) < .55 || (p.presence ?? 1) < .5 ||
      p.x < -.04 || p.x > 1.04 || p.y < -.04 || p.y > 1.04) return null
    return { x: (mirrored ? 1 - p.x : p.x) * width, y: p.y * height }
  }

  const bodyInfo = estimateBodyScale(point)
  const intensity = clamp((pose.romPct || 0) / 100, 0, 1)

  const renderLayer = (keys, profile, layerIntensity, layerPulse) => {
    if (!keys?.length) return
    for (const offset of [0, 1]) {
      if (side && side !== (offset ? 'R' : 'L')) continue
      for (const key of keys) {
        if (!isMuscleVisibleFromFacing(key, facing)) continue
        if (profile.limbScale[key] != null) {
          drawLimbGroup(ctx, key, offset, point, bodyInfo, profile, mirrored, layerIntensity, layerPulse, now)
        } else if (profile.trunk[key]) {
          const shoulder = point(11 + offset)
          const other = point(12 - offset)
          const hip = point(23 + offset)
          const farHip = point(24 - offset)
          if (!shoulder || !other || !hip || !farHip) continue
          // Bilinear torso mesh with gender-specific waist curvature (hourglass vs athletic V-taper)
          const anchor = (x, y) => {
            const pinch = Math.sin(clamp(y, 0, 1) * Math.PI) * profile.waistPinch
            const wx = x * (1 - pinch)
            const axis = k => (shoulder[k] * (1 + wx) + other[k] * (1 - wx)) * (1 - y) / 2 +
              (hip[k] * (1 + wx) + farHip[k] * (1 - wx)) * y / 2
            return { x: axis('x'), y: axis('y') }
          }
          const torsoH = Math.hypot(shoulder.x - hip.x, shoulder.y - hip.y)
          const shW = Math.hypot(shoulder.x - other.x, shoulder.y - other.y)
          const scale = Math.min(torsoH, shW * 1.38) * (0.72 + 0.28 * bodyInfo.torsoTurn) * buildScale
          // Only show the upper collar ridge of trapezius when facing front (hide mid/lower back fibers).
          const segments = key === 'trapezius' && facing === 'front'
            ? profile.trunk[key].slice(0, 1)
            : profile.trunk[key]
          for (const seg of segments) {
            drawMuscleHead(
              ctx,
              anchor(seg.x, seg.y),
              anchor(seg.u, seg.v),
              scale * seg.r,
              layerIntensity,
              layerPulse,
              now,
              profile,
              { shape: seg.shape, taper: seg.taper },
            )
          }
        }
      }
    }
  }

  // Draw secondary / helper muscles underneath in cool cyan-teal, then primary target muscles on top
  const secondaryOnly = Array.isArray(secondary)
    ? secondary.filter(key => !primary?.includes(key))
    : []
  if (secondaryOnly.length) {
    const secondaryProfile = {
      ...baseProfile,
      baseAlpha: baseProfile.baseAlpha * .72,
      striationDepth: baseProfile.striationDepth * .75,
      palette: SECONDARY_PALETTE,
    }
    renderLayer(secondaryOnly, secondaryProfile, intensity * .72, pulse * .45)
  }

  renderLayer(primary, baseProfile, intensity, pulse)
}
