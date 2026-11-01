/**
 * One idle frame of the clay companion: breathing, float bob, pointer tilt and the tap jump.
 * Split out of the render loop so the loop itself stays a requestAnimationFrame shell.
 */

/** Decay of the tap/jump impulse; below the threshold it snaps to rest. */
export function decayCompanionJump(jump) {
  return jump > 0.01 ? jump * 0.88 : 0
}

/**
 * Writes one frame of transforms onto the character group.
 * `pointer` is the live pointer ref value and is smoothed in place.
 */
export function applyCompanionFrame(charGroup, { elapsed, pointer, jump, morph }) {
  // Bouncy idle breathing
  const breath = Math.sin(elapsed * 2.4) * 0.025
  const floatBob = Math.sin(elapsed * 1.8) * 0.04

  // Smooth pointer tracking (subtle head/body tilt)
  const p = pointer
  p.x += (p.targetX - p.x) * 0.08
  p.y += (p.targetY - p.y) * 0.08

  const jumpOffset = Math.sin(jump * Math.PI) * 0.35

  const m = morph || { scaleX: 1, scaleY: 1 }
  charGroup.position.y = -0.15 + floatBob + jumpOffset
  charGroup.scale.set(
    (1.0 - breath * 0.6 + jumpOffset * 0.15) * (m.scaleX || 1),
    (1.0 + breath + jumpOffset * 0.25) * (m.scaleY || 1),
    (1.0 - breath * 0.6) * (m.scaleX || 1)
  )

  // Tilt with pointer
  charGroup.rotation.y = p.x * 0.45
  charGroup.rotation.x = -p.y * 0.25 + 0.04
}
