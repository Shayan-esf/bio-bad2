import PushupLegs from './PushupLegs.jsx'
import PushupTorso from './PushupTorso.jsx'
import PushupArms from './PushupArms.jsx'
import PushupHead from './PushupHead.jsx'
import PushupRider from './PushupRider.jsx'

// Pose: coach_pushups — coach Gordol in a plank with the user's companion riding on his back.
export default function CoachPushupsPose({ palette, morph, isFemale }) {
  return (
    <g id="coach-pushups-pose">
      {/* Floor Ambient Shadows */}
      <ellipse cx="205" cy="292" rx="145" ry="14" fill="url(#compGroundShadow)" />
      {/* Hand shadow */}
      <ellipse cx="106" cy="289" rx="24" ry="7" fill="#0F172A" opacity="0.35" />
      <ellipse cx="156" cy="287" rx="20" ry="6" fill="#0F172A" opacity="0.25" />
      {/* Feet toe shadow */}
      <ellipse cx="328" cy="289" rx="26" ry="7" fill="#0F172A" opacity="0.35" />

      {/* Subtle Workout Mat Edge Line */}
      <line x1="50" y1="291" x2="355" y2="291" stroke="#334155" strokeWidth="1.5" strokeDasharray="8 6" opacity="0.4" />

      {/* Coach Gordol Body in Athletic Pushup Plank */}
      <g id="coach-pushup-body">
        <PushupLegs />
        <PushupTorso />
        <PushupArms />
        <PushupHead />
      </g>

      <PushupRider palette={palette} morph={morph} isFemale={isFemale} />
    </g>
  )
}
