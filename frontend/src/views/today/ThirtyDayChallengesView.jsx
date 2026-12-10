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

const TRANSITION_EASE = [0.22, 1, 0.36, 1]

function SummaryStat({ value, label, divider }) {
  return (
    <div className={`flex flex-1 flex-col items-center justify-center gap-1 px-3 py-3 text-center ${divider ? 'border-s border-[var(--border)]' : ''}`}>
      <span className="text-base font-semibold tabular-nums leading-none text-[var(--label)]">{value}</span>
      <span className="text-xs font-normal text-[var(--label-3)]">{label}</span>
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
        subtitle="برنامه‌های یک‌ماهه عادت‌سازی"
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
          className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-start transition-colors hover:bg-[var(--surface-2)] active:scale-[0.98]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]">
            <Icon name="crown" size={16} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[var(--label)]">پکیج اختصاصی بسازید</span>
            <span className="mt-1 block text-xs leading-relaxed text-[var(--label-3)]">
              از قالب‌های آماده شروع کنید یا از صفر بسازید؛ پس از تایید در کاتالوگ منتشر می‌شود
            </span>
          </span>
          <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[var(--label)] px-3 text-xs font-medium text-[var(--surface)]">
            <Icon name="plus" size={16} />
            <span className="whitespace-nowrap">ساخت پکیج</span>
          </span>
        </button>
      )}

      {challenges.length > 0 && (
        <div className="mb-4 flex items-stretch overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <SummaryStat value={toPersianDigits(challenges.length)} label="چالش فعال" />
          <SummaryStat value={toPersianDigits(summary.participants.toLocaleString('fa-IR'))} label="شرکت‌کننده" divider />
          <SummaryStat value={`${toPersianDigits(summary.avgMinutes)} دقیقه`} label="میانگین جلسه" divider />
        </div>
      )}

      {categories.length > 1 && (
        <>
          <div className="mb-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(v => !v)}
              aria-expanded={filtersOpen}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors active:scale-[0.98] ${
                filtersOpen
                  ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label)] hover:bg-[var(--surface-2)]'
              }`}
            >
              <Icon name="filter" size={16} />
              <span>فیلترها</span>
              {activeFilterCount > 0 && (
                <span className={`flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums ${
                  filtersOpen
                    ? 'bg-[var(--surface)] text-[var(--label)]'
                    : 'bg-[var(--surface-2)] text-[var(--label)]'
                }`}>
                  {toPersianDigits(activeFilterCount)}
                </span>
              )}
              <Icon
                name="chevronDown"
                size={16}
                className={`transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <span className="ms-auto text-xs font-normal tabular-nums text-[var(--label-3)]">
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
                transition={{ duration: 0.2, ease: TRANSITION_EASE }}
                className="overflow-hidden"
              >
                <div className="mb-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--label-3)]">دسته‌بندی</span>
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="flex items-center gap-1.5 text-xs font-medium text-[var(--label-2)] hover:text-[var(--label)]"
                      >
                        <Icon name="xmark" size={16} />
                        <span>پاک کردن</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCategory('all')}
                      className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium tabular-nums transition-colors ${
                        category === 'all'
                          ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      همه ({toPersianDigits(challenges.length)})
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium tabular-nums transition-colors ${
                          category === cat.id
                            ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
                        }`}
                      >
                        {cat.label} ({toPersianDigits(cat.count)})
                      </button>
                    ))}
                  </div>

                  <span className="mb-2 mt-4 block text-xs font-medium text-[var(--label-3)]">ترتیب نمایش</span>
                  <div className="grid grid-cols-3 gap-2">
                    {SORTS.map(option => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSort(option.id)}
                        className={`h-10 whitespace-nowrap rounded-lg border text-xs font-medium transition-colors ${
                          sort === option.id
                            ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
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
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-12 text-center">
          <Icon name="trophy" size={24} className="mx-auto mb-2 text-[var(--label-3)]" />
          <p className="m-0 text-sm font-medium text-[var(--label-2)]">در حال حاضر چالش ۳۰ روزه‌ای برای نمایش وجود ندارد</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((ch, index) => (
            <motion.div
              key={ch.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: Math.min(index, 5) * 0.04, ease: TRANSITION_EASE }}
              onClick={() => setSelectedChallenge(ch)}
              role="button"
              tabIndex={0}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelectedChallenge(ch)
                }
              }}
              className="group relative h-44 cursor-pointer overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0a090a] transition-[border-color,transform] duration-200 hover:border-[var(--label-3)] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] sm:h-48"
            >
              <img
                src={publicMediaUrl(ch.image)}
                alt=""
                loading="lazy"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              {/* Directional RTL scrim: keeps right side calm & readable under Persian text */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/85 via-black/45 to-black/15" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

              <div className="relative z-10 flex h-full flex-col justify-between p-4">
                {/* Top row: quiet price/access on the end (left in RTL) */}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-white/75">
                    {ch.coachName || 'کاتالوگ رسمی'}
                  </span>
                  <span className="inline-flex shrink-0 items-center rounded-md bg-black/55 px-2 py-1 text-xs font-medium tabular-nums text-white">
                    {Number(ch.price) > 0
                      ? `${toPersianDigits(Number(ch.price).toLocaleString('fa-IR'))} تومان`
                      : 'رایگان'}
                  </span>
                </div>

                {/* Bottom-start block: Title + 1 category tag + 1 meta line */}
                <div className="flex max-w-[88%] flex-col items-start gap-2">
                  <h3 className="m-0 line-clamp-2 text-base font-semibold leading-snug text-white sm:text-lg">
                    {ch.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-[var(--brand-blue,#155dfc)] px-2.5 py-0.5 text-xs font-medium text-white">
                      {ch.categoryLabel || ch.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-white/85">
                      <Icon name="clock" size={16} className="text-white/75" />
                      <span>{toPersianDigits(ch.durationDays || 30)} روز</span>
                      <span aria-hidden="true" className="text-white/45">·</span>
                      <span>{toPersianDigits(ch.daysPerWeek || 0)} روز در هفته</span>
                      <span aria-hidden="true" className="text-white/45">·</span>
                      <span>{toPersianDigits(ch.sessionMinutes || 0)} دقیقه</span>
                    </span>
                  </div>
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
