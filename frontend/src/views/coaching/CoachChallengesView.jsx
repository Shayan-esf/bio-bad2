import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ThirtyDayChallengeFlow } from '@domains/today/features/thirty-day-challenges/index.js'
import { useThirtyDayChallenges } from '@domains/today/features/thirty-day-challenges/useThirtyDayChallenges.js'
import { useCoachProfile } from './coach-profile/useCoachProfile.js'

function MetaPill({ icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-sunken)] px-2 py-1 text-[10.5px] font-bold text-[var(--label-2)]">
      {icon && <Icon name={icon} style={{ fontSize: 11 }} />}
      <span>{children}</span>
    </span>
  )
}

function SummaryStat({ value, label, divider }) {
  return (
    <div className={`flex flex-1 flex-col items-center justify-center gap-0.5 px-2 py-3 text-center ${divider ? 'border-s border-[var(--sep)]' : ''}`}>
      <span className="text-[15px] font-black leading-none text-[var(--label)]">{value}</span>
      <span className="text-[10px] font-bold text-[var(--label-3)]">{label}</span>
    </div>
  )
}

export default function CoachChallengesView() {
  const nav = useNavigate()
  const { coach, loading, isFa } = useCoachProfile({})
  const catalog = useThirtyDayChallenges()
  const [selectedChallenge, setSelectedChallenge] = useState(null)

  const challenges = useMemo(
    () => catalog.filter(ch => ch && ch.coachId && coach && ch.coachId === coach.id && ch.active !== false),
    [catalog, coach]
  )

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

  const handleBack = () => {
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else nav(coach ? `/coaches/${coach.id}` : '/coaches', { replace: true })
  }

  if (loading) {
    return (
      <div className="narrow px-2 sm:px-0 py-2 sm:py-3.5 space-y-4">
        <div className="h-10 rounded-xl bg-[var(--surface-3)] animate-pulse w-48" />
        <div className="h-20 rounded-2xl bg-[var(--surface-2)] animate-pulse border border-[var(--sep)]" />
        <div className="h-72 rounded-2xl bg-[var(--surface-2)] animate-pulse border border-[var(--sep)]" />
        <div className="h-72 rounded-2xl bg-[var(--surface-2)] animate-pulse border border-[var(--sep)]" />
      </div>
    )
  }

  if (!coach) {
    return (
      <div className="narrow px-2 sm:px-0 py-2 sm:py-3.5" dir={isFa ? 'rtl' : 'ltr'}>
        <SubPageHeader
          title={isFa ? 'چالش‌های ۳۰ روزه مربی' : 'Coach 30-Day Challenges'}
          backLabel={isFa ? 'مربیان' : 'Coaches'}
          onBack={() => nav('/coaches', { replace: true })}
        />
        <div className="p-10 text-center rounded-3xl bg-[var(--surface)] border border-[var(--sep)] mt-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center mx-auto mb-3">
            <Icon name="personCircle" size={22} />
          </div>
          <div className="text-xs font-black text-[var(--label)]">
            {isFa ? 'این مربی پیدا نشد یا در دسترس نیست' : 'This coach was not found or is unavailable'}
          </div>
          <button
            type="button"
            onClick={() => nav('/coaches', { replace: true })}
            className="mt-4 px-4 py-2 rounded-xl bg-amber-500 text-stone-950 text-[11.5px] font-black cursor-pointer"
          >
            {isFa ? 'بازگشت به لیست مربیان' : 'Back to coaches'}
          </button>
        </div>
      </div>
    )
  }

  const coachName = coach.name || (isFa ? 'مربی' : 'Coach')

  return (
    <div className="narrow px-2 sm:px-0 py-2 sm:py-3.5 space-y-4 sm:space-y-5" dir={isFa ? 'rtl' : 'ltr'}>
      <SubPageHeader
        title={isFa ? `چالش‌های ۳۰ روزه ${coachName}` : `30-Day Challenges — ${coachName}`}
        backLabel={coachName}
        onBack={handleBack}
      />

      {/* Coach Overview Mini Card */}
      <div className="rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--sep)] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            {coach.avatar || coach.heroPhoto ? (
              <img
                src={coach.avatar || coach.heroPhoto}
                alt={coachName}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border-2 border-amber-500/30"
              />
            ) : (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-base border border-amber-500/20">
                {coachName.charAt(0)}
              </div>
            )}
            <span className="absolute -bottom-1 -end-1 w-5 h-5 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center text-[10px] shadow-xs">
              <Icon name="trophy" size={10} />
            </span>
          </div>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">{coachName}</h2>
            <p className="text-[11px] text-[var(--label-3)] font-medium mt-0.5 m-0 line-clamp-1">
              {isFa
                ? 'برنامه‌های آمادهٔ تحول یک‌ماهه؛ یک چالش را انتخاب کن و برنامهٔ روزهایش را ببین'
                : 'Ready-made one-month programs — pick a challenge and see its day-by-day plan'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--sep)] shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs border border-amber-500/20 flex items-center gap-1.5 whitespace-nowrap">
            <Icon name="trophy" size={14} />
            <span>{toPersianDigits(challenges.length)} {isFa ? 'چالش فعال' : 'Active Challenges'}</span>
          </span>
          <Link
            to={`/coaches/${coach.id}`}
            className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] text-xs font-bold border border-[var(--sep)] transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            <span>{isFa ? 'پروفایل کامل' : 'Full Profile'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </Link>
        </div>
      </div>

      {challenges.length === 0 ? (
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--sep)] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center mx-auto">
            <Icon name="trophy" size={20} />
          </div>
          <div className="text-xs font-black text-[var(--label)]">
            {isFa
              ? `${coachName} هنوز چالش ۳۰ روزه‌ای منتشر نکرده است.`
              : `${coachName} has not published a 30-day challenge yet.`}
          </div>
          <p className="text-[11px] text-[var(--label-3)] font-medium m-0">
            {isFa ? 'می‌توانی چالش‌های رسمی کاتالوگ بیوپاد را ببینی.' : 'You can browse the official BioPad challenge catalog instead.'}
          </p>
          <Link
            to="/thirty-day-challenges"
            className="inline-flex items-center gap-1.5 mt-1 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black transition-colors"
          >
            <Icon name="trophy" size={14} />
            <span>{isFa ? 'مشاهده کاتالوگ چالش‌های ۳۰ روزه' : 'Browse the 30-day challenge catalog'}</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="flex items-stretch overflow-hidden rounded-2xl border border-[var(--sep)] bg-[var(--surface)] shadow-xs">
            <SummaryStat value={toPersianDigits(challenges.length)} label={isFa ? 'چالش فعال' : 'Challenges'} />
            <SummaryStat value={toPersianDigits(summary.participants.toLocaleString('fa-IR'))} label={isFa ? 'شرکت‌کننده' : 'Participants'} divider />
            <SummaryStat value={`~${toPersianDigits(summary.avgMinutes)} ${isFa ? 'دقیقه' : 'min'}`} label={isFa ? 'میانگین جلسه' : 'Avg session'} divider />
          </div>

          <div className="flex flex-col gap-4">
            {challenges.map((ch, index) => (
              <motion.div
                key={ch.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: Math.min(index, 5) * 0.04 }}
                onClick={() => setSelectedChallenge(ch)}
                role="button"
                tabIndex={0}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedChallenge(ch) } }}
                className="group overflow-hidden rounded-[24px] bg-[var(--surface)] border border-[var(--sep)] shadow-xs cursor-pointer active:scale-[0.99] transition-transform"
              >
                {/* Cover */}
                <div className="relative h-44 sm:h-48">
                  <img
                    src={publicMediaUrl(ch.image)}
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
                      <h3 className="text-base font-black text-white leading-snug m-0 line-clamp-2">{ch.title}</h3>
                      <p className="text-[11.5px] text-white/85 mt-1 mb-0 leading-normal line-clamp-2 font-medium">{ch.subtitle}</p>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4">
                  <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="inline-flex min-w-0 items-center gap-1 text-[var(--label-2)]">
                      <Icon name="trophy" style={{ fontSize: 12 }} className="shrink-0 text-amber-500" />
                      <span className="truncate">{isFa ? `طراحی‌شده توسط ${coachName}` : `By ${coachName}`}</span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-black whitespace-nowrap ${
                      Number(ch.price) > 0
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                        : 'bg-[var(--surface-sunken)] text-[var(--label-3)]'
                    }`}>
                      {Number(ch.price) > 0 ? `${toPersianDigits(Number(ch.price))} ${isFa ? 'تومان' : 'T'}` : (isFa ? 'رایگان' : 'Free')}
                    </span>
                  </div>

                  <div className="mb-3 flex flex-wrap gap-1.5">
                    <MetaPill icon="calendar">{toPersianDigits(ch.durationDays || 30)} {isFa ? 'روز' : 'days'}</MetaPill>
                    <MetaPill icon="repeat">{toPersianDigits(ch.daysPerWeek || 0)} {isFa ? 'روز در هفته' : 'days/week'}</MetaPill>
                    <MetaPill icon="clock">~{toPersianDigits(ch.sessionMinutes || 0)} {isFa ? 'دقیقه' : 'min'}</MetaPill>
                    {ch.level && <MetaPill icon="gauge">{ch.level}</MetaPill>}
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

                  <div className="border-t border-black/5 dark:border-white/5 pt-3">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {ch.equipment && (
                          <span className="rounded-full bg-[var(--surface-sunken)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                            {ch.equipment}
                          </span>
                        )}
                        {(ch.tags || []).slice(0, 2).map(tag => (
                          <span key={tag} className="rounded-full bg-[var(--surface-sunken)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {ch.participantsCount > 0 && (
                        <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[10.5px] font-bold text-[var(--label-3)]">
                          <Icon name="users" style={{ fontSize: 12 }} />
                          <span>{toPersianDigits(ch.participantsCount.toLocaleString('fa-IR'))} {isFa ? 'شرکت‌کننده' : 'participants'}</span>
                        </span>
                      )}
                    </div>

                    <span className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] text-xs font-black text-[var(--on-acc)]">
                      <span>{isFa ? 'معرفی چالش و شرکت در آن' : 'Challenge intro & join'}</span>
                      <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 12 }} />
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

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