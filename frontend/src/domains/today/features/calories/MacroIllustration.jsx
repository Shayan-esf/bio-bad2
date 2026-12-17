import { useId } from 'react'

export default function MacroIllustration({ kind }) {
  const id = useId()
  return (
    <svg className="calorie-illustration" viewBox="0 0 36 36" aria-hidden="true"
      fill={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x2=".6" y2="1">
          <stop stopColor="var(--macro-a)" />
          <stop offset="1" stopColor="var(--macro-b)" />
        </linearGradient>
      </defs>
      {kind === 'protein' && (
        <g transform="rotate(24 18 18)">
          <path d="M18 2C11 2 5 15 5 22a13 12 0 0 0 26 0C31 15 25 2 18 2Z" />
          <circle cx="18" cy="22" r="7.8" fill="white" opacity=".94" />
          <circle cx="18" cy="22" r="5.4" />
          <path d="M10 16q1-4 4-7M15 22q0-2 2-3" fill="none" stroke="white" strokeWidth="2" opacity=".75" />
        </g>
      )}
      {kind === 'carbs' && (
        <g transform="rotate(35 18 18)">
          <path d="M18 0Q10 7 18 13Q26 7 18 0" />
          {[0, 8, 16].map(y => (
            <path key={y} transform={`translate(0 ${y})`}
              d="M8 7Q8 16 17 17Q17 9 8 7M28 7Q28 16 19 17Q19 9 28 7" />
          ))}
          <path d="M18 30v5" stroke="var(--macro-b)" strokeWidth="2.4" />
        </g>
      )}
      {kind === 'fat' && (
        <>
          <path d="M18 1C15 7 6 15 6 22a12 12 0 0 0 24 0C30 15 21 7 18 1" />
          <path d="M11 23q-1-4 5-11" stroke="white" strokeWidth="2.6" opacity=".8" fill="none" />
          <path d="M14 29q8 3 12-6" stroke="white" strokeWidth="2" opacity=".35" fill="none" />
        </>
      )}
    </svg>
  )
}
