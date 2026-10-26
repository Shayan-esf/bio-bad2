import React, { useState } from 'react'
import { useMediaUrl } from '../../../../components/media/CustomMedia.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { POSE_ANGLES } from '../../lib/progress-photos-meta.js'

export function ProgressPhotoThumb({
  m,
  alt = '',
  className = 'w-full h-full object-cover block transition-transform duration-300 group-hover:scale-[1.03]',
}) {
  const posterFile = m?.poster?.hash ? m.poster : null
  const mainFile = m?.hash ? m : null

  const posterRes = useMediaUrl(posterFile)
  const mainRes = useMediaUrl(mainFile)

  const [broken, setBroken] = useState(false)
  const url = posterRes.url || mainRes.url
  const isLoading = (posterRes.status === 'loading' || mainRes.status === 'loading') && !url

  if (url && !broken) {
    return (
      <img
        src={url}
        alt={alt}
        className={className}
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => setBroken(true)}
      />
    )
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-[var(--label-3)] bg-zinc-900/80">
      <Icon name="camera" size={24} className="opacity-40 mb-1" />
      <span className="text-[10px] opacity-60">
        {isLoading ? 'در حال بارگذاری...' : 'بدون تصویر'}
      </span>
    </div>
  )
}

export default function ProgressPhotoCard({
  photo,
  meta,
  comparing = false,
  isSelected = false,
  onSelect,
  onClick,
  onToggleCoachShare,
  isFa = true,
}) {
  const poseObj = POSE_ANGLES.find(p => p.id === meta.pose) || POSE_ANGLES[1]
  const isShared = meta.shareWithCoach

  const handleCoachClick = e => {
    e.stopPropagation()
    onToggleCoachShare?.(photo.key)
  }

  return (
    <div
      onClick={comparing ? onSelect : onClick}
      className={`group relative rounded-2xl overflow-hidden bg-[var(--surface)] border transition-all cursor-pointer select-none flex flex-col active:scale-[0.98] ${
        isSelected
          ? 'border-emerald-500 ring-3 ring-emerald-500/30 shadow-md scale-[1.01]'
          : 'border-[var(--sep)] hover:border-emerald-500/40 hover:shadow-xs'
      }`}
    >
      {/* 1. Image Container */}
      <div className="relative aspect-3/4 w-full overflow-hidden bg-zinc-950 flex items-center justify-center">
        <ProgressPhotoThumb m={photo.m} alt={photo.w?.name || ''} />

        {/* Top Badges Overlay */}
        <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-1 pointer-events-none z-10">
          {/* Pose Angle Badge */}
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black bg-black/60 backdrop-blur-md text-white border border-white/10 shadow-xs">
            <Icon name={poseObj.icon || 'person'} size={11} />
            <span>{isFa ? poseObj.labelFa.split(' ')[0] : poseObj.labelEn.split(' ')[0]}</span>
          </span>

          {/* Coach Sharing Quick-Toggle Button */}
          <button
            type="button"
            onClick={handleCoachClick}
            className={`pointer-events-auto w-7 h-7 rounded-xl flex items-center justify-center shadow-xs transition-all active:scale-90 cursor-pointer ${
              isShared
                ? 'bg-orange-500 hover:bg-orange-400 text-white shadow-orange-500/30'
                : 'bg-black/60 hover:bg-black/80 text-white/70 hover:text-white border border-white/15'
            }`}
            title={isShared ? (isFa ? 'در کارتابل مربی (کلیک برای خصوصی‌سازی)' : 'Shared with coach') : (isFa ? 'خصوصی (کلیک برای ارسال به مربی)' : 'Private')}
          >
            <Icon name={isShared ? 'share' : 'lock'} size={12} />
          </button>
        </div>

        {/* Comparison Selection Indicator */}
        {comparing && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-20">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-transform ${
                isSelected
                  ? 'bg-emerald-500 text-white scale-110 shadow-lg ring-2 ring-white'
                : 'bg-black/40 text-white border-2 border-white/80'
              }`}
            >
              {isSelected ? <Icon name="check" size={16} /> : null}
            </div>
          </div>
        )}

        {/* Weight Tag on bottom of image if present */}
        {meta.weightKg && (
          <div className="absolute bottom-2 start-2 pointer-events-none z-10">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black bg-black/70 backdrop-blur-md text-white border border-white/10 shadow-xs">
              <Icon name="scale" size={10} />
              <span>{isFa ? `${toPersianDigits(meta.weightKg)} کیلو` : `${meta.weightKg} kg`}</span>
            </span>
          </div>
        )}
      </div>

      {/* 2. Bottom Meta Footer */}
      <div className="p-2.5 flex flex-col gap-0.5 bg-[var(--surface)] border-t border-[var(--sep)]">
        <div className="text-[11.5px] font-bold text-[var(--label)] truncate">
          {photo.w?.name || (isFa ? 'پایش پیشرفت بدنی' : 'Check-in')}
        </div>
        <div className="flex items-center justify-between text-[10px] text-[var(--label-3)]">
          <span className={isShared ? 'text-orange-600 dark:text-orange-400 font-bold' : ''}>
            {isShared ? (isFa ? 'ارسال به مربی' : 'Shared') : (isFa ? 'شخصی' : 'Private')}
          </span>
          {meta.notes && (
            <span className="truncate max-w-[85px] opacity-80" title={meta.notes}>
              {meta.notes}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
