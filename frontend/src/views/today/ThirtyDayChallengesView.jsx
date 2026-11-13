import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { canAccessCoachPortal } from '@domains/coaching/lib/trainer/trainer.js'
import { ThirtyDayChallengeFlow } from '@domains/today/features/thirty-day-challenges/index.js'
import { useThirtyDayChallenges } from '@domains/today/features/thirty-day-challenges/useThirtyDayChallenges.js'

const SORTS = [
  { id: 'curated', label: 'پیشنهاد ما' },
  { id: 'popular', label: 'محبوب‌ترین' },
  { id: 'fast', label: 'سریع‌ترین' },
]

function CoverStat({ value, label }) {
  return (
    <div className="min-w-0 flex-1 border-s border-white/15 px-1 text-center first:border-s-0">
      <span className="block truncate text-[10.5px] font-black leading-none text-white">{value}</span>
      <span className="mt-0.5 block truncate text-[8.5px] font-bold leading-none text-white/65">{label}</span>
    </div>
  )
}

function SummaryStat({ value, label, divider }) {
  return (
    <div className={`flex flex-1 flex-col items-center justify-center gap-0.5 px-2 py-3 text-center ${divider ? 'border-s border-[var(--border)]' : ''}`}>
      <span className="text-[15px] font-black leading-none text-[var(--label)]">{value}</span>
      <span className="text-[10px] font-bold text-[var(--label-3)]">{label}</span>
    </div>
  )
}

export default function ThirtyDayChallengesView() {
  const challenges = useThirtyDayChallenges()
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const S = useStore(s => s.S)
  const canCreatePackage = canAccessCoachPortal(user, S)
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('curated')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedChallenge, setSelectedChallenge] = useState(null)

  const categories = useMemo(() => {
    const map = new Map()
    for (const ch of challenges) {
      if (!ch.category) continue
      const entry = map.get(ch.category) || { id: ch.category, label: ch.categoryLabel || ch.category, count: 0 }
      entry.count += 1
      map.set(ch.category, entry)
    }
    return [...map.values()]
  }, [challenges])

  const summary = useMemo(() => {
    let participants = 0
    let minutes = 0
    for (const ch of challenges) {
      participants += Number(ch.participantsCount) || 0
      minutes += Number(ch.sessionMinutes) || 0
    }
    return {
      participants,
      avgMinutes: challenges.length ? Math.round(minutes / challenges.length) : 0,
    }
  }, [challenges])

  const visible = useMemo(() => {
    const list = category === 'all' ? challenges : challenges.filter(ch => ch.category === category)
    if (sort === 'popular') return [...list].sort((a, b) => (Number(b.participantsCount) || 0) - (Number(a.participantsCount) || 0))
    if (sort === 'fast') return [...list].sort((a, b) => (Number(a.sessionMinutes) || 0) - (Number(b.sessionMinutes) || 0))
    return list
  }, [challenges, category, sort])

  const activeFilterCount = (category === 'all' ? 0 : 1) + (sort === 'curated' ? 0 : 1)
  const resetFilters = () => { setCategory('all'); setSort('curated') }

  return (
    <div className="narrow pb-20 text-start" dir="rtl">
      <PageHeader
        title="چالش‌های ۳۰ روزه"
        subtitle="برنامه‌های آمادهٔ تحول یک‌ماهه؛ یک چالش را انتخاب کن و برنامهٔ روزهایش را ببین"
        icon="trophy"
        iconColor="amber"
        backTo="/home"
      />

      {canCreatePackage && (
        <button
          type="button"
          onClick={() => nav('/coach/trainees?tab=challenge_studio&new=1')}
          className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-indigo-500/25 bg-indigo-500/8 p-3 text-start transition-transform active:scale-[0.99]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
            <Icon name="crown" size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12.5px] font-black text-[var(--label)]">پکیج اختصاصی خودت را بساز</span>
            <span className="mt-0.5 block text-[10.5px] font-bold leading-relaxed text-[var(--label-3)]">
              از قالب‌های آماده شروع کن یا از صفر بساز؛ بعد از تایید ادمین در همین کاتالوگ منتشر می‌شود.
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-[11px] font-black text-white">
            <Icon name="plus" size={13} />
            <span className="whitespace-nowrap">ساخت پکیج</span>
          </span>
        </button>
      )}

      {challenges.length > 0 && (
        <div className="mb-4 flex items-stretch overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs">
          <SummaryStat value={toPersianDigits(challenges.length)} label="چالش فعال" />
          <SummaryStat value={toPersianDigits(summary.participants.toLocaleString('fa-IR'))} label="شرکت‌کننده" divider />
          <SummaryStat value={`~${toPersianDigits(summary.avgMinutes)} دقیقه`} label="میانگین جلسه" divider />
        </div>
      )}

      {categories.length > 1 && (
        <>
          <div className="mb-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(v => !v)}
              aria-expanded={filtersOpen}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold transition-all active:scale-95 ${
                filtersOpen
                  ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label)]'
              }`}
            >
              <Icon name="filter" style={{ fontSize: 14 }} />
              <span>فیلترها</span>
              {activeFilterCount > 0 && (
                <span className={`flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 text-[10px] font-black ${
                  filtersOpen
                    ? 'bg-[var(--surface)] text-[var(--label)]'
                    : 'bg-[var(--label)] text-[var(--surface)]'
                }`}>
                  {toPersianDigits(activeFilterCount)}
                </span>
              )}
              <Icon
                name="chevronDown"
                style={{ fontSize: 11 }}
                className={`transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <span className="ms-auto text-[11px] font-bold text-[var(--label-3)]">
              {toPersianDigits(visible.length)} چالش
            </span>
          </div>

          <AnimatePresence initial={false}>
            {filtersOpen && (
              <motion.div
                key="filters"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="mb-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[var(--label-3)]">دسته‌بندی</span>
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="flex items-center gap-1 text-[11px] font-bold text-[var(--label-2)]"
                      >
                        <Icon name="xmark" style={{ fontSize: 10 }} />
                        <span>پاک کردن</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCategory('all')}
                      className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[11px] font-bold transition-all ${
                        category === 'all'
                          ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                      }`}
                    >
                      همه ({toPersianDigits(challenges.length)})
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[11px] font-bold transition-all ${
                          category === cat.id
                            ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                        }`}
                      >
                        {cat.label} ({toPersianDigits(cat.count)})
                      </button>
                    ))}
                  </div>

                  <span className="mb-2 mt-4 block text-[11px] font-extrabold text-[var(--label-3)]">ترتیب نمایش</span>
                  <div className="grid grid-cols-3 gap-2">
                    {SORTS.map(option => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSort(option.id)}
                        className={`h-10 whitespace-nowrap rounded-xl border text-[11px] font-bold transition-all ${
                          sort === option.id
                            ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {visible.length === 0 ? (
        <div className="py-14 text-center rounded-2xl bg-[var(--surface-sunken)]/60 border border-[var(--border)]">
          <Icon name="trophy" style={{ fontSize: 26 }} className="text-[var(--label-3)] mb-2" />
          <p className="text-xs font-bold text-[var(--label-2)]">در حال حاضر چالش ۳۰ روزه‌ای برای نمایش وجود ندارد.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((ch, index) => (
            <motion.div
              key={ch.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: Math.min(index, 5) * 0.04 }}
              onClick={() => setSelectedChallenge(ch)}
              className="group overflow-hidden rounded-[24px] bg-[var(--surface)] border border-[var(--border)] shadow-xs cursor-pointer active:scale-[0.99] transition-transform"
            >
              {/* Cover */}
              <div className="relative h-44 sm:h-48">
                <img
                  src={ch.image}
                  alt={ch.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10 pointer-events-none" />

                <div className="relative z-10 h-full flex flex-col justify-between p-4">
                  <div className="flex items-start justify-between gap-2">
                    {ch.badge ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/15 whitespace-nowrap">
                        {ch.badge}
                      </span>
                    ) : <span />}

                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-1 text-[10.5px] font-black text-white border border-white/20 whitespace-nowrap"
                      style={{ backgroundColor: `${ch.accentColor || '#f59e0b'}dd` }}
                    >
                      {ch.categoryLabel || ch.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-white leading-snug m-0 line-clamp-1">{ch.title}</h3>
                    <p className="text-[11px] text-white/80 mt-0.5 mb-0 leading-normal line-clamp-1 font-medium">{ch.subtitle}</p>
                  </div>

                  {/* The three time-facts that decide the pick, in one breath on the cover */}
                  <div className="mt-2.5 flex items-stretch overflow-hidden rounded-xl border border-white/15 bg-black/35 py-1.5 backdrop-blur-md">
                    <CoverStat value={`${toPersianDigits(ch.durationDays || 30)} روز`} label={ch.level || 'همه سطوح'} />
                    <CoverStat value={`${toPersianDigits(ch.daysPerWeek || 0)} روز/هفته`} label="جلسه" />
                    <CoverStat value={`~${toPersianDigits(ch.sessionMinutes || 0)} دقیقه`} label="هر جلسه" />
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-4">
                <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="inline-flex min-w-0 items-center gap-1 text-[var(--label-2)]">
                    <Icon name="person" style={{ fontSize: 12 }} className="shrink-0" />
                    <span className="truncate">{ch.coachName || 'کاتالوگ رسمی'}</span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-black ${
                    Number(ch.price) > 0
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                      : 'bg-[var(--surface-sunken)] text-[var(--label-3)]'
                  }`}>
                    {Number(ch.price) > 0 ? `${toPersianDigits(Number(ch.price))} تومان` : 'رایگان'}
                  </span>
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

                <div className="border-t border-black/5 dark:border-white/5 pt-2.5">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5 flex-wrap justify-start">
                      {(ch.tags || []).slice(0, 2).map(tag => (
                        <span key={tag} className="max-w-full truncate rounded-full bg-[var(--surface-sunken)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                          #{tag}
                        </span>
                      ))}
                      {ch.equipment && (
                        <span className="max-w-full truncate rounded-full bg-[var(--surface-sunken)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                          {ch.equipment}
                        </span>
                      )}
                    </div>

                    {ch.participantsCount > 0 && (
                      <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[10.5px] font-bold text-[var(--label-3)]">
                        <Icon name="users" style={{ fontSize: 12 }} />
                        <span>{toPersianDigits(ch.participantsCount.toLocaleString('fa-IR'))} شرکت‌کننده</span>
                      </span>
                    )}
                  </div>

                  <span className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] text-xs font-black text-[var(--on-acc)]">
                    <span>معرفی چالش و شرکت در آن</span>
                    <Icon name="chevronLeft" style={{ fontSize: 12 }} />
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Presentation first, shared with the Today carousel; joining opens the day plan */}
      <AnimatePresence>
        {selectedChallenge && (
          <ThirtyDayChallengeFlow
            challenge={selectedChallenge}
            dayNum={1}
            close={() => setSelectedChallenge(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
