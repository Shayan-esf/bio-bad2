import React, { useId } from 'react'

export default function ChallengeGordolMascot({ className = '', size = 180 }) {
  const id = useId().replace(/:/g, '')
  const skin = `skin-${id}`
  const shirt = `shirt-${id}`

  return (
    <div
      className={`pointer-events-none relative flex select-none items-center justify-center ${className}`}
      style={{ width: size, height: size * 1.15 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 160 184" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={skin} x1="45" y1="16" x2="115" y2="125" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A7D4FF" />
            <stop offset="1" stopColor="#438BEB" />
          </linearGradient>
          <linearGradient id={shirt} x1="47" y1="75" x2="112" y2="135" gradientUnits="userSpaceOnUse">
            <stop stopColor="#34445E" />
            <stop offset="1" stopColor="#17243B" />
          </linearGradient>
        </defs>

        <ellipse cx="80" cy="174" rx="48" ry="6" fill="#182F50" opacity=".12" />
        {/* Shoes and legs */}
        <path d="M59 128h18l-3 32H60zM83 128h18l-1 32H86z" fill={`url(#${skin})`} />
        <path d="M58 156h18v7c0 5-5 8-11 8H53c-3 0-5-2-4-5 1-4 5-7 9-10ZM84 156h17c4 3 8 6 9 10 1 3-1 5-4 5H94c-6 0-10-3-10-8z" fill="#24334C" />
        <path d="M51 166h23M86 166h22" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
        {/* Arms and athletic top */}
        <path d="M48 79c-10 2-17 11-18 25l-2 15c-.5 7 3 11 8 11 5 0 8-4 9-9l4-16M112 79c10 2 17 11 18 25l2 15c.5 7-3 11-8 11-5 0-8-4-9-9l-4-16" fill={`url(#${skin})`} />
        <path d="M50 79c8-5 18-7 30-7s22 2 30 7l4 15-6 4-2 31H54l-2-31-6-4z" fill={`url(#${shirt})`} />
        <path d="M54 126h52l3 18H83l-3-6-3 6H51z" fill="#17243B" />
        <path d="M68 79c2 6 6 9 12 9s10-3 12-9" stroke="#71839C" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M73 105l7-7 7 7-7 7z" fill="#A7D4FF" opacity=".9" />
        <path d="M78 103h4v4h-4z" fill="#34445E" />
        {/* Friendly oversized face */}
        <path d="M68 69h24v13c-3 4-7 6-12 6s-9-2-12-6z" fill="#65A6F1" />
        <ellipse cx="80" cy="44" rx="32" ry="35" fill={`url(#${skin})`} />
        <path d="M50 38c2-20 15-30 30-30 16 0 28 10 30 27-9-2-15-7-19-13-8 8-22 13-41 16Z" fill="#263851" />
        <path d="M57 28c6-11 17-16 29-15" stroke="#536781" strokeWidth="3" strokeLinecap="round" opacity=".7" />
        <path d="M61 45c3-2 7-2 10 0M89 45c3-2 7-2 10 0" stroke="#304A70" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="66" cy="52" rx="3.5" ry="4.5" fill="#1C3354" />
        <ellipse cx="94" cy="52" rx="3.5" ry="4.5" fill="#1C3354" />
        <circle cx="67" cy="51" r="1" fill="white" /><circle cx="95" cy="51" r="1" fill="white" />
        <ellipse cx="58" cy="60" rx="5" ry="2.5" fill="#F59FAE" opacity=".5" />
        <ellipse cx="102" cy="60" rx="5" ry="2.5" fill="#F59FAE" opacity=".5" />
        <path d="M73 62c2 4 5 5 7 5s5-1 7-5" stroke="#26466E" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  )
}
