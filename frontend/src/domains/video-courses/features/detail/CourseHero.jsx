import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { BRAND_BLUE } from '../../lib/brand.js'

const ACCESS_LABEL = { free: 'رایگان', premium: 'پریمیوم', purchased: 'خریداری‌شده', locked: 'قفل' }
const ACCESS_TINT = { free: 'var(--green)', purchased: 'var(--green)', premium: BRAND_BLUE, locked: 'var(--amber)' }
const EASE = [0.32, 0.72, 0, 1]

const FALLBACK_BG = 'linear-gradient(158deg, #2f6bff 0%, #155dfc 44%, #0a2f9e 100%)'
const PLAY_BG = 'linear-gradient(150deg, #7fb2ff, #2f6bff 48%, #155dfc)'
const GRID =
  'linear-gradient(to right, rgba(255,255,255,.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.09) 1px, transparent 1px)'

/* Tiles sit four across on a phone, so the long form ("۱ ساعت و ۲۰ دقیقه") folds into
   two ragged lines. Short forms keep every value on one line; the label says the rest. */
function compactDuration(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0))
  if (!sec) return '—'
  if (sec < 60) return `${toPersianDigits(sec)} ثانیه`
  const mins = Math.round(sec / 60)
  if (mins < 60) return `${toPersianDigits(mins)} دقیقه`
  const hours = Math.floor(mins / 60)
  const rest = mins % 60
  return rest
    ? `${toPersianDigits(hours)}:${toPersianDigits(String(rest).padStart(2, '0'))}`
    : `${toPersianDigits(hours)} ساعت`
}

function GlassButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/60 active:scale-95"
    >
      {children}
    </button>
  )
}

function Stat({ icon, value, label, color }) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-center">
      <Icon name={icon} size={14} className="text-[var(--label-3)]" />
      <span
        className="max-w-full truncate text-[12.5px] font-black leading-none py-1"
        style={{ color: color || 'var(--label)' }}
      >
        {value}
      </span>
      <span className="max-w-full truncate text-[9.5px] font-bold text-[var(--label-3)]">{label}</span>
    </div>
  )
}

export default function CourseHero({ course, onPlayIntro }) {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const reduce = useReducedMotion()
  const [brokenSrc, setBrokenSrc] = useState(null)
  const hasIntro = !!course.introVideoUrl
  const price = Number(course.price) || 0
  const access = course.isSample ? 'پیش‌نمایش نمونه' : ACCESS_LABEL[course.access] || (price > 0 ? 'پولی' : 'رایگان')
  const badge = course.categoryLabel || course.badge
  const showCover = !!course.coverImage && brokenSrc !== course.coverImage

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
    <div  style={{ paddingTop: 'max(12px, var(--sat))' }}>
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
        className="relative isolate w-full overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_18px_44px_-18px_rgba(10,20,50,.35)]"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9]">
          {showCover ? (
            <motion.img
              src={publicMediaUrl(course.coverImage)}
              alt={course.title}
              loading="eager"
              fetchPriority="high"
              onError={() => setBrokenSrc(course.coverImage)}
              initial={reduce ? false : { scale: 1.06 }}
              animate={reduce ? false : { scale: [1.06, 1.13, 1.06] }}
              transition={reduce ? undefined : { duration: 22, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ backgroundImage: FALLBACK_BG }}>
              <span
                className="absolute inset-0"
                style={{ background: 'radial-gradient(80% 90% at 82% 0%, rgba(127,178,255,.55), transparent 60%)' }}
              />
              <span className="absolute inset-0" style={{ backgroundImage: GRID, backgroundSize: '30px 30px' }} />
              <span
                className="absolute inset-0"
                style={{ background: 'radial-gradient(90% 90% at 50% 112%, rgba(4,16,52,.6), transparent 62%)' }}
              />
              <Icon name="video" size={150} className="absolute -end-8 top-6 text-white/10" />
              <Icon name="layers" size={220} className="absolute -bottom-14 -start-10 text-white/[.07]" />
            </span>
          )}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30"
          />

          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-3">
            <GlassButton
              label="بازگشت"
              onClick={() => (window.history.length > 1 ? nav(-1) : nav('/video-courses'))}
            >
              <Icon name="chevronRight" size={17} />
            </GlassButton>
            <GlassButton label="اشتراک‌گذاری دوره" onClick={share}>
              <Icon name="share" size={16} />
            </GlassButton>
          </div>

          {hasIntro && (
            <button
              type="button"
              onClick={onPlayIntro}
              aria-label="پخش ویدیو معرفی"
              className="group absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 pb-9"
            >
              <span className="relative grid h-[62px] w-[62px] place-items-center">
                <span aria-hidden="true" className="absolute -inset-4 rounded-full border border-white/20" />
                {!reduce && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.45], opacity: [0.4, 0] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: BRAND_BLUE }}
                  />
                )}
                <span
                  className="relative grid h-[62px] w-[62px] place-items-center rounded-full text-white shadow-[0_12px_28px_-6px_rgba(21,93,252,.85)] ring-[3px] ring-white/25 transition-transform group-active:scale-95"
                  style={{ backgroundImage: PLAY_BG }}
                >
                  <Icon name="play" size={24} className="ms-0.5" />
                </span>
              </span>
              <span className="hidden md:block rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[10.5px] font-black text-white backdrop-blur-md">
                پخش پیش‌نمایش
              </span>
            </button>
          )}

          <div className="absolute inset-x-0 bottom-0 z-10 p-4">
            {badge && (
              <span
                className="mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-black text-white shadow-[0_6px_18px_-8px_rgba(21,93,252,.95)]"
                style={{ backgroundColor: BRAND_BLUE }}
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white/85" />
                {badge}
              </span>
            )}
            <h1 className="m-0 line-clamp-2 text-[21px] font-black leading-[1.4] text-white [text-shadow:0_2px_14px_rgba(0,0,0,.45)] sm:text-[24px]">
              {course.title}
            </h1>
          </div>
        </div>

        {/* {course.subtitle && (
          <p className="m-0 line-clamp-2  pt-3 text-[11.5px] font-bold leading-5 text-[var(--label-2)]">
            {course.subtitle}
          </p>
        )} */}

        <div
          className={`grid grid-cols-4 divide-x divide-[var(--border)] rtl:divide-x-reverse  border-t border-[var(--border)]`}
        >
          <Stat icon="layers" value={toPersianDigits(course.sessionCount || 0)} label="تعداد جلسات" />
          <Stat icon="clock" value={compactDuration(course.totalDurationSec)} label="زمان کل" />
          <Stat icon="chart" value={course.level || 'همه سطوح'} label="سطح دوره" />
          <Stat icon="badgeCheck" value={access} label="دسترسی" color={ACCESS_TINT[course.access]} />
        </div>
      </motion.section>
    </div>
  )
}
