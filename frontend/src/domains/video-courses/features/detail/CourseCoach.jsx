import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BRAND_BLUE } from '../../lib/brand.js'

const cardStyle = accent => ({
  borderColor: `${accent}38`,
  backgroundImage: `linear-gradient(155deg, ${accent}17, var(--surface) 58%)`,
})

const gridFor = accent =>
  `linear-gradient(to right, ${accent}0d 1px, transparent 1px), linear-gradient(to bottom, ${accent}0d 1px, transparent 1px)`

function Decor({ accent }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-12 -top-14 h-36 w-36 rounded-full opacity-25 blur-2xl"
        style={{ backgroundColor: accent }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: gridFor(accent), backgroundSize: '26px 26px' }}
      />
    </>
  )
}

function Pill({ icon, children, accent }) {
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-black"
      style={{ backgroundColor: `${accent}14`, color: accent }}
    >
      <Icon name={icon} size={10} />
      {children}
    </span>
  )
}

function VerifiedDot({ color }) {
  return (
    <span
      className="absolute -bottom-1 -end-1 grid h-5 w-5 place-items-center rounded-full text-white ring-2 ring-[var(--surface)]"
      style={{ backgroundColor: color }}
    >
      <Icon name="verified" size={11} />
    </span>
  )
}

export default function CourseCoach({ course, accent = BRAND_BLUE }) {
  const coachId = course.coachId || ''
  const selfPublished = course.source === 'coach'
  const [coach, setCoach] = useState(null)
  const [gone, setGone] = useState(false)
  const [photoBroken, setPhotoBroken] = useState(false)

  useEffect(() => {
    let alive = true
    setCoach(null)
    setGone(false)
    setPhotoBroken(false)
    if (!coachId) return undefined
    api(`/api/coaches/${encodeURIComponent(coachId)}`)
      .then(res => { if (alive) setCoach(res?.coach || null) })
      .catch(err => { if (alive && err?.status === 404) setGone(true) })
    return () => { alive = false }
  }, [coachId])

  /* State 2 — no coach attached: this is BioPad's own exclusive production. */
  if (!coachId) {
    return (
      <section className="relative overflow-hidden rounded-3xl border shadow-xs" style={cardStyle(accent)}>
        <Decor accent={accent} />
        <div className="relative p-4">
          <div className="flex items-center gap-3">
            <span
              className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-white shadow-md"
              style={{ backgroundImage: `linear-gradient(140deg, ${accent}, ${accent}b3)` }}
            >
              <Icon name="shieldCheck" size={26} />
              <VerifiedDot color="var(--green)" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[9.5px] font-black" style={{ color: accent }}>محتوای اختصاصی</div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="truncate text-[15px] font-black text-[var(--label)]">کانال رسمی بیوپاد</span>
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9px] font-black text-emerald-700 dark:text-emerald-400">
                  <Icon name="verified" size={10} />
                  <span>رسمی</span>
                </span>
              </div>
              <p className="m-0 mt-0.5 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
                این دوره توسط تیم بیوپاد تولید و بازبینی شده است.
              </p>
            </div>
          </div>
          <div
            className="mt-3 flex items-center gap-2 border-t pt-2.5"
            style={{ borderColor: `${accent}26` }}
          >
            <Icon name="sparkles" size={12} className="shrink-0" style={{ color: accent }} />
            <span className="min-w-0 flex-1 truncate text-[9.5px] font-bold text-[var(--label-3)]">
              بخشی از کتابخانه اختصاصی بیوپاد
            </span>
          </div>
        </div>
      </section>
    )
  }

  /* State 1 — a coach is attached; provenance tells who published it. */
  const name = coach?.name || course.coachName || 'مربی دوره'
  const photo = coach?.photoUrl || course.coachPhoto || ''
  const specialty = coach?.specialty || ''
  const years = Number(coach?.experienceYears) || 0
  const trainees = Number(coach?.activeTrainees) || 0
  const verified = coach?.status === 'verified'

  const body = (
    <>
      <Decor accent={accent} />
      <div className="relative p-4">
        <div className="flex items-start gap-3">
          <span className="relative shrink-0">
            {photo && !photoBroken ? (
              <img
                src={photo}
                alt=""
                loading="lazy"
                onError={() => setPhotoBroken(true)}
                className="h-16 w-16 rounded-2xl border-2 object-cover shadow-md"
                style={{ borderColor: `${accent}66` }}
              />
            ) : (
              <span
                className="grid h-16 w-16 place-items-center rounded-2xl text-white shadow-md"
                style={{ backgroundImage: `linear-gradient(140deg, ${accent}, ${accent}b3)` }}
              >
                <Icon name="person" size={26} />
              </span>
            )}
            {verified && <VerifiedDot color={accent} />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[9.5px] font-bold text-[var(--label-3)]">مربی دوره</span>
              {selfPublished && (
                <span
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[8.5px] font-black"
                  style={{ backgroundColor: `${accent}14`, color: accent }}
                >
                  <Icon name="globe" size={9} />
                  <span>ارائه مستقیم مدرس</span>
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1">
              <span className="truncate text-[15px] font-black text-[var(--label)]">{name}</span>
              {verified && <Icon name="verified" size={14} className="shrink-0" style={{ color: accent }} />}
            </div>
            {specialty && (
              <div className="mt-0.5 truncate text-[11px] font-bold text-[var(--label-2)]">{specialty}</div>
            )}
            {(years > 0 || trainees > 0) && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {years > 0 && <Pill icon="medal" accent={accent}>{toPersianDigits(years)} سال سابقه</Pill>}
                {trainees > 0 && <Pill icon="users" accent={accent}>{toPersianDigits(trainees)} شاگرد فعال</Pill>}
              </div>
            )}
          </div>
        </div>
        <div
          className="mt-3 flex items-center gap-2 border-t pt-2.5"
          style={{ borderColor: `${accent}26` }}
        >
          <Icon
            name={selfPublished ? 'globe' : 'badgeCheck'}
            size={12}
            className="shrink-0"
            style={{ color: accent }}
          />
          <span className="min-w-0 flex-1 truncate text-[9.5px] font-bold text-[var(--label-3)]">
            {selfPublished
              ? 'برگزاری و انتشار توسط خود مدرس دوره'
              : 'گردآوری و انتشار توسط تیم بیوپاد'}
          </span>
          {!gone && (
            <span
              className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-black"
              style={{ color: accent }}
            >
              <span>مشاهده پروفایل</span>
              <Icon name="chevronRight" size={11} className="transition-transform group-hover:-translate-x-0.5" />
            </span>
          )}
        </div>
      </div>
    </>
  )

  const cls = 'group relative block overflow-hidden rounded-3xl border shadow-xs'
  return gone ? (
    <section className={cls} style={cardStyle(accent)}>{body}</section>
  ) : (
    <Link
      to={`/coaches/${encodeURIComponent(coachId)}`}
      className={`${cls} transition-shadow hover:shadow-md`}
      style={cardStyle(accent)}
    >
      {body}
    </Link>
  )
}