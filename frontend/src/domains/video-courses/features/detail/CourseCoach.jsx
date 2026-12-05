import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BRAND_BLUE } from '../../lib/brand.js'

function AtmosphericGlow() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -end-10 -top-12 h-36 w-36 rounded-full opacity-70 blur-3xl dark:opacity-20"
      style={{ background: 'radial-gradient(circle, #e0f2fe 0%, transparent 72%)' }}
    />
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

function Pill({ icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-3)] px-2.5 py-1 text-[10px] font-extrabold text-[var(--label-2)]">
      <Icon name={icon} size={11} className="text-[var(--brand-blue)]" />
      <span>{children}</span>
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

  /* State 2 — Official BioPad production (no external coach attached) */
  if (!coachId) {
    return (
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]">
        <AtmosphericGlow />
        <div className="relative">
          <div className="flex items-center gap-3.5">
            <span
              className="relative grid h-14 w-14 shrink-0 place-items-center rounded-[18px] text-white shadow-sm"
              style={{ backgroundColor: accent }}
            >
              <Icon name="shieldCheck" size={24} />
              <VerifiedDot color="#22c55e" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="truncate text-[16px] font-black text-[var(--label)]">کانال رسمی بیوپاد</span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eaf9f1] px-2 py-0.5 text-[10px] font-black text-[#15803d]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
                  <span>رسمی</span>
                </span>
              </div>
              <p className="m-0 mt-1 text-[12px] font-medium leading-relaxed text-[var(--label-2)]">
                این دوره توسط تیم تخصصی بیوپاد تولید و بازبینی شده است.
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2 rounded-2xl bg-[var(--surface-2)] px-3 py-2.5">
            <Icon name="sparkles" size={13} className="shrink-0 text-[var(--brand-blue)]" />
            <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-[var(--label-2)]">
              بخشی از کتابخانه اختصاصی بیوپاد
            </span>
          </div>
        </div>
      </section>
    )
  }

  /* State 1 — Attached Coach */
  const name = coach?.name || course.coachName || 'مربی دوره'
  const photo = coach?.photoUrl || course.coachPhoto || ''
  const specialty = coach?.specialty || ''
  const years = Number(coach?.experienceYears) || 0
  const trainees = Number(coach?.activeTrainees) || 0
  const verified = coach?.status === 'verified'

  const content = (
    <>
      <AtmosphericGlow />
      <div className="relative">
        <div className="flex items-start gap-3.5">
          <span className="relative shrink-0">
            {photo && !photoBroken ? (
              <img
                src={photo}
                alt={name}
                loading="lazy"
                onError={() => setPhotoBroken(true)}
                className="h-14 w-14 rounded-[18px] border border-[var(--border)] object-cover shadow-xs"
              />
            ) : (
              <span
                className="grid h-14 w-14 place-items-center rounded-[18px] text-white shadow-xs"
                style={{ backgroundColor: accent }}
              >
                <Icon name="person" size={24} />
              </span>
            )}
            {verified && <VerifiedDot color={accent} />}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-[var(--label-3)]">مربی دوره</span>
              {selfPublished && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e0f2fe] px-2 py-0.5 text-[10px] font-black text-[#0369a1]">
                  <Icon name="globe" size={10} />
                  <span>ارائه مستقیم مدرس</span>
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="truncate text-[16px] font-black text-[var(--label)]">{name}</span>
              {verified && <Icon name="verified" size={15} className="shrink-0 text-[var(--brand-blue)]" />}
            </div>
            {specialty && (
              <div className="mt-0.5 truncate text-[12px] font-semibold text-[var(--label-2)]">{specialty}</div>
            )}
            {(years > 0 || trainees > 0) && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {years > 0 && <Pill icon="medal">{toPersianDigits(years)} سال سابقه</Pill>}
                {trainees > 0 && <Pill icon="users">{toPersianDigits(trainees)} شاگرد فعال</Pill>}
              </div>
            )}
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface-2)] px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <Icon
              name={selfPublished ? 'globe' : 'badgeCheck'}
              size={13}
              className="shrink-0 text-[var(--brand-blue)]"
            />
            <span className="truncate text-[11px] font-bold text-[var(--label-2)]">
              {selfPublished ? 'برگزاری و انتشار توسط خود مدرس دوره' : 'گردآوری و انتشار توسط تیم بیوپاد'}
            </span>
          </div>
          {!gone && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-black text-[var(--brand-blue)]">
              <span>مشاهده پروفایل</span>
              <Icon name="chevronLeft" size={13} className="transition-transform group-hover:-translate-x-0.5" />
            </span>
          )}
        </div>
      </div>
    </>
  )

  const shellClass =
    'group relative block overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]'

  return gone ? (
    <section className={shellClass}>{content}</section>
  ) : (
    <Link to={`/coaches/${encodeURIComponent(coachId)}`} className={`${shellClass} transition-shadow hover:shadow-md`}>
      {content}
    </Link>
  )
}
