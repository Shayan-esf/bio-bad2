import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { formatDuration, formatPrice } from '../../lib/format.js'

function StatTile({ value, label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-0.5 px-1 py-3 text-center">
      <span className="text-[12.5px] font-black leading-none text-[var(--label)]">{value}</span>
      <span className="text-[9.5px] font-bold text-[var(--label-3)]">{label}</span>
    </div>
  )
}

export default function CourseHero({ course, onPlayIntro }) {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const accent = course.accentColor || 'var(--purple)'
  const hasIntro = !!course.introVideoUrl

  const share = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    try {
      if (navigator.share) {
        await navigator.share({ title: course.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast('لینک دوره کپی شد')
    } catch {
      toast('اشتراک‌گذاری انجام نشد')
    }
  }

  return (
    <div className="relative">
      <div className="relative h-[248px] w-full overflow-hidden sm:h-[300px]">
        {course.coverImage ? (
          <img src={course.coverImage} alt={course.title} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div
            className="absolute inset-0"
            style={{ backgroundImage: `linear-gradient(150deg, ${accent}55, var(--surface-2) 78%)` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/15" />

        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? nav(-1) : nav('/video-courses'))}
            aria-label="بازگشت"
            className="grid h-9 w-9 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md active:scale-95"
          >
            <Icon name="chevronRight" size={17} />
          </button>
          <button
            type="button"
            onClick={share}
            aria-label="اشتراک‌گذاری دوره"
            className="grid h-9 w-9 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md active:scale-95"
          >
            <Icon name="share" size={16} />
          </button>
        </div>

        {hasIntro && (
          <button
            type="button"
            onClick={onPlayIntro}
            aria-label="پخش ویدیو معرفی"
            className="absolute inset-0 grid place-items-center"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white/25 text-white shadow-lg backdrop-blur-md transition-transform active:scale-95">
              <Icon name="play" size={22} />
            </span>
          </button>
        )}

        <div className="absolute inset-x-4 bottom-9">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            {course.badge && (
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9.5px] font-black text-white backdrop-blur-md">{course.badge}</span>
            )}
            <span
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-black backdrop-blur-md ${
                Number(course.price) > 0 ? 'bg-black/50 text-amber-300' : 'bg-emerald-500/85 text-white'
              }`}
            >
              {formatPrice(course.price)}
            </span>
            {course.categoryLabel && (
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-bold text-white backdrop-blur-md">{course.categoryLabel}</span>
            )}
          </div>
          <h1 className="m-0 line-clamp-2 text-[19px] font-black leading-tight text-white sm:text-[22px]">{course.title}</h1>
          {course.subtitle && <p className="m-0 mt-1 line-clamp-2 text-[11px] font-bold leading-relaxed text-white/80">{course.subtitle}</p>}

          <div className="mt-2 flex items-center gap-1.5">
            {course.coachPhoto ? (
              <img src={course.coachPhoto} alt="" className="h-5 w-5 rounded-full object-cover" />
            ) : (
              <Icon name="personCircle" size={16} className="text-white/70" />
            )}
            <span className="text-[10.5px] font-bold text-white/85">{course.coachName || 'کانال رسمی بیوپاد'}</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-4 -mt-6 grid grid-cols-3 divide-x divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-md rtl:divide-x-reverse">
        <StatTile value={`${toPersianDigits(course.sessionCount || 0)} جلسه`} label="تعداد جلسات" />
        <StatTile value={formatDuration(course.totalDurationSec)} label="زمان کل" />
        <StatTile value={course.level || 'همه سطوح'} label="سطح دوره" />
      </div>
    </div>
  )
}
