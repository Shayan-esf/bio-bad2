import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const fa = toPersianDigits

export const includedItems = durationDays => [
  { icon: 'calendar', title: 'برنامه روزبه‌روز', desc: `تقویم ${fa(durationDays)} روزه با تمرین مشخص برای هر روز` },
  { icon: 'gauge', title: 'شدت قابل تنظیم', desc: 'سبک تا سنگین؛ حرکات هر روز قابل جابه‌جایی' },
  { icon: 'flame', title: 'گرم‌کردن و سردکردن', desc: 'قابل فعال یا غیرفعال کردن در هر جلسه' },
  { icon: 'shield', title: 'روزهای ریکاوری', desc: 'استراحت فعال با کشش و ریکاوری هدفمند' },
]

export const WEEKS = [
  { icon: 'gauge', title: 'سازگاری', desc: 'پایه‌سازی و فرم‌گیری' },
  { icon: 'flame', title: 'افزایش فشار', desc: 'شدت بیشتر، پیشرفت محسوس' },
  { icon: 'bolt', title: 'اوج پیشرفت', desc: 'بیشترین بار تمرینی' },
  { icon: 'trophy', title: 'تثبیت و تحول', desc: 'نتیجه‌ای که می‌ماند' },
]

export const OUTCOMES = {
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

export const fallbackOutcome = durationDays => ({
  icon: 'trophy',
  title: `یک تحول واقعی در ${fa(durationDays)} روز`,
  desc: 'پایبندی به برنامه‌ای ساختاریافته و دیدن پیشرفت قدم‌به‌قدم، تا روز آخر',
  chips: ['پایبندی', 'پیشرفت محسوس', 'انرژی بیشتر'],
})

export const stepsFor = durationDays => [
  { icon: 'plus', title: 'همین حالا شرکت کن', desc: 'برنامه از روز ۱ برایت باز می‌شود' },
  { icon: 'flame', title: 'هر روز تمرین کن', desc: 'جلسه‌های کوتاه و مشخص، بدون سردرگمی' },
  { icon: 'trophy', title: `روز ${fa(durationDays)} نتیجه را ببین`, desc: 'پیشرفتت را در آینه و آمار ببین' },
]

export const AVATAR_HUES = ['#f59e0b', '#10b981', '#0ea5e9', '#a855f7']

export const CARD_SHELL =
  'relative overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]'

export function SegmentedIntensityPills({ percent, accent, count = 16 }) {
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

export function JourneyMap({ accent, durationDays, customPhases }) {
  const loads = [35, 60, 90, 70]
  const phases = WEEKS.map((w, i) => ({
    ...w, ...(customPhases?.[i] || {}),
    load: loads[i],
    start: customPhases?.length && durationDays === 30 ? i * 7 + 1 : Math.round((i * durationDays) / WEEKS.length) + 1,
    end: customPhases?.length && durationDays === 30 ? (i === 3 ? 30 : (i + 1) * 7) : Math.round(((i + 1) * durationDays) / WEEKS.length),
  }))

  return (
    <section id="challenge-section-journey" className={CARD_SHELL}>
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: accent }}
      />
      <CardHeader
        title={`مسیر ${fa(durationDays)} روزه تو`}
        icon="repeat"
        tone="amber"
        showOpen={false}
        actions={
          <span
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold"
            style={{ backgroundColor: `${accent}18`, color: accent }}
          >
            مرحله به مرحله
          </span>
        }
      />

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
                {!customPhases?.length && <><span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">شدت</span>
                <SegmentedIntensityPills percent={w.load} accent={accent} />
                <span className="shrink-0 text-[10.5px] font-black" style={{ color: accent }}>
                  {fa(w.load)}٪
                </span></>}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-3 flex items-start gap-2 rounded-[16px] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-[var(--label-2)]">
        <span className="mt-0.5 shrink-0 text-[13px] leading-none" style={{ color: accent }} aria-hidden="true">✦</span>
        <span>
          با توجه به توان خودت پیش برو و کیفیت حرکت را در اولویت بگذار.
        </span>
      </div>
    </section>
  )
}

export function Faq({ items }) {
  const [open, setOpen] = useState(0)
  return (
    <section id="challenge-section-faq" className={CARD_SHELL}>
      <CardHeader title="سوالات متداول" icon="info" tone="amber" showOpen={false} />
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

export function CoachProfileCard({ challenge, accent, onNavigate }) {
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

export function OfficialCard() {
  return (
    <section id="challenge-section-coach" className={CARD_SHELL}>
      <CardHeader
        title="تیم بیوپاد"
        subtitle="چالش رسمی مجموعه"
        showSubtitle
        icon="trophy"
        tone="amber"
        badge={<Icon name="badgeCheck" style={{ fontSize: 16 }} className="shrink-0 text-emerald-600" />}
        showOpen={false}
        className="!mb-0"
      />
    </section>
  )
}
