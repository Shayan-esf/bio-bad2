import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { BODY_PROFILES, curlSide, detectBodyFacing, drawMuscles, getHiddenMuscleHint, muscleTargets, resolveAthleteProfile, visibleTargets } from './muscle-overlay.js'
import { setCaption, drawBiopadOutro } from './vision-media.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

it('keeps the active curl arm through the return, and allows bilateral curls', () => {
  const landmarks = []
  for (const offset of [0, 1]) {
    landmarks[11 + offset] = { x: .3 + offset * .4, y: .2 }
    landmarks[13 + offset] = { x: .3 + offset * .4, y: .5 }
    landmarks[15 + offset] = { x: .3 + offset * .4, y: .8 }
  }
  const pose = { landmarks, poseVisible: true }
  landmarks[16] = { x: .5, y: .5 }
  expect(curlSide(pose, 1, null)).toBe('R')
  landmarks[16] = { x: .7, y: .8 }
  expect(curlSide(pose, 1, 'R')).toBe('R')
  landmarks[15] = landmarks[16] = { x: .5, y: .5 }
  expect(curlSide(pose, 1, 'R')).toBeNull()
})

it('uses explicit primary muscles before legacy targets and keeps helpers off the live layer', () => {
  expect(muscleTargets({ tg: 'chest', primaries: ['quads', 'quadriceps', 'glutes'], secondaries: ['quads', 'calves'] }))
    .toEqual({ primary: ['quadriceps', 'gluteal'], secondary: ['calves'] })
  expect(muscleTargets({ tg: 'delts', sm: ['forearms'] }).primary).toEqual(['deltoids'])
  expect(muscleTargets({ bp: 'upper arms' }).primary).toEqual([])
  expect(muscleTargets({ muscleGroups: ['chest', 'delts'] }).primary).toEqual(['chest', 'deltoids'])
  expect(visibleTargets(muscleTargets({ secondaries: ['triceps'] }))).toEqual(['triceps'])
  expect(muscleTargets({ muscleWeights: { chest: 1, triceps: .4 } })).toEqual({ primary: ['chest'], secondary: ['triceps'] })
})

it('mirrors the selected arm only and suppresses hidden or mismatched poses', () => {
  const ctx = {
    canvas: { width: 400, height: 600 }, translate: vi.fn(),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
  }
  for (const method of ['save', 'restore', 'rotate', 'beginPath', 'moveTo', 'bezierCurveTo', 'fill', 'stroke']) {
    ctx[method] = vi.fn()
  }
  const landmarks = []
  landmarks[11] = { x: .75, y: .2 }
  landmarks[13] = { x: .75, y: .5 }
  landmarks[12] = { x: .25, y: .2 }
  landmarks[14] = { x: .25, y: .5 }
  const pose = { poseVisible: true, landmarks }
  const draw = () => drawMuscles(ctx, pose, ['biceps'], 'R', true, .5)
  draw()
  expect(ctx.translate).toHaveBeenCalledWith(300, expect.any(Number))
  pose.patternMismatch = true
  draw()
  pose.patternMismatch = false
  landmarks[14].visibility = .2
  draw()
  expect(ctx.fill).toHaveBeenCalledTimes(1)
})

it('exports corrections including timed holds and active side', () => {
  expect(setCaption({ index: 1, side: 'L', summary: { completedReps: 10, correctedReps: 9 } }))
    .toBe('ست 2 چپ · 9 تکرار')
  expect(setCaption({ index: 0, summary: { isTimed: true, completedSec: 23, correctedReps: 25 } }))
    .toBe('ست 1 · 25 ثانیه')
})

it('renders layered 3D glow, contraction wave and sheen when full canvas API is available', () => {
  const grad = () => ({ addColorStop: vi.fn() })
  const ctx = {
    canvas: { width: 400, height: 600 },
    createLinearGradient: vi.fn(grad),
    createRadialGradient: vi.fn(grad),
  }
  for (const method of ['save', 'restore', 'translate', 'rotate', 'beginPath', 'moveTo', 'bezierCurveTo', 'quadraticCurveTo', 'fill', 'stroke', 'clip', 'fillRect']) {
    ctx[method] = vi.fn()
  }
  const landmarks = []
  landmarks[11] = { x: .35, y: .2, visibility: .95 }
  landmarks[13] = { x: .35, y: .5, visibility: .95 }
  drawMuscles(ctx, { poseVisible: true, romPct: 85, landmarks }, ['biceps'], 'L', false, .6)
  // Twin-head anatomical biceps (long head + short head) each renders clipped 3D core & tendons
  expect(ctx.clip).toHaveBeenCalledTimes(2)
  expect(ctx.createRadialGradient).toHaveBeenCalledTimes(6)
  expect(ctx.fillRect).toHaveBeenCalled()
})

it('separates male and female muscle anatomy (chest, abs, glutes, waist contour)', () => {
  expect(BODY_PROFILES.male.trunk.chest).toHaveLength(3)
  expect(BODY_PROFILES.female.trunk.chest).toHaveLength(2)
  // Female chest stays in the upper clavicular zone above the bust line
  expect(Math.max(...BODY_PROFILES.female.trunk.chest.map(s => Math.max(s.y, s.v)))).toBeLessThanOrEqual(.20)
  expect(BODY_PROFILES.female.waistPinch).toBeGreaterThan(BODY_PROFILES.male.waistPinch)
  expect(BODY_PROFILES.female.limbScale.gluteal).toBeGreaterThan(BODY_PROFILES.male.limbScale.gluteal)
  expect(BODY_PROFILES.male.limbScale.deltoids).toBeGreaterThan(BODY_PROFILES.female.limbScale.deltoids)

  const makeMockCtx = () => {
    const grad = () => ({ addColorStop: vi.fn() })
    const ctx = {
      canvas: { width: 400, height: 600 },
      createLinearGradient: vi.fn(grad),
      createRadialGradient: vi.fn(grad),
    }
    for (const m of ['save', 'restore', 'translate', 'rotate', 'beginPath', 'moveTo', 'bezierCurveTo', 'quadraticCurveTo', 'fill', 'stroke', 'clip', 'fillRect']) {
      ctx[m] = vi.fn()
    }
    return ctx
  }
  const landmarks = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: .1 }))
  // Facing camera in raw MediaPipe coords: anatomical left (11/23) has larger x than right (12/24)
  landmarks[11] = { x: .62, y: .22, visibility: .95 }
  landmarks[12] = { x: .38, y: .22, visibility: .95 }
  landmarks[23] = { x: .58, y: .56, visibility: .95 }
  landmarks[24] = { x: .42, y: .56, visibility: .95 }

  const maleCtx = makeMockCtx()
  const femaleCtx = makeMockCtx()
  drawMuscles(maleCtx, { poseVisible: true, romPct: 60, landmarks }, ['chest'], 'L', false, 0, null, 'male')
  drawMuscles(femaleCtx, { poseVisible: true, romPct: 60, landmarks }, ['chest'], 'L', false, 0, null, 'female')
  expect(maleCtx.clip).toHaveBeenCalledTimes(3)
  expect(femaleCtx.clip).toHaveBeenCalledTimes(2)
})

it('orients biceps anteriorly toward the bent forearm and triceps posteriorly in side view', () => {
  const captureStartX = muscle => {
    const grad = () => ({ addColorStop: vi.fn() })
    const ctx = {
      canvas: { width: 400, height: 600 },
      createLinearGradient: vi.fn(grad),
      createRadialGradient: vi.fn(grad),
      translate: vi.fn(),
    }
    for (const m of ['save', 'restore', 'rotate', 'beginPath', 'moveTo', 'bezierCurveTo', 'quadraticCurveTo', 'fill', 'stroke', 'clip', 'fillRect']) {
      ctx[m] = vi.fn()
    }
    const landmarks = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: .1 }))
    // Side-profile facing right: shoulder at x=.45, elbow at x=.45, wrist flexed forward to x=.65
    landmarks[11] = { x: .45, y: .25, visibility: .95 }
    landmarks[13] = { x: .45, y: .50, visibility: .95 }
    landmarks[15] = { x: .65, y: .42, visibility: .95 }
    landmarks[23] = { x: .45, y: .60, visibility: .95 }
    drawMuscles(ctx, { poseVisible: true, romPct: 70, landmarks }, [muscle], 'L', false, 0, null, 'male')
    const xs = ctx.translate.mock.calls.map(call => call[0])
    return xs.reduce((s, v) => s + v, 0) / xs.length
  }

  const bicepsX = captureStartX('biceps')
  const tricepsX = captureStartX('triceps')
  // Arm centerline is at 0.45 * 400 = 180; biceps must shift right (+x toward forearm), triceps left (-x)
  expect(bicepsX).toBeGreaterThan(180)
  expect(tricepsX).toBeLessThan(180)
})

it('renders secondary helper muscles underneath primary target muscles in cool cyan-teal', () => {
  const stops = []
  const grad = () => ({ addColorStop: (_offset, color) => stops.push(color) })
  const ctx = {
    canvas: { width: 400, height: 600 },
    createLinearGradient: vi.fn(grad),
    createRadialGradient: vi.fn(grad),
  }
  for (const m of ['save', 'restore', 'translate', 'rotate', 'beginPath', 'moveTo', 'bezierCurveTo', 'quadraticCurveTo', 'fill', 'stroke', 'clip', 'fillRect']) {
    ctx[m] = vi.fn()
  }
  const landmarks = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: .1 }))
  landmarks[11] = { x: .35, y: .2, visibility: .95 }
  landmarks[13] = { x: .35, y: .48, visibility: .95 }
  landmarks[15] = { x: .35, y: .76, visibility: .95 }

  drawMuscles(ctx, { poseVisible: true, romPct: 60, landmarks }, ['biceps'], 'L', false, 0, null, 'male', ['forearm', 'biceps'])
  // 2 forearm heads (secondary, deduplicating biceps) + 2 biceps heads (primary) = 4 clipped heads
  expect(ctx.clip).toHaveBeenCalledTimes(4)
  // Secondary cyan-teal stops appear first, followed by primary crimson stops
  const firstColor = stops.find(c => c.startsWith('rgb('))
  const lastColor = [...stops].reverse().find(c => c.startsWith('rgb('))
  expect(firstColor).toMatch(/^rgb\(1\d,/)
  expect(lastColor).toMatch(/^rgb\(\d{2,3},1\d,/)
})

it('derives allometric muscle buildScale and waist pinch from profile height, weight, gender, and measurements', () => {
  const lean = resolveAthleteProfile({ body: 'male', profile: { gender: 'male', heightCm: 182, weightKg: 62 } })
  const heavy = resolveAthleteProfile({ body: 'male', profile: { gender: 'male', heightCm: 182, weightKg: 102 } })
  const femaleFallbackBw = resolveAthleteProfile({
    body: 'female',
    bodyweight: [{ d: '2026-12-01', w: 68 }],
    profile: { heightCm: 164, bodyMeasurements: { waist: 66, hips: 96 } },
  })

  expect(lean.buildScale).toBeLessThan(.94)
  expect(heavy.buildScale).toBeGreaterThan(1.12)
  expect(femaleFallbackBw.body).toBe('female')
  expect(femaleFallbackBw.weightKg).toBe(68)
  expect(femaleFallbackBw.waistPinchOverride).toBeGreaterThan(.14)
  expect(lean.heightScale).toBeGreaterThan(femaleFallbackBw.heightScale)
})

it('animates the Biopad outro: opens logo, shows @biopadto handle, then closes cleanly', () => {
  const grad = () => ({ addColorStop: vi.fn() })
  const makeCtx = () => {
    const ctx = {
      canvas: { width: 540, height: 960 },
      createRadialGradient: vi.fn(grad),
    }
    for (const method of ['save', 'restore', 'translate', 'scale', 'beginPath', 'arc', 'fill', 'stroke', 'fillRect', 'roundRect', 'fillText']) {
      ctx[method] = vi.fn()
    }
    return ctx
  }

  // Mid-outro: displays brand name + @biopadto
  const mid = makeCtx()
  drawBiopadOutro(mid, 0.5)
  expect(mid.fillText).toHaveBeenCalledWith('بیوپاد', expect.any(Number), expect.any(Number))
  expect(mid.fillText).toHaveBeenCalledWith('@biopadto', expect.any(Number), expect.any(Number))
  expect(mid.arc).toHaveBeenCalled()

  // End of outro (1.0): logo arcs retracted & text faded out
  const end = makeCtx()
  drawBiopadOutro(end, 1)
  expect(end.fillText).not.toHaveBeenCalled()
  expect(end.stroke).not.toHaveBeenCalled()
})

it('hides back muscles when facing front and hides front muscles when facing back', () => {
  const makeMockCtx = () => {
    const grad = () => ({ addColorStop: vi.fn() })
    const ctx = {
      canvas: { width: 400, height: 600 },
      createLinearGradient: vi.fn(grad),
      createRadialGradient: vi.fn(grad),
    }
    for (const m of ['save', 'restore', 'translate', 'rotate', 'beginPath', 'moveTo', 'bezierCurveTo', 'quadraticCurveTo', 'fill', 'stroke', 'clip', 'fillRect']) {
      ctx[m] = vi.fn()
    }
    return ctx
  }

  // Raw MediaPipe coords facing camera: left shoulder/hip (11/23) on viewer's right (larger x)
  const frontLm = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: .1 }))
  frontLm[11] = { x: .64, y: .22, visibility: .95 }
  frontLm[12] = { x: .36, y: .22, visibility: .95 }
  frontLm[23] = { x: .58, y: .58, visibility: .95 }
  frontLm[24] = { x: .42, y: .58, visibility: .95 }

  // Turned away (back to camera): left shoulder/hip (11/23) on viewer's left (smaller x)
  const backLm = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: .1 }))
  backLm[11] = { x: .36, y: .22, visibility: .95 }
  backLm[12] = { x: .64, y: .22, visibility: .95 }
  backLm[23] = { x: .42, y: .58, visibility: .95 }
  backLm[24] = { x: .58, y: .58, visibility: .95 }

  // Side profile (shoulders stacked horizontally)
  const sideLm = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: .1 }))
  sideLm[11] = { x: .50, y: .22, visibility: .95 }
  sideLm[12] = { x: .52, y: .22, visibility: .95 }
  sideLm[23] = { x: .50, y: .58, visibility: .95 }
  sideLm[24] = { x: .52, y: .58, visibility: .95 }

  expect(detectBodyFacing(frontLm)).toBe('front')
  expect(detectBodyFacing(backLm)).toBe('back')
  expect(detectBodyFacing(sideLm)).toBe('side')

  // Back muscles must NOT render on the chest when facing front
  const frontBackMuscle = makeMockCtx()
  drawMuscles(frontBackMuscle, { poseVisible: true, romPct: 60, landmarks: frontLm }, ['upper-back', 'lower-back'], null, true, 0, null, 'male')
  expect(frontBackMuscle.fill).not.toHaveBeenCalled()
  expect(getHiddenMuscleHint(['upper-back'], 'front')).toContain('پشت به دوربین')

  // Trapezius facing front draws only the upper collar ridge (1 segment per side), not mid/lower back
  const frontTraps = makeMockCtx()
  drawMuscles(frontTraps, { poseVisible: true, romPct: 60, landmarks: frontLm }, ['trapezius'], 'L', true, 0, null, 'male')
  expect(frontTraps.clip).toHaveBeenCalledTimes(1)

  // Back muscles DO render when turned away
  const backBackMuscle = makeMockCtx()
  drawMuscles(backBackMuscle, { poseVisible: true, romPct: 60, landmarks: backLm }, ['upper-back'], 'L', true, 0, null, 'male')
  expect(backBackMuscle.clip).toHaveBeenCalledTimes(2)
  expect(getHiddenMuscleHint(['upper-back'], 'back')).toBeNull()

  // Front muscles (chest) must NOT render on the back when turned away
  const backChest = makeMockCtx()
  drawMuscles(backChest, { poseVisible: true, romPct: 60, landmarks: backLm }, ['chest'], null, true, 0, null, 'male')
  expect(backChest.fill).not.toHaveBeenCalled()
  expect(getHiddenMuscleHint(['chest'], 'back')).toContain('روبه‌روی دوربین')
})
