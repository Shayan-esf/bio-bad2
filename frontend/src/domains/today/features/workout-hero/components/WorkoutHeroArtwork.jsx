import { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useBodyPaths } from '@shared/ui/charts/BodyMap.jsx'
import { INERT, MUSCLES, rankOf } from '@domains/exercises/lib/muscles.js'

const REGIONS = {
  chest: { view: 'front', crop: [0.24, 0.13, 0.52, 0.30], slugs: ['chest'] },
  shoulders: { view: 'front', crop: [0.20, 0.12, 0.60, 0.30], slugs: ['deltoids'] },
  back: { view: 'back', crop: [0.22, 0.12, 0.56, 0.38], slugs: ['upper-back', 'trapezius', 'lower-back'] },
  biceps: { view: 'front', crop: [0.52, 0.18, 0.38, 0.30], slugs: ['biceps'] },
  triceps: { view: 'back', crop: [0.52, 0.18, 0.38, 0.30], slugs: ['triceps'] },
  forearm: { view: 'front', crop: [0.60, 0.28, 0.36, 0.30], slugs: ['forearm'] },
  core: { view: 'front', crop: [0.24, 0.21, 0.52, 0.34], slugs: ['abs', 'obliques', 'serratus'] },
  legs: {
    view: 'front',
    crop: [0.22, 0.44, 0.56, 0.50],
    slugs: ['quadriceps', 'hamstring', 'gluteal', 'adductors', 'hip-flexors', 'calves', 'tibialis'],
  },
}

const SLUG_TO_REGION = Object.fromEntries(
  Object.entries(REGIONS).flatMap(([region, cfg]) => cfg.slugs.map(slug => [slug, region]))
)

const TITLE_KEYWORD_RULES = [
  { re: /پشت\s*بازو|سه‌?\s*سر|tricep/i, slugs: ['triceps'] },
  { re: /جلو\s*بازو|دو\s*سر|bicep/i, slugs: ['biceps'] },
  { re: /پشت\s*پا|همسترینگ|hamstring/i, slugs: ['hamstring'] },
  { re: /چهار\s*سر|جلوی?\s*ران|quad/i, slugs: ['quadriceps'] },
  { re: /سر\s*شانه|شانه|دلتوئید|shoulder|delt/i, slugs: ['deltoids'] },
  { re: /سینه|پرس\s*سینه|chest|pec|bench/i, slugs: ['chest'] },
  { re: /زیر\s*بغل|لت|پشت(?!\s*(?:بازو|پا))|lats?|upper\s*back|rows?/i, slugs: ['upper-back'] },
  { re: /کول|ذوزنقه|traps?|trapezius/i, slugs: ['trapezius'] },
  { re: /فیله|کمر|lower\s*back/i, slugs: ['lower-back'] },
  { re: /ساعد|forearm/i, slugs: ['forearm'] },
  { re: /شکم|سیکس\s*پک|میان‌?\s*تنه|کر\b|abs?|core|abdom/i, slugs: ['abs'] },
  { re: /پهلو|oblique/i, slugs: ['obliques'] },
  { re: /باسن|گلوت|glute/i, slugs: ['gluteal'] },
  { re: /ساق|calves|calf/i, slugs: ['calves'] },
  { re: /(?:^|[\s،,:؛-])پا(?:$|[\s،,:؛-])|ران|اسکوات|legs?|lower\s*body|squat/i, slugs: ['quadriceps', 'hamstring', 'gluteal', 'calves'] },
  { re: /پوش|هل\s*دادن|\bpush\b/i, slugs: ['chest', 'deltoids', 'triceps'] },
  { re: /پول|کشش|\bpull\b/i, slugs: ['upper-back', 'biceps'] },
  { re: /بالا\s*تنه|upper\s*body/i, slugs: ['chest', 'upper-back', 'deltoids'] },
  { re: /فول\s*بادی|کل\s*بدن|full\s*body/i, slugs: ['chest', 'upper-back', 'quadriceps', 'abs'] },
]

/** Stage 2: detect target muscle slugs from workout/routine title keywords. */
export function detectMusclesFromTitle(title) {
  const raw = typeof title === 'string' ? title.trim() : ''
  if (!raw) return {}

  const detected = {}
  TITLE_KEYWORD_RULES.forEach(rule => {
    if (rule.re.test(raw)) {
      rule.slugs.forEach(slug => {
        detected[slug] = (detected[slug] || 0) + 1
      })
    }
  })

  if (!detected.biceps && !detected.triceps && /(?:^|[\s،,:؛-])بازو(?:$|[\s،,:؛-])|\barms?\b/i.test(raw)) {
    detected.biceps = 1
    detected.triceps = 1
  }

  return detected
}

/**
 * Pick up to `maxCount` (default 2, or 1 for >5/wk specialists) distinct anatomical regions
 * ranked by exercise load + title keyword priority. Each region figure highlights all worked
 * muscles within that region.
 */
export function pickFocusRegions(muscleLoad, maxCount = 2, titleLoad = null) {
  const combined = { ...(muscleLoad || {}) }
  const maxEx = Math.max(0, ...Object.values(combined).map(v => Number(v) || 0))
  if (titleLoad) {
    for (const [slug, val] of Object.entries(titleLoad)) {
      if ((Number(val) || 0) > 0) {
        // Ensure muscles explicitly named in the title are never drowned out by heavier primary exercises
        combined[slug] = Math.max(Number(combined[slug]) || 0, maxEx > 0 ? maxEx * 0.7 : 1)
      }
    }
  }

  const { worked } = rankOf(combined)
  if (!worked.length) return []

  const regionScores = {}
  const titleRegions = new Set(
    Object.keys(titleLoad || {})
      .filter(s => (Number(titleLoad[s]) || 0) > 0)
      .map(s => SLUG_TO_REGION[s])
      .filter(Boolean)
  )

  for (const slug of worked) {
    const region = SLUG_TO_REGION[slug]
    if (!region) continue
    regionScores[region] = (regionScores[region] || 0) + (Number(combined[slug]) || 0)
  }

  const orderedRegions = Object.keys(regionScores).sort((a, b) => {
    const aTitle = titleRegions.has(a) ? 1 : 0
    const bTitle = titleRegions.has(b) ? 1 : 0
    if (aTitle !== bTitle) return bTitle - aTitle
    return regionScores[b] - regionScores[a]
  })

  if (!orderedRegions.length) return []
  const topScore = regionScores[orderedRegions[0]] || 0
  const chosen = []

  for (const region of orderedRegions) {
    if (chosen.length > 0 && !titleRegions.has(region) && topScore > 0 && regionScores[region] / topScore < 0.25) {
      continue
    }
    const cfg = REGIONS[region]
    // Highlight all worked muscles in this region (or all region muscles if it came from title only)
    const workedInRegion = cfg.slugs.filter(s => (Number(combined[s]) || 0) > 0)
    const highlight = workedInRegion.length ? workedInRegion : cfg.slugs
    // For legs when only back-of-leg muscles (glutes/hamstrings) were worked and no quads, use back view
    const view = region === 'legs' && !highlight.includes('quadriceps') && (highlight.includes('gluteal') || highlight.includes('hamstring'))
      ? 'back'
      : cfg.view
    chosen.push({ region, view, crop: cfg.crop, highlight })
    if (chosen.length >= maxCount) break
  }

  return chosen
}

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
