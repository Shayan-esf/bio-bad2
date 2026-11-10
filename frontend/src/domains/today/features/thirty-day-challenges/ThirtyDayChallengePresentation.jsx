import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const INCLUDED = [
  { icon: 'calendar', title: 'برنامه روزبه‌روز', desc: 'تقویم ۳۰ روزه با تمرین مشخص برای هر روز' },
  { icon: 'gauge', title: 'شدت قابل تنظیم', desc: 'سبک تا سنگین؛ حرکات هر روز قابل جابه‌جایی' },
  { icon: 'flame', title: 'گرم‌کردن و سردکردن', desc: 'قابل فعال یا غیرفعال کردن در هر جلسه' },
  { icon: 'shield', title: 'روزهای ریکاوری', desc: 'استراحت فعال با کشش و ریکاوری هدفمند' },
]

const WEEKS = [
  { title: 'سازگاری', desc: 'پایه‌سازی و فرم‌گیری' },
  { title: 'افزایش فشار', desc: 'شدت بیشتر، پیشرفت محسوس' },
  { title: 'اوج پیشرفت', desc: 'بیشترین بار تمرینی' },
  { title: 'تثبیت و تحول', desc: 'نتیجه‌ای که می‌ماند' },
]

const OUTCOMES = {
  fat_loss: { icon: 'flame', title: 'چربی‌سوزی عمیق و کات عضلانی', desc: 'کاهش چربی زیرپوستی و نمایان شدن خطوط عضلانی، با متابولیسمی که تا ساعت‌ها پس از تمرین فعال می‌ماند' },
  core: { icon: 'target', title: 'میان‌تنه سفت و فرم‌گرفته', desc: 'تقویت عضلات عمقی شکم و پهلو؛ دیواره میان‌تنه‌ای سفت، خوش‌فرم و مقاوم' },
  hypertrophy: { icon: 'dumbbell', title: 'حجم و قدرت محسوس', desc: 'رشد فیبرهای عضلانی با اضافه بار پیش‌رونده؛ سایز و قدرتی که در آینه دیده می‌شود' },
  lower_body: { icon: 'bolt', title: 'پایین‌تنه فرم‌گرفته و لیفت‌شده', desc: 'سرینی، چهارسر و همسترینگ فعال و خوش‌فرم با ترکیب حرکات ترکیبی و ایزوله' },
  calisthenics: { icon: 'shield', title: 'تسلط کامل بر وزن بدن', desc: 'شنا، بارفیکس و دیپ با قدرت نسبی بالاتر، تعادل بهتر و کنترل حرکتی بیشتر' },
}
const DEFAULT_OUTCOME = { icon: 'trophy', title: 'یک تحول واقعی در ۳۰ روز', desc: 'پایبندی به برنامه‌ای ساختاریافته و دیدن پیشرفت قدم‌به‌قدم، تا روز سی‌ام' }

const AVATAR_HUES = ['#f59e0b', '#10b981', '#0ea5e9', '#a855f7']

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
      className="flex flex-col items-center gap-1 rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] px-2 py-3 text-center shadow-2xs"
      style={{ backgroundImage: `linear-gradient(165deg, ${accent}1f, transparent 62%)` }}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: `${accent}24`, color: accent }}>
        <Icon name={icon} style={{ fontSize: 14 }} />
      </span>
      <span className="text-[12px] font-black leading-none text-[var(--label)]">{value}</span>
      <span className="text-[10px] font-bold text-[var(--label-3)]">{label}</span>
    </div>
  )
}

function JourneyMap({ accent, durationDays }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] p-4 shadow-2xs">
      <h2 className="m-0 mb-4 flex items-center justify-between gap-2 text-[12.5px] font-black text-[var(--label)]">
        <span className="flex items-center gap-1.5">
          <Icon name="repeat" style={{ fontSize: 14 }} className="text-amber-500" />
          <span>مسیر {toPersianDigits(durationDays)} روزه تو</span>
        </span>
        <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[9.5px] font-black text-white" style={{ backgroundColor: accent }}>
          هفته به هفته
        </span>
      </h2>

      <div className="relative">
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.32, 0.72, 0, 1] }}
          className="absolute inset-x-4 top-[18px] h-[3px] origin-right rounded-full"
          style={{ backgroundImage: `linear-gradient(to left, ${accent}, ${accent}55 70%, ${accent}22)` }}
        />
        <div className="relative grid grid-cols-4 gap-1">
          {WEEKS.map((w, i) => (
            <div key={w.title} className="flex flex-col items-center gap-1.5 text-center">
              <span className="relative flex h-9 w-9 items-center justify-center">
                {i === 0 && (
                  <motion.span
                    animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                )}
                <span
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 text-[12px] font-black ${
                    i === 0 ? 'text-stone-950' : 'border-[var(--border)] bg-[var(--surface-sunken)] text-[var(--label-2)]'
                  }`}
                  style={i === 0 ? { backgroundColor: accent, borderColor: accent } : undefined}
                >
                  {toPersianDigits(i + 1)}
                </span>
              </span>
              <span className="text-[10.5px] font-black leading-tight text-[var(--label)]">{w.title}</span>
              <span className="text-[9px] font-bold leading-tight text-[var(--label-3)]">{w.desc}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="m-0 mt-3.5 flex items-center gap-1.5 rounded-xl bg-[var(--surface-sunken)] px-3 py-2 text-[10px] font-bold leading-relaxed text-[var(--label-2)]">
        <Icon name="sparkles" style={{ fontSize: 12 }} className="shrink-0 text-amber-500" />
        <span>هر هفته یک پله جلوتر؛ شدت تمرین‌ها پله‌ای بالا می‌رود تا بدنت فرصت سازگاری و رشد داشته باشد.</span>
      </p>
    </section>
  )
}

export default function ThirtyDayChallengePresentation({ challenge, onJoin, close }) {
  const videoRef = useRef(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const [muted, setMuted] = useState(true)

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
  const outcome = OUTCOMES[challenge.category] || DEFAULT_OUTCOME

  const toggleSound = () => {
    const next = !muted
    setMuted(next)
    if (videoRef.current) videoRef.current.muted = next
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
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-[var(--bg)] text-[var(--label)] select-none [scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,var(--label-3)_45%,transparent)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[color-mix(in_srgb,var(--label-3)_45%,transparent)] [&::-webkit-scrollbar-track]:bg-transparent"
      dir="rtl"
    >
      <div className="mx-auto max-w-md pb-40">
        {/* Hero: intro video when the challenge has one, living banner otherwise */}
        <div className="relative h-64 sm:h-72 overflow-hidden bg-black">
          {showVideo ? (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={challenge.image || undefined}
              autoPlay
              muted={muted}
              loop
              playsInline
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <motion.img
              src={challenge.image}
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
                  className="inline-flex items-center whitespace-nowrap rounded-full border border-white/20 px-2.5 py-0.5 text-[10.5px] font-black text-white"
                  style={{ backgroundColor: `${accent}d9` }}
                >
                  {challenge.categoryLabel || challenge.category}
                </span>
                {challenge.badge && (
                  <span className="inline-flex items-center whitespace-nowrap rounded-md border border-white/15 bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
                    {challenge.badge}
                  </span>
                )}
              </div>
              <h1 className="m-0 text-lg font-black leading-snug text-white drop-shadow-sm sm:text-xl">
                {challenge.title}
              </h1>
            </motion.div>
          </div>
        </div>

        <div className="space-y-4 px-4 pt-4">
          {challenge.subtitle && (
            <Reveal>
              <p className="m-0 text-[12.5px] font-medium leading-relaxed text-[var(--label-2)]">
                {challenge.subtitle}
              </p>
            </Reveal>
          )}

          {/* Key facts */}
          <Reveal delay={0.05}>
            <div className="grid grid-cols-4 gap-2">
              <StatTile icon="calendar" label="مدت چالش" value={`${toPersianDigits(durationDays)} روز`} accent={accent} />
              <StatTile icon="repeat" label="در هفته" value={`${toPersianDigits(challenge.daysPerWeek || 0)} جلسه`} accent={accent} />
              <StatTile icon="clock" label="هر جلسه" value={`~${toPersianDigits(challenge.sessionMinutes || 0)} دقیقه`} accent={accent} />
              <StatTile icon="gauge" label="سطح" value={challenge.level || 'همه سطوح'} accent={accent} />
            </div>
          </Reveal>

          {/* The 30-day path */}
          <Reveal delay={0.05}>
            <JourneyMap accent={accent} durationDays={durationDays} />
          </Reveal>

          {/* The day-30 outcome this challenge is built for */}
          <Reveal>
            <section
              className="relative overflow-hidden rounded-2xl border p-4 shadow-2xs"
              style={{ borderColor: `${accent}40`, backgroundImage: `linear-gradient(150deg, ${accent}21, var(--surface) 58%)` }}
            >
              <div
                className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full blur-2xl"
                style={{ backgroundColor: `${accent}33` }}
              />
              <div className="relative flex items-start gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                  style={{ backgroundImage: `linear-gradient(140deg, ${accent}, ${accent}b3)` }}
                >
                  <Icon name={outcome.icon} style={{ fontSize: 19 }} />
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-black" style={{ color: accent }}>چشم‌انداز روز {toPersianDigits(durationDays)}</span>
                  <h2 className="m-0 mt-0.5 text-[13.5px] font-black leading-snug text-[var(--label)]">{outcome.title}</h2>
                  <p className="m-0 mt-1 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">{outcome.desc}</p>
                </div>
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
                {INCLUDED.map(item => (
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

          {/* Coach behind the challenge */}
          {challenge.coachName && (
            <Reveal>
              <section className="flex items-center gap-3 rounded-2xl border border-black/5 dark:border-white/5 bg-[var(--surface)] p-3.5 shadow-2xs">
                {challenge.coachPhoto ? (
                  <img
                    src={challenge.coachPhoto}
                    alt={challenge.coachName}
                    className="h-11 w-11 shrink-0 rounded-2xl border-2 object-cover"
                    style={{ borderColor: `${accent}55` }}
                  />
                ) : (
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-base font-black text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {challenge.coachName.charAt(0)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-black text-[var(--label)]">{challenge.coachName}</span>
                  <span className="mt-0.5 block text-[10.5px] font-bold text-[var(--label-3)]">طراح و مربی این چالش</span>
                </div>
                <Icon name="shield" style={{ fontSize: 16 }} className="shrink-0 text-amber-500" />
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