import { requiresChallengeSubscription } from '@domains/challenges/lib/challenge-access.js'
import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import ThirtyDayChallengeFlow from './ThirtyDayChallengeFlow.jsx'
import { useThirtyDayChallenges } from './useThirtyDayChallenges.js'
import { challengeCardCopy } from '@domains/challenges/lib/challenge-card-copy.js'
import { useStore } from '@store/core/useStore.js'

export default function ThirtyDayChallengesSection({ className = '' }) {
  const nav = useNavigate()
  const [selectedChallenge, setSelectedChallenge] = useState(null)
  const challenges = useThirtyDayChallenges()
  const firstFreeHomeChallenges = challenges.filter(ch =>
    ch.locations?.includes('home') && !requiresChallengeSubscription(ch) && !(Number(ch.price) > 0),
  ).slice(0, 2)
  const firstFreeHomeIds = new Set(firstFreeHomeChallenges.map(ch => ch.id))
  const displayedChallenges = [...firstFreeHomeChallenges, ...challenges.filter(ch => !firstFreeHomeIds.has(ch.id))]
  const runs = useStore(s => s.S?.challengeRuns) || []
  const selectedRun = selectedChallenge && [...runs].reverse().find(run => run.challengeId === selectedChallenge.id)
  const resume = !!selectedRun && !selectedRun.completedAt
  const nextDay = resume && Array.from({ length: selectedRun.durationDays }, (_, i) => i + 1)
    .find(day => !selectedRun.completedDays.includes(day))

  return (
    <>
      <section
        className={`mb-4 select-none text-start ${className}`}
        dir="rtl"
        aria-label="چالش‌های ۳۰ روزه"
      >
        {/* Section Header */}
        <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="trophy" tone="blue" size="md" className="shadow-2xs" />
            <h3 className="m-0 min-w-0 truncate text-lg font-extrabold leading-tight tracking-tight text-[var(--label)] sm:text-xl">
              چالش‌های ۳۰ روزه
            </h3>
          </div>
          {challenges.length > 0 && (
            <button
              type="button"
              onClick={() => nav('/thirty-day-challenges')}
              className="group inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border-0 bg-transparent px-2.5 text-xs font-bold text-[var(--label-2)] transition-colors hover:bg-blue-500/10 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:text-blue-300"
            >
              <span>مشاهده</span>
              <Icon name="chevronLeft" className="text-current transition-transform group-hover:-translate-x-0.5" />
            </button>
          )}
        </div>

        {/* Horizontal Scrollable Carousel with Snap */}
        {challenges.length > 0 && <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
          <div
            className="flex items-stretch gap-3 overflow-x-auto overscroll-x-contain pb-3 pt-1 snap-x snap-mandatory scrollbar-none"
            style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
          >
            {displayedChallenges.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChallenge(ch)}
                aria-label={`جزئیات چالش ${challengeCardCopy(ch).title}`}
                className="group relative isolate flex h-[208px] w-[min(85%,310px)] shrink-0 cursor-pointer snap-start flex-col justify-between overflow-hidden rounded-3xl bg-slate-950 p-4 text-start shadow-[0_10px_28px_-12px_rgba(15,23,42,0.38)] ring-1 ring-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgba(15,23,42,0.48)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:ring-white/10"
              >
                {/* Background Image with Subtle Zoom on Hover */}
                {ch.image && <img
                  src={publicMediaUrl(ch.image)}
                  alt=""
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-left motion-safe:origin-left motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105"
                />}

                {/* Progressive Backdrop Blur behind Text Zone */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] backdrop-blur-md"
                  style={{
                    maskImage: 'linear-gradient(to top, black 0%, black 46%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to top, black 0%, black 46%, transparent 100%)',
                  }}
                />

                {/* Smooth Dark Legibility Scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 via-50% to-slate-950/15"
                />

                {/* Subtle Inner Rim Highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15"
                />

                {/* Top Row — Single Clean Price Pill */}
                <div className="relative z-10 flex w-full items-center justify-between gap-2">
                  <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[11px] font-extrabold shadow-xs ring-1 backdrop-blur-md ${requiresChallengeSubscription(ch) ? 'bg-blue-600 text-white ring-blue-400/40' : 'bg-white/90 text-slate-950 ring-black/5'}`}>
                    {requiresChallengeSubscription(ch) ? 'اشتراکی' : Number(ch.price) > 0 ? `${Number(ch.price).toLocaleString('fa-IR')} تومان` : 'رایگان'}
                  </span>
                </div>

                {/* Bottom Content — High-Legibility Title & Scannable Meta */}
                <div className="relative z-10 flex w-full flex-col gap-2.5">
                  <h4 className="m-0 line-clamp-2 text-[15.5px] font-black leading-[1.38] tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] sm:text-[16px]">
                    {challengeCardCopy(ch).title}
                  </h4>
                  <div className="flex items-center justify-between gap-2 border-t border-white/12 pt-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]">
                      {ch.coachName && (
                        <span className="flex min-w-0 items-center gap-1">
                          <Icon name="personCircle" style={{ fontSize: 13 }} className="shrink-0 text-white/75" />
                          <span className="truncate">{ch.coachName}</span>
                        </span>
                      )}
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <Icon name="calendar" style={{ fontSize: 12 }} className="shrink-0 text-white/75" />
                        <span>{toPersianDigits(ch.daysPerWeek)} روز در هفته</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <Icon name="clock" style={{ fontSize: 12 }} className="shrink-0 text-white/75" />
                        <span>{toPersianDigits(ch.sessionMinutes)} دقیقه</span>
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/20 backdrop-blur-sm transition-all duration-200 group-hover:-translate-x-0.5 group-hover:bg-white/28"
                    >
                      <Icon name="chevronLeft" style={{ fontSize: 13 }} />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>}

      </section>

      <AnimatePresence>
        {selectedChallenge && (
          <ThirtyDayChallengeFlow
            challenge={selectedChallenge}
            dayNum={nextDay || 1}
            resume={resume}
            close={() => setSelectedChallenge(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
