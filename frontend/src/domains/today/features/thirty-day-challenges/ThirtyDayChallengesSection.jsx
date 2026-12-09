import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import ThirtyDayChallengeFlow from './ThirtyDayChallengeFlow.jsx'
import { useThirtyDayChallenges } from './useThirtyDayChallenges.js'

export default function ThirtyDayChallengesSection({ className = '' }) {
  const nav = useNavigate()
  const [selectedChallenge, setSelectedChallenge] = useState(null)
  const challenges = useThirtyDayChallenges()

  return (
    <>
      <section
        className={`mb-4 select-none text-start ${className}`}
        dir="rtl"
        aria-label="چالش‌های ۳۰ روزه"
      >
        {/* Section Header */}
        <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name="trophy" tone="blue" size="md" className="shadow-2xs" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-[15px] font-black text-[var(--label)] tracking-tight leading-snug m-0">
                چالش‌های ۳۰ روزه
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">
                {challenges.length ? 'برنامه‌های تمرینی با زمان‌بندی هفتگی' : 'فعلاً چالشی برای شروع در دسترس نیست'}
              </p>
            </div>
          </div>
          {challenges.length > 0 && (
            <button
              type="button"
              onClick={() => nav('/thirty-day-challenges')}
              className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-bold text-[var(--label-2)] transition-colors hover:bg-blue-500/10 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:text-blue-300"
            >
              <span>مشاهده</span>
              <Icon name="chevronLeft" style={{ fontSize: 11 }} />
            </button>
          )}
        </div>

        {/* Horizontal Scrollable Carousel with Snap */}
        {challenges.length > 0 && <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
          <div
            className="flex items-stretch gap-3 overflow-x-auto overscroll-x-contain pb-3 pt-1 snap-x snap-mandatory scrollbar-none"
            style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
          >
            {challenges.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChallenge(ch)}
                aria-label={`جزئیات چالش ${ch.title}`}
                className="group relative isolate flex h-[204px] w-[min(84%,305px)] shrink-0 cursor-pointer snap-start flex-col justify-between overflow-hidden rounded-3xl bg-slate-900 p-4 text-start shadow-sm transition-transform duration-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-blue-500"
              >
                {/* Background Image with Zoom on Hover */}
                <img
                  src={publicMediaUrl(ch.image)}
                  alt=""
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                />

                {/* Dark Gradient Overlay for Legibility */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20" />

                {/* Top Badges Row */}
                <div className="relative z-10 flex w-full items-center justify-between gap-2">
                  <span className="inline-flex shrink-0 items-center rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                    {Number(ch.price) > 0 ? `${Number(ch.price).toLocaleString('fa-IR')} تومان` : 'رایگان'}
                  </span>
                  {ch.categoryLabel && (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10.5px] font-bold text-white/95 backdrop-blur-md">
                      {ch.categoryLabel}
                    </span>
                  )}
                </div>

                {/* Bottom Title & Compact Meta */}
                <div className="relative z-10 flex w-full flex-col gap-2">
                  <h4 className="m-0 line-clamp-2 text-[15px] font-black leading-snug text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.45)] sm:text-[16px]">
                    {ch.title}
                  </h4>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold text-white/85">
                    {ch.coachName && (
                      <span className="flex min-w-0 items-center gap-1">
                        <Icon name="personCircle" style={{ fontSize: 12 }} className="shrink-0 text-white/75" />
                        <span className="truncate">{ch.coachName}</span>
                      </span>
                    )}
                    <span className="inline-flex shrink-0 items-center gap-1">
                      <Icon name="calendar" style={{ fontSize: 11 }} className="text-sky-300" />
                      <span>{toPersianDigits(ch.daysPerWeek)} روز/هفته</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1">
                      <Icon name="clock" style={{ fontSize: 11 }} className="text-sky-300" />
                      <span>~{toPersianDigits(ch.sessionMinutes)} دقیقه</span>
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>}

      </section>

      {/* Presentation first; joining opens the day-by-day plan */}
      <AnimatePresence>
        {selectedChallenge && (
          <ThirtyDayChallengeFlow
            challenge={selectedChallenge}
            dayNum={1}
            close={() => setSelectedChallenge(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
