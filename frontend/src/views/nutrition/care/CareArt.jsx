import { useId } from 'react'

const colors = {
  shaker: ['#60ccff', '#2364df'],
  scoop: ['#62dcff', '#1583df'],
  vitamin: ['#ffdf64', '#f28122'],
  capsule: ['#c79aff', '#7141d5'],
  shield: ['#45e1be', '#00936a'],
  meal: ['#99df59', '#009d70'],
}

export default function CareArt({ kind, progress = 0 }) {
  const id = useId()
  const [light, dark] = colors[kind]
  return (
    <svg className="care-art" data-art={kind} viewBox="0 0 64 64" aria-hidden="true"
      fill={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x2=".6" y2="1">
          <stop stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      {kind === 'shaker' && (
        <g transform="rotate(-9 32 32)">
          <defs><clipPath id={id + '-cup'}><path d="M13 20H51L47 55Q46 60 41 60H23Q18 60 17 55Z" /></clipPath></defs>
          <g clipPath={`url(#${id}-cup)`}>
            <rect width="64" height="64" opacity=".23" />
            <rect className="care-liquid" width="64" height="42" y={60 - progress * .4} />
            <path stroke="white" opacity=".65" strokeWidth="3" d="M19 25l3 27" />
            <path stroke={dark} strokeWidth="2" d="M43 27h7m-5 7h5m-7 7h6m-4 7h4" />
            <path d="m34 27-10 15h7l-2 10 11-16h-7Z" fill="white" />
          </g>
          <path d="M11 18v-4q0-5 5-5h32q5 0 5 5v4ZM17 7V4q0-2 3-2h11q3 0 3 2v3Z" />
          <path d="M16 13h17" stroke="white" opacity=".55" strokeWidth="2" />
        </g>
      )}
      {kind === 'scoop' && (
        <g transform="rotate(-18 32 32)">
          <path d="M3 23h38v18q0 9-9 9H12q-9 0-9-9Zm36 5h20a4 4 0 0 1 0 8H39Z" />
          <ellipse cx="22" cy="23" rx="19" ry="6" />
          <path d="M7 23Q21 1 37 23Q22 30 7 23" fill={light} />
          <path d="M10 33v8m6-22 5-3" stroke="white" strokeWidth="4" opacity=".7" />
        </g>
      )}
      {kind === 'vitamin' && (
        <>
          <circle cx="32" cy="34" r="26" />
          <circle cx="32" cy="34" r="19" fill="none" stroke="white" strokeWidth="3" opacity=".7" />
          <path d="M32 15v38M13 34h38M19 21l26 26m0-26L19 47" stroke="white" strokeWidth="3" opacity=".85" />
        </>
      )}
      {kind === 'capsule' && (
        <g transform="rotate(38 32 32)">
          <rect x="16" y="2" width="32" height="60" rx="16" />
          <path d="M16 32h32v14a16 16 0 0 1-32 0Z" fill="white" opacity=".5" />
          <path d="M24 26V16q0-4 4-6" stroke="white" strokeWidth="5" opacity=".75" fill="none" />
        </g>
      )}
      {kind === 'shield' && (
        <>
          <path d="M32 3Q44 11 58 12V29Q58 49 32 61Q6 49 6 29V12Q20 11 32 3" />
          <path d="M32 9Q20 16 12 16V29Q12 45 32 54Z" fill="white" opacity=".19" />
          <path d="m21 31 8 8 15-17" stroke="white" strokeWidth="5" fill="none" />
        </>
      )}
      {kind === 'meal' && (
        <>
          <circle cx="32" cy="32" r="30" opacity=".2" />
          <circle cx="32" cy="32" r="24" fill="white" />
          <path d="M30 11a21 21 0 0 0 0 42Z" />
          <path d="M34 11a21 21 0 0 1 19 19H34Z" fill="#ffb434" />
          <path d="M34 53a21 21 0 0 0 19-19H34Z" fill="#ff7862" />
        </>
      )}
    </svg>
  )
}
