import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { THIRTY_DAY_CHALLENGES } from '../../../challenges/lib/thirty-day-challenges-data.js'
import ThirtyDayChallengeDetailView from './ThirtyDayChallengeDetailView.jsx'

export default function ThirtyDayChallengesSection({ className = '' }) {
  const [selectedChallenge, setSelectedChallenge] = useState(null)

  return (
    <>
      <section
        className={`mb-4 select-none text-start ${className}`}
        dir="rtl"
        aria-label="چالش‌های ۳۰ روزه"
      >
        {/* Section Header */}
        <div className="flex items-center justify-between gap-2.5 mb-2.5 px-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name="trophy" tone="blue" size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-[var(--label)] leading-none m-0">
                  چالش‌های ۳۰ روزه
                </h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/20">
                  VIP پریمیوم
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                  {toPersianDigits(THIRTY_DAY_CHALLENGES.length)} برنامه
                </span>
              </div>
              <p className="text-[11px] font-medium text-[var(--label-2)] mt-1 mb-0 truncate">
                برنامه‌های آماده چالشی برای تحول ۱ ماهه بدنی
              </p>
            </div>
          </div>

          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 shrink-0">
            ورق بزنید ‹
          </span>
        </div>

        {/* Horizontal Scrollable Carousel with Snap */}
        <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
          <div
            className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-0.5 snap-x snap-mandatory scrollbar-none"
            style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
          >
            {THIRTY_DAY_CHALLENGES.map((ch, idx) => (
              <motion.div
                key={ch.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedChallenge(ch)}
                className="group relative w-[275px] sm:w-[315px] h-[195px] shrink-0 rounded-2xl overflow-hidden cursor-pointer snap-start border border-black/10 dark:border-white/10 shadow-md transition-shadow hover:shadow-xl"
              >
                {/* Background Image with Zoom on Hover */}
                <img
                  src={ch.image}
                  alt={ch.title}
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
                />

                {/* Dark Gradient Overlay for Maximum Legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/25 pointer-events-none" />

                {/* Ambient Category Glow at Top Corner */}
                <div
                  className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl opacity-40 pointer-events-none"
                  style={{ backgroundColor: ch.accentColor }}
                />

                {/* Card Content Layout (Flex Column between Top & Bottom) */}
                <div className="relative z-10 p-3.5 h-full flex flex-col justify-between text-start">
                  {/* Top Badges Row */}
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-black bg-purple-600/85 backdrop-blur-md text-white border border-white/20 shadow-2xs">
                      <Icon name="sparkles" style={{ fontSize: 11 }} />
                      <span>چالش VIP پریمیوم</span>
                    </span>

                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/10">
                      {ch.badge}
                    </span>
                  </div>

                  {/* Bottom Text & Meta Row */}
                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-bold text-sky-300 drop-shadow-xs">
                      {ch.categoryLabel}
                    </div>

                    <h4 className="text-sm sm:text-[15px] font-black text-white leading-snug drop-shadow-sm line-clamp-1 m-0">
                      {ch.title}
                    </h4>

                    <p className="text-[11px] text-white/80 line-clamp-1 leading-normal m-0 font-medium">
                      {ch.subtitle}
                    </p>

                    {/* Metadata Badges */}
                    <div className="flex items-center justify-between pt-1 text-[10.5px] font-bold text-white/90 border-t border-white/15">
                      <div className="flex items-center gap-2">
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

                      <span className="inline-flex items-center gap-1 text-sky-300 font-extrabold text-[10px]">
                        <span>مشاهده</span>
                        <span>‹</span>
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Challenge Day Detail & Workout Suggestion View */}
      <AnimatePresence>
        {selectedChallenge && (
          <ThirtyDayChallengeDetailView
            challenge={selectedChallenge}
            dayNum={1}
            close={() => setSelectedChallenge(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
