import { useEffect, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { EXIDX, gifSrc, imgSrc, isVideoSrc, figureOf } from '@domains/exercises/lib/exercises.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Thumb } from '@domains/media/index.js'
import { useStore } from '@store/core/useStore.js'

const fa = toPersianDigits

export const CATEGORIES = [
  { id: 'splits', label: 'اسپلیت‌ها و روزها' },
  { id: 'equipment', label: 'تجهیزات و محیط' },
  { id: 'goals', label: 'اهداف و مفاصل' },
]

export const createDraft = () => ({
  title: '',
  desc: '',
  category: 'splits',
  days: [
    {
      dayId: 'day_seed',
      title: 'روز ۱: عضلات بالاتنه',
      targetMuscles: 'سینه، زیربغل، سرشانه',
      exercises: [
        {
          id: '0025',
          name: 'پرس سینه با هالتر',
          sets: 4,
          reps: '8-10',
          rpe: '8.5',
          restSec: 90,
          load: '70kg',
          setType: 'normal',
          cue: 'انقباض کامل',
        },
      ],
    },
  ],
})

export const blankDay = index => ({
  dayId: `day_${Date.now()}_${index}`,
  title: `روز ${fa(index + 1)}: تمرین جدید`,
  targetMuscles: 'عضلات هدف',
  exercises: [],
})

export const cloneDays = days => JSON.parse(JSON.stringify(days || []))

export function ExerciseGifThumb({ exercise, onClick }) {
  const [hasError, setHasError] = useState(false)
  const videoRef = useRef(null)
  const body = useStore(s => figureOf(s?.S))
  const catEx = EXIDX[exercise.id] || exercise
  const mediaUrl = catEx ? gifSrc(catEx, body) : null
  const posterUrl = catEx ? imgSrc(catEx, body) : null
  const isVideo = isVideoSrc(mediaUrl)

  useEffect(() => {
    const el = videoRef.current
    if (!el || !isVideo) return
    el.muted = true
    el.defaultMuted = true
    el.setAttribute('muted', '')
    el.setAttribute('playsinline', '')
    el.setAttribute('webkit-playsinline', 'true')
    const p = el.play?.()
    if (p && typeof p.catch === 'function') {
      p.catch(() => {})
    }
  }, [isVideo, mediaUrl])

  return (
    <button
      type="button"
      onClick={onClick}
      title="مشاهده گیف، فرم و جزئیات حرکت"
      aria-label={`مشاهده جزئیات و گیف ${exercise.name || 'حرکت'}`}
      className="bank-lift group relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--sep)] bg-[var(--surface)] hover:border-amber-500/50 transition-all cursor-pointer shadow-2xs"
    >
      {!hasError && mediaUrl ? (
        isVideo ? (
          <video
            ref={videoRef}
            src={mediaUrl}
            poster={posterUrl}
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover pointer-events-none"
            onError={() => setHasError(true)}
          />
        ) : (
          <img
            src={mediaUrl}
            alt={exercise.name}
            loading="lazy"
            className="h-full w-full object-cover pointer-events-none"
            onError={() => setHasError(true)}
          />
        )
      ) : (
        <Thumb ex={catEx} />
      )}
      <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
        <Icon name="info" size={13} className="text-white drop-shadow" />
      </div>
      <span className="absolute bottom-0.5 start-0.5 rounded bg-black/75 px-1 py-0.2 text-[8px] font-black text-amber-300 leading-none pointer-events-none">
        GIF
      </span>
    </button>
  )
}
