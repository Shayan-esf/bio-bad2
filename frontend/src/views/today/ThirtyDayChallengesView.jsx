import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ThirtyDayChallengeDetailView } from '@domains/today/features/thirty-day-challenges/index.js'
import { useThirtyDayChallenges } from '@domains/today/features/thirty-day-challenges/useThirtyDayChallenges.js'

export default function ThirtyDayChallengesView() {
  const nav = useNavigate()
  const challenges = useThirtyDayChallenges()
  const [category, setCategory] = useState('all')
  const [selectedChallenge, setSelectedChallenge] = useState(null)

  const categories = useMemo(() => {
    const seen = new Map()
    for (const ch of challenges) if (ch.category && !seen.has(ch.category)) seen.set(ch.category, ch.categoryLabel || ch.category)
    return [...seen]
  }, [challenges])

  const visible = useMemo(
    () => (category === 'all' ? challenges : challenges.filter(ch => ch.category === category)),
    [challenges, category]
  )

  return (
    <div className="narrow pb-20 text-start" dir="rtl">
      <PageHeader
        title="چالش‌های ۳۰ روزه"
        subtitle="برنامه‌های آمادهٔ تحول یک‌ماهه؛ یک چالش را انتخاب کن و برنامهٔ روزهایش را ببین"
        icon="trophy"
        iconColor="amber"
        backTo="/home"
      />

      {categories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold border transition-all ${
              category === 'all'
                ? 'bg-[var(--label)] text-[var(--surface)] border-[var(--label)]'
                : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--border)] hover:border-[var(--label)]'
            }`}
          >
            همه ({toPersianDigits(challenges.length)})
          </button>
          {categories.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                category === id
                  ? 'bg-[var(--label)] text-[var(--surface)] border-[var(--label)]'
                  : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--border)] hover:border-[var(--label)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="py-14 text-center rounded-2xl bg-[var(--surface-sunken)]/60 border border-[var(--border)]">
          <Icon name="trophy" style={{ fontSize: 26 }} className="text-[var(--label-3)] mb-2" />
          <p className="text-xs font-bold text-[var(--label-2)]">در حال حاضر چالش ۳۰ روزه‌ای برای نمایش وجود ندارد.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map(ch => (
            <motion.div
              key={ch.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedChallenge(ch)}
              className="overflow-hidden rounded-[24px] bg-[var(--surface)] border border-[var(--border)] shadow-xs cursor-pointer active:scale-[0.99] transition-transform"
            >
              {/* Cover */}
              <div className="relative h-40">
                <img
                  src={ch.image}
                  alt={ch.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/20 pointer-events-none" />

                <div className="relative z-10 h-full flex flex-col justify-between p-4">
                  <div className="flex items-start justify-between gap-2">
                    {ch.badge && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/15">
                        {ch.badge}
                      </span>
                    )}
                    <span
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-[10.5px] font-black text-white border border-white/20"
                      style={{ backgroundColor: `${ch.accentColor || '#f59e0b'}dd` }}
                    >
                      {ch.categoryLabel || ch.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[15px] sm:text-base font-black text-white leading-snug m-0">{ch.title}</h3>
                    <p className="text-[11.5px] text-white/85 mt-1 mb-0 leading-normal line-clamp-2 font-medium">{ch.subtitle}</p>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-4">
                <div className="flex items-center flex-wrap gap-x-2 gap-y-1.5 text-[11px] font-bold text-[var(--label-2)] mb-3">
                  <span className="flex items-center gap-1">
                    <Icon name="calendar" style={{ fontSize: 12 }} />
                    <span>{toPersianDigits(ch.durationDays || 30)} روز</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <span>{toPersianDigits(ch.daysPerWeek || 0)} روز در هفته</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Icon name="clock" style={{ fontSize: 12 }} />
                    <span>~{toPersianDigits(ch.sessionMinutes || 0)} دقیقه</span>
                  </span>
                  {ch.level && (
                    <>
                      <span>•</span>
                      <span>{ch.level}</span>
                    </>
                  )}
                  {ch.participantsCount > 0 && (
                    <>
                      <span>•</span>
                      <span>{toPersianDigits(ch.participantsCount.toLocaleString('fa-IR'))} شرکت‌کننده</span>
                    </>
                  )}
                </div>

                {Array.isArray(ch.highlights) && ch.highlights.length > 0 && (
                  <ul className="m-0 mb-3.5 p-0 list-none space-y-1.5">
                    {ch.highlights.slice(0, 3).map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-[var(--label-2)]">
                        <Icon name="check" style={{ fontSize: 12 }} className="mt-0.5 shrink-0 text-emerald-500" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {ch.equipment && (
                      <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[var(--surface-sunken)] text-[var(--label-2)]">
                        {ch.equipment}
                      </span>
                    )}
                    {(ch.tags || []).slice(0, 2).map(tag => (
                      <span key={tag} className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[var(--surface-sunken)] text-[var(--label-2)]">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-black bg-[var(--accent)] text-[var(--accent-fg)] shrink-0">
                    <span>مشاهده برنامه</span>
                    <Icon name="chevronLeft" style={{ fontSize: 12 }} />
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* The day-by-day plan and start action, shared with the Today carousel */}
      <AnimatePresence>
        {selectedChallenge && (
          <ThirtyDayChallengeDetailView
            challenge={selectedChallenge}
            dayNum={1}
            close={() => setSelectedChallenge(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
