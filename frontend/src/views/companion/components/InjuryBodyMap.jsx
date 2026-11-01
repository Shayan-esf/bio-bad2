import BodyDefs from './injury-body/BodyDefs.jsx'
import BodyShadows from './injury-body/BodyShadows.jsx'
import BodySilhouette from './injury-body/BodySilhouette.jsx'
import ZoneHotspot from './injury-body/ZoneHotspot.jsx'
import { INJURY_BODY_ZONES } from './injury-body/zones.js'

// The interactive coach body map used by the injury step. Every hotspot — and the pill grid
// rendered by the step itself — toggles the same zone id.
export default function InjuryBodyMap({ onToggleZone, isZoneSelected }) {
  return (
    <div className="relative w-full max-w-[280px] h-[310px] sm:h-[330px] flex items-center justify-center my-1">
      <svg
        viewBox="0 0 340 430"
        className="w-full h-full overflow-visible select-none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <BodyDefs />

        <BodyShadows />

        <BodySilhouette />

        {/* ======================================================== */}
        {/* INTERACTIVE INJURY HOTSPOTS (Direct tap + visual rings) */}
        {/* ======================================================== */}
        {INJURY_BODY_ZONES.map(zone => (
          <ZoneHotspot
            key={zone.id}
            zone={zone}
            onToggleZone={onToggleZone}
            isZoneSelected={isZoneSelected}
          />
        ))}
      </svg>
    </div>
  )
}
