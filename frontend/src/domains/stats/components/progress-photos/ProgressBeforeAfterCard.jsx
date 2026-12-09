import React, { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { daysBetween, getPhotoMeta } from '../../lib/progress-photos-meta.js'
import { ProgressPhotoThumb } from './ProgressPhotoCard.jsx'

export default function ProgressBeforeAfterCard({
  photos = [],
  S,
  onOpenSlider,
  onStartPickCompare,
  isFa = true,
}) {
  const pair = useMemo(() => {
    if (!Array.isArray(photos) || photos.length < 2) return null
    // `photos` is newest first; prefer matching pose with the widest span when available
    const byPose = new Map()
    for (const p of photos) {
      const pose = getPhotoMeta(S, p.key)?.pose || 'front'
      if (!byPose.has(pose)) byPose.set(pose, [])
      byPose.get(pose).push(p)
    }

    let best = null
    for (const list of byPose.values()) {
      if (list.length < 2) continue
      const after = list[0]
      const before = list[list.length - 1]
      const span = daysBetween(before.d, after.d)
      if (!best || span > best.span) {
        best = { before, after, span }
      }
    }

    if (!best) {
      const after = photos[0]
      const before = photos[photos.length - 1]
      best = { before, after, span: daysBetween(before.d, after.d) }
    }

    const metaBefore = getPhotoMeta(S, best.before.key)
    const metaAfter = getPhotoMeta(S, best.after.key)
    const weightDiff =
      typeof metaBefore.weightKg === 'number' && typeof metaAfter.weightKg === 'number'
        ? Math.round((metaAfter.weightKg - metaBefore.weightKg) * 10) / 10
        : null

    return { ...best, metaBefore, metaAfter, weightDiff }
  }, [photos, S])

  if (!pair) return null

  const { before, after, span, weightDiff } = pair

  return (
    <section
      className="rounded-[24px] bg-[var(--surface)] border border-[var(--sep)] p-3.5 sm:p-4 space-y-3"
      aria-label={isFa ? 'مقایسه قبل و بعد' : 'Before and after'}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[13.5px] font-black text-[var(--label)] m-0">
              {isFa ? 'گالری قبل و بعد' : 'Before & After'}
            </h2>
            {span > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-orange-500/15 text-orange-400">
                {isFa ? `${toPersianDigits(span)} روز فاصله` : `${span}d apart`}
              </span>
            )}
            {weightDiff !== null && (
              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[var(--surface-2)] text-[var(--label-2)]">
                {weightDiff > 0 ? '+' : ''}
                {isFa ? `${toPersianDigits(weightDiff)} کیلو` : `${weightDiff} kg`}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onStartPickCompare}
          className="text-[11px] font-bold text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer bg-transparent border-none px-1.5 py-1 whitespace-nowrap"
        >
          {isFa ? 'انتخاب ۲ عکس' : 'Pick 2'}
        </button>
      </div>

      {/* Side-by-side Before / After Preview */}
      <button
        type="button"
        onClick={() => onOpenSlider?.(before, after)}
        className="w-full grid grid-cols-2 gap-2 text-start cursor-pointer bg-transparent border-none p-0 group"
      >
        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-zinc-950 border border-[var(--sep)]">
          <ProgressPhotoThumb m={before.m} alt={isFa ? 'قبل' : 'Before'} />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2.5 pt-7">
            <div className="text-[10px] font-black uppercase tracking-wide text-white/75">
              {isFa ? 'قبل' : 'Before'}
            </div>
            <div className="text-[11px] font-bold text-white truncate">
              {fmtDate(before.d, false, true)}
            </div>
          </div>
        </div>

        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-zinc-950 border border-[var(--sep)]">
          <ProgressPhotoThumb m={after.m} alt={isFa ? 'بعد' : 'After'} />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2.5 pt-7">
            <div className="text-[10px] font-black uppercase tracking-wide text-orange-300">
              {isFa ? 'بعد' : 'After'}
            </div>
            <div className="text-[11px] font-bold text-white truncate">
              {fmtDate(after.d, false, true)}
            </div>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onOpenSlider?.(before, after)}
        className="w-full h-10 rounded-full bg-[var(--surface-2)] hover:bg-[var(--sep)] text-[var(--label)] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer border border-[var(--sep)] transition-colors"
      >
        <Icon name="repeat" size={14} />
        <span>{isFa ? 'باز کردن اسلایدر مقایسه قبل و بعد' : 'Open before & after slider'}</span>
      </button>
    </section>
  )
}
