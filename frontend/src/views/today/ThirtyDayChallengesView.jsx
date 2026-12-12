import { requiresChallengeSubscription } from '@domains/challenges/lib/challenge-access.js'
import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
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
import { challengeCardCopy } from '@domains/challenges/lib/challenge-card-copy.js'

const SORTS = [
  { id: 'curated', label: 'پیشنهاد ما' },
  { id: 'popular', label: 'محبوب‌ترین' },
  { id: 'fast', label: 'سریع‌ترین' },
]

const TRANSITION_EASE = [0.22, 1, 0.36, 1]

const CHALLENGE_LOCATIONS = {
  ch30_shred_burn: ['home', 'gym'],
  ch30_sixpack_core: ['home', 'gym'],
  ch30_muscle_hypertrophy: ['gym'],
  ch30_glute_legs: ['home', 'gym'],
  ch30_calisthenics_power: ['home', 'gym'],
}

function supportsLocation(challenge, location) {
  const locations = challenge.locations || challenge.trainingLocations
  if (Array.isArray(locations) && locations.length) return locations.includes(location)
  if (CHALLENGE_LOCATIONS[challenge.id]) return CHALLENGE_LOCATIONS[challenge.id].includes(location)

  const equipment = String(challenge.equipment || '')
  if (!equipment) return false
  if (location === 'gym') return true
  return !/تجهیزات کامل باشگاه|دستگاه‌های باشگاه|دستگاه باشگاه/.test(equipment)
}

export default function ThirtyDayChallengesView() {
  const challenges = useThirtyDayChallenges()
  const nav = useNavigate()
  const routeLocation = useLocation()
  const user = useStore(s => s.user)
  const S = useStore(s => s.S)
  const canCreatePackage = canAccessCoachPortal(user, S)
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('curated')
  const [location, setLocation] = useState('home')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [returnRun] = useState(() => (S?.challengeRuns || []).find(run => run.runId === routeLocation.state?.challengeRunId))
  const [selectedChallenge, setSelectedChallenge] = useState(() => returnRun?.challenge || null)
  const [resumeChallenge, setResumeChallenge] = useState(() => !!returnRun?.challenge)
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
    const list = challenges.filter(ch =>
      (category === 'all' || ch.category === category) && (!location || supportsLocation(ch, location)),
    )
    if (sort === 'popular') return [...list].sort((a, b) => (Number(b.participantsCount) || 0) - (Number(a.participantsCount) || 0))
    if (sort === 'fast') return [...list].sort((a, b) => (Number(a.sessionMinutes) || 0) - (Number(b.sessionMinutes) || 0))
    return list
  }, [challenges, category, sort, location])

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

      {(
        <>
          <div className="mb-4 flex items-center justify-between gap-3" dir="rtl">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen(v => !v)}
                aria-expanded={filtersOpen}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--surface-3)] px-4 text-xs font-bold text-[var(--label)] transition-all duration-200 hover:bg-[var(--surface-2)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--label-2)]"
                style={{ border: 'var(--card-border)' }}
              >
                <Icon name="filter" size={14} className="shrink-0" />
                <span>فیلترها</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--label)] px-1.5 text-[11px] font-extrabold tabular-nums text-[var(--surface)]">
                    {toPersianDigits(activeFilterCount)}
                  </span>
                )}
                <Icon
                  name="chevronDown"
                  size={14}
                  className={`shrink-0 transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {activeFilterCount > 0 && !filtersOpen && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-[var(--label-2)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
                >
                  <Icon name="xmark" size={13} />
                  <span>پاک کردن</span>
                </button>
              )}
            </div>

            <div className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-[var(--surface-3)] p-1" style={{ border: 'var(--card-border)' }} role="group" aria-label="محل تمرین">
              {[{ id: 'home', label: 'خانه' }, { id: 'gym', label: 'باشگاه' }].map(option => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={location === option.id}
                  onClick={() => setLocation(current => current === option.id ? '' : option.id)}
                  className={`h-8 min-w-[60px] cursor-pointer rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${location === option.id ? 'bg-black text-white' : 'text-[var(--label)] hover:bg-[var(--surface-2)]'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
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
                <div className="mb-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-2xs" dir="rtl">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--label-2)]">دسته‌بندی</span>
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-[var(--label-2)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
                      >
                        <Icon name="xmark" size={13} />
                        <span>پاک کردن</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCategory('all')}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold tabular-nums transition-colors ${
                        category === 'all'
                          ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      همه ({toPersianDigits(challenges.length)})
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold tabular-nums transition-colors ${
                          category === cat.id
                            ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]'
                        }`}
                      >
                        {cat.label} ({toPersianDigits(cat.count)})
                      </button>
                    ))}
                  </div>

                  <span className="mb-2.5 mt-4 block text-xs font-bold text-[var(--label-2)]">ترتیب نمایش</span>
                  <div className="grid grid-cols-3 gap-2">
                    {SORTS.map(option => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSort(option.id)}
                        className={`h-10 cursor-pointer whitespace-nowrap rounded-full border text-xs font-bold transition-colors ${
                          sort === option.id
                            ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]'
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
          <p className="m-0 text-sm font-medium text-[var(--label-2)]">{location || category !== 'all' ? 'چالشی با این انتخاب پیدا نشد' : 'در حال حاضر چالش ۳۰ روزه‌ای برای نمایش وجود ندارد'}</p>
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
              aria-label={`جزئیات چالش ${challengeCardCopy(ch).title}`}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelectedChallenge(ch)
                }
              }}
              className="group relative isolate flex h-[196px] cursor-pointer flex-col justify-between overflow-hidden rounded-3xl bg-slate-950 p-4 text-start shadow-[0_10px_28px_-12px_rgba(15,23,42,0.38)] ring-1 ring-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgba(15,23,42,0.48)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:ring-white/10 sm:h-[212px] sm:p-5"
            >
              {ch.image && <img
                src={publicMediaUrl(ch.image)}
                alt=""
                loading="lazy"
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
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/48 via-50% to-slate-950/15"
              />

              {/* Subtle Inner Rim Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15"
              />

              {/* Top Row — Single Clean Price Pill */}
              <div className="relative z-10 flex w-full items-center justify-between gap-2">
                <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[11px] font-extrabold shadow-xs ring-1 backdrop-blur-md ${requiresChallengeSubscription(ch) ? 'bg-blue-600 text-white ring-blue-400/40' : 'bg-white/90 text-slate-950 ring-black/5'}`}>
                  {requiresChallengeSubscription(ch) ? 'اشتراکی' : Number(ch.price) > 0
                    ? `${toPersianDigits(Number(ch.price).toLocaleString('fa-IR'))} تومان`
                    : 'رایگان'}
                </span>
              </div>

              {/* Bottom Content — High-Legibility Title & Scannable Meta */}
              <div className="relative z-10 flex w-full flex-col gap-2.5">
                <h3 className="m-0 line-clamp-2 text-[16.5px] font-black leading-[1.38] tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] sm:text-[18px]">
                  {challengeCardCopy(ch).title}
                </h3>
                {challengeCardCopy(ch).description && <p className="m-0 line-clamp-2 text-xs font-medium leading-relaxed text-white/85">{challengeCardCopy(ch).description}</p>}

                <div className="flex items-center justify-between gap-2 border-t border-white/12 pt-2.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold tabular-nums text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.45)] sm:text-[12px]">
                    {ch.coachName && (
                      <span className="flex min-w-0 items-center gap-1">
                        <Icon name="personCircle" size={13} className="shrink-0 text-white/75" />
                        <span className="truncate">{ch.coachName}</span>
                      </span>
                    )}
                    <span className="inline-flex shrink-0 items-center gap-1">
                      <Icon name="calendar" size={12} className="shrink-0 text-white/75" />
                      <span>{toPersianDigits(ch.daysPerWeek || 0)} روز در هفته</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1">
                      <Icon name="clock" size={12} className="shrink-0 text-white/75" />
                      <span>{toPersianDigits(ch.sessionMinutes || 0)} دقیقه</span>
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/20 backdrop-blur-sm transition-all duration-200 group-hover:-translate-x-0.5 group-hover:bg-white/28"
                  >
                    <Icon name="chevronLeft" size={14} />
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {canCreatePackage && (
        <button
          type="button"
          onClick={() => nav('/coach/trainees?tab=challenge_studio&new=1')}
          className="mt-5 flex w-full flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-start transition-colors hover:bg-[var(--surface-2)] active:scale-[0.98]"
        >
          <span className="flex w-full items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]">
              <Icon name="crown" size={16} />
            </span>
            <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[var(--label)]">پکیج اختصاصی بسازید</span>
              <span className="mt-1 block text-xs leading-relaxed text-[var(--label-3)]">
                از قالب‌های آماده شروع کنید یا از صفر بسازید؛ پس از تایید در کاتالوگ منتشر می‌شود.
              </span>
            </span>
          </span>
          <span className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--label)] px-3 text-xs font-semibold text-[var(--surface)]">
            <Icon name="plus" size={16} />
            <span className="whitespace-nowrap">ساخت پکیج</span>
          </span>
        </button>
      )}

      {/* Presentation first, shared with the Today carousel; joining opens the day plan */}
      <AnimatePresence>
        {selectedChallenge && (
          <ThirtyDayChallengeFlow
            challenge={selectedChallenge}
            dayNum={1}
            resume={resumeChallenge}
            close={() => { setSelectedChallenge(null); setResumeChallenge(false) }}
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
