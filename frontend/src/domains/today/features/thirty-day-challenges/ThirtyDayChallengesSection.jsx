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
        <div className="flex items-center justify-between gap-3 mb-3 px-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name="trophy" tone="amber" size="md" className="shadow-2xs" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-[15px] font-black text-[var(--label)] tracking-tight leading-snug m-0">
                چالش‌های ۳۰ روزه
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">
                {challenges.length ? 'برنامه‌های تمرینی با زمان‌بندی هفتگی' : 'فعلاً چالشی برای شروع در دسترس نیست'}
              </p>
            </div>
          </div>

          {challenges.length > 0 && <button
            type="button"
            onClick={() => nav('/thirty-day-challenges')}
            className="group inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-xs font-bold text-[var(--label-2)] hover:bg-amber-500/10 focus-visible:outline-2 focus-visible:outline-amber-500 cursor-pointer shrink-0"
          >
            <span>همهٔ چالش‌ها</span>
            <Icon
              name="chevronLeft"
              style={{ fontSize: 11 }}
              className="transition-transform group-hover:-translate-x-0.5 opacity-70 group-hover:opacity-100"
            />
          </button>}
        </div>

        {/* Horizontal Scrollable Carousel with Snap */}
        {challenges.length > 0 && <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
          <div
            className="flex items-stretch gap-3 overflow-x-auto overscroll-x-contain pb-3 pt-1 snap-x snap-mandatory scrollbar-none"
            style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
          >
            {challenges.map((ch, idx) => (
              <article
                key={ch.id}
                className="group relative isolate min-h-[210px] w-[88%] max-w-[315px] shrink-0 snap-start overflow-hidden rounded-2xl bg-slate-900 shadow-sm focus-within:outline-2 focus-within:outline-amber-500"
              >
                {/* Background Image with Zoom on Hover */}
                <img
                  src={publicMediaUrl(ch.image)}
                  alt=""
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  className="absolute inset-0 w-full h-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105 pointer-events-none"
                />

                {/* Dark Gradient Overlay for Maximum Legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/25 pointer-events-none" />

                {/* Ambient Category Glow at Top Corner */}
                <div
                  className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl opacity-40 pointer-events-none"
                  style={{ backgroundColor: ch.accentColor }}
                />

                {/* Card Content Layout (Flex Column between Top & Bottom) */}
                <div className="flex min-h-[210px] h-full flex-col gap-6 p-3.5 text-start">
                  {/* Top Badges Row */}
                  <div className="relative flex flex-wrap items-center gap-1.5">
                    <span className="rounded-lg bg-black/70 px-2 py-1 text-xs font-bold text-white">
                      {Number(ch.price) > 0 ? `${Number(ch.price).toLocaleString('fa-IR')} تومان` : 'رایگان'}
                    </span>
                    {ch.coachName && <span className="rounded-lg bg-black/70 px-2 py-1 text-xs text-white">{ch.coachName}</span>}
                  </div>

                  {/* Bottom Text & Meta Row */}
                  <div className="mt-auto space-y-1.5">
                    <div className="relative text-xs font-bold text-sky-200">
                      <span className="truncate">{ch.categoryLabel}</span>
                    </div>

                    <h4 className="relative text-sm sm:text-[15px] font-black text-white leading-snug drop-shadow-sm line-clamp-2 m-0">
                      {ch.title}
                    </h4>

                    <p className="relative text-xs text-white/85 line-clamp-2 leading-normal m-0 font-medium">
                      {ch.subtitle}
                    </p>

                    {/* Metadata Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-x-2 border-t border-white/15 text-xs font-bold text-white/90">
                      <div className="relative flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="flex items-center gap-1">
                          <Icon name="calendar" style={{ fontSize: 11 }} className="text-sky-300" />
                          <span>{toPersianDigits(ch.daysPerWeek)} روز/هفته</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Icon name="clock" style={{ fontSize: 11 }} className="text-sky-300" />
                          <span>~{toPersianDigits(ch.sessionMinutes)}دقیقه</span>
                        </span>
                      </div>

                      <button type="button" onClick={() => setSelectedChallenge(ch)} aria-label={`جزئیات چالش ${ch.title}`} className="inline-flex min-h-11 cursor-pointer items-center gap-1 text-xs font-extrabold text-sky-200 after:absolute after:inset-0 focus-visible:outline-none">
                        <span>جزئیات چالش</span>
                        <Icon name="chevronLeft" style={{ fontSize: 10 }} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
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
