export function Flower({ x, y, size, color, center = '#ffd383' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          fill={color}
          d="M0 1C-5 -1 -7 -9 -2 -10L0 -8.5L2 -10C7 -9 5 -1 0 1"
        />
      ))}
      <circle r="2.6" fill={center} />
      <circle r="1" fill="#a44367" />
    </g>
  )
}

function BlossomTree({ transform }) {
  return (
    <g transform={transform}>
      <path
        fill="#692d59"
        d="M3 91Q17 73 11 57L-5 32 14 51Q27 42 30 26L32 44 55 30 35 49Q16 58 21 79L31 91Z"
      />
      <path
        d="M13 58Q42 60 66 40M18 64Q35 40 39 19M24 53Q34 52 48 47"
        stroke="#692d59"
        strokeWidth="2.5"
        fill="none"
      />
      <path
        fill="#d94c85"
        d="M-15 43Q-16 21 4 24Q4 9 23 14Q33 3 45 16Q64 12 65 29Q85 32 72 44Q68 52 55 49Q48 59 35 51Q32 43 20 46Q5 57 -15 43"
      />
      <path
        fill="#f3799e"
        d="M-10 27Q-3 12 11 15Q17 3 33 8Q47 -1 52 13Q71 10 67 25Q81 28 75 37Q63 45 56 37Q43 45 35 34Q24 41 15 34Q3 45 -10 38Z"
      />
      <path
        fill="#ffafbd"
        d="M-4 17Q-2 6 12 9Q17 -2 28 4Q45 -6 51 9Q64 6 63 16Q61 26 46 22Q39 31 30 20Q28 28 14 24Q-1 32 -4 17Z"
      />
      {[
        [7, 21],
        [24, 10],
        [42, 16],
        [55, 29],
        [27, 30],
        [6, 39],
        [69, 36],
        [44, 44],
      ].map(([x, y], i) => (
        <Flower key={i} x={x} y={y} size={i % 2 ? 0.45 : 0.59} color={i % 3 ? '#ffced3' : '#fff2de'} />
      ))}
    </g>
  )
}

function BlossomGarden() {
  return (
    <g>
      {' '}
      <circle cx="240" cy="43" r="35" fill="#fff1cc" opacity=".32" />
      <circle cx="240" cy="43" r="26" fill="#ffefbc" />
      <path fill="#e697ad" d="M0 56Q71 14 146 57T276 51Q320 26 360 46V135H0Z" />
      <path fill="#b9689b" d="M0 63Q40 85 97 58T188 55Q262 94 360 44V135H0Z" />
      <path fill="#ffb3bc" d="M44 76Q154 89 216 67H319L264 83 219 88 109 97Z" />
      <path d="M219 71h40m-57 6h39m-24 5h13" stroke="#ffe6be" strokeWidth="2" strokeLinecap="round" />
      <BlossomTree transform="translate(366 29) scale(-.62 .62)" />
      <path fill="#884577" d="M0 70Q61 49 132 87Q199 105 261 77T360 73V135H0Z" />
      <BlossomTree transform="translate(4 2) scale(1.07)" />
      {[
        [88, 26],
        [106, 48],
        [135, 17],
        [286, 38],
        [306, 27],
        [55, 69],
        [160, 40],
      ].map(([x, y], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="4.2"
          ry="1.8"
          fill={i % 2 ? '#fff0e6' : '#f67399'}
          transform={`rotate(${i % 2 ? 35 : -37} ${x} ${y})`}
        />
      ))}
    </g>
  )
}
function PeriodLake() {
  return (
    <g>
      <circle cx="155" cy="49" r="38" fill="#ff896a" opacity=".24" />
      <circle cx="155" cy="49" r="29" fill="#fff0c2" />
      <path fill="#ef887d" d="M0 28Q66 31 112 55T242 45T360 36V100H0Z" />
      <path fill="#be425b" d="M0 37Q57 38 124 62L239 63Q300 28 360 52V99H0Z" />
      <path fill="#ffab91" d="M66 59H300L196 90H101Z" />
      <path
        d="M133 63h48m-39 5h27m-38 6h29m5 0h7"
        stroke="#fff1c7"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path fill="#932846" d="M0 53Q77 55 119 83Q275 58 360 50V109H0Z" />
      {[
        [9, 47, 1],
        [46, 22, 1.2],
        [74, 58, 0.7],
        [322, 42, 0.9],
        [352, 20, 1.1],
        [291, 57, 0.55],
      ].map(([x, y, s], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0 3Q-8 35 3 65" fill="none" stroke="#71203b" strokeWidth="2.4" />
          <path fill="#71203b" d="M-3 48Q-2 30 15 26Q13 39-3 48M-4 37Q-20 34-19 18Q-6 24-4 37" />
          <path fill="#ff7d79" d="M-17 0Q-15-18-4-13Q10-20 16 1Z" />
          <path
            fill={i % 2 ? '#e82e50' : '#ff5361'}
            d="M0 11Q-18 11-19-8Q-9-12 0-4Q9-13 19-8Q16 12 0 11"
          />
          <circle r="4" fill="#7d1c38" />
          <circle r="1.7" fill="#ffda72" />
        </g>
      ))}
    </g>
  )
}

function SpringMeadow() {
  return (
    <g>
      <circle cx="93" cy="37" r="24" fill="#fff9bd" />
      <path
        fill="#fff"
        opacity=".85"
        d="M120 26q5-7 14-6 8-16 21 0 10-2 14 6ZM246 36q8-7 13-4 12-18 23 0l13 4Z"
      />
      <path fill="#93cd95" d="M0 72Q63 16 157 53T360 29V100H0Z" />
      <path fill="#4ab193" d="M0 55Q56 27 140 68Q250 23 360 71V108H0Z" />
      <path fill="#208174" d="M0 51Q100 93 201 66T360 48V106H0Z" />
      {[
        [24, 13, 1],
        [57, 42, 0.6],
        [316, 29, 0.8],
        [346, 4, 1.1],
      ].map(([x, y, s], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path stroke="#145e57" fill="none" strokeWidth="3" d="M0 90Q-6 44 2 19" />
          <path
            fill={i % 2 ? '#3fba76' : '#70cf75'}
            d="M0 30Q-5 5 24 0Q26 23 0 30M-2 52Q-8 25-30 27Q-29 51-2 52"
          />
          <path fill="#158263" d="M0 67Q1 42 27 38Q26 62 0 67M0 36Q-28 30-19 6Q3 13 0 36" />
        </g>
      ))}
      {[
        [210, 23, 1],
        [175, 43, 0.62],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(-20) scale(${s})`}>
          <path fill="#ff9850" d="M0 2C-28-24-17 8-6 4Q-10 16 0 6Q12 15 7 3C22 4 20-23 0 2" />
          <path stroke="#693c49" strokeWidth="2" d="M0-2v9" />
        </g>
      ))}
      {[72, 87, 119, 235, 260, 286].map((x) => (
        <Flower key={x} x={x} y={61 + (x % 13)} size={0.42} color="#fffac7" />
      ))}
    </g>
  )
}

function AutumnHills() {
  return (
    <g>
      <circle cx="113" cy="42" r="31" fill="#ffb13f" />
      <circle cx="113" cy="42" r="24" fill="#fff2b2" />
      <path fill="#efa050" d="M0 50L42 28 126 62 203 34 256 52 318 21 360 38V97H0Z" />
      <path fill="#d66732" d="M0 56Q124 27 195 69Q260 35 360 53V110H0Z" />
      <path fill="#984033" d="M0 69Q116 48 176 87L360 44V108H0Z" />
      {[
        [7, 35, 1],
        [42, 25, 1.2],
        [68, 49, 0.7],
        [277, 47, 0.6],
        [310, 11, 1.1],
        [354, 30, 0.9],
      ].map(([x, y, s], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            fill={['#ffbd33', '#ed6923', '#fa912c'][i % 3]}
            d="M-20 29Q-21 0 0-10Q19-2 21 28Q20 48 0 49Q-21 47-20 29"
          />
          <path fill="#ad382c" opacity=".32" d="M0-10Q32 34 0 49Q40 45 12 0Z" />
          <path stroke="#702d29" strokeWidth="2.6" fill="none" d="M0 76V16M0 39L10 28M0 33L-10 22" />
        </g>
      ))}
      {[
        [176, 16],
        [226, 39],
        [263, 19],
        [143, 54],
        [77, 21],
      ].map(([x, y], i) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) rotate(${i % 2 ? 60 : -20})`}
          fill={i % 2 ? '#ffdb54' : '#ce5521'}
          d="M-7 4Q-4-5 7-4Q5 6-7 4"
        />
      ))}
    </g>
  )
}

function MoonValley() {
  return (
    <g>
      <circle cx="226" cy="34" r="32" fill="#fff" opacity=".16" />
      <path fill="#fff4c3" d="M228 10A24 24 0 1 0 249 42A23 23 0 0 1 228 10" />
      {[
        [36, 18],
        [78, 38],
        [125, 20],
        [159, 44],
        [189, 21],
        [273, 17],
        [310, 32],
        [342, 14],
      ].map(([x, y], i) => (
        <path
          key={x}
          fill="#fffbe0"
          transform={`translate(${x} ${y}) scale(${i % 3 ? 0.65 : 1})`}
          d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8"
        />
      ))}
      <path fill="#7970bf" d="M0 41L67 61 114 36 189 67 271 39 360 60V97H0Z" />
      <path fill="#554d9e" d="M0 42Q94 63 158 54T282 63L360 49V110H0Z" />
      <path fill="#aea1ff" d="M103 62H303L161 94Z" />
      <path d="M202 66h41m-30 5h19" stroke="#ffefcf" strokeWidth="2" />
      <path fill="#413a80" d="M0 57L197 83 360 48V112H0Z" />
      {[4, 24, 44, 58, 85, 110, 284, 308, 335, 358].map((x, i) => (
        <path
          key={x}
          fill="#302d64"
          transform={`translate(${x} 88) scale(${[1, 1.35, 0.8, 0.94, 0.58, 0.42][i % 6]})`}
          d="M0-49L-10-26H-6L-14-12H-9L-18 0H18L9-12H14L6-26H10Z"
        />
      ))}
    </g>
  )
}
function QuietHills() {
  return <path fill="#99658b" d="M0 64Q64 19 154 61T360 43V111H0Z" />
}
export const cycleScenes = {
  period: PeriodLake,
  follicular: SpringMeadow,
  ovulation: BlossomGarden,
  luteal: AutumnHills,
  pms: MoonValley,
  neutral: QuietHills,
}
