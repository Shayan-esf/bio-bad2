import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useThirtyDayChallenges } from '@domains/today/features/thirty-day-challenges/useThirtyDayChallenges.js'
import { ThirtyDayChallengeFlow } from '@domains/today/features/thirty-day-challenges/index.js'

export function CoachChallengesCarousel({ coach, isFa = true }) {
  const nav = useNavigate()
  const catalog = useThirtyDayChallenges()
  const [selectedChallenge, setSelectedChallenge] = useState(null)

  const challenges = catalog.filter(ch => ch && ch.coachId && ch.coachId === coach?.id && ch.active !== false)
  if (!coach || challenges.length === 0) return null

  const listPath = `/coaches/${coach.id}/challenges`

  return (
    <section className="space-y-3 sm:space-y-3.5" aria-label={isFa ? 'چالش‌های ۳۰ روزه مربی' : 'Coach 30-day challenges'}>
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Icon name="trophy" size={16} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[13px] sm:text-sm font-black text-[var(--label)] m-0">
              {isFa ? 'چالش‌های ۳۰ روزه این مربی' : '30-Day Challenges by This Coach'}
            </h3>
            <p className="text-[10px] sm:text-[11px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">
              {isFa
                ? `${toPersianDigits(challenges.length)} برنامه آماده تحول یک‌ماهه، طراحی‌شده توسط ${coach.name || 'مربی'}`
                : `${challenges.length} ready-made one-month transformation programs`}
            </p>
          </div>
        </div>

        <Link
          to={listPath}
          className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:underline cursor-pointer bg-transparent border-0 p-0 shrink-0 transition-colors"
        >
          <span>{isFa ? 'مشاهده بیشتر' : 'View more'}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
        </Link>
      </div>

      {/* Horizontal Snap Carousel */}
      <div className="-mx-2 px-2 sm:mx-0 sm:px-0">
        <div
          className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-0.5 snap-x snap-mandatory scrollbar-none"
          style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
        >
          {challenges.map((ch, idx) => (
            <motion.div
              key={ch.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedChallenge(ch)}
              role="button"
              tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedChallenge(ch) } }}
              className="group relative w-[265px] sm:w-[300px] h-[200px] shrink-0 rounded-2xl overflow-hidden cursor-pointer snap-start border border-black/10 dark:border-white/10 shadow-md transition-shadow hover:shadow-xl"
            >
              <img
                src={publicMediaUrl(ch.image)}
                alt={ch.title}
                loading={idx < 2 ? 'eager' : 'lazy'}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/25 pointer-events-none" />
              <div
                className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl opacity-40 pointer-events-none"
                style={{ backgroundColor: ch.accentColor || '#f59e0b' }}
              />

              <div className="relative z-10 p-3.5 h-full flex flex-col justify-between text-start">
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="inline-flex items-center px-2.5 py-1 rounded-full text-[10.5px] font-black text-white border border-white/20 backdrop-blur-md shadow-2xs whitespace-nowrap"
                    style={{ backgroundColor: `${ch.accentColor || '#f59e0b'}d9` }}
                  >
                    {ch.categoryLabel || ch.category}
                  </span>
                  {ch.badge && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/10 whitespace-nowrap">
                      {ch.badge}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold">
                    <span className="flex items-center gap-1 text-sky-300 drop-shadow-xs">
                      <Icon name="calendar" style={{ fontSize: 11 }} />
                      <span>{toPersianDigits(ch.durationDays || 30)} {isFa ? 'روز' : 'days'}</span>
                    </span>
                    <span className="shrink-0 text-emerald-300">
                      {Number(ch.price) > 0
                        ? `${toPersianDigits(Number(ch.price))} ${isFa ? 'تومان' : 'T'}`
                        : (isFa ? 'رایگان' : 'Free')}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-[15px] font-black text-white leading-snug drop-shadow-sm line-clamp-1 m-0">
                    {ch.title}
                  </h4>
                  <p className="text-[11px] text-white/80 line-clamp-1 leading-normal m-0 font-medium">
                    {ch.subtitle}
                  </p>

                  <div className="flex items-center justify-between pt-1 text-[10.5px] font-bold text-white/90 border-t border-white/15">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Icon name="repeat" style={{ fontSize: 11 }} className="text-sky-300" />
                        <span>{toPersianDigits(ch.daysPerWeek || 0)} {isFa ? 'روز/هفته' : 'd/wk'}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Icon name="clock" style={{ fontSize: 11 }} className="text-sky-300" />
                        <span>~{toPersianDigits(ch.sessionMinutes || 0)}{isFa ? 'دقیقه' : 'min'}</span>
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sky-300 font-extrabold text-[10px]">
                      <span>{isFa ? 'مشاهده' : 'View'}</span>
                      <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 10 }} />
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Trailing see-all card */}
          <motion.div
            whileTap={{ scale: 0.98 }}
            onClick={() => nav(listPath)}
            role="button"
            tabIndex={0}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nav(listPath) } }}
            className="group relative w-[190px] sm:w-[210px] shrink-0 rounded-2xl snap-start cursor-pointer border border-amber-500/30 bg-gradient-to-br from-amber-500/12 via-[var(--surface)] to-[var(--surface-2)] shadow-xs hover:border-amber-500/50 transition-colors flex flex-col items-center justify-center gap-2.5 p-4 text-center"
          >
            <span className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Icon name="trophy" size={20} />
            </span>
            <span className="text-[12.5px] font-black text-[var(--label)] leading-relaxed">
              {isFa ? 'مشاهده همه چالش‌های مربی' : 'All coach challenges'}
            </span>
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {toPersianDigits(challenges.length)} {isFa ? 'چالش ۳۰ روزه' : '30-day challenges'}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-600 dark:text-amber-400">
              <span>{isFa ? 'مشاهده بیشتر' : 'View more'}</span>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={11} className="transition-transform group-hover:-translate-x-0.5" />
            </span>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {selectedChallenge && (
          <ThirtyDayChallengeFlow
            challenge={selectedChallenge}
            dayNum={1}
            close={() => setSelectedChallenge(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}