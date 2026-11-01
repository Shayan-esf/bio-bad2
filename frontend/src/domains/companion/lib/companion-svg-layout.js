// Pose geometry for CompanionSvgRenderer: which pose-flag is on, the viewBox that pose needs, and
// the pixel height it renders at. Plain data so the renderer itself stays a thin composer.

export function describeCompanionPose(pose, size) {
  const isMonster = pose === 'shadow_monster'
  const isCoachKneel = pose === 'coach_kneeling'
  const isCoachMeditate = pose === 'coach_meditation'
  const isCoachPushups = pose === 'coach_pushups'
  const isThinking = pose === 'thinking_bubble'

  const viewBox = isMonster
    ? '0 0 340 460'
    : isCoachKneel
    ? '0 0 340 420'
    : isCoachMeditate
    ? '0 0 340 400'
    : isCoachPushups
    ? '0 0 380 320'
    : isThinking
    ? '0 0 320 420'
    : '0 0 320 380'

  const height = isMonster
    ? size * 1.35
    : isCoachKneel
    ? size * 1.25
    : isCoachMeditate
    ? size * 1.2
    : isCoachPushups
    ? size * 0.95
    : isThinking
    ? size * 1.3
    : size * 1.18

  return { isMonster, isCoachKneel, isCoachMeditate, isCoachPushups, isThinking, viewBox, height }
}
