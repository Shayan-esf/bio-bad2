const STAT_IMAGES = {
  routines: '/img/plan-3d/routines.webp',
  exercises: '/img/plan-3d/exercises.webp',
  sets: '/img/plan-3d/sets.webp',
  duration: '/img/plan-3d/duration.webp',
}

export default function PlanStatArt({ stat }) {
  const src = STAT_IMAGES[stat]
  if (!src) return null
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className="size-[clamp(2.5rem,30cqi,4rem)] shrink-0 object-contain drop-shadow-[0_4px_8px_rgba(15,23,42,0.14)] motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-active:rotate-6"
    />
  )
}
