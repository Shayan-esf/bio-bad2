/**
 * Flat mascot avatars for the workplace-stretch rows.
 *
 * They render at 56px inside a rounded tile, so the artwork is built from a few
 * large flat shapes — no gradients, filters or hairlines that turn to noise at
 * that size. Both share the same grid (head r11 at 50/35, torso 28 wide) so the
 * two rows read as one family.
 */

export function DeskWorkerMascotSvg({ size = 56, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label="کشش پشت میز"
    >
      <circle cx="50" cy="50" r="50" fill="#E0F2FE" />

      {/* Arms arched behind the head, fists meeting it */}
      <path d="M 38 50 C 25 48 23 31 38 29" stroke="#3B82F6" strokeWidth="7.5" strokeLinecap="round" />
      <path d="M 62 50 C 75 48 77 31 62 29" stroke="#3B82F6" strokeWidth="7.5" strokeLinecap="round" />
      <circle cx="38" cy="29" r="3.3" fill="#93C5FD" />
      <circle cx="62" cy="29" r="3.3" fill="#93C5FD" />

      {/* Torso */}
      <rect x="36" y="44" width="28" height="32" rx="14" fill="#2563EB" />

      {/* Head */}
      <circle cx="50" cy="35" r="11" fill="#60A5FA" />
      <rect x="41.5" y="30" width="17" height="10.5" rx="5.25" fill="#0F172A" />
      <path d="M 44.5 35.5 Q 46.5 33 48.5 35.5" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 51.5 35.5 Q 53.5 33 55.5 35.5" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 48 38 Q 50 39.6 52 38" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />

      {/* Desk edge in front */}
      <rect x="6" y="74" width="88" height="8" rx="4" fill="#94A3B8" />
      <rect x="6" y="74" width="88" height="2.6" rx="1.3" fill="#B9C7D8" />
    </svg>
  )
}

export function MorningMascotSvg({ size = 56, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label="کشش صبحگاهی"
    >
      <circle cx="50" cy="50" r="50" fill="#F3E8FF" />

      {/* Arm stretching up */}
      <path d="M 62 54 C 72 48 76 36 77 28" stroke="#3B82F6" strokeWidth="7" strokeLinecap="round" />
      <circle cx="77" cy="26.5" r="4.4" fill="#93C5FD" />

      {/* Arm holding the mug */}
      <path d="M 38 55 C 31 57 29 62 33 66" stroke="#3B82F6" strokeWidth="7" strokeLinecap="round" />

      {/* Torso, shorts and legs */}
      <rect x="36" y="45" width="28" height="30" rx="13" fill="#2563EB" />
      <rect x="38" y="64" width="24" height="9" rx="4.5" fill="#4338CA" />
      <rect x="40" y="72" width="7" height="16" rx="3.5" fill="#3B82F6" />
      <rect x="53" y="72" width="7" height="16" rx="3.5" fill="#3B82F6" />

      {/* Steaming mug */}
      <rect x="20" y="57" width="15" height="14" rx="4" fill="#FBBF24" />
      <rect x="20" y="57" width="15" height="3.4" rx="1.7" fill="#F59E0B" />
      <path d="M 35 61 C 38.6 61 38.6 67 35 67" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 25 53 Q 27 49.6 25 46.4" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 30 53 Q 32 49.6 30 46.4" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />

      {/* Head */}
      <circle cx="50" cy="35" r="11" fill="#60A5FA" />
      <rect x="41.5" y="30" width="17" height="10.5" rx="5.25" fill="#0F172A" />
      <path d="M 44.5 35 Q 46.5 33 48.5 35" stroke="#A78BFA" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 51.5 35 Q 53.5 33 55.5 35" stroke="#A78BFA" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 48 38 Q 50 39.8 52 38" stroke="#A78BFA" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
