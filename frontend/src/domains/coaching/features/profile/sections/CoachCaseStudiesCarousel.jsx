import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Section } from './Section.jsx'
import { CoachCaseStudiesModal } from './CoachCaseStudiesModal.jsx'

export function CoachCaseStudiesCarousel({ coach, isFa = true }) {
  const [modalOpen, setModalOpen] = useState(false)
  const caseStudies = Array.isArray(coach?.caseStudies) ? coach.caseStudies : []

  if (caseStudies.length === 0) return null

  return (
    <>
      <Section
        icon="sparkles"
        title={isFa ? 'کیس‌استادی‌ها و تحول واقعی شاگردان' : 'Real Trainee Case Studies'}
        hint={isFa ? 'نتایج ملموس، مقایسه قبل و بعد و سناریوهای موفق' : 'Documented transformations and measurable results'}
        tone="amber"
      >
        <div className="space-y-3">
          {/* Header Action: View All Modal */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {toPersianDigits(caseStudies.length)} {isFa ? 'کیس‌استادی مستند' : 'verified cases'}
            </span>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="text-[11px] font-black text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
            >
              <span>{isFa ? 'مشاهده همه کیس‌استادی‌ها' : 'View all cases'}</span>
              <Icon name="chevronLeft" size={12} />
            </button>
          </div>

          {/* Horizontal Snap Scroll Cards */}
          <div className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-2 pt-1 -mx-1 px-1 snap-x">
            {caseStudies.map((cs) => (
              <div
                key={cs.id || cs.traineeName}
                onClick={() => setModalOpen(true)}
                className="w-[280px] sm:w-[320px] shrink-0 snap-start rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/40 transition-all p-3 flex flex-col justify-between gap-3 cursor-pointer group shadow-xs"
              >
                {/* Side-by-side Before/After preview images */}
                <div className="relative rounded-xl overflow-hidden bg-stone-900 aspect-[16/10] grid grid-cols-2 gap-0.5">
                  <div className="relative h-full overflow-hidden">
                    <img
                      src={cs.beforePhoto}
                      alt={`${cs.traineeName} قبل`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="absolute bottom-1.5 start-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[9px] font-black backdrop-blur-xs">
                      قبل
                    </span>
                  </div>

                  <div className="relative h-full overflow-hidden">
                    <img
                      src={cs.afterPhoto}
                      alt={`${cs.traineeName} بعد`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="absolute bottom-1.5 end-1.5 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-black shadow-xs">
                      بعد
                    </span>
                  </div>

                  {/* Duration Pill */}
                  <div className="absolute top-2 start-2 px-2 py-0.5 rounded-full bg-stone-950/80 backdrop-blur-md text-amber-400 text-[9.5px] font-black border border-white/10">
                    ⏱ {cs.durationText || `${toPersianDigits(cs.durationWeeks)} هفته`}
                  </div>
                </div>

                {/* Trainee Info & Highlight */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[12.5px] font-black text-[var(--label)] m-0 truncate">
                      {cs.traineeName}
                    </h4>
                    <span className="text-[9.5px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md truncate max-w-[130px]">
                      {cs.category}
                    </span>
                  </div>

                  {/* Excerpt of Story */}
                  <p className="text-[10.5px] text-[var(--label-2)] leading-relaxed m-0 line-clamp-2">
                    {cs.story}
                  </p>
                </div>

                {/* Key Metric Change Bar */}
                <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between text-[10px]">
                  {cs.startWeight && cs.endWeight ? (
                    <span className="font-black text-amber-600 dark:text-amber-400" dir="ltr">
                      {toPersianDigits(cs.startWeight)} → {toPersianDigits(cs.endWeight)} kg
                    </span>
                  ) : (
                    <span className="text-emerald-500 font-bold">تغییر محسوس فرم بدنی</span>
                  )}

                  <span className="text-amber-500 font-bold flex items-center gap-1 group-hover:translate-x-[-2px] transition-transform">
                    <span>جزئیات کامل</span>
                    <Icon name="arrowLeft" size={11} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Deep-dive modal */}
      <CoachCaseStudiesModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        coach={coach}
        caseStudies={caseStudies}
        isFa={isFa}
      />
    </>
  )
}
