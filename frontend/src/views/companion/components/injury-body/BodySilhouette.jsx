// The coach body silhouette, assembled bottom-up so the paint order of the original artwork
// (legs, shorts, torso, arms, head) is kept.
import BodyLowerBody from './BodyLowerBody.jsx'
import BodyTorso from './BodyTorso.jsx'
import BodyArms from './BodyArms.jsx'
import BodyHead from './BodyHead.jsx'

export default function BodySilhouette() {
  return (
    <g id="coach-body">
      {/* ======================================================== */}
      {/* COACH GORDOL ELITE ATHLETIC BODYBUILDER (Facing Front) */}
      {/* ======================================================== */}
      <BodyLowerBody />
      <BodyTorso />
      <BodyArms />
      <BodyHead />
    </g>
  )
}
