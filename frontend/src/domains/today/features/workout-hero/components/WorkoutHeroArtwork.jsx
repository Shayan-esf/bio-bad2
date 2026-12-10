import { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useBodyPaths } from '@shared/ui/charts/BodyMap.jsx'
import { INERT, MUSCLES, rankOf } from '@domains/exercises/lib/muscles.js'

// View side, anatomical region group, and normalized viewBox crop [fx, fy, fw, fh] per muscle
// so dual figures share a consistent anatomical scale.
const MUSCLE_FOCUS = {
  chest: { view: 'front', region: 'chest', crop: [0.24, 0.13, 0.52, 0.34] },
  deltoids: { view: 'front', region: 'shoulders', crop: [0.20, 0.12, 0.60, 0.34] },
  trapezius: { view: 'back', region: 'back', crop: [0.26, 0.10, 0.48, 0.34] },
  'upper-back': { view: 'back', region: 'back', crop: [0.22, 0.14, 0.56, 0.34] },
  serratus: { view: 'front', region: 'core', crop: [0.24, 0.18, 0.52, 0.34] },
  'lower-back': { view: 'back', region: 'back', crop: [0.24, 0.24, 0.52, 0.34] },
  biceps: { view: 'front', region: 'biceps', crop: [0.54, 0.18, 0.38, 0.30] },
  triceps: { view: 'back', region: 'triceps', crop: [0.54, 0.18, 0.38, 0.30] },
  forearm: { view: 'front', region: 'arms', crop: [0.60, 0.28, 0.36, 0.30] },
  abs: { view: 'front', region: 'core', crop: [0.24, 0.21, 0.52, 0.34] },
  obliques: { view: 'front', region: 'core', crop: [0.24, 0.21, 0.52, 0.34] },
  gluteal: { view: 'back', region: 'legs', crop: [0.24, 0.40, 0.52, 0.34] },
  quadriceps: { view: 'front', region: 'legs', crop: [0.24, 0.46, 0.52, 0.36] },
  hamstring: { view: 'back', region: 'legs', crop: [0.24, 0.46, 0.52, 0.36] },
  adductors: { view: 'front', region: 'legs', crop: [0.24, 0.44, 0.52, 0.36] },
  'hip-flexors': { view: 'front', region: 'legs', crop: [0.24, 0.38, 0.52, 0.34] },
  calves: { view: 'back', region: 'legs', crop: [0.24, 0.64, 0.52, 0.34] },
  tibialis: { view: 'front', region: 'legs', crop: [0.24, 0.64, 0.52, 0.34] },
}

// Minimum peak load ratio vs the #1 region for a second distinct region to earn its own focus crop.
const SECOND_REGION_THRESHOLD = 0.25

export function pickFocusMuscles(muscleLoad, maxCount = 2) {
  if (!muscleLoad) return []
  const { worked } = rankOf(muscleLoad)
  if (!worked.length) return []

  const chosen = []
  const seenRegions = new Set()
  const topLoad = Number(muscleLoad[worked[0]]) || 0

  for (const slug of worked) {
    const meta = MUSCLE_FOCUS[slug]
    if (!meta || seenRegions.has(meta.region)) continue
    const loadVal = Number(muscleLoad[slug]) || 0
    if (chosen.length > 0 && topLoad > 0 && loadVal / topLoad < SECOND_REGION_THRESHOLD) {
      continue
    }
    // For the legs region, prefer the iconic front thighs (quadriceps) view when quads are meaningfully worked.
    let picked = slug
    if (meta.region === 'legs' && slug !== 'quadriceps') {
      const quadLoad = Number(muscleLoad.quadriceps) || 0
      if (quadLoad > 0 && quadLoad >= loadVal * 0.7) {
        picked = 'quadriceps'
      }
    }
    seenRegions.add(meta.region)
    chosen.push(picked)
    if (chosen.length >= maxCount) break
  }

  return chosen
}

function cropViewBox(vbStr, crop) {
  const [vx, vy, vw, vh] = String(vbStr || '0 0 700 1300').split(/\s+/).map(Number)
  const [fx, fy, fw, fh] = crop
  return `${vx + vw * fx} ${vy + vh * fy} ${vw * fw} ${vh * fh}`
}

function FocusedMuscleFigure({ view, crop, primarySlug }) {
  const vb = cropViewBox(view.vb, crop)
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
          const isTarget = slug === primarySlug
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
  body = 'male',
  maxFocus = 2,
}) {
  const focusSlugs = useMemo(
    () => pickFocusMuscles(muscleLoad, maxFocus),
    [muscleLoad, maxFocus]
  )

  const paths = useBodyPaths()
  const geo = focusSlugs.length && paths ? (paths[body] || paths.male) : null
  const figures = useMemo(() => {
    if (!geo) return []
    return focusSlugs
      .map(slug => {
        const meta = MUSCLE_FOCUS[slug]
        const view = meta ? geo[meta.view] : null
        return view ? { slug, view, crop: meta.crop } : null
      })
      .filter(Boolean)
  }, [geo, focusSlugs])

  return (
    <div className="card-decor workout-hero-art" aria-hidden="true">
      {figures.length > 0 ? (
        <div className={`workout-hero-anatomy ${figures.length > 1 ? 'is-dual' : 'is-single'}`}>
          {figures.map(fig => (
            <FocusedMuscleFigure
              key={fig.slug}
              view={fig.view}
              crop={fig.crop}
              primarySlug={fig.slug}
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
