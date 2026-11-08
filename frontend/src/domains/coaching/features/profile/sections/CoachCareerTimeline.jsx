import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { normalizeCareerTimeline } from '@domains/coaching/lib/coach-career.js'
import { Section } from './Section.jsx'

export function CoachCareerTimeline({
  timeline = [],
  coach = {},
  isFa = true,
  initialExpanded = false,
}) {
  const [expanded, setExpanded] = useState(initialExpanded)

  const items = normalizeCareerTimeline(
    {
      ...coach,
      careerTimeline: Array.isArray(timeline) && timeline.length > 0 ? timeline : coach.careerTimeline,
    },
    isFa
  )

  if (!items || items.length === 0) return null

  // By default, show top 2 entries to avoid cluttering the profile page
  const visibleItems = expanded ? items : items.slice(0, 2)
  const hasMore = items.length > 2
  const currentClubItem = items.find(it => it.isCurrent) || items[0]
  const expYears = Number(coach.experienceYears) || 0

  return (
    <Section
      icon="briefcase"
      title={isFa ? 'مسیر حرفه‌ای و فعالیت در باشگاه‌ها' : 'Career Path & Club Tenures'}
      hint={
        isFa
          ? `سوابق مربیگری و همکاری در ${toPersianDigits(items.length)} باشگاه و مجموعه ورزشی`
          : `Coaching background across ${items.length} fitness clubs`
      }
      tone="amber"
    >
      {/* Top summary row — concise & uncluttered */}
      <div className="mb-3.5 flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[11px]">
        {currentClubItem && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>
              {isFa ? 'باشگاه فعال فعلی:' : 'Current Gym:'} {currentClubItem.club}
            </span>
          </div>
        )}

        {expYears > 0 && (
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-3)] text-[var(--label)] font-semibold">
            <Icon name="medal" size={12} className="text-amber-500" />
            <span>
              {isFa ? `${toPersianDigits(expYears)} سال سابقه مربیگری` : `${expYears} yrs coaching experience`}
            </span>
          </div>
        )}

        <div className="ms-auto inline-flex items-center gap-1 text-[10.5px] text-[var(--label-3)] font-medium">
          <Icon name="building" size={12} />
          <span>
            {isFa
              ? `${toPersianDigits(items.length)} مرکز همکار`
              : `${items.length} affiliated clubs`}
          </span>
        </div>
      </div>

      {/* Vertical Interactive Timeline */}
      <ol className="relative m-0 p-0 list-none space-y-3">
        {visibleItems.map((item, index) => {
          const isLast = index === visibleItems.length - 1
          return (
            <li key={item.id || `${item.club}-${index}`} className="relative flex gap-3 sm:gap-3.5">
              {/* Timeline continuous connector line */}
              {!isLast && (
                <span className="absolute top-6 start-3 sm:start-3.5 bottom-0 w-px bg-gradient-to-b from-amber-500/35 via-[var(--sep)] to-transparent" />
              )}

              {/* Timeline Node Icon/Dot */}
              <div className="relative z-10 flex-shrink-0 mt-0.5">
                <div
                  className={`w-6 sm:w-7 h-6 sm:h-7 rounded-full flex items-center justify-center transition-transform ${
                    item.isCurrent
                      ? 'bg-emerald-500 text-stone-950 shadow-sm shadow-emerald-500/30 ring-3 ring-emerald-500/20'
                      : 'bg-[var(--surface-3)] text-[var(--label-2)] border border-[var(--sep)]'
                  }`}
                >
                  <Icon
                    name={item.isCurrent ? 'dumbbell' : 'building'}
                    size={item.isCurrent ? 12 : 11}
                  />
                </div>
              </div>

              {/* Timeline Item Content Card */}
              <div
                className={`flex-1 rounded-xl p-3 sm:p-3.5 border transition-all ${
                  item.isCurrent
                    ? 'bg-gradient-to-br from-emerald-500/5 via-[var(--surface-2)] to-transparent border-emerald-500/30 shadow-xs'
                    : 'bg-[var(--surface-2)]/60 border-[var(--sep)]'
                }`}
              >
                {/* Header: Club title & Badges & Period */}
                <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="text-[12.5px] sm:text-[13px] font-black text-[var(--label)] m-0">
                      {item.club}
                    </h4>
                    {item.isCurrent && (
                      <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {isFa ? 'همکاری جاری' : 'Active'}
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] sm:text-[10.5px] font-bold text-[var(--label-3)] tabular-nums">
                    {item.period}
                  </span>
                </div>

                {/* Role / Job Title */}
                <div className="mt-1 flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-bold text-amber-600 dark:text-amber-400">
                  <Icon name="briefcase" size={11} className="shrink-0" />
                  <span>{item.role}</span>
                </div>

                {/* Location */}
                {item.location && (
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-[var(--label-3)]">
                    <Icon name="mapPin" size={10} className="shrink-0 opacity-70" />
                    <span>{item.location}</span>
                  </div>
                )}

                {/* Description */}
                {item.description && (
                  <p className="mt-1.5 text-[11px] sm:text-[11.5px] text-[var(--label-2)] leading-relaxed m-0 font-normal">
                    {item.description}
                  </p>
                )}

                {/* Highlights tags */}
                {item.highlights && item.highlights.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {item.highlights.map((hl, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--label)] bg-[var(--surface-3)] px-2 py-0.5 rounded-md border border-[var(--sep)]/60"
                      >
                        <Icon name="check" size={10} className="text-emerald-500 shrink-0" />
                        <span>{hl}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      {/* Show more / Show less toggle button — keeps the profile neat & uncluttered */}
      {hasMore && (
        <div className="mt-3.5 pt-2 border-t border-[var(--sep)]/70 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded(prev => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[11px] sm:text-[11.5px] font-bold text-[var(--label)] transition-colors cursor-pointer active:scale-[0.98]"
          >
            <span>
              {expanded
                ? isFa
                  ? 'نمایش خلاصه سوابق'
                  : 'Show less'
                : isFa
                  ? `مشاهده تمام مسیر حرفه‌ای (${toPersianDigits(items.length - 2)} باشگاه دیگر)`
                  : `Show full career history (${items.length - 2} more)`}
            </span>
            <Icon
              name={expanded ? 'chevronUp' : 'chevronDown'}
              size={13}
              className="text-[var(--label-3)] transition-transform"
            />
          </button>
        </div>
      )}
    </Section>
  )
}
