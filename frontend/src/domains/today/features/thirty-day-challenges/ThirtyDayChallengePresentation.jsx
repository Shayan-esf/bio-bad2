import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const includedItems = durationDays => [
  { icon: 'calendar', title: 'برنامه روزبه‌روز', desc: `تقویم ${toPersianDigits(durationDays)} روزه با تمرین مشخص برای هر روز` },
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
    icon: 'flame', title: 'چربی‌سوزی عمیق و کات عضلانی',
    desc: 'کاهش چربی زیرپوستی و نمایان شدن خطوط عضلانی، با متابولیسمی که تا ساعت‌ها پس از تمرین فعال می‌ماند',
    chips: ['چربی کمتر', 'خطوط عضلانی', 'متابولیسم فعال'],
  },
  core: {
    icon: 'target', title: 'میان‌تنه سفت و فرم‌گرفته',
    desc: 'تقویت عضلات عمقی شکم و پهلو؛ دیواره میان‌تنه‌ای سفت، خوش‌فرم و مقاوم',
    chips: ['شکم سفت', 'پهلوی فرم‌گرفته', 'کمر مقاوم'],
  },
  hypertrophy: {
    icon: 'dumbbell', title: 'حجم و قدرت محسوس',
    desc: 'رشد فیبرهای عضلانی با اضافه بار پیش‌رونده؛ سایز و قدرتی که در آینه دیده می‌شود',
    chips: ['سایز بیشتر', 'قدرت بالاتر', 'فرم عضلانی'],
  },
  lower_body: {
    icon: 'bolt', title: 'پایین‌تنه فرم‌گرفته و لیفت‌شده',
    desc: 'سرینی، چهارسر و همسترینگ فعال و خوش‌فرم با ترکیب حرکات ترکیبی و ایزوله',
    chips: ['سرینی فعال', 'پای خوش‌فرم', 'تعادل بهتر'],
  },
  calisthenics: {
    icon: 'shield', title: 'تسلط کامل بر وزن بدن',
    desc: 'شنا، بارفیکس و دیپ با قدرت نسبی بالاتر، تعادل بهتر و کنترل حرکتی بیشتر',
    chips: ['قدرت نسبی', 'کنترل حرکت', 'تعادل'],
  },
}
const fallbackOutcome = durationDays => ({
  icon: 'trophy', title: `یک تحول واقعی در ${toPersianDigits(durationDays)} روز`,
  desc: 'پایبندی به برنامه‌ای ساختاریافته و دیدن پیشرفت قدم‌به‌قدم، تا روز آخر',
  chips: ['پایبندی', 'پیشرفت محسوس', 'انرژی بیشتر'],
})

const stepsFor = durationDays => [
  { icon: 'plus', title: 'همین حالا شرکت کن', desc: 'برنامه از روز ۱ برایت باز می‌شود' },
  { icon: 'flame', title: 'هر روز تمرین کن', desc: 'جلسه‌های کوتاه و مشخص، بدون سردرگمی' },
  { icon: 'trophy', title: `روز ${toPersianDigits(durationDays)} نتیجه را ببین`, desc: 'پیشرفتت را در آینه و آمار ببین' },
]

const AVATAR_HUES = ['#f59e0b', '#10b981', '#0ea5e9', '#a855f7']
const HERO_DOTS = [
  { left: '12%', delay: 0, size: 5 },
  { left: '28%', delay: 1.4, size: 3 },
  { left: '46%', delay: 2.6, size: 4 },
  { left: '63%', delay: 0.8, size: 3 },
  { left: '78%', delay: 2.0, size: 5 },
  { left: '90%', delay: 3.4, size: 3 },
]

function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px 0px' }}
      transition={{ duration: 0.45, delay, ease: [0.32, 0.72, 0, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function StatTile({ icon, label, value, accent }) {
  return (
    <div
      className="group flex items-center gap-2.5 rounded-xl border border-black/5 dark:border-white/5 p-2.5 transition-colors hover:bg-[var(--surface-sunken)]"
      style={{ backgroundImage: `linear-gradient(150deg, ${accent}14, transparent 62%)` }}
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
        style={{ backgroundColor: `${accent}1f`, color: accent }}
      >
        <Icon name={icon} style={{ fontSize: 16 }} />
      </span>
      <div className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-black leading-snug text-[var(--label)]">{value}</span>
        <span className="mt-0.5 block text-[10px] font-bold text-[var(--label-3)]">{label}</span>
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
    <section className="overflow-hidden rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] p-4 shadow-2xs">
      <h2 className="m-0 mb-4 flex items-center justify-between gap-2 text-[12.5px] font-black text-[var(--label)]">
        <span className="flex items-center gap-1.5">
          <Icon name="repeat" style={{ fontSize: 14 }} className="text-amber-500" />
          <span>مسیر {toPersianDigits(durationDays)} روزه تو</span>
        </span>
        <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[9.5px] font-black text-stone-950" style={{ backgroundColor: accent }}>
          مرحله به مرحله
        </span>
      </h2>

      <div className="relative">
        <motion.div
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.32, 0.72, 0, 1] }}
          className="absolute bottom-6 top-5 right-[17px] w-[3px] origin-top rounded-full"
          style={{ backgroundImage: `linear-gradient(to bottom, ${accent}, ${accent}55 70%, ${accent}22)` }}
        />
        <ol className="relative m-0 list-none space-y-2.5 p-0">
          {phases.map((w, i) => (
            <motion.li
              key={w.title}
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-30px 0px' }}
              transition={{ duration: 0.4, delay: i * 0.08, ease: [0.32, 0.72, 0, 1] }}
              className="relative flex items-start gap-3"
            >
              <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center">
                {i === 0 && (
                  <motion.span
                    animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                )}
                <span
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                    i === 0 ? 'text-stone-950' : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                  style={i === 0 ? { backgroundColor: accent, borderColor: accent } : { color: accent }}
                >
                  <Icon name={w.icon} style={{ fontSize: 14 }} />
                </span>
              </span>

              <div
                className="min-w-0 flex-1 rounded-xl border border-black/5 dark:border-white/5 p-3"
                style={{ backgroundImage: `linear-gradient(150deg, ${accent}12, var(--surface-sunken) 65%)` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-black text-[var(--label)]">{w.title}</span>
                  <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-black" style={{ backgroundColor: `${accent}1a`, color: accent }}>
                    روز {toPersianDigits(w.start)} تا {toPersianDigits(w.end)}
                  </span>
                </div>
                <span className="mt-0.5 block text-[10px] font-bold text-[var(--label-3)]">
                  مرحله {toPersianDigits(i + 1)} · {w.desc}
                </span>
                <div className="mt-2 flex items-center gap-2">
                  <span className="shrink-0 text-[9px] font-black text-[var(--label-3)]">شدت</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-3)]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${w.load}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: 0.2 + i * 0.08, ease: [0.32, 0.72, 0, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundImage: `linear-gradient(to left, ${accent}, #fbbf24)` }}
                    />
                  </div>
                  <span className="shrink-0 text-[9px] font-black" style={{ color: accent }}>{toPersianDigits(w.load)}٪</span>
                </div>
              </div>
            </motion.li>
          ))}

          <motion.li
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-30px 0px' }}
            transition={{ duration: 0.4, delay: 0.35, ease: [0.32, 0.72, 0, 1] }}
            className="relative flex items-center gap-3"
          >
            <span
              className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone-950 shadow-md"
              style={{ backgroundImage: `linear-gradient(140deg, ${accent}, #f97316)` }}
            >
              <Icon name="trophy" style={{ fontSize: 15 }} />
            </span>
            <span className="text-[11px] font-black" style={{ color: accent }}>
              روز {toPersianDigits(durationDays)}؛ نتیجه‌ای که می‌ماند
            </span>
          </motion.li>
        </ol>
      </div>

      <p className="m-0 mt-3.5 flex items-center gap-1.5 rounded-xl bg-[var(--surface-sunken)] px-3 py-2 text-[10px] font-bold leading-relaxed text-[var(--label-2)]">
        <Icon name="sparkles" style={{ fontSize: 12 }} className="shrink-0 text-amber-500" />
        <span>هر مرحله یک پله جلوتر؛ شدت تمرین‌ها پله‌ای بالا می‌رود تا بدنت فرصت سازگاری و رشد داشته باشد.</span>
      </p>
    </section>
  )
}

function Faq({ items, accent }) {
  const [open, setOpen] = useState(0)
  return (
    <section className="overflow-hidden rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] shadow-2xs">
      <h2 className="m-0 flex items-center gap-1.5 p-4 pb-2 text-[12.5px] font-black text-[var(--label)]">
        <Icon name="info" style={{ fontSize: 14 }} className="text-amber-500" />
        <span>قبل از شروع، خوب است بدانی</span>
      </h2>
      <div className="px-2 pb-2">
        {items.map((item, i) => {
          const isOpen = open === i
          return (
            <div key={item.q} className="overflow-hidden rounded-xl">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2.5 text-right transition-colors hover:bg-[var(--surface-sunken)]"
              >
                <span className="text-[11.5px] font-black text-[var(--label)]">{item.q}</span>
                <motion.span animate={{ rotate: isOpen ? 90 : 0 }} transition={{ duration: 0.2 }} className="shrink-0" style={{ color: accent }}>
                  <Icon name="chevronLeft" style={{ fontSize: 12 }} />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="m-0 px-2.5 pb-3 text-[10.5px] font-medium leading-relaxed text-[var(--label-2)]">{item.a}</p>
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
  const years = Number(coach?.experienceYears) || 0
  const trainees = Number(coach?.activeTrainees) || 0
  const verified = coach?.status === 'verified'

  return (
    <section
      className="relative overflow-hidden rounded-2xl border p-4 shadow-2xs"
      style={{ borderColor: `${accent}40`, backgroundImage: `linear-gradient(150deg, ${accent}1c, var(--surface) 62%)` }}
    >
      <div className="pointer-events-none absolute -left-10 -top-10 h-28 w-28 rounded-full blur-2xl" style={{ backgroundColor: `${accent}2e` }} />
      <div className="relative flex items-start gap-3">
        <span className="relative shrink-0">
          {photo && !photoBroken ? (
            <img
              src={photo}
              alt={name}
              loading="lazy"
              onError={() => setPhotoBroken(true)}
              className="h-14 w-14 rounded-2xl border-2 object-cover shadow-md"
              style={{ borderColor: `${accent}55` }}
            />
          ) : (
            <span
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-base font-black text-white shadow-md"
              style={{ backgroundColor: accent }}
            >
              {name.charAt(0)}
            </span>
          )}
          {verified && (
            <span
              className="absolute -bottom-1 -end-1 grid h-5 w-5 place-items-center rounded-full text-white ring-2 ring-[var(--surface)]"
              style={{ backgroundColor: accent }}
            >
              <Icon name="verified" style={{ fontSize: 11 }} />
            </span>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <span className="block text-[9.5px] font-black" style={{ color: accent }}>چالش اختصاصی مربی</span>
          <div className="mt-0.5 flex items-center gap-1">
            <span className="truncate text-[14px] font-black text-[var(--label)]">{name}</span>
            {verified && <Icon name="verified" className="shrink-0" style={{ fontSize: 13, color: accent }} />}
          </div>
          <span className="mt-0.5 block truncate text-[10.5px] font-bold text-[var(--label-3)]">
            {specialty || 'طراح و مربی این چالش'}
          </span>
          {(years > 0 || trainees > 0) && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {years > 0 && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-black" style={{ backgroundColor: `${accent}14`, color: accent }}>
                  <Icon name="medal" style={{ fontSize: 10 }} />
                  <span>{toPersianDigits(years)} سال سابقه</span>
                </span>
              )}
              {trainees > 0 && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-black" style={{ backgroundColor: `${accent}14`, color: accent }}>
                  <Icon name="users" style={{ fontSize: 10 }} />
                  <span>{toPersianDigits(trainees)} شاگرد فعال</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {bio && (
        <p className="relative m-0 mt-2.5 line-clamp-2 text-[10.5px] font-medium leading-relaxed text-[var(--label-2)]">{bio}</p>
      )}

      {coachId && (
        <div className="relative mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          <button
            type="button"
            onClick={() => onNavigate(`/coaches/${coachId}`)}
            className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[11px] font-black text-stone-950 shadow-md transition-transform active:scale-[0.98]"
            style={{ backgroundImage: `linear-gradient(to left, ${accent}, ${accent}cc)` }}
          >
            <Icon name="person" style={{ fontSize: 13 }} />
            <span>مشاهده پروفایل</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate(`/coaches/${coachId}/challenges`)}
            className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[11px] font-black text-[var(--label)] transition-colors hover:border-[var(--label-4)] active:scale-[0.98]"
          >
            <Icon name="trophy" style={{ fontSize: 13 }} className="text-amber-500" />
            <span>چالش‌های دیگر این مربی</span>
          </button>
        </div>
      )}
    </section>
  )
}

function OfficialCard({ accent }) {
  return (
    <section
      className="relative overflow-hidden rounded-2xl border p-4 shadow-2xs"
      style={{ borderColor: `${accent}40`, backgroundImage: `linear-gradient(150deg, ${accent}1c, var(--surface) 62%)` }}
    >
      <div className="pointer-events-none absolute -left-10 -top-10 h-28 w-28 rounded-full blur-2xl" style={{ backgroundColor: `${accent}2e` }} />
      <div className="relative flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-stone-950 shadow-md" style={{ backgroundImage: `linear-gradient(140deg, ${accent}, #f97316)` }}>
          <Icon name="trophy" style={{ fontSize: 20 }} />
        </span>
        <div className="min-w-0 flex-1">
          <span className="block text-[9.5px] font-black" style={{ color: accent }}>چالش رسمی مجموعه</span>
          <span className="block truncate text-[13px] font-black text-[var(--label)]">تیم بیوپاد</span>
          <span className="mt-0.5 block text-[10.5px] font-bold text-[var(--label-3)]">طراحی و پشتیبانی توسط خود مجموعه بیوپاد</span>
        </div>
        <Icon name="badgeCheck" style={{ fontSize: 17 }} className="shrink-0 text-amber-500" />
      </div>
    </section>
  )
}

export default function ThirtyDayChallengePresentation({ challenge, onJoin, close }) {
  const nav = useNavigate()
  const videoRef = useRef(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const [muted, setMuted] = useState(true)
  const [scroll, setScroll] = useState({ y: 0, p: 0 })

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') close?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  if (!challenge) return null

  const accent = challenge.accentColor || '#f59e0b'
  const videoSrc = String(challenge.videoUrl || '').trim()
  const showVideo = Boolean(videoSrc) && !videoFailed
  const price = Number(challenge.price) || 0
  const participants = Number(challenge.participantsCount) || 0
  const durationDays = challenge.durationDays || 30
  const totalSessions = Math.max(1, Math.round((durationDays / 7) * (Number(challenge.daysPerWeek) || 4)))
  const highlights = Array.isArray(challenge.highlights) ? challenge.highlights.filter(Boolean) : []
  const tags = Array.isArray(challenge.tags) ? challenge.tags.filter(Boolean) : []
  const outcome = OUTCOMES[challenge.category] || fallbackOutcome(durationDays)
  const isCoachChallenge = Boolean(challenge.coachName || challenge.coachId)
  const sticky = scroll.y > 250

  const goTo = path => { close?.(); nav(path) }

  const faqItems = [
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

  const toggleSound = () => {
    const next = !muted
    setMuted(next)
    if (videoRef.current) videoRef.current.muted = next
  }

  const onScroll = e => {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    setScroll({ y: el.scrollTop, p: max > 0 ? el.scrollTop / max : 0 })
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`معرفی ${challenge.title}`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
      onScroll={onScroll}
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-[var(--bg)] text-[var(--label)] select-none [scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,var(--label-3)_45%,transparent)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[color-mix(in_srgb,var(--label-3)_45%,transparent)] [&::-webkit-scrollbar-track]:bg-transparent"
      dir="rtl"
    >
      {/* Reading progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
        <div
          className="h-full origin-right rounded-full transition-[width] duration-150"
          style={{ width: `${Math.round(scroll.p * 100)}%`, backgroundImage: `linear-gradient(to left, ${accent}, #fbbf24)` }}
        />
      </div>

      {/* Compact sticky header once the hero scrolls away */}
      <AnimatePresence>
        {sticky && (
          <motion.div
            initial={{ y: -56, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -56, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-x-0 top-0 z-40 border-b border-black/5 dark:border-white/10 bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] backdrop-blur-xl"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            <div className="mx-auto flex h-14 max-w-md items-center gap-2 px-2.5">
              <button
                type="button"
                onClick={close}
                aria-label="بازگشت"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
              >
                <Icon name="chevronRight" style={{ fontSize: 14 }} />
              </button>
              <img src={publicMediaUrl(challenge.image)} alt="" className="h-9 w-9 shrink-0 rounded-xl object-cover" />
              <span className="min-w-0 flex-1 truncate text-[12px] font-black text-[var(--label)]">{challenge.title}</span>
              <button
                type="button"
                onClick={onJoin}
                className="flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl px-3 text-[11px] font-black text-stone-950 shadow-xs transition-transform active:scale-[0.98]"
                style={{ backgroundImage: `linear-gradient(to left, ${accent}, ${accent}cc)` }}
              >
                <span>شرکت در چالش</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-md pb-40">
        {/* Hero: intro video when the challenge has one, living banner otherwise */}
        <div className="relative h-72 sm:h-80 overflow-hidden bg-black">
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
          ) : (
            <motion.img
              src={publicMediaUrl(challenge.image)}
              alt={challenge.title}
              initial={{ scale: 1.06 }}
              animate={{ scale: [1.06, 1.14, 1.06] }}
              transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-black/45 to-black/25" />
          <motion.div
            animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.15, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-14 -right-14 h-44 w-44 rounded-full blur-3xl"
            style={{ backgroundColor: accent }}
          />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-white/10 blur-3xl" />

          {/* Drifting light particles */}
          {HERO_DOTS.map((d, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ y: 0, opacity: 0 }}
              animate={{ y: [-8, -120], opacity: [0, 0.7, 0] }}
              transition={{ duration: 5.5, delay: d.delay, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute bottom-10 rounded-full"
              style={{ left: d.left, width: d.size, height: d.size, backgroundColor: i % 2 ? '#ffffff' : accent, boxShadow: `0 0 8px ${accent}` }}
            />
          ))}

          {/* Top controls */}
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-3.5 pt-[max(14px,env(safe-area-inset-top))]">
            <button
              type="button"
              onClick={close}
              aria-label="بازگشت"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75"
            >
              <Icon name="chevronRight" style={{ fontSize: 15 }} />
            </button>

            <div className="flex items-center gap-2">
              {showVideo && (
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={muted ? 'پخش صدای ویدیو' : 'قطع صدای ویدیو'}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75"
                >
                  <Icon name={muted ? 'volumeX' : 'volume2'} style={{ fontSize: 14 }} />
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[11px] font-black text-amber-300 backdrop-blur-md">
                <Icon name="trophy" style={{ fontSize: 12 }} />
                <span>چالش {toPersianDigits(durationDays)} روزه</span>
              </span>
            </div>
          </div>

          {/* Title on the hero */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-4 pb-3.5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: [0.32, 0.72, 0, 1] }}
            >
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center whitespace-nowrap rounded-full border border-white/20 px-2.5 py-0.5 text-[10.5px] font-black text-stone-950"
                  style={{ backgroundColor: `${accent}d9` }}
                >
                  {challenge.categoryLabel || challenge.category}
                </span>
                {challenge.badge && (
                  <span className="inline-flex items-center whitespace-nowrap rounded-md border border-white/15 bg-black/40 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
                    {challenge.badge}
                  </span>
                )}
              </div>
              <h1 className="m-0 text-xl font-black leading-snug text-[var(--label)] sm:text-2xl">
                {challenge.title}
              </h1>
            </motion.div>
          </div>
        </div>

        <div className="space-y-4  pt-4">
          {challenge.subtitle && (
            <Reveal>
              <p className="m-0 text-[12.5px] font-medium leading-relaxed text-[var(--label-2)]">
                {challenge.subtitle}
              </p>
            </Reveal>
          )}

          {/* Key facts */}
          <Reveal delay={0.05}>
            <div className="grid grid-cols-2 gap-2">
              <StatTile icon="calendar" label="مدت چالش" value={`${toPersianDigits(durationDays)} روز`} accent={accent} />
              <StatTile icon="repeat" label="در هفته" value={`${toPersianDigits(challenge.daysPerWeek || 0)} جلسه`} accent={accent} />
              <StatTile icon="clock" label="هر جلسه" value={`~${toPersianDigits(challenge.sessionMinutes || 0)} دقیقه`} accent={accent} />
              <StatTile icon="gauge" label="سطح" value={challenge.level || 'همه سطوح'} accent={accent} />
            </div>
          </Reveal>

          {/* Who stands behind this challenge */}
          {isCoachChallenge && (
            <Reveal delay={0.05}>
              <CoachProfileCard challenge={challenge} accent={accent} onNavigate={goTo} />
            </Reveal>
          )}

          {/* The 30-day path */}
          <Reveal delay={0.05}>
            <JourneyMap accent={accent} durationDays={durationDays} />
          </Reveal>

          {/* The day-30 outcome this challenge is built for */}
          <Reveal>
            <section
              className="relative overflow-hidden rounded-2xl border p-4 shadow-2xs"
              style={{ borderColor: `${accent}40`, backgroundImage: `linear-gradient(150deg, ${accent}26, var(--surface) 58%)` }}
            >
              <div
                className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full blur-2xl"
                style={{ backgroundColor: `${accent}33` }}
              />
              <div className="relative flex items-start gap-3">
                <motion.span
                  animate={{ rotate: [0, -6, 6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-stone-950 shadow-md"
                  style={{ backgroundImage: `linear-gradient(140deg, ${accent}, ${accent}b3)` }}
                >
                  <Icon name={outcome.icon} style={{ fontSize: 20 }} />
                </motion.span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-black" style={{ color: accent }}>چشم‌انداز روز {toPersianDigits(durationDays)}</span>
                  <h2 className="m-0 mt-0.5 text-[14px] font-black leading-snug text-[var(--label)]">{outcome.title}</h2>
                  <p className="m-0 mt-1 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">{outcome.desc}</p>
                </div>
              </div>
              <div className="relative mt-3 flex flex-wrap gap-1.5">
                {outcome.chips.map(c => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-black"
                    style={{ borderColor: `${accent}45`, backgroundColor: `${accent}14`, color: accent }}
                  >
                    <Icon name="check" style={{ fontSize: 9 }} />
                    {c}
                  </span>
                ))}
              </div>
            </section>
          </Reveal>

          {/* How starting works */}
          <Reveal>
            <section className="rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] p-4 shadow-2xs">
              <h2 className="m-0 mb-3 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
                <Icon name="bolt" style={{ fontSize: 14 }} className="text-amber-500" />
                <span>چطور شروع می‌کنی؟</span>
              </h2>
              <div className="relative grid grid-cols-3 gap-2">
                <div className="pointer-events-none absolute inset-x-8 top-[18px] h-px border-t-2 border-dashed border-[var(--border)]" />
                {stepsFor(durationDays).map((s, i) => (
                  <div key={s.title} className="relative flex flex-col items-center gap-1.5 text-center">
                    <span
                      className="relative flex h-9 w-9 items-center justify-center rounded-full text-stone-950 shadow-md"
                      style={{ backgroundImage: `linear-gradient(140deg, ${accent}, ${accent}b3)` }}
                    >
                      <Icon name={s.icon} style={{ fontSize: 14 }} />
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--surface)] text-[9px] font-black shadow-xs" style={{ color: accent }}>
                        {toPersianDigits(i + 1)}
                      </span>
                    </span>
                    <span className="text-[10.5px] font-black leading-tight text-[var(--label)]">{s.title}</span>
                    <span className="text-[9px] font-bold leading-tight text-[var(--label-3)]">{s.desc}</span>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          {/* Highlights */}
          {highlights.length > 0 && (
            <Reveal>
              <section className="rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] p-4 shadow-2xs">
                <h2 className="m-0 mb-2.5 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
                  <Icon name="sparkles" style={{ fontSize: 14 }} className="text-amber-500" />
                  <span>ویژگی‌های این چالش</span>
                </h2>
                <ul className="m-0 list-none space-y-2 p-0">
                  {highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-[var(--label-2)]">
                      <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                        <Icon name="check" style={{ fontSize: 10 }} className="text-emerald-500" />
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          )}

          {/* What joining gets you */}
          <Reveal>
            <section className="rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] p-4 shadow-2xs">
              <h2 className="m-0 mb-3 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
                <Icon name="gift" style={{ fontSize: 14 }} className="text-amber-500" />
                <span>با شرکت در این چالش چه چیزی دریافت می‌کنی؟</span>
              </h2>
              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                {includedItems(durationDays).map(item => (
                  <div key={item.icon} className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-sunken)] p-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
                      <Icon name={item.icon} style={{ fontSize: 14 }} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[11.5px] font-black text-[var(--label)]">{item.title}</span>
                      <span className="mt-0.5 block text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          {/* Downloadable Attachments & Documents */}
          {Array.isArray(challenge.attachments) && challenge.attachments.length > 0 && (
            <Reveal>
              <section className="rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] p-4 shadow-2xs">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="m-0 flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
                    <Icon name="fileText" style={{ fontSize: 14 }} className="text-amber-500" />
                    <span>فایل‌ها و مستندات دوره چالش</span>
                  </h2>
                  <span className="rounded-full bg-[var(--surface-sunken)] px-2 py-0.5 text-[9.5px] font-extrabold text-[var(--label-2)]">
                    {toPersianDigits(challenge.attachments.length)} فایل
                  </span>
                </div>
                <ul className="m-0 list-none space-y-2 p-0">
                  {challenge.attachments.map((att, i) => (
                    <li
                      key={att.id || i}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] p-2.5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
                          <Icon name="fileText" size={14} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[11px] font-black text-[var(--label)]">{att.title}</span>
                            <span className="shrink-0 rounded-md bg-[var(--surface)] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[var(--label-3)]">
                              {att.type || 'فایل'}
                            </span>
                          </div>
                          {att.description && (
                            <p className="m-0 mt-0.5 line-clamp-1 text-[9.5px] font-medium text-[var(--label-3)]">
                              {att.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <a
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-black text-stone-950 shadow-2xs active:scale-[0.98]"
                        style={{ backgroundColor: accent }}
                      >
                        <Icon name="download" size={11} />
                        <span>دانلود</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          )}

          {/* Equipment & tags */}
          {(challenge.equipment || tags.length > 0) && (
            <Reveal>
              <section className="space-y-2.5">
                {challenge.equipment && (
                  <div className="flex items-center gap-2 text-[11.5px]">
                    <Icon name="dumbbell" style={{ fontSize: 14 }} className="shrink-0 text-[var(--label-3)]" />
                    <span className="font-bold text-[var(--label-2)]">تجهیزات لازم:</span>
                    <span className="font-medium text-[var(--label-3)]">{challenge.equipment}</span>
                  </div>
                )}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map(t => (
                      <span key={t} className="whitespace-nowrap rounded-full bg-[var(--surface-sunken)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--label-2)]">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            </Reveal>
          )}

          {/* Social proof */}
          {participants > 0 && (
            <Reveal>
              <section className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-3.5">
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
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--surface)] text-white"
                    style={{ backgroundColor: accent, marginInlineStart: -10 }}
                  >
                    <Icon name="flame" style={{ fontSize: 12 }} />
                  </span>
                </div>
                <p className="m-0 text-[11px] font-bold leading-relaxed text-[var(--label-2)]">
                  {toPersianDigits(participants.toLocaleString('fa-IR'))} نفر تاکنون در این چالش شرکت کرده‌اند
                  <span className="mt-0.5 block text-[10px] font-medium text-[var(--label-3)]">تو هم می‌توانی نفر بعدی باشی.</span>
                </p>
              </section>
            </Reveal>
          )}

          {/* FAQ */}
          <Reveal>
            <Faq items={faqItems} accent={accent} />
          </Reveal>

          {/* Official challenges still credit the team behind them */}
          {!isCoachChallenge && (
            <Reveal>
              <OfficialCard accent={accent} />
            </Reveal>
          )}
        </div>
      </div>

      {/* Join bar */}
      <footer
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pt-5"
        style={{
          paddingBottom: 'calc(14px + var(--sab))',
          backgroundImage:
            'linear-gradient(to top, var(--bg) 92%, color-mix(in srgb, var(--bg) 90%, transparent) 96%, transparent)',
        }}
      >
        <div className="pointer-events-auto mx-auto max-w-md">
          <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-bold">
            <span className="text-[var(--label-3)]">شروع فوری برنامه روزبه‌روز</span>
            <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10.5px] font-black ${
              price > 0
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                : 'bg-[var(--surface-sunken)] text-[var(--label-2)]'
            }`}>
              {price > 0 ? `${toPersianDigits(price.toLocaleString('fa-IR'))} تومان` : 'رایگان'}
            </span>
          </div>
          <motion.button
            type="button"
            onClick={onJoin}
            whileTap={{ scale: 0.97 }}
            className="relative flex h-14 w-full cursor-pointer flex-col items-center justify-center gap-0.5 overflow-hidden rounded-full text-stone-950 shadow-xl transition-shadow hover:shadow-2xl"
            style={{
              backgroundImage: 'linear-gradient(to left, #fbbf24, #f59e0b 45%, #f97316)',
              boxShadow: `0 10px 32px -8px ${accent}99`,
            }}
          >
            <motion.span
              aria-hidden="true"
              initial={{ x: '-160%' }}
              animate={{ x: '460%' }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2.6, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            />
            <span className="relative flex items-center gap-2 text-[14px] font-black sm:text-base">
              <Icon name="flame" style={{ fontSize: 16 }} />
              <span>شرکت در چالش</span>
            </span>
            <span className="relative text-[10px] font-bold opacity-80">
              {toPersianDigits(totalSessions)} جلسه تمرین • شروع از روز {toPersianDigits(1)}
            </span>
          </motion.button>
        </div>
      </footer>
    </motion.div>
  )
}