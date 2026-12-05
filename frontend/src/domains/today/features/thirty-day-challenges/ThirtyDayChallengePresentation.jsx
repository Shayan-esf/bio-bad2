import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { canAccessCoachPortal } from '@domains/coaching/lib/trainer/trainer.js'
import ChallengeProgramPreview from './ChallengeProgramPreview.jsx'

const fa = toPersianDigits
const SAVED_STORAGE_KEY = 'biopod_saved_challenges_v1'

const includedItems = durationDays => [
  { icon: 'calendar', title: 'برنامه روزبه‌روز', desc: `تقویم ${fa(durationDays)} روزه با تمرین مشخص برای هر روز` },
  { icon: 'gauge', title: 'شدت قابل تنظیم', desc: 'سبک تا سنگین؛ حرکات هر روز قابل جابه‌جایی' },
  { icon: 'flame', title: 'گرم‌کردن و سردکردن', desc: 'قابل فعال یا غیرفعال کردن در هر جلسه' },
  { icon: 'shield', title: 'روزهای ریکاوری', desc: 'استراحت فعال با کشش و ریکاوری هدفمند' },
]

const WEEKS = [
  { icon: 'gauge', title: 'سازگاری', desc: 'پایه‌سازی و فرم‌گیری' },
  { icon: 'flame', title: 'افزایش فشار', desc: 'شدت بیشتر، پیشرفت محسوس' },
  { icon: 'bolt', title: 'اوج پیشرفت', desc: 'بیشترین بار تمرینی' },
  { icon: 'trophy', title: 'تثبیت و تحول', desc: 'نتیجه‌ای که می‌ماند' },
]

const OUTCOMES = {
  fat_loss: {
    icon: 'flame',
    title: 'چربی‌سوزی عمیق و کات عضلانی',
    desc: 'کاهش چربی زیرپوستی و نمایان شدن خطوط عضلانی، با متابولیسمی که تا ساعت‌ها پس از تمرین فعال می‌ماند',
    chips: ['چربی کمتر', 'خطوط عضلانی', 'متابولیسم فعال'],
  },
  core: {
    icon: 'target',
    title: 'میان‌تنه سفت و فرم‌گرفته',
    desc: 'تقویت عضلات عمقی شکم و پهلو؛ دیواره میان‌تنه‌ای سفت، خوش‌فرم و مقاوم',
    chips: ['شکم سفت', 'پهلوی فرم‌گرفته', 'کمر مقاوم'],
  },
  hypertrophy: {
    icon: 'dumbbell',
    title: 'حجم و قدرت محسوس',
    desc: 'رشد فیبرهای عضلانی با اضافه بار پیش‌رونده؛ سایز و قدرتی که در آینه دیده می‌شود',
    chips: ['سایز بیشتر', 'قدرت بالاتر', 'فرم عضلانی'],
  },
  lower_body: {
    icon: 'bolt',
    title: 'پایین‌تنه فرم‌گرفته و لیفت‌شده',
    desc: 'سرینی، چهارسر و همسترینگ فعال و خوش‌فرم با ترکیب حرکات ترکیبی و ایزوله',
    chips: ['سرینی فعال', 'پای خوش‌فرم', 'تعادل بهتر'],
  },
  calisthenics: {
    icon: 'shield',
    title: 'تسلط کامل بر وزن بدن',
    desc: 'شنا، بارفیکس و دیپ با قدرت نسبی بالاتر، تعادل بهتر و کنترل حرکتی بیشتر',
    chips: ['قدرت نسبی', 'کنترل حرکت', 'تعادل'],
  },
}

const fallbackOutcome = durationDays => ({
  icon: 'trophy',
  title: `یک تحول واقعی در ${fa(durationDays)} روز`,
  desc: 'پایبندی به برنامه‌ای ساختاریافته و دیدن پیشرفت قدم‌به‌قدم، تا روز آخر',
  chips: ['پایبندی', 'پیشرفت محسوس', 'انرژی بیشتر'],
})

const stepsFor = durationDays => [
  { icon: 'plus', title: 'همین حالا شرکت کن', desc: 'برنامه از روز ۱ برایت باز می‌شود' },
  { icon: 'flame', title: 'هر روز تمرین کن', desc: 'جلسه‌های کوتاه و مشخص، بدون سردرگمی' },
  { icon: 'trophy', title: `روز ${fa(durationDays)} نتیجه را ببین`, desc: 'پیشرفتت را در آینه و آمار ببین' },
]

const QUICK_NAV = [
  { id: 'challenge-section-overview', label: 'نمای کلی' },
  { id: 'challenge-section-program', label: 'برنامه تمرین' },
  { id: 'challenge-section-journey', label: 'مسیر پیشرفت' },
  { id: 'challenge-section-coach', label: 'مربی و فایل‌ها' },
  { id: 'challenge-section-faq', label: 'سوالات' },
]

const AVATAR_HUES = ['#f59e0b', '#10b981', '#0ea5e9', '#a855f7']

const CARD_SHELL =
  'relative overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]'

function readSavedIds() {
  try {
    const raw = window.localStorage?.getItem(SAVED_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function toggleSavedId(id) {
  const current = readSavedIds()
  const exists = current.includes(id)
  const next = exists ? current.filter(item => item !== id) : [...current, id]
  try {
    window.localStorage?.setItem(SAVED_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage quota / private mode
  }
  return !exists
}

function SegmentedIntensityPills({ percent, accent, count = 16 }) {
  const activeCount = Math.round((Math.min(100, Math.max(0, percent)) / 100) * count)
  return (
    <div className="flex flex-1 items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: count }, (_, idx) => (
        <span
          key={idx}
          className="h-2 flex-1 rounded-full transition-colors"
          style={{
            backgroundColor: idx < activeCount ? accent : 'var(--surface-3)',
            opacity: idx < activeCount ? 0.55 + (idx / count) * 0.45 : 0.75,
          }}
        />
      ))}
    </div>
  )
}

function WeeklyRhythmStrip({ challenge, accent }) {
  const daysPerWeek = Math.min(7, Math.max(1, Number(challenge.daysPerWeek) || 4))
  const customDays = Array.isArray(challenge.program?.days) ? challenge.program.days : []

  const slots = useMemo(() => {
    if (customDays.length > 0) {
      return Array.from({ length: 7 }, (_, idx) => {
        const template = customDays[idx % customDays.length]
        return { day: idx + 1, rest: Boolean(template?.rest) }
      })
    }
    // Distribute active days evenly across 7 days with day 7 always recovery when daysPerWeek < 7
    const restIndices = new Set()
    const restCount = 7 - daysPerWeek
    if (restCount >= 1) restIndices.add(6)
    if (restCount >= 2) restIndices.add(3)
    if (restCount >= 3) restIndices.add(1)
    if (restCount >= 4) restIndices.add(5)
    if (restCount >= 5) restIndices.add(2)
    if (restCount >= 6) restIndices.add(4)
    return Array.from({ length: 7 }, (_, idx) => ({
      day: idx + 1,
      rest: restIndices.has(idx),
    }))
  }, [customDays, daysPerWeek])

  const activeDays = slots.filter(s => !s.rest).length
  const restDays = 7 - activeDays

  return (
    <div className="mt-3.5 border-t border-[var(--border)] pt-3.5">
      <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-bold text-[var(--label-2)]">ریتم هفتگی تمرین و ریکاوری</span>
        <span className="font-bold text-[var(--label-3)]">
          {fa(activeDays)} روز تمرین · {fa(restDays)} روز بازیابی
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {slots.map(slot => (
          <div
            key={slot.day}
            className="flex flex-col items-center gap-1 rounded-[12px] py-2 text-center"
            style={{
              backgroundColor: slot.rest ? 'var(--surface-sunken)' : `${accent}16`,
            }}
          >
            <span className="text-[10px] font-bold text-[var(--label-3)]">
              ر{fa(slot.day)}
            </span>
            <span
              className="h-1.5 w-4 rounded-full"
              style={{
                backgroundColor: slot.rest ? 'var(--border)' : accent,
              }}
            />
            <span
              className="text-[9px] font-black leading-none"
              style={{ color: slot.rest ? 'var(--label-3)' : accent }}
            >
              {slot.rest ? 'استراحت' : 'تمرین'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function JourneyMap({ accent, durationDays }) {
  const loads = [35, 60, 90, 70]
  const phases = WEEKS.map((w, i) => ({
    ...w,
    load: loads[i],
    start: Math.round((i * durationDays) / WEEKS.length) + 1,
    end: Math.round(((i + 1) * durationDays) / WEEKS.length),
  }))

  return (
    <section id="challenge-section-journey" className={CARD_SHELL}>
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: accent }}
      />
      <div className="relative mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]"
            style={{ backgroundColor: `${accent}18`, color: accent }}
          >
            <Icon name="repeat" style={{ fontSize: 17 }} />
          </span>
          <div>
            <h2 className="m-0 text-[15px] font-black leading-snug text-[var(--label)]">
              مسیر {fa(durationDays)} روزه تو
            </h2>
            <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
              افزایش پله‌ای فشار در ۴ فاز ساختاریافته
            </p>
          </div>
        </div>
        <span
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold"
          style={{ backgroundColor: `${accent}18`, color: accent }}
        >
          مرحله به مرحله
        </span>
      </div>

      <ol className="relative m-0 list-none space-y-2.5 p-0">
        {phases.map((w, i) => (
          <li
            key={w.title}
            className="flex items-start gap-3 rounded-[16px] bg-[var(--surface-sunken)] p-3"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]"
              style={
                i === 0
                  ? { backgroundColor: accent, color: '#0a090a' }
                  : { backgroundColor: 'var(--surface)', color: accent }
              }
            >
              <Icon name={w.icon} style={{ fontSize: 15 }} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-black text-[var(--label)]">{w.title}</span>
                <span className="whitespace-nowrap rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                  روز {fa(w.start)} تا {fa(w.end)}
                </span>
              </div>
              <span className="mt-0.5 block text-[11px] font-medium text-[var(--label-3)]">
                مرحله {fa(i + 1)} · {w.desc}
              </span>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">شدت</span>
                <SegmentedIntensityPills percent={w.load} accent={accent} />
                <span className="shrink-0 text-[10.5px] font-black" style={{ color: accent }}>
                  {fa(w.load)}٪
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-3 flex items-start gap-2 rounded-[16px] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-[var(--label-2)]">
        <span className="mt-0.5 shrink-0 text-[13px] leading-none" style={{ color: accent }} aria-hidden="true">✦</span>
        <span>
          هر مرحله یک پله جلوتر؛ شدت تمرین‌ها به‌تدریج بالا می‌رود تا بدنت بدون آسیب فرصت سازگاری و رشد داشته باشد.
        </span>
      </div>
    </section>
  )
}

function Faq({ items, accent }) {
  const [open, setOpen] = useState(0)
  return (
    <section id="challenge-section-faq" className={CARD_SHELL}>
      <div className="mb-3 flex items-center gap-2.5">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]"
          style={{ backgroundColor: `${accent}18`, color: accent }}
        >
          <Icon name="info" style={{ fontSize: 17 }} />
        </span>
        <div>
          <h2 className="m-0 text-[15px] font-black leading-snug text-[var(--label)]">
            قبل از شروع، خوب است بدانی
          </h2>
          <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
            پاسخ کوتاه به پرسش‌های پرتکرار شرکت‌کنندگان
          </p>
        </div>
      </div>

      <div className="divide-y divide-[var(--border)]">
        {items.map((item, i) => {
          const isOpen = open === i
          return (
            <div key={`${item.q}_${i}`} className="py-1 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] px-2 py-2.5 text-right transition-colors hover:bg-[var(--surface-sunken)]"
              >
                <span className="text-[12.5px] font-bold leading-snug text-[var(--label)]">{item.q}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 90 : 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-sunken)] text-[var(--label-2)]"
                >
                  <Icon name="chevronLeft" style={{ fontSize: 12 }} />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="m-0 px-2 pb-3 pt-0.5 text-[12px] font-medium leading-relaxed text-[var(--label-2)]">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function CoachProfileCard({ challenge, accent, onNavigate }) {
  const coachId = challenge.coachId || ''
  const [coach, setCoach] = useState(null)
  const [photoBroken, setPhotoBroken] = useState(false)

  useEffect(() => {
    let alive = true
    setCoach(null)
    setPhotoBroken(false)
    if (!coachId) return undefined
    api(`/api/coaches/${encodeURIComponent(coachId)}`)
      .then(res => { if (alive) setCoach(res?.coach || null) })
      .catch(() => {})
    return () => { alive = false }
  }, [coachId])

  const name = coach?.name || challenge.coachName || 'مربی این چالش'
  const photo = coach?.photoUrl || challenge.coachPhoto || ''
  const specialty = String(coach?.specialty || '').trim()
  const bio = String(coach?.bio || '').trim()
  const coachNote = String(challenge.coachNote || '').trim()
  const years = Number(coach?.experienceYears) || 0
  const trainees = Number(coach?.activeTrainees) || 0
  const verified = coach?.status === 'verified'

  return (
    <section id="challenge-section-coach" className={CARD_SHELL}>
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: accent }}
      />
      <div className="relative flex items-start gap-3">
        <span className="relative shrink-0">
          {photo && !photoBroken ? (
            <img
              src={photo}
              alt={name}
              loading="lazy"
              onError={() => setPhotoBroken(true)}
              className="h-14 w-14 rounded-[18px] border border-[var(--border)] object-cover"
            />
          ) : (
            <span
              className="flex h-14 w-14 items-center justify-center rounded-[18px] text-lg font-black text-white"
              style={{ backgroundColor: accent }}
            >
              {name.charAt(0)}
            </span>
          )}
          {verified && (
            <span
              className="absolute -bottom-1 -end-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-600 text-white ring-2 ring-[var(--surface)]"
              title="مربی تاییدشده"
            >
              <Icon name="verified" style={{ fontSize: 11 }} />
            </span>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h2 className="m-0 truncate text-[15px] font-black text-[var(--label)]">{name}</h2>
            {verified && <Icon name="verified" className="shrink-0 text-emerald-600" style={{ fontSize: 14 }} />}
          </div>
          <span className="mt-0.5 block truncate text-[11.5px] font-medium text-[var(--label-3)]">
            {specialty || 'طراح و مربی این چالش'}
          </span>
          {(years > 0 || trainees > 0) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {years > 0 && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-sunken)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                  <Icon name="medal" style={{ fontSize: 11 }} />
                  <span>{fa(years)} سال سابقه</span>
                </span>
              )}
              {trainees > 0 && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-sunken)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                  <Icon name="users" style={{ fontSize: 11 }} />
                  <span>{fa(trainees)} شاگرد فعال</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {bio && (
        <p className="relative m-0 mt-3 line-clamp-3 text-[12px] font-medium leading-relaxed text-[var(--label-2)]">
          {bio}
        </p>
      )}

      {coachNote && (
        <div className="relative mt-3 flex items-start gap-2 rounded-[16px] bg-[var(--surface-sunken)] p-3">
          <span className="mt-0.5 shrink-0 text-[13px] leading-none" style={{ color: accent }} aria-hidden="true">✦</span>
          <div className="min-w-0">
            <span className="block text-[11px] font-black text-[var(--label)]">پیام مربی برای شرکت‌کنندگان</span>
            <p className="m-0 mt-0.5 text-[11.5px] font-medium leading-relaxed text-[var(--label-2)]">
              {coachNote}
            </p>
          </div>
        </div>
      )}

      {coachId && (
        <div className="relative mt-3.5 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          <button
            type="button"
            onClick={() => onNavigate(`/coaches/${coachId}`)}
            className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] bg-[var(--label)] text-[12px] font-black text-[var(--surface)] transition-opacity hover:opacity-90 active:scale-[0.98]"
          >
            <Icon name="person" style={{ fontSize: 14 }} />
            <span>مشاهده پروفایل</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate(`/coaches/${coachId}/challenges`)}
            className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] border border-[var(--border)] bg-[var(--surface-sunken)] text-[12px] font-black text-[var(--label)] transition-colors hover:border-[var(--label-3)] active:scale-[0.98]"
          >
            <Icon name="trophy" style={{ fontSize: 14 }} />
            <span>چالش‌های دیگر این مربی</span>
          </button>
        </div>
      )}
    </section>
  )
}

function OfficialCard({ accent }) {
  return (
    <section id="challenge-section-coach" className={CARD_SHELL}>
      <div className="flex items-center gap-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px]"
          style={{ backgroundColor: `${accent}18`, color: accent }}
        >
          <Icon name="trophy" style={{ fontSize: 20 }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[14px] font-black text-[var(--label)]">تیم تخصصی بیوپاد</span>
            <Icon name="badgeCheck" style={{ fontSize: 15 }} className="shrink-0 text-emerald-600" />
          </div>
          <span className="mt-0.5 block text-[11.5px] font-medium text-[var(--label-3)]">
            چالش رسمی مجموعه · طراحی و پشتیبانی توسط تیم علمی بیوپاد
          </span>
        </div>
      </div>
    </section>
  )
}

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
  const [muted, setMuted] = useState(true)
  const [scroll, setScroll] = useState({ y: 0, p: 0 })
  const [saved, setSaved] = useState(() => (challenge?.id ? readSavedIds().includes(challenge.id) : false))
  const [shareFeedback, setShareFeedback] = useState('')

  useEffect(() => {
    setVideoFailed(false)
    setGifFailed(false)
    if (challenge?.id) setSaved(readSavedIds().includes(challenge.id))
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
  const price = Number(challenge.price) || 0
  const participants = Number(challenge.participantsCount) || 0
  const durationDays = challenge.durationDays || 30
  const daysPerWeek = Number(challenge.daysPerWeek) || 4
  const sessionMinutes = Number(challenge.sessionMinutes) || 30
  const totalSessions = Math.max(1, Math.round((durationDays / 7) * daysPerWeek))
  const totalHours = Math.max(1, Math.round((totalSessions * sessionMinutes) / 60))
  const highlights = Array.isArray(challenge.highlights) ? challenge.highlights.filter(Boolean) : []
  const targetAudience = Array.isArray(challenge.targetAudience) ? challenge.targetAudience.filter(Boolean) : []
  const tags = Array.isArray(challenge.tags) ? challenge.tags.filter(Boolean) : []
  const attachments = Array.isArray(challenge.attachments) ? challenge.attachments.filter(a => a?.title || a?.url) : []
  const nutritionNote = String(challenge.nutritionNote || '').trim()
  const baseOutcome = OUTCOMES[challenge.category] || fallbackOutcome(durationDays)
  const outcome = challenge.expectedOutcome
    ? { ...baseOutcome, desc: challenge.expectedOutcome }
    : baseOutcome
  const isCoachChallenge = Boolean(challenge.coachName || challenge.coachId)
  const sticky = scroll.y > 250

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

  const toggleSound = () => {
    const next = !muted
    setMuted(next)
    if (videoRef.current) videoRef.current.muted = next
  }

  const handleToggleSave = () => {
    if (!challenge.id) return
    setSaved(toggleSavedId(challenge.id))
  }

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
        setShareFeedback('کپی شد')
        setTimeout(() => setShareFeedback(''), 2000)
      }
    } catch {
      // user cancelled share sheet
    }
  }

  const jumpToSection = id => {
    const root = scrollContainerRef.current
    if (!root) return
    const target = root.querySelector(`#${id}`)
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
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

      {/* Compact sticky header once the hero scrolls away */}
      <AnimatePresence>
        {sticky && (
          <motion.div
            initial={{ y: -56, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -56, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-xl"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            <div className="mx-auto flex h-14 max-w-md items-center gap-2.5 px-3">
              <button
                type="button"
                onClick={close}
                aria-label="بازگشت"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
              >
                <Icon name="chevronRight" style={{ fontSize: 14 }} />
              </button>
              {!showVideo && (
                <img
                  src={publicMediaUrl(showGif ? gifSrc : challenge.image)}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-[12px] object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-black text-[var(--label)]">
                  {challenge.title}
                </span>
                <span className="block truncate text-[10px] font-bold text-[var(--label-3)]">
                  {price > 0 ? `${fa(price.toLocaleString('fa-IR'))} تومان` : 'رایگان'} · {fa(durationDays)} روز
                </span>
              </div>
              <button
                type="button"
                onClick={() => onJoin?.()}
                className="flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[12px] bg-[var(--label)] px-3.5 text-[11.5px] font-black text-[var(--surface)] transition-transform active:scale-[0.98]"
              >
                <span>شرکت در چالش</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
              muted={muted}
              loop
              playsInline
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : showGif ? (
            <img
              src={publicMediaUrl(gifSrc)}
              alt={challenge.title}
              onError={() => setGifFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={publicMediaUrl(challenge.image)}
              alt={challenge.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          {/* High-contrast editorial scrim */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25" />

          {/* Top floating controls */}
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-3.5 pt-[max(14px,env(safe-area-inset-top))]">
            <button
              type="button"
              onClick={close}
              aria-label="بازگشت"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65"
            >
              <Icon name="chevronRight" style={{ fontSize: 15 }} />
            </button>

            <div className="flex items-center gap-1.5">
              {showVideo && (
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={muted ? 'پخش صدای ویدیو' : 'قطع صدای ویدیو'}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65"
                >
                  <Icon name={muted ? 'volumeX' : 'volume2'} style={{ fontSize: 15 }} />
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleSave}
                aria-label={saved ? 'حذف از ذخیره‌شده‌ها' : 'ذخیره چالش'}
                aria-pressed={saved}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65"
              >
                <Icon
                  name={saved ? 'bookmarkFill' : 'bookmark'}
                  style={{ fontSize: 15, color: saved ? accent : undefined }}
                />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="اشتراک‌گذاری چالش"
                className="flex h-10 cursor-pointer items-center justify-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 text-white backdrop-blur-md transition-colors hover:bg-black/65"
              >
                <Icon name="share" style={{ fontSize: 14 }} />
                {shareFeedback && <span className="text-[10px] font-bold">{shareFeedback}</span>}
              </button>

              <span className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-black/45 px-3 text-[11px] font-black text-white backdrop-blur-md">
                <Icon name="trophy" style={{ fontSize: 13, color: accent }} />
                <span>چالش {fa(durationDays)} روزه</span>
              </span>
            </div>
          </div>

          {/* Hero Bottom Title Lockup */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-4 pb-5">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10.5px] font-black text-stone-950"
                style={{ backgroundColor: accent }}
              >
                {challenge.categoryLabel || challenge.category}
              </span>
              {challenge.badge && (
                <span className="inline-flex items-center whitespace-nowrap rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[10.5px] font-bold text-white backdrop-blur-md">
                  {challenge.badge}
                </span>
              )}
              {showGif && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/20 bg-black/40 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
                  <Icon name="video" style={{ fontSize: 11 }} />
                  <span>پیش‌نمایش متحرک</span>
                </span>
              )}
            </div>
            <h1
              id={titleId}
              className="m-0 text-[21px] font-black leading-[1.3] text-white sm:text-[23px]"
            >
              {challenge.title}
            </h1>
          </div>
        </div>

        {/* Main Content Stack */}
        <div className="space-y-4 px-4 pt-4">
          {/* Quick-jump section nav */}
          <nav
            aria-label="بخش‌های صفحه چالش"
            className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {QUICK_NAV.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToSection(item.id)}
                className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:border-[var(--label-3)] hover:text-[var(--label)]"
              >
                {item.label}
              </button>
            ))}
          </nav>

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

          {/* Overview & Biometric Commitment Card */}
          <section id="challenge-section-overview" className={CARD_SHELL}>
            <div
              className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full opacity-20 blur-3xl"
              style={{ backgroundColor: accent }}
            />

            {challenge.subtitle && (
              <p className="relative m-0 mb-4 text-[13px] font-medium leading-[1.65] text-[var(--label-2)]">
                {challenge.subtitle}
              </p>
            )}

            {/* Hero Metric Lockups */}
            <div className="relative grid grid-cols-2 gap-2.5">
              <div className="rounded-[16px] bg-[var(--surface-sunken)] p-3">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-3)]">
                  <span>مدت چالش</span>
                  <Icon name="calendar" style={{ fontSize: 13, color: accent }} />
                </div>
                <div className="mt-1.5 flex items-baseline gap-1">
                  <span className="text-[22px] font-black leading-none text-[var(--label)]">
                    {fa(durationDays)} روز
                  </span>
                </div>
                <span className="mt-1 block text-[10.5px] font-medium text-[var(--label-3)]">
                  مجموعاً {fa(totalSessions)} جلسه · ~{fa(totalHours)} ساعت
                </span>
              </div>

              <div className="rounded-[16px] bg-[var(--surface-sunken)] p-3">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-3)]">
                  <span>هر جلسه</span>
                  <Icon name="clock" style={{ fontSize: 13, color: accent }} />
                </div>
                <div className="mt-1.5 flex items-baseline gap-1">
                  <span className="text-[22px] font-black leading-none text-[var(--label)]">
                    ~{fa(sessionMinutes)} دقیقه
                  </span>
                </div>
                <span className="mt-1 block text-[10.5px] font-medium text-[var(--label-3)]">
                  {fa(daysPerWeek)} جلسه در هفته
                </span>
              </div>
            </div>

            {/* Level & Equipment inline metadata */}
            <div className="relative mt-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-sunken)] px-3 py-1 text-[11px] font-bold text-[var(--label-2)]">
                <Icon name="gauge" style={{ fontSize: 12, color: accent }} />
                <span>سطح: {challenge.level || 'همه سطوح'}</span>
              </span>
              {challenge.equipment && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-sunken)] px-3 py-1 text-[11px] font-bold text-[var(--label-2)]">
                  <Icon name="dumbbell" style={{ fontSize: 12, color: accent }} />
                  <span>{challenge.equipment}</span>
                </span>
              )}
            </div>

            {/* 7-day weekly rhythm visualizer */}
            <WeeklyRhythmStrip challenge={challenge} accent={accent} />

            {/* Nutrition & Recovery Insight Subcard */}
            {nutritionNote && (
              <div className="relative mt-3.5 flex items-start gap-2 rounded-[16px] bg-[var(--surface-sunken)] p-3">
                <span className="mt-0.5 shrink-0 text-[13px] leading-none" style={{ color: accent }} aria-hidden="true">✦</span>
                <div className="min-w-0">
                  <span className="block text-[11.5px] font-black text-[var(--label)]">راهنمای تغذیه و ریکاوری</span>
                  <p className="m-0 mt-0.5 text-[11.5px] font-medium leading-relaxed text-[var(--label-2)]">
                    {nutritionNote}
                  </p>
                </div>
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
          <JourneyMap accent={accent} durationDays={durationDays} />

          {/* Expected Day-30 Outcome */}
          <section className={CARD_SHELL}>
            <div
              className="pointer-events-none absolute -top-12 -left-12 h-32 w-32 rounded-full opacity-20 blur-3xl"
              style={{ backgroundColor: accent }}
            />
            <div className="relative flex items-start gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px]"
                style={{ backgroundColor: `${accent}1f`, color: accent }}
              >
                <Icon name={outcome.icon} style={{ fontSize: 20 }} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-black"
                    style={{ backgroundColor: `${accent}18`, color: accent }}
                  >
                    چشم‌انداز روز {fa(durationDays)}
                  </span>
                </div>
                <h2 className="m-0 mt-1.5 text-[15px] font-black leading-snug text-[var(--label)]">
                  {outcome.title}
                </h2>
                <p className="m-0 mt-1 text-[12px] font-medium leading-relaxed text-[var(--label-2)]">
                  {outcome.desc}
                </p>
              </div>
            </div>
            <div className="relative mt-3 flex flex-wrap gap-1.5">
              {outcome.chips.map(c => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-sunken)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--label-2)]"
                >
                  <Icon name="check" style={{ fontSize: 10, color: accent }} />
                  <span>{c}</span>
                </span>
              ))}
            </div>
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
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]"
                    style={{ backgroundColor: `${accent}18`, color: accent }}
                  >
                    <Icon name="fileText" style={{ fontSize: 16 }} />
                  </span>
                  <div>
                    <h2 className="m-0 text-[14.5px] font-black text-[var(--label)]">
                      فایل‌ها و مستندات دوره چالش
                    </h2>
                    <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
                      جزوه‌ها و فایل‌های تکمیلی همراه این برنامه
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[var(--surface-sunken)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                  {fa(attachments.length)} فایل
                </span>
              </div>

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
        <div className="pointer-events-auto mx-auto max-w-md rounded-[22px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_94%,transparent)] p-3 shadow-[0_-8px_28px_-6px_rgba(0,0,0,0.08)] backdrop-blur-xl">
          <div className="mb-2.5 flex items-center justify-between px-1 text-[11.5px] font-bold">
            <span className="text-[var(--label-2)]">شروع فوری برنامه روزبه‌روز</span>
            <span
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                price > 0
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  : 'bg-[var(--surface-sunken)] text-[var(--label)]'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${price > 0 ? 'bg-emerald-500' : 'bg-[var(--label-3)]'}`} />
              {price > 0 ? `${fa(price.toLocaleString('fa-IR'))} تومان` : 'رایگان'}
            </span>
          </div>

          <motion.button
            type="button"
            onClick={() => onJoin?.()}
            whileTap={{ scale: 0.985 }}
            className="flex h-[54px] w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[16px] bg-[var(--label)] text-[var(--surface)] transition-opacity hover:opacity-95"
          >
            <span className="flex items-center gap-2 text-[14.5px] font-black">
              <Icon name="flame" style={{ fontSize: 16, color: accent }} />
              <span>شرکت در چالش</span>
            </span>
            <span className="text-[10.5px] font-bold opacity-75">
              {fa(totalSessions)} جلسه تمرین • شروع از روز {fa(1)}
            </span>
          </motion.button>
        </div>
      </footer>
    </motion.div>
  )
}
