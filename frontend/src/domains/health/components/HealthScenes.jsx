import { useId } from 'react'

// The trail is parameterized by horizontal distance, so the marker and fill agree.
export function Trail({ percent, label }) {
  const id = useId().replace(/:/g, '')
  const t = Math.max(0, Math.min(1, percent / 100))
  const y = (x) => 89 - 52 * x + 8 * Math.sin(x * 3 * Math.PI) - 3 * Math.sin(x * 6 * Math.PI)
  const path = Array.from(
    { length: 101 },
    (_, i) => (i ? 'L' : 'M') + (18 + 2.84 * i) + ' ' + y(i / 100)
  ).join(' ')
  return (
    <svg
      className="walk-trail"
      viewBox="0 0 320 116"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      data-art=""
    >
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor="#ffedc9" stopOpacity="0" />
          <stop offset="1" stopColor="#ffba5e" />
        </linearGradient>
        <clipPath id={id + 'route'}>
          <rect width={18 + 284 * t} height="116" />
        </clipPath>
      </defs>
      <path fill={'url(#' + id + 'sky)'} d="M0 0H320V116H0Z" />
      <circle cx="227" cy="41" r="27" fill="#ffc457" />
      <path fill="#edac67" d="M0 65L51 40 70 48 132 12 173 44 191 34 250 59 320 23V116H0Z" />
      <path fill="#fff3dd" d="M102 29L132 12 154 29 135 23 128 29 122 24Z" />
      <path fill="#c87b53" d="M0 45L83 70 145 45 190 65 267 32 320 58V116H0Z" />
      <path fill="#29635b" d="M0 75Q70 94 120 58T222 57Q277 40 320 25V116H0Z" />
      <path fill="#104842" d="M0 99Q60 115 137 80T245 72L320 40V116H0Z" />
      {[7, 24, 39, 90, 174, 183, 258, 270, 309].map((x, i) => (
        <path
          key={x}
          fill="#0c403d"
          transform={
            'translate(' +
            x +
            ' ' +
            (x < 100 ? 74 : x < 230 ? 60 : 44) +
            ') scale(' +
            (0.6 + (i % 3) * 0.19) +
            ')'
          }
          d="M0 -22L-6 -9H-3L-9 1H9L3 -9H6Z"
        />
      ))}
      <path d={path} fill="none" stroke="#d5f0dc" strokeWidth="3" strokeDasharray="4 5" />
      <path d={path} clipPath={'url(#' + id + 'route)'} fill="none" stroke="#ffd369" strokeWidth="5" />
      <path d="M302 36V8" stroke="#283647" strokeWidth="2" />
      <path d="M301 8L282 14 301 20Z" fill="#ef5036" />
      <g transform={'translate(' + (18 + 284 * t) + ' ' + y(t) + ')'}>
        <circle r="12" fill="#ffdb76" opacity=".35" />
        <circle r="7" fill="#ff852d" stroke="white" strokeWidth="3" />
      </g>
    </svg>
  )
}

export function NightSky() {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      className="night-sky"
      viewBox="0 0 160 110"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      data-art=""
    >
      <defs>
        <radialGradient id={id + 'halo'} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe8a8" stopOpacity="0.42" />
          <stop offset="45%" stopColor="#a78bfa" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'earthshine'} cx="62%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.03" />
        </radialGradient>
        <linearGradient id={id + 'moon'} x1="0.15" y1="0.05" x2="0.85" y2="0.95">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="48%" stopColor="#ffdf8e" />
          <stop offset="100%" stopColor="#f2a950" />
        </linearGradient>
        <linearGradient id={id + 'aurora'} x1="0" y1="0.5" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#6ed6ff" stopOpacity="0" />
          <stop offset="28%" stopColor="#6ed6ff" stopOpacity="0.34" />
          <stop offset="58%" stopColor="#b794ff" stopOpacity="0.44" />
          <stop offset="82%" stopColor="#f197cc" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#f197cc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + 'cloudBack'} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#8b7cf6" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#2e2a66" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id={id + 'cloudFront'} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#d8d2ff" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#9484f8" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#463d94" stopOpacity="0.36" />
        </linearGradient>
        <linearGradient id={id + 'meteor'} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8dc" stopOpacity="0" />
          <stop offset="72%" stopColor="#ffe9a8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
        </linearGradient>
        <filter id={id + 'soft'} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <path
          id={id + 'crescent'}
          d="M88 21A26 26 0 1 0 107 53A22 22 0 0 1 88 21Z"
        />
        <clipPath id={id + 'moonClip'}>
          <use href={'#' + id + 'crescent'} />
        </clipPath>
      </defs>

      {/* Atmospheric lunar glow */}
      <circle className="ns-halo" cx="81" cy="46" r="46" fill={'url(#' + id + 'halo)'} />

      {/* Flowing aurora silk ribbon */}
      <path
        className="ns-aurora"
        d="M4 72C34 44 68 68 102 46C126 30 144 40 158 28C148 52 126 58 98 68C64 80 32 66 4 84Z"
        fill={'url(#' + id + 'aurora)'}
        filter={'url(#' + id + 'soft)'}
      />

      {/* Distant star dust */}
      {[
        [14, 40, 1.1, 0.55],
        [33, 21, 1.3, 0.72],
        [45, 44, 0.9, 0.48],
        [108, 17, 1.2, 0.65],
        [145, 43, 1.1, 0.6],
        [130, 62, 1.0, 0.5],
        [24, 65, 1.2, 0.58],
        [149, 25, 0.9, 0.45],
      ].map(([cx, cy, r, op], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#eef2ff" opacity={op} />
      ))}

      {/* Delicate shooting star */}
      <g className="ns-meteor">
        <path
          d="M144 12L117 24"
          stroke={'url(#' + id + 'meteor)'}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="117" cy="24" r="1.7" fill="#fffdf2" />
      </g>

      {/* Sculpted crescent moon with earthshine and subtle craters */}
      <g className="ns-moon">
        <circle cx="82" cy="46" r="25" fill={'url(#' + id + 'earthshine)'} />
        <use href={'#' + id + 'crescent'} fill={'url(#' + id + 'moon)'} />
        <g clipPath={'url(#' + id + 'moonClip)'}>
          <circle cx="67" cy="40" r="4.8" fill="#d98a36" opacity="0.18" />
          <circle cx="75" cy="57" r="6.2" fill="#d98a36" opacity="0.16" />
          <circle cx="63" cy="52" r="2.6" fill="#d98a36" opacity="0.2" />
          <circle cx="86" cy="65" r="3.4" fill="#c97a28" opacity="0.17" />
          <circle cx="74" cy="30" r="2.3" fill="#e59a42" opacity="0.16" />
          <path
            d="M84 22A25 25 0 0 0 64 60"
            fill="none"
            stroke="#fffef5"
            strokeWidth="1.8"
            strokeOpacity="0.62"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Four-point twinkling stars */}
      {[
        [22, 24, 0.95, '#fff6d6', 'ns-twinkle-1'],
        [49, 15, 0.65, '#e0e7ff', 'ns-twinkle-2'],
        [128, 34, 0.85, '#fff3c4', 'ns-twinkle-3'],
        [37, 56, 0.62, '#dbeafe', 'ns-twinkle-1'],
        [140, 66, 0.58, '#fde68a', 'ns-twinkle-2'],
      ].map(([x, y, s, fill, cls], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          <path
            className={cls}
            transform={'scale(' + s + ')'}
            d="M0 -6.5L1.3 -1.3L6.5 0L1.3 1.3L0 6.5L-1.3 1.3L-6.5 0L-1.3 -1.3Z"
            fill={fill}
          />
        </g>
      ))}

      {/* Dreamy layered night clouds */}
      <path
        className="ns-cloud-back"
        d="M8 94C10 83 22 77 33 81C39 71 55 70 63 79C71 74 84 76 89 84C98 75 114 75 122 83C131 76 146 79 152 90C154 95 149 101 140 101H20C11 101 6 98 8 94Z"
        fill={'url(#' + id + 'cloudBack)'}
      />
      <g className="ns-cloud-front">
        <path
          d="M22 99C24 89 36 84 47 88C54 79 71 79 79 88C88 82 102 84 108 91C117 85 132 87 138 96C140 101 135 105 126 105H34C25 105 20 102 22 99Z"
          fill={'url(#' + id + 'cloudFront)'}
        />
        <path
          d="M47 88C54 79 71 79 79 88C88 82 102 84 108 91"
          fill="none"
          stroke="#f5f3ff"
          strokeWidth="1.2"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

export function OxygenSymbol() {
  const id = useId()
  return (
    <svg className="oxygen-symbol" viewBox="0 0 134 108" data-art="" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'glass'} x1=".26" y1="0" x2=".7" y2="1">
          <stop stopColor="#87faff" />
          <stop offset=".32" stopColor="#18d9f6" />
          <stop offset=".72" stopColor="#078bea" />
          <stop offset="1" stopColor="#1855d6" />
        </linearGradient>
        <radialGradient id={id + 'air'} cx=".34" cy=".24" r=".78">
          <stop stopColor="white" />
          <stop offset=".35" stopColor="#7ceeff" />
          <stop offset=".85" stopColor="#12adef" />
          <stop offset="1" stopColor="#2880ec" />
        </radialGradient>
        <path
          id={id + 'two'}
          d="M88 70C89 48 124 48 124 68C124 79 114 83 106 89H120Q126 89 126 95Q126 101 120 101H91Q85 101 85 95C85 85 111 76 111 68C111 62 102 62 100 70Q99 76 93 75Q88 75 88 70Z"
        />
      </defs>
      <ellipse cx="50" cy="50" rx="31" ry="33" stroke="#1264c9" strokeWidth="20" fill="none" />
      <ellipse
        cx="50"
        cy="48"
        rx="31"
        ry="33"
        stroke={'url(#' + id + 'glass)'}
        strokeWidth="20"
        fill="none"
      />
      <path
        d="M15 45Q19 16 45 12M55 12L59 13"
        fill="none"
        stroke="#fff"
        opacity=".83"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M27 61C34 82 68 85 75 54"
        fill="none"
        stroke="#66edff"
        strokeWidth="2.5"
        opacity=".7"
        strokeLinecap="round"
      />
      <use href={'#' + id + 'two'} fill="#1254c7" y="2" />
      <use href={'#' + id + 'two'} fill={'url(#' + id + 'glass)'} />
      <path
        d="M94 65Q100 55 110 58"
        stroke="#d8ffff"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
      />
      <g fill={'url(#' + id + 'air)'}>
        <circle cx="105" cy="26" r="9" />
        <circle cx="121" cy="10" r="4" />
        <circle cx="121" cy="40" r="3" />
        <circle cx="10" cy="87" r="5" />
      </g>
    </svg>
  )
}

export function Flame({ percent = 0 }) {
  const id = useId().replace(/:/g, '')
  const p = Math.max(0, Math.min(100, Number(percent) || 0))
  const state = p >= 100 ? 'goal' : p >= 75 ? 'blazing' : p >= 35 ? 'steady' : 'warmup'

  const palettes = {
    warmup: {
      aura: '#ff9f43',
      outerTop: '#ffd86b',
      outerMid: '#ff8a2b',
      outerBot: '#d93b3b',
      midTop: '#fff3b0',
      midBot: '#ff9624',
      boltTop: '#fff8d6',
      boltBot: '#ffb703',
      waveA: '#ffd166',
      waveB: '#ff7b24',
      spark: '#ffe699',
    },
    steady: {
      aura: '#ff6b2b',
      outerTop: '#ffc745',
      outerMid: '#ff6a26',
      outerBot: '#d6223b',
      midTop: '#fff1a6',
      midBot: '#ff8024',
      boltTop: '#fff9db',
      boltBot: '#ffaa00',
      waveA: '#ffcb47',
      waveB: '#ff4d36',
      spark: '#ffdf85',
    },
    blazing: {
      aura: '#ff453a',
      outerTop: '#ffb838',
      outerMid: '#ff4f2e',
      outerBot: '#b80f3a',
      midTop: '#fff099',
      midBot: '#ff6429',
      boltTop: '#ffffff',
      boltBot: '#ff9e00',
      waveA: '#ffb838',
      waveB: '#ff2d55',
      spark: '#ffd166',
    },
    goal: {
      aura: '#ffae2b',
      outerTop: '#fff08a',
      outerMid: '#ff7a24',
      outerBot: '#d91e4b',
      midTop: '#ffffff',
      midBot: '#ffaa2b',
      boltTop: '#ffffff',
      boltBot: '#ffd000',
      waveA: '#ffe875',
      waveB: '#ff477e',
      spark: '#fff5b8',
    },
  }
  const c = palettes[state]
  const innerScale = 0.76 + (p / 100) * 0.24

  const sparks = [
    [34, 24, 2.0, 'bf-spark-1'],
    [104, 22, 1.8, 'bf-spark-2'],
    [22, 54, 1.4, 'bf-spark-3'],
    [114, 52, 1.6, 'bf-spark-1'],
    ...(p >= 35
      ? [
          [50, 12, 1.7, 'bf-spark-2'],
          [90, 14, 1.9, 'bf-spark-3'],
        ]
      : []),
    ...(p >= 75
      ? [
          [70, 8, 2.1, 'bf-spark-1'],
          [120, 34, 1.5, 'bf-spark-2'],
        ]
      : []),
  ]

  return (
    <svg
      viewBox="0 0 136 112"
      xmlns="http://www.w3.org/2000/svg"
      className="burn-flame"
      data-art=""
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id + 'aura'} cx="55%" cy="54%" r="52%">
          <stop offset="0%" stopColor={c.aura} stopOpacity="0.5" />
          <stop offset="56%" stopColor={c.outerBot} stopOpacity="0.16" />
          <stop offset="100%" stopColor={c.outerBot} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'hearth'} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd166" stopOpacity="0.62" />
          <stop offset="60%" stopColor="#ff6a26" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ff453a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'outer'} x1="0.32" y1="0" x2="0.68" y2="1">
          <stop offset="0%" stopColor={c.outerTop} />
          <stop offset="48%" stopColor={c.outerMid} />
          <stop offset="100%" stopColor={c.outerBot} />
        </linearGradient>
        <linearGradient id={id + 'mid'} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={c.midTop} />
          <stop offset="100%" stopColor={c.midBot} />
        </linearGradient>
        <radialGradient id={id + 'core'} cx="50%" cy="62%" r="58%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#fff4b8" />
          <stop offset="100%" stopColor="#ffc857" stopOpacity="0.88" />
        </radialGradient>
        <linearGradient id={id + 'bolt'} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={c.boltTop} />
          <stop offset="55%" stopColor="#ffd166" />
          <stop offset="100%" stopColor={c.boltBot} />
        </linearGradient>
        <linearGradient id={id + 'wave'} x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor={c.waveA} stopOpacity="0.08" />
          <stop offset="30%" stopColor={c.waveA} stopOpacity="0.85" />
          <stop offset="72%" stopColor={c.waveB} stopOpacity="0.95" />
          <stop offset="100%" stopColor={c.waveB} stopOpacity="0.1" />
        </linearGradient>
        <filter id={id + 'glow'} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
      </defs>

      {/* Ambient heat aura */}
      <ellipse className="bf-aura" cx="72" cy="58" rx="58" ry="48" fill={'url(#' + id + 'aura)'} />

      {/* Dynamic metabolic heat-wave pulse across the base */}
      <path
        d="M8 92C26 92 33 78 46 80C57 82 62 95 76 92C91 89 98 76 112 80C120 82 124 88 130 88"
        fill="none"
        stroke={'url(#' + id + 'wave)'}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Glowing hearth base reflection */}
      <ellipse cx="76" cy="96" rx="34" ry="7" fill={'url(#' + id + 'hearth)'} />

      {/* Floating rising embers & sparkles */}
      {sparks.map(([cx, cy, sr, cls], i) => (
        <circle key={i} className={cls} cx={cx} cy={cy} r={sr} fill={c.spark} opacity="0.88" />
      ))}
      {state === 'goal' && (
        <g fill="#fff8d6" opacity="0.92">
          <path
            className="bf-spark-1"
            transform="translate(36 18) scale(0.75)"
            d="M0 -6L1.2 -1.2L6 0L1.2 1.2L0 6L-1.2 1.2L-6 0L-1.2 -1.2Z"
          />
          <path
            className="bf-spark-2"
            transform="translate(116 20) scale(0.65)"
            d="M0 -6L1.2 -1.2L6 0L1.2 1.2L0 6L-1.2 1.2L-6 0L-1.2 -1.2Z"
          />
        </g>
      )}

      {/* Sculpted volumetric 3D flame */}
      <g transform="translate(12 -8)">
        <g className="bf-flame">
          <path
            d="M58 20C76 34 75 56 71 65C80 61 84 49 83 39C106 72 86 105 61 105C34 105 22 79 39 53C38 64 44 69 49 69C58 55 55 34 58 20Z"
            fill={c.outerMid}
            opacity="0.36"
            filter={'url(#' + id + 'glow)'}
          />
          <path
            fill={'url(#' + id + 'outer)'}
            d="M58 20C76 34 75 56 71 65C80 61 84 49 83 39C106 72 86 105 61 105C34 105 22 79 39 53C38 64 44 69 49 69C58 55 55 34 58 20Z"
          />
          <path
            d="M41 64C35 76 38 92 50 98"
            fill="none"
            stroke="#ffe9b8"
            strokeWidth="1.8"
            strokeOpacity="0.48"
            strokeLinecap="round"
          />
          <g
            className="bf-core"
            transform={`translate(62 103) scale(${innerScale}) translate(-62 -103)`}
          >
            <path
              fill={'url(#' + id + 'mid)'}
              d="M62 46C73 61 78 72 78 83C78 96 71 103 62 103C51 103 44 95 45 82C46 72 53 64 56 59C57 65 59 68 61 69C64 62 63 53 62 46Z"
            />
            <path
              fill={'url(#' + id + 'core)'}
              d="M62 70C69 80 71 88 69 94C67 99 64 101 62 101C58 101 54 98 54 92C54 84 58 77 62 70Z"
            />
          </g>
        </g>
      </g>

      {/* Kinetic energy lightning bolt fused beside the flame */}
      <g className="bf-bolt">
        <path
          d="M111 26L93 56H105L97 84L123 50H109L111 26Z"
          fill="#ffae2b"
          opacity="0.38"
          filter={'url(#' + id + 'glow)'}
        />
        <path
          d="M111 26L93 56H105L97 84L123 50H109L111 26Z"
          fill={'url(#' + id + 'bolt)'}
          stroke="#fff8dc"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

export function HeartGlow() {
  const id = useId().replace(/:/g, '')
  const heartPath =
    'M0 30C-4 26 -34 7 -34 -13C-34 -26 -24 -34 -13 -34C-5 -34 -1 -28 0 -24C1 -28 5 -34 13 -34C24 -34 34 -26 34 -13C34 7 4 26 0 30Z'
  const ekgPath =
    'M12 52H36C39 52 41 47 44 47C47 47 48 52 51 52H55L58.5 58L64.5 34L70.5 65L75 49L78 52H84C87 52 89 46 93 46C97 46 99 52 103 52H120'

  return (
    <svg
      viewBox="0 0 132 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      data-art=""
      className="heart-glow"
    >
      <defs>
        <radialGradient id={id + 'aura'} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff477e" stopOpacity="0.46" />
          <stop offset="52%" stopColor="#ff1e56" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ff1e56" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'body'} cx="34%" cy="26%" r="78%">
          <stop offset="0%" stopColor="#ffd1c1" />
          <stop offset="22%" stopColor="#ff6589" />
          <stop offset="62%" stopColor="#e81959" />
          <stop offset="100%" stopColor="#8c0a3a" />
        </radialGradient>
        <radialGradient id={id + 'bounce'} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff8ec0" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ff477e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'gloss'} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#ffe4ea" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={id + 'rim'} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#ffe0e8" stopOpacity="0.6" />
          <stop offset="50%" stopColor="#ff477e" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#ffb3cc" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={id + 'ekgLine'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="18%" stopColor="#ffe4ec" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="82%" stopColor="#ffe4ec" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id={id + 'ekgBlur'} x="-15%" y="-40%" width="130%" height="180%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <clipPath id={id + 'heartClip'}>
          <path transform="translate(66 52)" d={heartPath} />
        </clipPath>
      </defs>

      {/* Ambient crimson-rose bioluminescent aura */}
      <ellipse className="hg-aura" cx="66" cy="51" rx="54" ry="44" fill={'url(#' + id + 'aura)'} />

      {/* Concentric radiating pulse halos */}
      {[1.17, 1.35].map((scale, i) => (
        <g key={i} transform="translate(66 52)">
          <path
            className={'hg-ripple hg-ripple-' + (i + 1)}
            transform={'scale(' + scale + ')'}
            d={heartPath}
            stroke="#ff9eb8"
            strokeOpacity={0.44 - 0.18 * i}
            strokeWidth={1.15 - 0.25 * i}
            fill="none"
          />
        </g>
      ))}

      {/* Floating luminous bokeh motes */}
      {[
        [24, 26, 1.8, '#ffc2d1', 0.65],
        [108, 25, 1.5, '#ffd6cc', 0.55],
        [111, 72, 1.9, '#ff8fab', 0.5],
        [21, 73, 1.3, '#ffb3c6', 0.45],
      ].map(([cx, cy, r, fill, op], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={fill} opacity={op} />
      ))}

      {/* Sculpted 3D glossy heart */}
      <g className="hg-beat">
        <path transform="translate(66 52)" d={heartPath} fill={'url(#' + id + 'body)'} />
        <g clipPath={'url(#' + id + 'heartClip)'}>
          {/* Warm subsurface bounce light on lower-right curve */}
          <ellipse cx="83" cy="67" rx="22" ry="16" fill={'url(#' + id + 'bounce)'} />
          {/* Curved glass specular reflection on upper-left lobe */}
          <path
            d="M42 39C42 29 50 22.5 59 23.5C52.5 26.5 47.5 32 46.5 40C46 42.5 42 42 42 39Z"
            fill={'url(#' + id + 'gloss)'}
          />
          {/* Secondary right-lobe glint */}
          <ellipse
            cx="84"
            cy="29"
            rx="5.5"
            ry="2.5"
            transform="rotate(28 84 29)"
            fill="#ffffff"
            opacity="0.34"
          />
        </g>
        <path
          transform="translate(66 52)"
          d={heartPath}
          fill="none"
          stroke={'url(#' + id + 'rim)'}
          strokeWidth="1.2"
        />
      </g>

      {/* Luminous P-QRS-T EKG pulse wave */}
      <path
        d={ekgPath}
        fill="none"
        stroke="#ff9ec2"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.65"
        filter={'url(#' + id + 'ekgBlur)'}
      />
      <path
        className="hg-ekg"
        d={ekgPath}
        fill="none"
        stroke={'url(#' + id + 'ekgLine)'}
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Glowing R-peak pulse beacon */}
      <circle className="hg-peak" cx="64.5" cy="34" r="4.2" fill="#ffe6ef" opacity="0.42" />
      <circle cx="64.5" cy="34" r="1.75" fill="#ffffff" />
    </svg>
  )
}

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
