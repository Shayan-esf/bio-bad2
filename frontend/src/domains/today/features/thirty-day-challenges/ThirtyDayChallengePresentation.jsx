import { canAccessChallenge, requiresChallengeSubscription } from '@domains/challenges/lib/challenge-access.js'
import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import './challenge-presentation-header.css'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { canAccessCoachPortal } from '@domains/coaching/lib/trainer/trainer.js'
import ChallengeProgramPreview from './ChallengeProgramPreview.jsx'
import {
  fa,
  includedItems,
  OUTCOMES,
  fallbackOutcome,
  stepsFor,
  AVATAR_HUES,
  CARD_SHELL,
  JourneyMap,
  Faq,
  CoachProfileCard,
  OfficialCard,
} from './ChallengePresentationWidgets.jsx'

// Presentation constants and cards live in ./ChallengePresentationWidgets.jsx.

export default function ThirtyDayChallengePresentation({
  challenge,
  onJoin,
  close,
  previewMode = false,
}) {
  const nav = useNavigate()
  const titleId = useId()
  const scrollContainerRef = useRef(null)
  const videoRef = useRef(null)
  const user = useStore(s => s.user)
  const S = useStore(s => s.S)
  const isCoachViewer = canAccessCoachPortal(user, S)

  const [videoFailed, setVideoFailed] = useState(false)
  const [gifFailed, setGifFailed] = useState(false)
  const [scroll, setScroll] = useState({ y: 0, p: 0 })

  useEffect(() => {
    setVideoFailed(false)
    setGifFailed(false)
  }, [challenge?.id, challenge?.videoUrl, challenge?.gif])

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') close?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  if (!challenge) return null

  const accent = challenge.accentColor || '#f59e0b'
  const videoSrc = String(challenge.videoUrl || '').trim()
  const gifSrc = String(challenge.gif || '').trim()
  const showVideo = Boolean(videoSrc) && !videoFailed
  const showGif = !showVideo && Boolean(gifSrc) && !gifFailed
  const subscriptionOnly = requiresChallengeSubscription(challenge)
  const subscription = useStore(s => s.S?.subscription)
  const locked = !previewMode && !canAccessChallenge(challenge, subscription)
  const price = Number(challenge.price) || 0
  const participants = Number(challenge.participantsCount) || 0
  const durationDays = challenge.durationDays || 30
  const daysPerWeek = Number(challenge.daysPerWeek) || 4
  const sessionMinutes = Number(challenge.sessionMinutes) || 30
  const totalSessions = Number(challenge.totalSessions) || Math.max(1, Math.round((durationDays / 7) * daysPerWeek))
  const highlights = Array.isArray(challenge.highlights) ? challenge.highlights.filter(Boolean) : []
  const targetAudience = Array.isArray(challenge.targetAudience) ? challenge.targetAudience.filter(Boolean) : []
  const tags = Array.isArray(challenge.tags) ? challenge.tags.filter(Boolean) : []
  const attachments = Array.isArray(challenge.attachments) ? challenge.attachments.filter(a => a?.title || a?.url) : []
  const nutritionNote = String(challenge.nutritionNote || '').trim()
  const baseOutcome = OUTCOMES[challenge.category] || fallbackOutcome(durationDays)
  const outcome = challenge.expectedOutcome
    ? { ...baseOutcome, title: challenge.outcomeTitle || baseOutcome.title, desc: challenge.expectedOutcome, chips: challenge.outcomeTitle ? [] : baseOutcome.chips }
    : baseOutcome
  const isCoachChallenge = Boolean(challenge.coachName || challenge.coachId)
  const sticky = scroll.y > 16

  const goTo = path => { close?.(); nav(path) }

  const defaultFaqs = [
    {
      q: 'اگر یک روز را از دست بدهم چه می‌شود؟',
      a: 'چیزی از دست نمی‌رود؛ برنامه روزبه‌روز است و می‌توانی تمرین هر روز را جابه‌جا کنی یا با شدت سبک‌تر ادامه بدهی.',
    },
    {
      q: 'به باشگاه یا تجهیزات خاص نیاز دارم؟',
      a: challenge.equipment
        ? `تجهیزات این چالش: ${challenge.equipment}. اگر چیزی در دسترس نبود، می‌توانی حرکات هر روز را ویرایش و با گزینه در دسترس جایگزین کنی.`
        : 'این چالش با وزن بدن انجام می‌شود و به باشگاه نیاز ندارد؛ هر روز هم قابل ویرایش است.',
    },
    {
      q: 'شدت تمرین‌ها را چطور تنظیم کنم؟',
      a: 'در صفحه هر روز، شدت را بین سبک‌تر، استاندارد و سخت‌تر انتخاب کن؛ گرم‌کردن و سردکردن هم اختیاری است.',
    },
  ]
  const customFaqs = Array.isArray(challenge.faqs)
    ? challenge.faqs.filter(f => f?.q && f?.a)
    : []
  const faqItems = customFaqs.length > 0 ? [...customFaqs, ...defaultFaqs] : defaultFaqs

  const handleShare = async () => {
    const shareText = `${challenge.title} — ${challenge.subtitle || `چالش ${fa(durationDays)} روزه بیوپاد`}`
    const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ title: challenge.title, text: shareText, url: shareUrl })
        return
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`)
      }
    } catch {
      // user cancelled share sheet
    }
  }

  const onScroll = e => {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    setScroll({ y: el.scrollTop, p: max > 0 ? el.scrollTop / max : 0 })
  }

  return (
    <motion.div
      ref={scrollContainerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-label={`معرفی ${challenge.title}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      onScroll={onScroll}
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-[var(--bg)] text-[var(--label)] select-none [scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,var(--label-3)_45%,transparent)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[color-mix(in_srgb,var(--label-3)_45%,transparent)] [&::-webkit-scrollbar-track]:bg-transparent"
      dir="rtl"
    >
      {/* Reading progress hairline */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px]">
        <div
          className="h-full origin-right rounded-full transition-[width] duration-150"
          style={{ width: `${Math.round(scroll.p * 100)}%`, backgroundColor: accent }}
        />
      </div>

      <div className={`challenge-presentation-header${sticky ? ' is-scrolled' : ''}`}>
        <PageHeader title={challenge.title} sticky={false} onBack={close} onShare={handleShare} />
      </div>

      <div className="mx-auto max-w-md pb-44">
        {/* Coach preview mode indicator */}
        {previewMode && (
          <div className="flex items-center justify-between gap-2 bg-amber-500/12 px-4 py-2 text-[11px] font-bold text-amber-800 dark:text-amber-200">
            <span className="flex items-center gap-1.5">
              <Icon name="eye" style={{ fontSize: 13 }} />
              <span>حالت پیش‌نمایش مربی · نمایش واقعی برای شاگردان</span>
            </span>
            <button
              type="button"
              onClick={close}
              className="cursor-pointer rounded-lg bg-amber-500/20 px-2 py-0.5 text-[10.5px] font-black"
            >
              بازگشت به فرم
            </button>
          </div>
        )}

        {/* Editorial Hero: intro video, custom coach GIF, or crisp cover */}
        <div className="relative h-80 overflow-hidden bg-stone-950 sm:h-[340px]">
          {showVideo ? (
            <video
              ref={videoRef}
              src={publicMediaUrl(videoSrc)}
              poster={publicMediaUrl(challenge.image || undefined)}
              autoPlay
              muted
              loop
              playsInline
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-left"
            />
          ) : showGif ? (
            <img
              src={publicMediaUrl(gifSrc)}
              alt={challenge.title}
              onError={() => setGifFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-left"
            />
          ) : challenge.image ? (
            <img
              src={publicMediaUrl(challenge.image)}
              alt={challenge.title}
              className="absolute inset-0 h-full w-full object-cover object-left"
            />
          ) : null}

          {/* High-contrast editorial scrim */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25" />

          {/* Hero Bottom Title Lockup */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-4 pb-5">
            <h1
              id={titleId}
              className="m-0 text-[21px] font-black leading-[1.3] text-white sm:text-[23px]"
            >
              {challenge.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-white/15 pt-2.5 text-[11px] font-semibold text-white/90">
              <span>{fa(durationDays)} روز چالش</span>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1.5"><Icon name="layers" size={13} />{challenge.categoryLabel || challenge.category}</span>
                {challenge.badge && <span className="inline-flex items-center gap-1.5"><Icon name="chart" size={13} />{challenge.badge}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Stack */}
        <div className="space-y-4 px-4 pt-4">
          {/* Coach quick remix banner when a coach browses the catalog */}
          {!previewMode && isCoachViewer && (
            <div className="flex items-center justify-between gap-2.5 rounded-[18px] border border-indigo-500/20 bg-indigo-500/8 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <Icon name="crown" style={{ fontSize: 15 }} className="shrink-0 text-indigo-600 dark:text-indigo-300" />
                <span className="truncate text-[11.5px] font-bold text-[var(--label)]">
                  می‌خواهی نسخه اختصاصی خودت را بسازی؟
                </span>
              </div>
              <button
                type="button"
                onClick={() => goTo('/coach/trainees?tab=challenge_studio&new=1')}
                className="shrink-0 cursor-pointer whitespace-nowrap rounded-xl bg-indigo-600 px-3 py-1.5 text-[11px] font-black text-white transition-opacity hover:opacity-90"
              >
                ساخت پکیج
              </button>
            </div>
          )}

          {/* A concise overview of the time and equipment commitment. */}
          <section id="challenge-section-overview" className={CARD_SHELL} aria-labelledby="challenge-overview-heading">
            <h2 id="challenge-overview-heading" className="m-0 text-lg font-black leading-snug text-[var(--label)]">
              درباره چالش
            </h2>
            {(challenge.description || challenge.subtitle) && (
              <p className="mb-0 mt-2 text-sm font-medium leading-7 text-[var(--label-2)]">
                {challenge.description || challenge.subtitle}
              </p>
            )}

            <dl className="mb-0 mt-4 grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl bg-[var(--surface-2)] p-4">
              <div className="min-w-0">
                <dt className="text-xs font-bold text-[var(--label-2)]">مدت چالش</dt>
                <dd className="m-0 mt-1 text-lg font-black leading-snug tabular-nums text-[var(--label)]">{fa(durationDays)} روز</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-bold text-[var(--label-2)]">زمان هر جلسه</dt>
                <dd className="m-0 mt-1 text-lg font-black leading-snug tabular-nums text-[var(--label)]">حدود {fa(sessionMinutes)} دقیقه</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-bold text-[var(--label-2)]">تعداد جلسات</dt>
                <dd className="m-0 mt-1 text-base font-bold leading-snug tabular-nums text-[var(--label)]">حدود {fa(totalSessions)} جلسه</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-bold text-[var(--label-2)]">تعداد جلسات هفتگی</dt>
                <dd className="m-0 mt-1 text-base font-bold leading-snug tabular-nums text-[var(--label)]">{fa(daysPerWeek)} جلسه</dd>
              </div>
            </dl>

            <dl className="mb-0 mt-4 space-y-3 text-sm leading-relaxed">
              <div className="flex items-start justify-between gap-4">
                <dt className="shrink-0 font-bold text-[var(--label-2)]">سطح</dt>
                <dd className="m-0 text-end font-bold text-[var(--label)]">{challenge.level || 'همه سطوح'}</dd>
              </div>
              {challenge.equipment && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 font-bold text-[var(--label-2)]">تجهیزات</dt>
                  <dd className="m-0 text-end font-bold text-[var(--label)]">{challenge.equipment}</dd>
                </div>
              )}
            </dl>

            {nutritionNote && (
              <div className="mt-4 border-t border-[var(--border)] pt-4">
                <p className="m-0 text-sm font-medium leading-7 text-[var(--label-2)]">
                  <span className="font-bold text-[var(--label)]">تغذیه و ریکاوری: </span>
                  {nutritionNote}
                </p>
              </div>
            )}
          </section>

          {/* Coach Profile Card near the top for coach-authored challenges */}
          {isCoachChallenge && (
            <CoachProfileCard challenge={challenge} accent={accent} onNavigate={goTo} />
          )}

          {/* NEW: Interactive Weekly Curriculum Preview */}
          <ChallengeProgramPreview
            challenge={challenge}
            accent={accent}
            onJoinDay={dayNum => onJoin?.(dayNum)}
          />

          {/* Target Audience: Who is this challenge for? */}
          {targetAudience.length > 0 && (
            <section className={CARD_SHELL}>
              <div className="mb-3 flex items-center gap-2.5">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]"
                  style={{ backgroundColor: `${accent}18`, color: accent }}
                >
                  <Icon name="target" style={{ fontSize: 17 }} />
                </span>
                <div>
                  <h2 className="m-0 text-[15px] font-black leading-snug text-[var(--label)]">
                    این چالش برای چه کسانی مناسب است؟
                  </h2>
                  <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
                    بررسی کن آیا با هدف و شرایط فعلی تو هم‌خوانی دارد
                  </p>
                </div>
              </div>
              <ul className="m-0 list-none space-y-2 p-0">
                {targetAudience.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[12.5px] font-medium leading-relaxed text-[var(--label-2)]">
                    <span
                      className="mt-1 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${accent}1f`, color: accent }}
                    >
                      <Icon name="check" style={{ fontSize: 10 }} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 4-Phase Journey Map */}
          <JourneyMap accent={accent} durationDays={durationDays} customPhases={challenge.phases} />

          {challenge.safetyNote && <section className={CARD_SHELL}><h2 className="m-0 text-sm font-black text-[var(--label)]">پیش از شروع</h2><p className="mb-0 mt-2 text-sm leading-7 text-[var(--label-2)]">{challenge.safetyNote}</p></section>}

          {/* Expected Day-30 Outcome */}
          <section className={CARD_SHELL}>
            <div
              className="pointer-events-none absolute -top-12 -left-12 h-32 w-32 rounded-full opacity-15 blur-3xl"
              style={{ backgroundColor: accent }}
            />
            <div className="relative flex items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]"
                style={{ backgroundColor: `${accent}18`, color: accent }}
              >
                <Icon name={outcome.icon} style={{ fontSize: 18 }} />
              </span>
              <div className="min-w-0 flex-1">
                <span
                  className="block text-[10.5px] font-black leading-none"
                  style={{ color: accent }}
                >
                  چشم‌انداز روز {fa(durationDays)}
                </span>
                <h2 className="m-0 mt-1 text-[15px] font-black leading-snug text-[var(--label)]">
                  {outcome.title}
                </h2>
              </div>
            </div>

            <p className="relative m-0 mt-3 text-[12.5px] font-medium leading-[1.7] text-[var(--label-2)]">
              {outcome.desc}
            </p>

            {outcome.chips.length > 0 && (
              <div className="relative mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border)] pt-3">
                {outcome.chips.map(c => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--label-2)]"
                  >
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${accent}1a`, color: accent }}
                    >
                      <Icon name="check" style={{ fontSize: 9 }} />
                    </span>
                    <span>{c}</span>
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Highlights & What You Get */}
          <section className={CARD_SHELL}>
            {highlights.length > 0 && (
              <div className="mb-4 pb-4 border-b border-[var(--border)]">
                <h2 className="m-0 mb-3 flex items-center gap-2 text-[14.5px] font-black text-[var(--label)]">
                  <Icon name="sparkles" style={{ fontSize: 15, color: accent }} />
                  <span>ویژگی‌های این چالش</span>
                </h2>
                <ul className="m-0 list-none space-y-2 p-0">
                  {highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[12px] font-medium leading-relaxed text-[var(--label-2)]">
                      <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        <Icon name="check" style={{ fontSize: 10 }} />
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <h2 className="m-0 mb-3 flex items-center gap-2 text-[14.5px] font-black text-[var(--label)]">
              <Icon name="gift" style={{ fontSize: 15, color: accent }} />
              <span>با شرکت در این چالش چه چیزی دریافت می‌کنی؟</span>
            </h2>
            <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
              {includedItems(durationDays).map(item => (
                <div key={item.icon} className="flex items-start gap-2.5 rounded-[16px] bg-[var(--surface-sunken)] p-3">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px]"
                    style={{ backgroundColor: `${accent}18`, color: accent }}
                  >
                    <Icon name={item.icon} style={{ fontSize: 14 }} />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[12px] font-black text-[var(--label)]">{item.title}</span>
                    <span className="mt-0.5 block text-[11px] font-medium leading-relaxed text-[var(--label-3)]">{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* How Starting Works */}
          <section className={CARD_SHELL}>
            <h2 className="m-0 mb-3.5 flex items-center gap-2 text-[14.5px] font-black text-[var(--label)]">
              <Icon name="bolt" style={{ fontSize: 15, color: accent }} />
              <span>چطور شروع می‌کنی؟</span>
            </h2>
            <div className="relative grid grid-cols-3 gap-2">
              <div className="pointer-events-none absolute inset-x-8 top-[18px] h-px border-t border-dashed border-[var(--border)]" />
              {stepsFor(durationDays).map((s, i) => (
                <div key={s.title} className="relative flex flex-col items-center gap-1.5 text-center">
                  <span
                    className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[var(--label)] text-[var(--surface)]"
                  >
                    <Icon name={s.icon} style={{ fontSize: 14 }} />
                    <span
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-black text-stone-950"
                      style={{ backgroundColor: accent }}
                    >
                      {fa(i + 1)}
                    </span>
                  </span>
                  <span className="text-[11px] font-black leading-tight text-[var(--label)]">{s.title}</span>
                  <span className="text-[10px] font-medium leading-snug text-[var(--label-3)]">{s.desc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Downloadable Attachments & Documents (respecting isPreview lock on paid packages) */}
          {attachments.length > 0 && (
            <section className={CARD_SHELL}>
              <CardHeader
                title="فایل‌های چالش"
                icon="fileText"
                tone="amber"
                showOpen={false}
                actions={
                  <span className="rounded-full bg-[var(--surface-sunken)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                    {fa(attachments.length)} فایل
                  </span>
                }
              />

              <ul className="m-0 list-none space-y-2 p-0">
                {attachments.map((att, i) => {
                  const locked = price > 0 && !att.isPreview && !previewMode
                  return (
                    <li
                      key={att.id || i}
                      className="flex items-center justify-between gap-3 rounded-[16px] bg-[var(--surface-sunken)] p-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-[var(--surface)]"
                          style={{ color: locked ? 'var(--label-3)' : accent }}
                        >
                          <Icon name={locked ? 'lock' : 'fileText'} style={{ fontSize: 15 }} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-[12px] font-black text-[var(--label)]">{att.title}</span>
                            <span className="shrink-0 rounded-md bg-[var(--surface)] px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-[var(--label-3)]">
                              {att.type || 'فایل'}
                            </span>
                            {price > 0 && att.isPreview && (
                              <span className="shrink-0 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700 dark:text-emerald-300">
                                پیش‌نمایش رایگان
                              </span>
                            )}
                          </div>
                          {att.description && (
                            <p className="m-0 mt-0.5 line-clamp-1 text-[10.5px] font-medium text-[var(--label-3)]">
                              {att.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {locked ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-[10px] bg-[var(--surface)] px-2.5 py-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
                          <Icon name="lock" style={{ fontSize: 11 }} />
                          <span>پس از ثبت‌نام</span>
                        </span>
                      ) : (
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="flex shrink-0 items-center gap-1 rounded-[10px] bg-[var(--label)] px-3 py-1.5 text-[11px] font-black text-[var(--surface)] transition-opacity hover:opacity-90"
                        >
                          <Icon name="download" style={{ fontSize: 12 }} />
                          <span>دانلود</span>
                        </a>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 px-1">
              {tags.map(t => (
                <span
                  key={t}
                  className="whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-bold text-[var(--label-2)]"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}

          {/* Social Proof */}
          {participants > 0 && (
            <section className="flex items-center gap-3 rounded-[20px] border border-emerald-500/20 bg-emerald-500/8 p-3.5">
              <div className="flex shrink-0 items-center">
                {AVATAR_HUES.map((hue, i) => (
                  <span
                    key={hue}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--surface)] text-white"
                    style={{ backgroundColor: hue, marginInlineStart: i ? -10 : 0 }}
                  >
                    <Icon name="person" style={{ fontSize: 12 }} />
                  </span>
                ))}
              </div>
              <p className="m-0 text-[12px] font-bold leading-relaxed text-[var(--label)]">
                {fa(participants.toLocaleString('fa-IR'))} نفر تاکنون در این چالش شرکت کرده‌اند
                <span className="mt-0.5 block text-[11px] font-medium text-[var(--label-3)]">
                  تو هم می‌توانی نفر بعدی باشی.
                </span>
              </p>
            </section>
          )}

          {/* FAQ */}
          <Faq items={faqItems} accent={accent} />

          {/* Official challenges credit the Biopod team */}
          {!isCoachChallenge && <OfficialCard accent={accent} />}
        </div>
      </div>

      {/* Decisive Ever Health Bottom CTA Dock */}
      <footer
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pt-6"
        style={{
          paddingBottom: 'calc(14px + var(--sab))',
          backgroundImage:
            'linear-gradient(to top, var(--bg) 82%, color-mix(in srgb, var(--bg) 88%, transparent) 92%, transparent)',
        }}
      >
        <div className="pointer-events-auto mx-auto max-w-md">
          <motion.button
            type="button"
            onClick={() => onJoin?.()}
            whileTap={{ scale: 0.985 }}
            className="flex h-[54px] w-full cursor-pointer items-center justify-center rounded-[16px] bg-black text-[14.5px] font-black text-white transition-opacity hover:opacity-90"
          >
            شرکت در چالش
          </motion.button>
        </div>
      </footer>
    </motion.div>
  )
}
