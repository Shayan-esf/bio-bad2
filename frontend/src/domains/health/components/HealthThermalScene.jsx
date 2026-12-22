import { useId } from 'react'

export function ThermalSky() {
  const id = useId()
  return (
    <svg className="thermal-horizon" viewBox="0 0 360 104" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'sky'}>
          <stop stopColor="#83ceff" />
          <stop offset=".49" stopColor="#ffcebb" />
          <stop offset="1" stopColor="#ffad5b" />
        </linearGradient>
        <linearGradient id={id + 'fade'} x2="0" y2="1">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".65" stopColor="white" />
        </linearGradient>
        <mask id={id + 'mist'}>
          <rect width="360" height="104" fill={'url(#' + id + 'fade)'} />
        </mask>
        <linearGradient id={id + 'range'}>
          <stop stopColor="#347ab6" />
          <stop offset=".48" stopColor="#9478ab" />
          <stop offset="1" stopColor="#e96639" />
        </linearGradient>
        <path id={id + 'pine'} d="M0 0L-4 10H-2L-7 17H-4L-9 25H9L4 17H7L2 10H4Z" />
      </defs>
      <rect width="360" height="104" fill={'url(#' + id + 'sky)'} mask={'url(#' + id + 'mist)'} />
      <circle cx="283" cy="47" r="38" fill="#ffb646" opacity=".2" />
      <circle cx="283" cy="47" r="28" fill="#ffab38" />
      <circle cx="283" cy="47" r="23" fill="#ffe496" />
      <path
        fill="#fff7ee"
        opacity=".77"
        d="M110 31h37q-1-4-9-4-9-13-17 0-9-1-11 4M308 22h31q-7-4-11-3-7-10-13 0Z"
      />
      <path fill="#91b6de" d="M0 47L28 28 76 60 112 36 176 74H0Z" />
      <path fill="#ff9854" d="M170 78Q205 35 248 49T327 42L360 34V87Z" />
      <path
        fill={'url(#' + id + 'range)'}
        d="M0 60L31 43 62 12 84 37 93 34 133 62 156 57 190 72Q238 53 270 62T336 46L360 42V104H0Z"
      />
      <path
        fill="#eafaff"
        d="M31 43L62 12 84 37 93 34 111 47 92 41 81 47 70 35 64 40 59 30 48 43 46 37Z"
      />
      <path fill="#2862a0" d="M0 59L19 48 56 64 94 51 144 87H0Z" />
      <path fill="#b6483c" d="M189 90Q230 59 273 72T360 56V94Z" />
      <g fill="#1d4879">
        {[
          [3, 46, 1.4],
          [20, 56, 0.88],
          [30, 64, 0.6],
          [105, 67, 0.6],
          [116, 62, 0.85],
        ].map(([x, y, s]) => (
          <use
            key={x}
            href={'#' + id + 'pine'}
            transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
          />
        ))}
        <path d="M0 65Q41 76 83 70T172 89H0Z" />
      </g>
      <path fill="var(--thermal-ground)" d="M0 72Q49 89 103 80T198 80Q233 87 282 78T360 68V104H0Z" />
    </svg>
  )
}
