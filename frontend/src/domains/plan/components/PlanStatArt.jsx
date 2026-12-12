const illustrations = {
  routines: (
    <g transform="rotate(-10 32 32)">
      <rect x="15" y="10" width="38" height="48" rx="8" fill="currentColor" opacity=".3" transform="rotate(18 34 34)" />
      <rect x="10" y="9" width="39" height="48" rx="8" fill="currentColor" />
      <rect x="14" y="14" width="31" height="38" rx="5" fill="white" fillOpacity=".95" />
      <rect x="21" y="6" width="17" height="11" rx="4" fill="currentColor" />
      <path d="M19 27l2 2 4-5m-6 14 2 2 4-5m5-8h9m-9 11h7" stroke="currentColor" strokeWidth="2.7" />
    </g>
  ),
  exercises: (
    <g transform="rotate(-35 32 32)" fill="currentColor">
      <rect x="2" y="27" width="60" height="10" rx="4" opacity=".55" />
      <rect x="7" y="18" width="9" height="28" rx="4" />
      <rect x="48" y="18" width="9" height="28" rx="4" />
      <rect x="14" y="11" width="11" height="42" rx="5" />
      <rect x="39" y="11" width="11" height="42" rx="5" />
      <path d="M18 17v29m25-29v29M10 24v15m42-15v15" stroke="white" strokeOpacity=".4" strokeWidth="3" />
    </g>
  ),
  sets: (
    <g fill="currentColor" stroke="currentColor" strokeWidth="5" strokeLinejoin="round">
      <path d="M7 43 32 31 57 43 32 56Z" opacity=".32" />
      <path d="M7 32 32 20 57 32 32 45Z" opacity=".65" />
      <path d="M7 21 32 9 57 21 32 34Z" />
      <path d="m22 21 8 4 12-7" stroke="white" strokeWidth="3.5" />
    </g>
  ),
  duration: (
    <g transform="rotate(12 32 32)">
      <path d="M32 6v9M26 6h12m10 13 4-5" stroke="currentColor" strokeWidth="6" />
      <circle cx="32" cy="36" r="23" fill="currentColor" />
      <circle cx="32" cy="36" r="18" fill="white" fillOpacity=".95" />
      <path d="M32 36V20a16 16 0 0 1 14 24Z" fill="currentColor" opacity=".3" />
      <path d="M32 24v12l9 5" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="32" cy="36" r="3" fill="currentColor" />
    </g>
  ),
}

export default function PlanStatArt({ stat }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" strokeLinecap="round"
      className="size-[clamp(2.25rem,28cqi,3.75rem)] shrink-0 drop-shadow-sm motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-active:rotate-6">
      {illustrations[stat]}
    </svg>
  )
}
