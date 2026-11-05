import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachClassesSummaryCard({ classes = [], onOpenClasses }) {
  const visible = classes.slice(0, 3)

  return (
    <section className="coach-card">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="coach-section-title">کلاس‌های در جریان</h2>
          <p className="coach-section-sub">
            {classes.length > 0
              ? `${toPersianDigits(classes.length)} کلاس فعال · کمترین سهمیه باقی‌مانده`
              : 'هنوز کلاسی ثبت نشده'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenClasses}
          className="shrink-0 cursor-pointer text-[11px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          همه کلاس‌ها
        </button>
      </div>

      {visible.length === 0 ? (
        <button
          type="button"
          onClick={onOpenClasses}
          className="mt-3 flex w-full cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)] px-3 py-3 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          <Icon name="plus" size={14} />
          <span>ثبت اولین کلاس</span>
        </button>
      ) : (
        <ul className="mt-3 m-0 list-none space-y-2 p-0">
          {visible.map(cls => {
            const booked = Number(cls.booked) || 0
            const capacity = Number(cls.capacity) || 0
            const ratio = capacity > 0 ? Math.min(100, Math.round((booked / capacity) * 100)) : 0
            return (
              <li key={cls.id} className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="line-clamp-1 text-[11.5px] font-extrabold text-[var(--label)]">
                    {cls.title}
                  </span>
                  <span className="shrink-0 text-[10px] font-black text-amber-600 dark:text-amber-400">
                    {toPersianDigits(cls.remainingSessions || 0)} جلسه
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-[var(--label-3)]">
                  <span className="truncate">{cls.schedule}</span>
                  <span className="shrink-0 font-bold">
                    {toPersianDigits(booked)}/{toPersianDigits(capacity)}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <div
                    className="h-full rounded-full bg-[var(--label-2)]"
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
