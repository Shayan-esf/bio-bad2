import MeditationBody from './MeditationBody.jsx'
import MeditationArms from './MeditationArms.jsx'
import MeditationProps from './MeditationProps.jsx'
import MeditationHead from './MeditationHead.jsx'

// Pose: coach_meditation — levitating coach holding a dumbbell and an apple, brain above the head.
export default function CoachMeditationPose() {
  return (
    <g id="coach-meditation-pose">
      {/* Ground Shadow & Zen Floating Aura */}
      <ellipse cx="170" cy="372" rx="96" ry="14" fill="url(#compGroundShadow)" />
      <ellipse cx="170" cy="352" rx="115" ry="18" fill="url(#zenAuraGrad)" />
      <ellipse cx="170" cy="350" rx="85" ry="10" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="6 4" opacity="0.4" fill="none" />

      <MeditationBody />
      <MeditationArms />
      <MeditationProps />
      <MeditationHead />
    </g>
  )
}
