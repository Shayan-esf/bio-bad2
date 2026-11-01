// One injury hotspot: the shapes a tap on the body map toggles. zones.js owns the geometry; this
// file only paints it and forwards the click, so every zone shares a single handler path.
const AURA = 'url(#redAura)'
const RING = '#EF4444'
const TINT = 'rgba(239, 68, 68, 0.25)'
const CLEAR = 'transparent'

const shapeKey = shape => `${shape.type}-${shape.cx ?? shape.x}-${shape.cy ?? shape.y}`

function Aura({ shape }) {
  const { type: Tag, ...geometry } = shape
  return <Tag {...geometry} fill={AURA} />
}

function Hit({ shape, selected }) {
  const { type: Tag, ...geometry } = shape
  return (
    <Tag
      {...geometry}
      stroke={selected ? RING : CLEAR}
      strokeWidth={2.5}
      fill={selected ? TINT : CLEAR}
      className="transition-all duration-200"
    />
  )
}

export default function ZoneHotspot({ zone, onToggleZone, isZoneSelected }) {
  const selected = isZoneSelected(zone.id)
  return (
    <g className="cursor-pointer" onClick={() => onToggleZone(zone.id)}>
      {selected && zone.aura.map(shape => <Aura key={shapeKey(shape)} shape={shape} />)}
      {zone.hits.map(shape => <Hit key={shapeKey(shape)} shape={shape} selected={selected} />)}
    </g>
  )
}
