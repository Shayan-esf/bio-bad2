import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function CoachAboutStructuredShowcase({ aboutStructured, isFa = true }) {
  if (!aboutStructured || typeof aboutStructured !== 'object') return null

  const {
    experienceYears,
    traineesCount,
    education,
    methodology,
    targetAudience = [],
    highlights = [],
  } = aboutStructured

  const hasMetrics = Boolean(experienceYears || traineesCount || education)
  const hasMethodology = Boolean(methodology)
  const hasAudience = Array.isArray(targetAudience) && targetAudience.length > 0
  const hasHighlights = Array.isArray(highlights) && highlights.length > 0

  if (!hasMetrics && !hasMethodology && !hasAudience && !hasHighlights) {
    return null
  }

  return (
    <div className="mt-3.5 space-y-3 pt-3.5 border-t border-[var(--sep)]">
      {/* Key Profile Stats Badges */}
      {hasMetrics && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {experienceYears && (
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <Icon name="medal" size={16} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-[var(--label-3)]">
                  {isFa ? 'سابقه مربیگری' : 'Experience'}
                </div>
                <div className="text-xs font-black text-[var(--label)] font-mono">
                  {isFa ? `${toPersianDigits(experienceYears)} سال` : `${experienceYears} Years`}
                </div>
              </div>
            </div>
          )}

          {traineesCount && (
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <Icon name="sparkles" size={16} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-[var(--label-3)]">
                  {isFa ? 'شاگردان تحت هدایت' : 'Athletes Coached'}
                </div>
                <div className="text-xs font-black text-[var(--label)] font-mono">
                  {isFa ? `+${toPersianDigits(traineesCount)} ورزشکار` : `+${traineesCount} Trainees`}
                </div>
              </div>
            </div>
          )}

          {education && (
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
                <Icon name="note" size={16} />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-[var(--label-3)]">
                  {isFa ? 'تحصیلات ورزشی' : 'Education'}
                </div>
                <div className="text-xs font-black text-[var(--label)] truncate" title={education}>
                  {education}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Training Methodology */}
      {hasMethodology && (
        <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-start gap-2.5">
          <div className="w-6 h-6 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
            <Icon name="lightning" size={13} />
          </div>
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-amber-600 dark:text-amber-400 mb-0.5">
              {isFa ? 'فلسفه و متدولوژی تمرین:' : 'Training Methodology:'}
            </div>
            <p className="text-xs text-[var(--label)] leading-relaxed m-0 font-medium">
              {methodology}
            </p>
          </div>
        </div>
      )}

      {/* Target Audience Pills */}
      {hasAudience && (
        <div className="space-y-1.5">
          <div className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center gap-1.5">
            <Icon name="target" size={12} className="text-amber-500" />
            <span>{isFa ? 'مناسب برای چه ورزشکارانی:' : 'Target Audience:'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {targetAudience.map(aud => (
              <span
                key={aud}
                className="text-[10.5px] px-2.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] font-medium"
              >
                {aud}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Coaching Commitments & Highlights */}
      {hasHighlights && (
        <div className="space-y-1.5 pt-1">
          <div className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center gap-1.5">
            <Icon name="shieldCheck" size={13} className="text-emerald-500" />
            <span>{isFa ? 'اصول و تعهدات کاری مربی در هر دوره:' : 'Core Coaching Commitments:'}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {highlights.map((h, i) => (
              <div
                key={`${h}-${i}`}
                className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)]"
              >
                <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-[10px] font-black">
                  ✓
                </span>
                <span className="leading-snug">{h}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
