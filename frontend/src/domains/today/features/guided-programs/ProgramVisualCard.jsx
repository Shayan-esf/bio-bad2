import Icon from '@shared/ui/Icon.jsx'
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
  'back-relief': {
    bg: 'linear-gradient(125deg, #1a171c 0%, #33252c 50%, #4a2d33 100%)',
    orb: 'radial-gradient(circle at 20% 38%, rgba(251, 113, 133, 0.28), transparent 58%)',
    accent: '#fb7185',
    motif: 'mat',
  },
  'shoulder-relief': {
    bg: 'linear-gradient(125deg, #181c22 0%, #27323d 48%, #364552 100%)',
    orb: 'radial-gradient(circle at 18% 36%, rgba(250, 204, 21, 0.26), transparent 58%)',
    accent: '#facc15',
    motif: 'stretch',
  },
  'neck-relief': {
    bg: 'linear-gradient(125deg, #1b1824 0%, #2f2542 52%, #442f54 100%)',
    orb: 'radial-gradient(circle at 22% 40%, rgba(232, 121, 249, 0.26), transparent 58%)',
    accent: '#e879f9',
    motif: 'wave',
  },
  'hip-relief': {
    bg: 'linear-gradient(125deg, #1d1a18 0%, #382a21 52%, #4f3829 100%)',
    orb: 'radial-gradient(circle at 22% 40%, rgba(251, 146, 60, 0.28), transparent 58%)',
    accent: '#fb923c',
    motif: 'mat',
  },
  'knee-relief': {
    bg: 'linear-gradient(125deg, #161f26 0%, #203642 52%, #294c57 100%)',
    orb: 'radial-gradient(circle at 20% 40%, rgba(56, 189, 248, 0.26), transparent 58%)',
    accent: '#38bdf8',
    motif: 'pulse',
  },
  'wrist-relief': {
    bg: 'linear-gradient(125deg, #1e191c 0%, #38252f 52%, #4e2f3d 100%)',
    orb: 'radial-gradient(circle at 20% 38%, rgba(244, 114, 182, 0.26), transparent 58%)',
    accent: '#f472b6',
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

/**
 * Full-width visual program card styled after the reference "برنامه‌های تمرینی" screen.
 * Supports standard metadata cards (duration + exercise count) and featured CTA cards
 * (crown + short description + high-contrast "بزن بریم!" pill).
 */
export default function ProgramVisualCard({ program, onSelect }) {
  const theme = VISUAL_THEMES[program.visualVariant] || VISUAL_THEMES['back-stretch']
  const isFeaturedCta = Boolean(program.ctaLabel)

  return (
    <article className="w-full">
      <button
        type="button"
        onClick={() => onSelect(program)}
        aria-label={`${program.title} — ${toPersianDigits(program.minutes)} دقیقه، ${toPersianDigits(program.exerciseCount)} تمرین`}
        style={{ background: theme.bg }}
        className={`group relative isolate flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[24px] border border-white/10 p-5 text-start text-white shadow-[0_10px_24px_rgba(0,0,0,0.16)] transition-transform duration-200 ease-out active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 motion-reduce:transition-none dark:shadow-[0_12px_28px_rgba(0,0,0,0.42)] ${
          isFeaturedCta ? 'min-h-[178px]' : 'min-h-[154px]'
        }`}
      >
        {/* Ambient spotlight + geometric motif */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: theme.orb }} />
        <CardBackdropArt motif={theme.motif} accent={theme.accent} />

        {/* Directional readability scrim (stronger on the RTL text start side) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/72 via-black/38 to-black/18"
        />

        {/* Top Row: Crown / Equipment Pill */}
        <div className="relative z-10 flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {program.hasCrown ? (
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/35 backdrop-blur-md"
                aria-hidden="true"
              >
                <Icon name="crown" size={18} />
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[10.5px] font-bold text-white/90 backdrop-blur-md">
                {program.equipment || 'بدون وسیله'}
              </span>
            )}
          </div>

          <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/80 backdrop-blur-md">
            {program.targetArea}
          </span>
        </div>

        {/* Main Content */}
        <div className="relative z-10 mt-4 flex w-full flex-col gap-2">
          <h3 className="m-0 text-[19px] font-black leading-snug tracking-tight text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.45)] sm:text-[21px]">
            {program.title}
          </h3>

          {isFeaturedCta ? (
            <>
              <p className="m-0 max-w-[92%] text-[12.5px] font-medium leading-relaxed text-white/85">
                {program.description}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-[11.5px] font-bold text-white/80">
                  <span className="inline-flex items-center gap-1">
                    <Icon name="clock" size={13} className="text-white/75" />
                    <span>{toPersianDigits(program.minutes)} دقیقه</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Icon name="bolt" size={13} className="text-amber-300" />
                    <span>{toPersianDigits(program.exerciseCount)} تمرین</span>
                  </span>
                </div>

                <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-5 py-2 text-[13px] font-black text-slate-950 shadow-md transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transition-none">
                  {program.ctaLabel}
                </span>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] font-bold text-white/88">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="clock" size={14} className="text-white/80" />
                <span>{toPersianDigits(program.minutes)} دقیقه</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="bolt" size={14} className="text-amber-300" />
                <span>{toPersianDigits(program.exerciseCount)} تمرین</span>
              </span>
            </div>
          )}
        </div>
      </button>
    </article>
  )
}
