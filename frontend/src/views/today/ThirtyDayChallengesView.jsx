import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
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
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()

  const buildChallengesShareCard = () => ({
    kind: 'thirty-day-challenges',
    scope: 'challenges',
    statKey: 'thirty-day-challenges',
    isFa: true,
    themeId: 'ember',
    eyebrow: 'چالش‌های ۳۰ روزه بیوپاد',
    title: 'مسیر تحول یک‌ماهه',
    subtitle: 'تمرین روزانه ساختاریافته برای ساخت عادت پایدار',
    hero: {
      label: 'چالش‌های آماده',
      value: toPersianDigits(challenges.length),
      unit: 'برنامه',
      caption: `میانگین هر جلسه ${toPersianDigits(summary.avgMinutes)} دقیقه`,
      trend: 'up',
    },
    metrics: [
      { label: 'شرکت‌کنندگان', value: toPersianDigits(summary.participants), sub: 'نفر', tone: 'accent' },
      { label: 'مدت چالش', value: toPersianDigits(30), sub: 'روز', tone: 'success' },
      { label: 'دسته‌بندی‌ها', value: toPersianDigits(categories.length), sub: 'مسیر', tone: 'info' },
    ],
    quote: 'سی روز پیوستگی، یک تصمیم کوتاه را به عادت همیشگی تبدیل می‌کند.',
    hashtags: ['#چالش_۳۰_روزه', '#ساخت_عادت', '#بیوپاد'],
  })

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
        onInfo={() => setShowInfoDialog(true)}
        infoTitle="راهنمای چالش‌های ۳۰ روزه"
        onShare={() => share.open(buildChallengesShareCard())}
        shareTitle="اشتراک‌گذاری چالش‌های ۳۰ روزه"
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
              <div className="relative min-h-44 sm:min-h-48">
                <img
                  src={publicMediaUrl(ch.image)}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10 pointer-events-none" />

                <div className="relative z-10 flex min-h-44 flex-col justify-between gap-2 p-3.5 sm:min-h-48">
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
                    <h3 className="text-base font-black text-white leading-snug m-0 line-clamp-2">{ch.title}</h3>
                    <p className="text-[11px] text-white/80 mt-0.5 mb-0 leading-normal line-clamp-1 font-medium">{ch.subtitle}</p>
                  </div>

                  {/* The three time-facts that decide the pick, in one breath on the cover */}
                  <div className="flex items-stretch overflow-hidden rounded-lg bg-black/35 py-1.5">
                    <CoverStat value={`${toPersianDigits(ch.durationDays || 30)} روز`} label={ch.level || 'همه سطوح'} />
                    <CoverStat value={`${toPersianDigits(ch.daysPerWeek || 0)} روز/هفته`} label="جلسه" />
                    <CoverStat value={`~${toPersianDigits(ch.sessionMinutes || 0)} دقیقه`} label="هر جلسه" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 p-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="text-xs font-medium text-[var(--label-2)]">
                    {ch.coachName || 'کاتالوگ رسمی'}
                  </span>
                  <span className="text-xs font-extrabold text-[var(--label)]">
                    {Number(ch.price) > 0
                      ? `${Number(ch.price).toLocaleString('fa-IR')} تومان`
                      : 'رایگان'}
                  </span>
                </div>

                {Array.isArray(ch.highlights) && ch.highlights[0] && (
                  <p className="m-0 line-clamp-2 text-xs leading-relaxed text-[var(--label-2)]">
                    {ch.highlights[0]}
                  </p>
                )}

                {(ch.equipment || ch.participantsCount > 0) && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--label-2)]">
                    {ch.equipment && <span>{ch.equipment}</span>}
                    {ch.participantsCount > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Icon name="users" size={12} />
                        {ch.participantsCount.toLocaleString('fa-IR')} شرکت‌کننده
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 text-xs font-bold text-[var(--on-acc)] focus-visible:outline-2 focus-visible:outline-offset-2"
                  onClick={event => {
                    event.stopPropagation()
                    setSelectedChallenge(ch)
                  }}
                >
                  مشاهدهٔ چالش
                  <Icon name="chevronLeft" size={12} />
                </button>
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
      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={true}
        icon="trophy"
        tone="amber"
        category="ساخت عادت و تحول"
        title="راهنمای چالش‌های ۳۰ روزه بیوپاد"
        bannerTitle="چرا قالب ۳۰ روزه جواب می‌دهد؟"
        bannerTag="30 Days"
        bannerText="هر چالش مسیر مشخصی از روز ۱ تا روز ۳۰ با جلسات کوتاه و قابل‌اجرا دارد تا بدون سردرگمی، پیوستگی بسازید و پیشرفت واقعی را ببینید."
        pillars={[
          {
            tone: 'amber',
            icon: 'trophy',
            tag: 'شروع ساده',
            title: '۱. انتخاب بر اساس هدف و زمان روزانه',
            desc: 'چالش را متناسب با سطح فعلی و زمان آزاد خود انتخاب کنید؛ جلسات کوتاه اما پیوسته اثر بسیار بیشتری از شروع‌های سنگین و ناپایدار دارند.',
            chips: ['جلسات کوتاه', 'تنوع هدف‌ها'],
          },
          {
            tone: 'emerald',
            icon: 'flame',
            tag: 'تداوم',
            title: '۲. ثبت روزانه و حفظ زنجیره پیشرفت',
            desc: 'با تکمیل هر روز، پیشرفت شما ثبت می‌شود و انگیزه برای رسیدن به روز سی‌ام حفظ خواهد شد.',
            chips: ['پایش روزبه‌روز', 'ساخت عادت پایدار'],
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
