export function ScoreHills() {
  return (
    <svg className="rscore-hills" viewBox="0 0 360 96" preserveAspectRatio="none" aria-hidden="true">
      <g fill="#fff" opacity=".8" className="rscore-mist">
        <path d="M22 30q2-9 13-8c4-17 26-15 29 1q14-3 17 7zM224 46q1-6 10-6c2-11 20-13 22 0q10-2 12 6z"/>
      </g>
      <path fill="currentColor" opacity=".33" d="M0 37l28 12 62-27 56 33 37-19 39 15 45-23 23 10 50-30 20 9v79H0Z"/>
      <path fill="#fff" opacity=".8" d="M63 34l27-12 25 15-23-7-7 4-3-4zm251-10 26-16 20 9v7l-21-9-5 6-5-2Z"/>
      <path fill="currentColor" opacity=".55" d="M0 47Q54 73 123 55T240 66Q310 64 360 35V96H0Z"/>
      <path fill="currentColor" d="M0 66Q66 48 155 79T360 56V96H0Z"/>
      {[4, 17, 179, 193, 205, 319, 339, 355].map((x, i) => (
        <path key={x} transform={`translate(${x} ${i < 2 || i > 5 ? 70 : 87}) scale(${[1, .63, .8][i % 3]})`}
          fill="currentColor" d="M0-38L-7-19H-4L-10-8H-6L-13 2H13L6-8H10L4-19H7Z"/>
      ))}
      <path fill="var(--valley)" d="M0 66Q53 96 114 82T231 80T360 61V96H0Z"/>
    </svg>
  )
}

export function ScoreFox({ tone }) {
  const asleep = tone === 'low'
  const ready = tone === 'optimal'
  return (
    <svg className="rscore-fox" viewBox="0 0 84 60" aria-hidden="true" data-mood={tone}>
      <ellipse cx="42" cy="55" rx="26" ry="3" fill="#163445" opacity=".24"/>
      <g className="rscore-fox-body">
        <g className="rscore-tail">
          <path fill="#dc592a" d="M49 51Q65 26 81 30Q77 59 49 51"/>
          <path fill="#fff5da" d="M81 30Q73 29 67 34L71 36 68 39 74 40 74 45Q79 42 81 30"/>
        </g>
        <path fill="#ed722e" d="M26 51Q25 32 42 31Q59 32 58 51Z"/>
        <path fill="#ffefcf" d="M33 51Q33 40 42 40T51 51Z"/>
        <path fill="#195e80" d="M30 40L9 34 14 40 7 43 31 44Z"/>
        <path fill="#22a9d8" d="M28 34Q42 40 56 34L55 42Q42 47 29 42Z"/>
        <g transform={asleep ? 'translate(0 6) rotate(-8 42 30)' : undefined}>
          <path fill="#ff8735" d="M21 25Q17 14 21 3Q29 5 34 12Q42 9 50 12Q56 5 63 3Q67 14 63 25L67 30Q59 42 42 42Q25 42 17 30Z"/>
          <path fill="#8d3f32" d="M23 9L25 20 31 15ZM61 9L59 20 53 15Z"/>
          <path fill="#fff5dc" d="M17 30Q29 24 42 33Q55 24 67 30Q58 42 42 42T17 30"/>
          <path fill="#127ca1" d="M21 17Q42 10 63 17V22Q42 16 21 22Z"/>
          <path stroke="#79e4f9" strokeWidth="2" fill="none" d="M21 18Q42 11 63 18"/>
          <g fill="#372531" stroke="#372531" strokeWidth="2.4" strokeLinecap="round">
            {asleep ? <path fill="none" d="M28 27q3 4 6 0m16 0q3 4 6 0"/> :
              <g className="rscore-eyes"><ellipse cx="31" cy="26" rx="1" ry="2"/><ellipse cx="53" cy="26" rx="1" ry="2"/></g>}
            <path d="M40 31h4l-2 2Z"/>
            {ready && <path d="M39 36q3 6 6 0Z" strokeWidth="1"/>}
          </g>
          <path stroke="#f59a81" strokeWidth="3" strokeLinecap="round" d="M26 31h4m24 0h4"/>
        </g>
        <path fill="#4a3035" d="M24 54q0-9 6-9t5 9zm25 0q-1-9 5-9t6 9z"/>
      </g>
      {ready && <path fill="#ffc346" d="M10 10l2 6 5 2-5 2-2 6-2-6-5-2 5-2zm62-6 1 4 4 1-4 2-1 4-2-4-3-2 3-1z"/>}
      {asleep && <path stroke="currentColor" strokeWidth="2" fill="none" d="M65 17h6l-6 7h6m2-21h8l-8 9h8"/>}
    </svg>
  )
}

export function ScoreSky({ tone }) {
  return (
    <svg className="rscore-sky" viewBox="0 0 124 72" aria-hidden="true">
      {tone === 'low' ? (
        <>
          <path fill="#fff3ba" d="M66 7a23 23 0 1 0 25 31A24 24 0 0 1 66 7"/>
          <path fill="#fff" d="M98 6l2 7 6 2-6 2-2 7-2-7-6-2 6-2ZM31 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
        </>
      ) : tone !== 'none' && (
        <g transform={tone === 'moderate' ? 'translate(0 13)' : undefined}>
          <circle cx="68" cy="27" r="29" fill="#fff4b6" opacity=".4"/>
          <circle cx="68" cy="27" r="20" fill={tone === 'optimal' ? '#ffd05a' : '#ff8b55'}/>
          <path d="M54 23q4-9 13-10" fill="none" stroke="#fff4bf" strokeWidth="4" strokeLinecap="round"/>
        </g>
      )}
      <g className="rscore-mist" fill="#fff">
        <path opacity=".6" d="M2 55q2-9 16-9c4-17 26-15 29 1q14-3 17 8Z"/>
        <path opacity=".88" d="M58 48q2-7 12-7c5-14 23-11 25-2q14-2 18 9Z"/>
      </g>
    </svg>
  )
}

const METRIC_PALETTES = {
  recovery: {
    optimal: { deep: '#0369A1', main: '#0EA5E9', light: '#7DD3FC', glint: '#E0F2FE' },
    moderate: { deep: '#B45309', main: '#D97706', light: '#FCD34D', glint: '#FEF3C7' },
    low: { deep: '#991B1B', main: '#DC2626', light: '#FCA5A5', glint: '#FEE2E2' },
    none: { deep: '#64748B', main: '#94A3B8', light: '#CBD5E1', glint: '#F1F5F9' },
  },
  stamina: {
    optimal: { deep: '#5B21B6', main: '#7C3AED', light: '#C4B5FD', glint: '#F3E8FF' },
    moderate: { deep: '#B45309', main: '#D97706', light: '#FCD34D', glint: '#FEF3C7' },
    low: { deep: '#991B1B', main: '#DC2626', light: '#FCA5A5', glint: '#FEE2E2' },
    none: { deep: '#64748B', main: '#94A3B8', light: '#CBD5E1', glint: '#F1F5F9' },
  },
}

/**
 * Distinct custom SVG icons for supporting gauges:
 * - recovery: calm 3-petal spa/lotus emblem (matches Flutter Icons.spa_rounded, NOT a heart!)
 * - stamina: dynamic layered lightning bolt with motion trails
 * Color shifts cleanly with each metric's own optimal hue + warning/low state colors.
 */
export function MetricArt({ id, tone = 'none' }) {
  const family = METRIC_PALETTES[id] || METRIC_PALETTES.recovery
  const p = family[tone] || family.none

  return (
    <svg className="rscore-bar-icon" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      {id === 'recovery' ? (
        <g>
          {/* Outer left petal */}
          <path
            fill={p.deep}
            d="M16 25.5C9.2 25.2 4.2 20.6 3.2 13.8c5.6-.4 10 2.6 12.8 8.3Z"
          />
          {/* Outer right petal */}
          <path
            fill={p.deep}
            d="M16 25.5c6.8-.3 11.8-4.9 12.8-11.7-5.6-.4-10 2.6-12.8 8.3Z"
          />
          {/* Inner left petal */}
          <path
            fill={p.light}
            d="M16 25.4C10.5 23.4 7.6 17.8 8.4 10.6c4.2 1.8 6.8 5.9 7.6 11.4Z"
          />
          {/* Inner right petal */}
          <path
            fill={p.light}
            d="M16 25.4c5.5-2 8.4-7.6 7.6-14.8-4.2 1.8-6.8 5.9-7.6 11.4Z"
          />
          {/* Center lotus petal */}
          <path
            fill={p.main}
            d="M16 26C11.4 20.6 11.4 11.4 16 4.8c4.6 6.6 4.6 15.8 0 21.2Z"
          />
          {/* Glossy central vein */}
          <path
            stroke={p.glint}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity=".9"
            d="M16 9.5v11.5"
          />
        </g>
      ) : (
        <g>
          {/* Speed trails */}
          <path fill={p.light} opacity=".78" d="M2.5 13h6.8l-1.7 2.8H1.5zm1.8 6h6l-1.7 2.8H3.2z" />
          {/* Depth shadow bolt */}
          <path fill={p.deep} d="M18.2 4.2h9.2l-6.6 9.6h7.2L12.8 29.8l2.7-11.4H9Z" />
          {/* Bright foreground bolt */}
          <path fill={p.main} d="M16.5 2.4h9.4l-7.1 10.1h7.3L11.8 26.8l2.9-10.3H7.5Z" />
          {/* Specular facet */}
          <path fill={p.glint} opacity=".82" d="M17.2 3.4h4.4L11.5 14.5H9.2Z" />
        </g>
      )}
    </svg>
  )
}
