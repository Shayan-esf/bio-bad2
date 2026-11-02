// Guide line and rings for the point the pointer is on.
export function ChartCrosshair({ activeCoord, activeMaCoord, color, maColor, showMa7, H, P }) {
  return (
    <g>
      {/* Vertical Guide Line */}
      <line
        x1={activeCoord.x}
        y1={P.t}
        x2={activeCoord.x}
        y2={H - P.b}
        stroke="var(--label-2)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        strokeOpacity="0.6"
      />

      {/* Glowing Target Ring on Main Series */}
      <circle cx={activeCoord.x} cy={activeCoord.y} r="10" fill={color} fillOpacity="0.22" />
      <circle
        cx={activeCoord.x}
        cy={activeCoord.y}
        r="5.5"
        fill={color}
        stroke="var(--surface-card, #fff)"
        strokeWidth="2.5"
      />

      {/* Target Ring on MA7 Series */}
      {showMa7 && activeMaCoord && (
        <circle
          cx={activeMaCoord.x}
          cy={activeMaCoord.y}
          r="4.5"
          fill={maColor}
          stroke="var(--surface-card, #fff)"
          strokeWidth="2"
        />
      )}
    </g>
  )
}
