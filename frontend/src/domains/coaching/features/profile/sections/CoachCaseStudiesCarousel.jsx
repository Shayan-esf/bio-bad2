import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { CoachCaseStudiesModal } from './CoachCaseStudiesModal.jsx'

export function CoachCaseStudiesCarousel({ coach, isFa = true }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState(null)
  const caseStudies = Array.isArray(coach?.caseStudies) ? coach.caseStudies : []

  if (caseStudies.length === 0) return null

  const openModal = (caseId = null) => {
    setSelectedCaseId(caseId)
    setModalOpen(true)
  }

  // Always show only one featured case study card on the profile page
  const cs = caseStudies[0]
  const caseId = cs?.id || cs?.traineeName
  const weightDiff = (Number(cs?.startWeight) || 0) - (Number(cs?.endWeight) || 0)
  const fatDiff = (Number(cs?.startFatPct) || 0) - (Number(cs?.endFatPct) || 0)

  return (
    <section className="space-y-3 sm:space-y-3.5">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Icon name="sparkles" size={16} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[13px] sm:text-sm font-black text-[var(--label)] m-0">
              {isFa ? 'کیس‌استادی‌ها و تحول واقعی شاگردان' : 'Real Trainee Case Studies'}
            </h3>
            <p className="text-[10px] sm:text-[11px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">
              {isFa ? 'نتایج ملموس، مقایسه قبل و بعد و سناریوهای موفق' : 'Documented before/after outcomes'}
            </p>
          </div>
        </div>

        {/* View More Link in Header */}
        <Link
          to={`/coaches/${coach?.id || ''}/case-studies`}
          className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:underline cursor-pointer bg-transparent border-0 p-0 shrink-0 transition-colors"
        >
          <span>{isFa ? 'مشاهده بیشتر' : 'View more'}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
        </Link>
      </div>

      {/* Single Featured Case Study Card */}
      <div className="rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs hover:border-amber-500/40 transition-all overflow-hidden flex flex-col justify-between group">
        <div className="sm:grid sm:grid-cols-12 sm:items-stretch">
          {/* Images Container */}
          <div className="relative overflow-hidden bg-stone-950 sm:col-span-5 sm:min-h-full">
            <div className="relative aspect-[16/10] sm:aspect-auto sm:h-full grid grid-cols-2 gap-0.5">
              {/* Before Photo */}
              <div className="relative h-full overflow-hidden">
                <img
                  src={publicMediaUrl(cs.beforePhoto)}
                  alt={`${cs.traineeName} قبل`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <span className="absolute bottom-2 start-2 px-2 py-0.5 rounded-md bg-stone-950/80 text-white text-[10px] font-black backdrop-blur-xs border border-white/10">
                  {isFa ? 'قبل از دوره' : 'Before'}
                </span>
              </div>

              {/* After Photo */}
              <div className="relative h-full overflow-hidden">
                <img
                  src={publicMediaUrl(cs.afterPhoto)}
                  alt={`${cs.traineeName} بعد`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <span className="absolute bottom-2 end-2 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black shadow-xs">
                  {isFa ? 'بعد از دوره' : 'After'}
                </span>
              </div>

              {/* Duration Badge */}
              <div className="absolute top-2 start-2 px-2.5 py-0.5 rounded-full bg-stone-950/85 backdrop-blur-md text-amber-400 text-[10px] font-black border border-white/10 shadow-xs">
                ⏱ {cs.durationText || `${toPersianDigits(cs.durationWeeks)} هفته`}
              </div>
            </div>
          </div>

          {/* Content & Details Container */}
          <div className="p-4 sm:p-5 flex flex-col justify-between space-y-3.5 sm:col-span-7">
            <div className="space-y-2.5">
              {/* Top Row: Name & Category */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                    {cs.traineeName}
                  </h4>
                  {cs.traineeRole && (
                    <span className="text-[10.5px] text-[var(--label-3)] font-medium">
                      {cs.traineeRole}
                    </span>
                  )}
                </div>

                {cs.category && (
                  <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
                    {cs.category}
                  </span>
                )}
              </div>

              {/* Metrics Row */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {cs.startWeight && cs.endWeight && (
                  <div className="px-2.5 py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[11px] font-bold text-[var(--label)] flex items-center gap-1.5 font-mono">
                    <span className="text-[var(--label-3)] text-[10px] font-sans">{isFa ? 'وزن:' : 'Weight:'}</span>
                    <span dir="ltr">
                      {toPersianDigits(cs.startWeight)} → {toPersianDigits(cs.endWeight)} kg
                    </span>
                    {weightDiff !== 0 && (
                      <span className={`text-[10px] font-bold ${weightDiff > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-sky-600 dark:text-sky-400'}`}>
                        ({weightDiff > 0 ? '-' : '+'}{toPersianDigits(Math.abs(weightDiff))} kg)
                      </span>
                    )}
                  </div>
                )}

                {cs.startFatPct && cs.endFatPct && (
                  <div className="px-2.5 py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[11px] font-bold text-[var(--label)] flex items-center gap-1.5 font-mono">
                    <span className="text-[var(--label-3)] text-[10px] font-sans">{isFa ? 'چربی:' : 'Fat:'}</span>
                    <span dir="ltr">
                      {toPersianDigits(cs.startFatPct)}% → {toPersianDigits(cs.endFatPct)}%
                    </span>
                    {fatDiff > 0 && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        (-{toPersianDigits(fatDiff)}%)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Story summary */}
              {cs.story && (
                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0 line-clamp-3">
                  {cs.story}
                </p>
              )}

              {/* Key Results bullets (if available) */}
              {Array.isArray(cs.keyResults) && cs.keyResults.length > 0 && (
                <div className="pt-2 border-t border-[var(--sep)] space-y-1">
                  {cs.keyResults.slice(0, 2).map((res, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)]">
                      <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-[10px]">
                        ✓
                      </span>
                      <span className="truncate">{res}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions: Main CTA button + View other cases link */}
            <div className="pt-2.5 border-t border-[var(--sep)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <button
                type="button"
                onClick={() => openModal(caseId)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 active:scale-95 transition-all cursor-pointer border border-amber-500/25"
              >
                <span>{isFa ? 'مشاهده پرونده کامل و تحلیل تغییرات' : 'View Full Case Study'}</span>
                <Icon name="chevronLeft" size={13} />
              </button>

              
            </div>
          </div>
        </div>
      </div>

      {/* Deep-dive modal */}
      <CoachCaseStudiesModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        coach={coach}
        caseStudies={caseStudies}
        isFa={isFa}
        initialCaseId={selectedCaseId}
      />
    </section>
  )
}
