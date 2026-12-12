import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { BRAND_BLUE } from '../../lib/brand.js'

export default function CourseCoach({ course, accent = BRAND_BLUE }) {
  const coachId = course.coachId || ''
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

  const name = coachId ? coach?.name || course.coachName || 'مربی دوره' : 'تولید تیم بیوپاد'
  const photo = coachId ? coach?.photoUrl || course.coachPhoto || '' : ''
  const verified = coach?.status === 'verified'
  const shellClass = `group flex items-center gap-3.5 py-2 text-start transition-opacity ${
    coachId && !gone ? 'cursor-pointer hover:opacity-85 active:scale-[0.99]' : ''
  }`
  const content = (
    <>
      {photo && !photoBroken ? (
        <img
          src={photo}
          alt={name}
          loading="lazy"
          onError={() => setPhotoBroken(true)}
          className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-[var(--border)]"
        />
      ) : (
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full"
          style={{ backgroundColor: `${accent}14`, color: accent }}
        >
          <Icon name={coachId ? 'person' : 'shieldCheck'} size={19} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="m-0 text-[11px] font-medium text-[var(--label-3)]">
          {coachId ? 'مربی دوره' : 'محتوای رسمی'}
        </p>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span className="truncate text-[14.5px] font-extrabold text-[var(--label)]">{name}</span>
          {verified && <Icon name="verified" size={14} className="shrink-0 text-[var(--brand-blue)]" />}
        </div>
      </div>
      {coachId && !gone && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold text-[var(--label-2)] transition-colors group-hover:text-[var(--label)]">
          <span>مشاهده پروفایل</span>
          <Icon name="chevronLeft" size={13} className="transition-transform group-hover:-translate-x-0.5" />
        </span>
      )}
    </>
  )

  return !coachId || gone ? (
    <section className={shellClass}>{content}</section>
  ) : (
    <Link to={`/coaches/${encodeURIComponent(coachId)}`} className={shellClass}>
      {content}
    </Link>
  )
}
