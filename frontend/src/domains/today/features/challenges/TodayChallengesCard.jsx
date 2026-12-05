import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { CardOpenButton } from '@shared/ui'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatRemainingDays } from '../../../challenges/lib/challenges-model.js'
import { useChallenges } from '../../../challenges/index.js'

/**
 * TodayChallengesCard
 * Clean, glanceable Home widget matching CalorieTodayCard & Glp1TodayCard in blue.
 */
export default function TodayChallengesCard({ className = '' }) {
  const {
    today,
    joinedActive,
    discoverList,
    checkedInTodayCount,
  } = useChallenges()

  const [activeIdx, setActiveIdx] = useState(0)

  const displayList = joinedActive.length > 0 ? joinedActive : discoverList.slice(0, 2)
  const safeIdx = activeIdx < displayList.length ? activeIdx : 0
  const curCh = displayList[safeIdx] || null

  if (!curCh) return null

  const isJoined = curCh.isJoined || Boolean(curCh.myProgress)
  const myProg = curCh.myProgress || { progressPct: 0, currentVal: 0 }
  const pct = Math.min(100, myProg.progressPct || 0)
  const checkedToday = isJoined && myProg.lastCheckinDate === today

  const subtitle = joinedActive.length > 0
    ? `${toPersianDigits(joinedActive.length)} چالش فعال · ${toPersianDigits(checkedInTodayCount)} مورد امروز ثبت شده`
    : 'برای شروع رقابت وارد یک چالش شو'

  const statusText = !isJoined
    ? `هدف: ${toPersianDigits(curCh.targetValue)} ${curCh.targetUnit}`
    : checkedToday
      ? 'پیشرفت امروز ثبت شد'
      : formatRemainingDays(curCh.endDate)

  return (
    <section
      className={`card blue relative isolate mb-4 p-4 ${className}`}
      data-tone="blue"
      dir="rtl"
      aria-label="چالش‌های ورزشی"
    >
      {/* 1. Standardized Header Row */}
      <header className="flex items-center justify-between gap-2.5">
        <CardIcon name="trophy" tone="blue" size="md" />
        <div className="min-w-0 flex-1 text-start">
          <h3 className="m-0 text-start text-sm font-extrabold text-[var(--label)]">
            چالش‌های ورزشی
          </h3>
          <p className="m-0 mt-0.5 text-start text-xs leading-relaxed text-[var(--label-2)]">
            {subtitle}
          </p>
        </div>

        <CardOpenButton
          as={Link}
          to="/challenges"
          size="sm"
          label="مشاهده جزئیات چالش‌ها"
        />
      </header>

      {/* 2. Clean Blue Summary Box */}
      <div className="my-3 rounded-2xl bg-blue-500/[0.08] p-3">
        <p className="m-0 truncate text-xs font-bold text-[var(--label-2)]">
          {curCh.title}
        </p>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <strong className="text-2xl font-black leading-none text-[var(--label)]">
            {isJoined ? `${toPersianDigits(pct)}٪` : toPersianDigits(curCh.targetValue)}
          </strong>
          <span className="text-xs text-[var(--label-2)]">
            {isJoined
              ? `${toPersianDigits(myProg.currentVal || 0)} از ${toPersianDigits(curCh.targetValue)} ${curCh.targetUnit}`
              : curCh.targetUnit}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={`پیشرفت ${curCh.title}`}
          aria-valuenow={isJoined ? pct : 0}
          aria-valuemin={0}
          aria-valuemax={100}
          className="my-2.5 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
        >
          <div
            className="h-full rounded-full bg-blue-600 motion-safe:transition-[width]"
            style={{ width: `${isJoined ? pct : 0}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-semibold text-[var(--label-2)]">
          <p className="m-0">{statusText}</p>
          {displayList.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveIdx((safeIdx + 1) % displayList.length)}
              className="cursor-pointer font-black text-blue-700 hover:underline dark:text-blue-300"
            >
              بعدی ({toPersianDigits(safeIdx + 1)}/{toPersianDigits(displayList.length)})
            </button>
          )}
        </div>
      </div>

      {/* 3. Minimal 2-Tile Footer matching Glp1TodayCard */}
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-xs font-bold text-[var(--label)]">شرکت‌کنندگان</p>
          <p className="m-0 mt-1 text-xs tabular-nums text-[var(--label-2)]">
            {toPersianDigits(curCh.participants?.length || 0)} نفر در رقابت
          </p>
        </li>
        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-xs font-bold text-[var(--label)]">جایزه تکمیل</p>
          <p className="m-0 mt-1 truncate text-xs text-[var(--label-2)]">
            {curCh.badgeTitle || 'مدال افتخار'}
          </p>
        </li>
      </ul>
    </section>
  )
}
