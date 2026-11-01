// The soft floor shadow the athlete stands on.
export default function BodyShadows() {
  return (
    <>
        {/* Ambient Floor Shadows */}
        <ellipse cx="170" cy="417" rx="105" ry="12" fill="url(#injGroundShadow)" />
        <ellipse cx="138" cy="415" rx="30" ry="6" fill="#020617" opacity="0.3" />
        <ellipse cx="202" cy="415" rx="30" ry="6" fill="#020617" opacity="0.3" />
    </>
  )
}
