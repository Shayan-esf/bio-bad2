import Icon from '@shared/ui/Icon.jsx'
import { getProgramCover } from './program-covers.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const VISUAL_THEMES = {
  'back-stretch': {
    bg: 'linear-gradient(125deg, #171923 0%, #242b3d 48%, #3c342b 100%)',
    orb: 'radial-gradient(circle at 22% 38%, rgba(251, 191, 36, 0.28), transparent 58%)',
    accent: '#fbbf24',
    motif: 'mat',
  },
  'upper-stretch': {
    bg: 'linear-gradient(125deg, #131c2e 0%, #1e3148 52%, #294661 100%)',
    orb: 'radial-gradient(circle at 20% 42%, rgba(56, 189, 248, 0.30), transparent 58%)',
    accent: '#38bdf8',
    motif: 'stretch',
  },
  'home-strength': {
    bg: 'linear-gradient(125deg, #16182c 0%, #27254d 50%, #3b2d63 100%)',
    orb: 'radial-gradient(circle at 18% 36%, rgba(167, 139, 250, 0.32), transparent 58%)',
    accent: '#a78bfa',
    motif: 'strength',
  },
  'morning-flow': {
    bg: 'linear-gradient(125deg, #18212b 0%, #1d3a42 52%, #29524c 100%)',
    orb: 'radial-gradient(circle at 22% 35%, rgba(45, 212, 191, 0.30), transparent 58%)',
    accent: '#2dd4bf',
    motif: 'wave',
  },
  'cardio-home': {
    bg: 'linear-gradient(125deg, #1d1724 0%, #3a2039 50%, #522936 100%)',
    orb: 'radial-gradient(circle at 20% 40%, rgba(251, 113, 133, 0.28), transparent 58%)',
    accent: '#fb7185',
    motif: 'pulse',
  },
  'lower-stretch': {
    bg: 'linear-gradient(125deg, #142024 0%, #1d353b 52%, #244a4e 100%)',
    orb: 'radial-gradient(circle at 22% 40%, rgba(52, 211, 153, 0.28), transparent 58%)',
    accent: '#34d399',
    motif: 'mat',
  },
  'night-calm': {
    bg: 'linear-gradient(125deg, #121526 0%, #1f2447 52%, #2b2a57 100%)',
    orb: 'radial-gradient(circle at 20% 35%, rgba(129, 140, 248, 0.30), transparent 58%)',
    accent: '#818cf8',
    motif: 'wave',
  },

}

function CardBackdropArt({ motif, accent }) {
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-35 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
      aria-hidden="true"
    >
      {/* Subtle geometric mat / contour lines anchored toward the end (left in RTL) */}
      {motif === 'mat' && (
        <g fill="none" stroke={accent} strokeOpacity="0.45">
          <path d="M-20 148 L155 110 L215 180" strokeWidth="1.5" />
          <path d="M-10 128 L135 95 L188 158" strokeWidth="1" strokeOpacity="0.3" />
          <circle cx="66" cy="72" r="46" strokeWidth="1.2" strokeOpacity="0.28" />
          <circle cx="66" cy="72" r="24" strokeWidth="1" strokeOpacity="0.4" />
        </g>
      )}
      {motif === 'stretch' && (
        <g fill="none" stroke={accent} strokeOpacity="0.45">
          <path d="M12 150 C 46 96, 86 62, 152 44" strokeWidth="2" />
          <path d="M-4 170 C 48 118, 96 86, 174 72" strokeWidth="1.2" strokeOpacity="0.32" />
          <circle cx="88" cy="54" r="14" strokeWidth="1.5" strokeOpacity="0.45" />
          <circle cx="46" cy="118" r="34" strokeWidth="1" strokeOpacity="0.22" />
        </g>
      )}
      {motif === 'strength' && (
        <g fill="none" stroke={accent} strokeOpacity="0.45">
          <rect x="24" y="42" width="76" height="76" rx="22" strokeWidth="1.4" transform="rotate(-12 62 80)" />
          <rect x="44" y="60" width="66" height="66" rx="18" strokeWidth="1" strokeOpacity="0.32" transform="rotate(8 77 93)" />
          <path d="M18 152 L144 108" strokeWidth="1.3" strokeOpacity="0.35" />
        </g>
      )}
      {motif === 'pulse' && (
        <g fill="none" stroke={accent} strokeOpacity="0.45">
          <path d="M-10 112 L42 112 L58 76 L76 132 L96 92 L112 112 L175 112" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="76" cy="102" r="48" strokeWidth="1" strokeOpacity="0.22" />
        </g>
      )}
      {motif === 'wave' && (
        <g fill="none" stroke={accent} strokeOpacity="0.45">
          <path d="M-16 86 Q 44 48, 102 86 T 218 86" strokeWidth="1.8" />
          <path d="M-16 112 Q 44 74, 102 112 T 218 112" strokeWidth="1.3" strokeOpacity="0.34" />
          <path d="M-16 138 Q 44 100, 102 138 T 218 138" strokeWidth="1" strokeOpacity="0.22" />
        </g>
      )}
    </svg>
  )
}

const HOME_PROGRAM_COVERS = new Set(['hs-back-stretch-12', 'hs-upper-body-stretch', 'hs-upper-home-strength', 'hs-fullbody-morning', 'hs-fullbody-cardio', 'hs-lower-hip-stretch', 'hs-night-relax', 'hs-core-stability', 'hs-standing-mobility', 'hs-quiet-cardio', 'hs-lower-strength', 'hs-post-workout'])

const PAIN_RELIEF_COVERS = {
  'back-relief': 'lower-back',
  'shoulder-relief': 'shoulder',
  'neck-relief': 'neck',
  'hip-relief': 'sciatica-arad',
  'knee-relief': 'knee',
  'wrist-relief': 'wrist',
}

function PainReliefCard({ program, onSelect }) {
  const duration = `${toPersianDigits(program.minutes)} دقیقه`
  const exerciseCount = `${toPersianDigits(program.exerciseCount)} تمرین`

  return (
    <button
      type="button"
      onClick={() => onSelect(program)}
      aria-label={`${program.title} — ${duration}، ${exerciseCount}`}
      className="group relative isolate flex aspect-[3/2] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl bg-slate-950 p-4 text-start text-white shadow-[0_10px_28px_-12px_rgba(15,23,42,0.38)] ring-1 ring-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgba(15,23,42,0.48)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:ring-white/10 sm:p-5"
    >
      <img
        src={getProgramCover(program)}
        alt=""
        loading={program.isHero ? 'eager' : 'lazy'}
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105"
      />

      {/* Progressive Backdrop Blur behind Bottom Text */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[25%] backdrop-blur-[6px]"
        style={{
          maskImage: 'linear-gradient(to top, black 0%, black 44%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, black 0%, black 44%, transparent 100%)',
        }}
      />

      {/* Smooth Dark Legibility Scrim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 via-45% to-transparent"
      />

      {/* Subtle Inner Rim Highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15"
      />

      {/* Top Row — Empty unless featured with crown */}
      <div className="relative z-10 flex w-full items-center justify-between gap-2">
        {program.hasCrown && (
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-300/90 text-slate-950 shadow-xs backdrop-blur-md"
            aria-hidden="true"
          >
            <Icon name="crown" size={16} />
          </span>
        )}
      </div>

      {/* Bottom Content */}
      <div className="relative z-10 flex w-full flex-col gap-2.5">
        <span className="line-clamp-2 text-[18px] font-black leading-[1.35] tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] sm:text-[20px]">
          {program.title}
        </span>

        <div className="flex items-center justify-between gap-3 border-t border-white/12 pt-2.5">
          <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-semibold text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]">
            <span className="inline-flex shrink-0 items-center gap-1">
              <Icon name="clock" size={13} className="shrink-0 text-white/75" aria-hidden="true" />
              <span>{duration}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <Icon name="bolt" size={13} className="shrink-0 text-white/75" aria-hidden="true" />
              <span>{exerciseCount}</span>
            </span>
          </span>

          {program.ctaLabel ? (
            <span
              aria-hidden="true"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-white/95 px-4 py-1.5 text-xs font-black text-slate-950 shadow-sm transition-transform duration-200 group-hover:scale-[1.03]"
            >
              {program.ctaLabel}
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/20 backdrop-blur-sm transition-all duration-200 group-hover:-translate-x-0.5 group-hover:bg-white/28"
            >
              <Icon name="chevronLeft" size={14} />
            </span>
          )}
        </div>
      </div>
    </button>
  )
}

/**
 * Full-width visual program card styled after the reference "برنامه‌های تمرینی" screen.
 * Supports standard metadata cards (duration + exercise count) and featured CTA cards
 * (crown + short description + high-contrast "بزن بریم!" pill).
 */
export default function ProgramVisualCard({ program, onSelect }) {
  const cover = PAIN_RELIEF_COVERS[program.visualVariant]
  if (cover) return <PainReliefCard program={program} onSelect={onSelect} />

  const theme = VISUAL_THEMES[program.visualVariant] || VISUAL_THEMES['back-stretch']
  const isFeaturedCta = Boolean(program.ctaLabel)
  const homeCover = HOME_PROGRAM_COVERS.has(program.id) ? `/img/home-program-banners-v2/${program.id}.webp` : null

  return (
    <article className="w-full">
      <button
        type="button"
        onClick={() => onSelect(program)}
        aria-label={`${program.title} — ${toPersianDigits(program.minutes)} دقیقه، ${toPersianDigits(program.exerciseCount)} تمرین`}
        style={{ background: theme.bg }}
        className={`group relative isolate flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl p-5 text-start text-white shadow-[0_10px_28px_-12px_rgba(15,23,42,0.38)] ring-1 ring-black/10 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgba(15,23,42,0.48)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 motion-reduce:transition-none dark:ring-white/10 aspect-[3/2]`}
      >
        {/* Ambient spotlight + geometric motif */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: theme.orb }} />
        {homeCover ? (
          <img
            src={homeCover}
            alt=""
            loading={program.isHero ? 'eager' : 'lazy'}
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
          />
        ) : <CardBackdropArt motif={theme.motif} accent={theme.accent} />}

        {/* Subtle Progressive Blur behind Bottom Text Zone */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] backdrop-blur-[6px]"
          style={{
            maskImage: 'linear-gradient(to top, black 0%, black 45%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, black 0%, black 45%, transparent 100%)',
          }}
        />

        {/* Smooth Dark Legibility Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 via-45% to-transparent"
        />

        {/* Subtle Inner Rim Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15"
        />

        {/* Top Row — Single Clean Pill (Crown or Equipment) */}
        <div className="relative z-10 flex w-full items-center justify-between gap-2">
          {program.hasCrown ? (
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-300/20 text-amber-200 ring-1 ring-amber-300/35 backdrop-blur-md"
              aria-hidden="true"
            >
              <Icon name="crown" size={16} />
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-white/14 px-3 py-1 text-[11px] font-bold text-white/95 ring-1 ring-white/18 backdrop-blur-md">
              {program.equipment || 'بدون وسیله'}
            </span>
          )}
        </div>

        {/* Main Content */}
        <div className="relative z-10 mt-4 flex w-full flex-col gap-2.5">
          <div className="flex flex-col gap-1.5">
            <h3 className="m-0 text-[18px] font-black leading-[1.38] tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.45)] sm:text-[20px]">
              {program.title}
            </h3>

            {isFeaturedCta && program.description && (
              <p className="m-0 max-w-[92%] text-[12.5px] font-medium leading-relaxed text-white/85">
                {program.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-white/12 pt-2.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-1 text-[12px] font-semibold text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.4)]">
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <Icon name="clock" size={13} className="shrink-0 text-white/75" />
                <span>{toPersianDigits(program.minutes)} دقیقه</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <Icon name="bolt" size={13} className="shrink-0 text-white/75" />
                <span>{toPersianDigits(program.exerciseCount)} تمرین</span>
              </span>
            </div>

            {isFeaturedCta ? (
              <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-white/95 px-4.5 py-1.5 text-[12.5px] font-black text-slate-950 shadow-sm transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transition-none">
                {program.ctaLabel}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/20 backdrop-blur-sm transition-all duration-200 group-hover:-translate-x-0.5 group-hover:bg-white/28"
              >
                <Icon name="chevronLeft" size={14} />
              </span>
            )}
          </div>
        </div>
      </button>
    </article>
  )
}
