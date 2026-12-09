import React, { useMemo, useState } from 'react'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { fmtDateRange } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  buildMuscleMapTimeline,
  MUSCLE_TIMELINE_INTERVALS,
} from '../../lib/muscle-map-timeline.js'

export default function ProgressPhotosMuscleTimeline({
  workouts = [],
  body = 'male',
  isFa = true,
}) {
  const [intervalDays, setIntervalDays] = useState(15)
  const [isCustom, setIsCustom] = useState(false)
  const [customInput, setCustomInput] = useState('45')
  const [selectedByBucket, setSelectedByBucket] = useState({})

  const effectiveDays = useMemo(() => {
    if (!isCustom) return intervalDays
    const n = parseInt(customInput, 10)
    return Number.isFinite(n) && n >= 1 ? Math.min(365, n) : intervalDays
  }, [isCustom, customInput, intervalDays])

  const buckets = useMemo(
    () => buildMuscleMapTimeline(workouts, effectiveDays),
    [workouts, effectiveDays]
  )

  const handleSelectPreset = days => {
    setIsCustom(false)
    setIntervalDays(days)
  }

  const handleToggleMuscle = (bucketId, slug) => {
    setSelectedByBucket(prev => ({
      ...prev,
      [bucketId]: prev[bucketId] === slug ? null : slug,
    }))
  }

  const spanBadgeText = isFa
    ? `${toPersianDigits(effectiveDays)} روز`
    : `${effectiveDays}d`

  return (
    <div className="space-y-4 pb-10">
      {/* Subtitle */}
      <p className="text-xs font-medium text-[var(--label-2)] m-0 px-0.5">
        {isFa
          ? 'ساخته‌شده از ست‌های تمرینی شما، بدون نیاز به آپلود عکس.'
          : 'Built from your own sets, nothing to upload.'}
      </p>

      {/* Grouping Interval Selector */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold tracking-wider uppercase text-[var(--label-3)] px-0.5">
          {isFa ? 'گروه‌بندی هر · روز' : 'GROUP EVERY · DAYS'}
        </div>

        <div className="pp-pill-bar" role="group" aria-label={isFa ? 'بازه روزانه نقشه عضلانی' : 'Group interval days'}>
          {MUSCLE_TIMELINE_INTERVALS.map(days => {
            const active = !isCustom && intervalDays === days
            return (
              <button
                key={days}
                type="button"
                onClick={() => handleSelectPreset(days)}
                className={`pp-pill-option ${active ? 'is-active' : ''}`}
                aria-pressed={active}
              >
                {isFa ? toPersianDigits(days) : days}
              </button>
            )
          })}
          <button
            type="button"
            onClick={() => setIsCustom(true)}
            className={`pp-pill-option ${isCustom ? 'is-active' : ''}`}
            aria-pressed={isCustom}
          >
            {isFa ? 'دلخواه' : 'Custom'}
          </button>
        </div>

        {isCustom && (
          <div className="flex items-center gap-2 pt-1 px-0.5">
            <label className="text-xs font-bold text-[var(--label-2)] shrink-0">
              {isFa ? 'تعداد روز بازه:' : 'Days per window:'}
            </label>
            <input
              type="number"
              min={1}
              max={365}
              value={customInput}
              onChange={e => setCustomInput(e.target.value)}
              className="w-24 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--sep)] text-xs font-bold text-[var(--label)] text-center focus:outline-hidden focus:border-orange-500"
            />
            <span className="text-[11px] text-[var(--label-3)]">
              {isFa ? 'روز (۱ تا ۳۶۵)' : 'days (1–365)'}
            </span>
          </div>
        )}
      </div>

      {/* Volume Scale Legend */}
      <div className="flex items-center gap-3 px-0.5 pt-1">
        <span className="text-[11px] font-semibold text-[var(--label-3)] shrink-0">
          {isFa ? 'بدون تمرین' : 'Untouched'}
        </span>
        <div className="pp-heat-bar" aria-hidden="true">
          <span className="pp-heat-seg l0" />
          <span className="pp-heat-seg l1" />
          <span className="pp-heat-seg l2" />
          <span className="pp-heat-seg l3" />
          <span className="pp-heat-seg l4" />
        </div>
        <span className="text-[11px] font-semibold text-[var(--label-3)] shrink-0">
          {isFa ? 'حجم کامل' : 'Full volume'}
        </span>
      </div>

      {/* Timeline */}
      {buckets.length === 0 ? (
        <div className="pp-muscle-card text-center space-y-3 my-2">
          <BodyMap load={{}} body={body} />
          <div className="space-y-1 pt-1">
            <div className="text-sm font-black text-[var(--label)]">
              {isFa ? 'هنوز تمرینی برای رسم نقشه عضلانی ثبت نشده' : 'No logged sets yet'}
            </div>
            <p className="text-xs text-[var(--label-3)] m-0 max-w-xs mx-auto">
              {isFa
                ? 'با ثبت اولین جلسه تمرین، نقشه حرارتی حجم عضلات شما به‌صورت خودکار در بازه‌های زمانی ساخته می‌شود.'
                : 'Complete a workout to automatically build your period-by-period muscle volume map.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="pt-1">
          {buckets.map((bucket, idx) => {
            const isLast = idx === buckets.length - 1
            const selectedSlug = selectedByBucket[bucket.id] || null
            const selectedSets = selectedSlug ? Math.round((bucket.load[selectedSlug] || 0) * 10) / 10 : 0
            const rangeText = fmtDateRange(bucket.startISO, bucket.endISO, false)
            const sessionsText = isFa
              ? `${toPersianDigits(bucket.sessionsCount)} جلسه`
              : `${bucket.sessionsCount} ${bucket.sessionsCount === 1 ? 'session' : 'sessions'}`

            return (
              <div key={bucket.id} className="pp-timeline-item">
                {/* Timeline rail */}
                <div className="pp-timeline-rail" aria-hidden="true">
                  <span className="pp-timeline-dot" />
                  {!isLast && (
                    <div className="pp-timeline-line">
                      <span className="pp-timeline-span-badge">{spanBadgeText}</span>
                    </div>
                  )}
                </div>

                {/* Bucket Content */}
                <div className={isLast ? 'pb-2' : 'pb-6'}>
                  <div className="flex items-baseline justify-between gap-2 mb-2.5">
                    <h3 className="text-[14px] font-black text-[var(--label)] m-0 tracking-tight">
                      {rangeText}
                    </h3>
                    <span className="text-[11.5px] font-semibold text-[var(--label-3)] shrink-0">
                      {sessionsText}
                    </span>
                  </div>

                  <div className="pp-muscle-card">
                    <BodyMap
                      load={bucket.load}
                      body={body}
                      className="tappable"
                      selected={selectedSlug}
                      onMuscle={slug => handleToggleMuscle(bucket.id, slug)}
                    />

                    {selectedSlug && (
                      <div className="mt-3 pt-2.5 border-t border-[var(--sep)] flex items-center justify-between text-xs px-1">
                        <span className="font-black text-[var(--label)]">
                          {t(MUSCLE_NAME[selectedSlug] || selectedSlug)}
                        </span>
                        <span className="font-bold text-orange-400">
                          {isFa
                            ? `${toPersianDigits(selectedSets)} ست مؤثر`
                            : `${selectedSets} effective sets`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
