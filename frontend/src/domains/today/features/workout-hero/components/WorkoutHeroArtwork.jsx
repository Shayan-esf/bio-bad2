import { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useBodyPaths } from '@shared/ui/charts/BodyMap.jsx'
import { INERT, MUSCLES } from '@domains/exercises/lib/muscles.js'

import { pickFocusRegions } from '../lib/focus-regions.js'
export { detectMusclesFromTitle, pickFocusRegions } from '../lib/focus-regions.js'

function cropViewBox(vbStr, crop) {
  const [vx, vy, vw, vh] = String(vbStr || '0 0 700 1300').split(/\s+/).map(Number)
  const [fx, fy, fw, fh] = crop
  return `${vx + vw * fx} ${vy + vh * fy} ${vw * fw} ${vh * fh}`
}

function FocusedRegionFigure({ view, crop, highlight }) {
  const vb = cropViewBox(view.vb, crop)
  const targetSet = useMemo(() => new Set(highlight), [highlight])
  return (
    <div className="workout-hero-anatomy-item">
      <svg
        className="workout-hero-anatomy-svg"
        viewBox={vb}
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
      >
        {INERT.map(slug =>
          (view.p[slug] || []).map((d, i) => <path key={`i-${slug}-${i}`} className="wh-sil" d={d} />)
        )}
        {MUSCLES.map(slug => {
          const isTarget = targetSet.has(slug)
          return (view.p[slug] || []).map((d, i) => (
            <path key={`m-${slug}-${i}`} className={`wh-m ${isTarget ? 'l4' : 'l0'}`} d={d} />
          ))
        })}
      </svg>
    </div>
  )
}

export default function WorkoutHeroArtwork({
  isTraining,
  iconName,
  muscleLoad = null,
  titleLoad = null,
  body = 'male',
  maxFocus = 2,
}) {
  const focusRegions = useMemo(
    () => pickFocusRegions(muscleLoad, maxFocus, titleLoad),
    [muscleLoad, maxFocus, titleLoad]
  )

  const paths = useBodyPaths()
  const geo = focusRegions.length && paths ? (paths[body] || paths.male) : null
  const figures = useMemo(() => {
    if (!geo) return []
    return focusRegions
      .map(item => {
        const view = geo[item.view]
        return view ? { ...item, view } : null
      })
      .filter(Boolean)
  }, [geo, focusRegions])

  return (
    <div className="card-decor workout-hero-art" aria-hidden="true">
      {figures.length > 0 ? (
        <div className={`workout-hero-anatomy ${figures.length > 1 ? 'is-dual' : 'is-single'}`}>
          {figures.map(fig => (
            <FocusedRegionFigure
              key={fig.region}
              view={fig.view}
              crop={fig.crop}
              highlight={fig.highlight}
            />
          ))}
        </div>
      ) : isTraining ? (
        <svg className="workout-hero-vector" viewBox="0 0 128 116" focusable="false">
          <path
            d="M12 42h20M6 57h22m-4 14h12M16 99h25"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
            opacity=".42"
          />
          <circle cx="90" cy="21" r="8" fill="currentColor" />
          <path
            d="M83 35 65 34l-13 9-9 13m41-20 13 14 14-7M83 36 70 60l21 12-10 23 7 3M70 60 51 84l-23 13"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="7"
          />
          <path d="m85 32-19 2-7 21 9 10 18-21z" fill="currentColor" />
        </svg>
      ) : (
        <Icon name={iconName} className="workout-hero-vector workout-hero-vector-icon" />
      )}
    </div>
  )
}
