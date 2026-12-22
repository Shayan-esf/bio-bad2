import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@domains/coaching/lib/format.js'

export const fa = toPersianDigits

export const STATUS_META = {
  approved: {
    label: 'منتشرشده',
    hint: 'در کاتالوگ ۳۰ روزه در دسترس شاگردان',
    dot: 'bg-emerald-500',
  },
  pending: {
    label: 'در انتظار تایید',
    hint: 'ادمین در حال بررسی پکیج است',
    dot: 'bg-amber-500',
  },
  rejected: {
    label: 'نیازمند اصلاح',
    hint: 'نظر ادمین را بخوان و دوباره ارسال کن',
    dot: 'bg-rose-500',
  },
}

export const STATUS_GROUPS = ['approved', 'pending', 'rejected'].map(id => ({ id, ...STATUS_META[id] }))

export const STEPS = [
  { title: 'انتخاب مسیر', hint: 'قالب آماده یا ساخت از صفر' },
  { title: 'شخصی‌سازی', hint: 'برنامه، قیمت و گیف اختصاصی' },
  { title: 'تایید و انتشار', hint: 'کارت در کاتالوگ ۳۰ روزه' },
]

const priceLabel = value => (Number(value) > 0 ? `${formatToman(Number(value))} تومان` : 'رایگان')

const metaChipClass =
  'inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]'

export function StatTile({ icon, label, value, tone }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}>
        <Icon name={icon} size={16} />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[10px] font-bold text-[var(--label-3)]">{label}</div>
        <div className="mt-0.5 truncate text-[13px] font-black text-[var(--label)]">{value}</div>
      </div>
    </div>
  )
}

export function SearchField({ value, onChange, placeholder }) {
  return (
    <label className="relative block w-full">
      <Icon
        name="magnifier"
        size={15}
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
      />
      <input
        type="text"
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pe-9 ps-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-amber-500/60"
      />
    </label>
  )
}

export function StatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.pending
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-black/45 px-2 py-1 text-[10px] font-black text-white backdrop-blur-md">
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}

export function CoachPackageCard({ item, onEdit, onWithdraw, onDuplicate, onOpenCatalog }) {
  const cover = item.image || item.gif
  const isApproved = item.status === 'approved'
  const isRejected = item.status === 'rejected'

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs transition-colors hover:border-amber-500/35">
      <div className="relative h-28 sm:h-32">
        {cover ? (
          <img src={cover} alt={item.title} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-amber-500/25 via-orange-500/15 to-[var(--surface-2)]">
            <Icon name="trophy" size={26} className="text-amber-600/70 dark:text-amber-300/70" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/5" />

        <div className="absolute inset-x-3 top-2.5 flex items-start justify-between gap-2">
          <StatusPill status={item.status} />
          <span className="whitespace-nowrap rounded-full bg-white/20 px-2 py-1 text-[10px] font-black text-white backdrop-blur-md">
            {priceLabel(item.price)}
          </span>
        </div>

        <div className="absolute inset-x-3 bottom-2.5">
          <div className="flex items-center gap-1 text-[10px] font-bold text-amber-200/90">
            <Icon name="layers" size={11} />
            <span className="truncate">{item.categoryLabel || item.category || 'چالش ۳۰ روزه'}</span>
          </div>
          <h3 className="m-0 mt-0.5 line-clamp-1 text-[13px] font-black text-white">{item.title}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <p className="m-0 line-clamp-2 min-h-[2.4em] text-[11px] font-bold leading-relaxed text-[var(--label-2)]">
          {item.subtitle || 'برای این پکیج توضیح کوتاهی ثبت نشده است.'}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className={metaChipClass}>
            <Icon name="calendar" size={11} />
            {fa(item.daysPerWeek || 0)} روز در هفته
          </span>
          <span className={metaChipClass}>
            <Icon name="timer" size={11} />
            {fa(item.sessionMinutes || 0)} دقیقه
          </span>
          {item.program?.days?.length > 0 && (
            <span className={metaChipClass}>
              <Icon name="list" size={11} />
              {fa(item.program.days.length)} روز برنامه
            </span>
          )}
          {item.gif && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-500/12 px-2 py-0.5 text-[10px] font-black text-amber-700 dark:text-amber-300">
              <Icon name="video" size={11} />
              گیف اختصاصی
            </span>
          )}
        </div>

        {isRejected && item.adminNote && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/8 px-2.5 py-2">
            <Icon name="info" size={13} className="mt-0.5 shrink-0 text-rose-500" />
            <div className="min-w-0">
              <div className="text-[10px] font-black text-rose-700 dark:text-rose-300">نظر ادمین</div>
              <p className="m-0 mt-0.5 line-clamp-2 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
                {item.adminNote}
              </p>
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
          {isApproved ? (
            <>
              <button
                type="button"
                onClick={onOpenCatalog}
                className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 dark:text-emerald-300"
              >
                <Icon name="chevronLeft" size={13} />
                <span>مشاهده در کاتالوگ</span>
              </button>
              <button
                type="button"
                onClick={onDuplicate}
                className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[10.5px] font-black text-[var(--label)] transition-colors hover:border-amber-500/40"
              >
                <Icon name="copy" size={12} />
                <span>نسخه جدید</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onWithdraw}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400"
              >
                <Icon name="trash" size={13} />
                <span>حذف درخواست</span>
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-amber-500/15 px-2.5 text-[10.5px] font-black text-amber-700 transition-colors hover:bg-amber-500/25 dark:text-amber-300"
              >
                <Icon name="pencil" size={12} />
                <span>{isRejected ? 'اصلاح پکیج' : 'ویرایش'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export function ReadyPackageCard({ item, onUse, onOpenCatalog }) {
  const cover = item.image || item.gif
  const highlights = Array.isArray(item.highlights) ? item.highlights.filter(Boolean).slice(0, 2) : []

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs transition-colors hover:border-indigo-500/40">
      <div className="relative h-28 sm:h-32">
        {cover ? (
          <img src={cover} alt={item.title} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-500/25 via-blue-500/15 to-[var(--surface-2)]">
            <Icon name="crown" size={26} className="text-indigo-600/70 dark:text-indigo-300/70" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/5" />

        <div className="absolute inset-x-3 top-2.5 flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-indigo-600/85 px-2 py-1 text-[10px] font-black text-white backdrop-blur-md">
            <Icon name="crown" size={11} />
            قالب آماده ادمین
          </span>
          <span className="whitespace-nowrap rounded-full bg-white/20 px-2 py-1 text-[10px] font-black text-white backdrop-blur-md">
            {priceLabel(item.price)}
          </span>
        </div>

        <div className="absolute inset-x-3 bottom-2.5">
          <div className="flex items-center gap-1 text-[10px] font-bold text-indigo-200/90">
            <Icon name="layers" size={11} />
            <span className="truncate">{item.categoryLabel || item.category || 'چالش ۳۰ روزه'}</span>
          </div>
          <h3 className="m-0 mt-0.5 line-clamp-1 text-[13px] font-black text-white">{item.title}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <p className="m-0 line-clamp-2 min-h-[2.4em] text-[11px] font-bold leading-relaxed text-[var(--label-2)]">
          {item.subtitle || 'پکیج آماده بیوپاد برای شروع سریع چالش ۳۰ روزه'}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className={metaChipClass}>
            <Icon name="calendar" size={11} />
            {fa(item.daysPerWeek || 0)} روز در هفته
          </span>
          <span className={metaChipClass}>
            <Icon name="timer" size={11} />
            {fa(item.sessionMinutes || 0)} دقیقه
          </span>
          {item.program?.days?.length > 0 && (
            <span className={metaChipClass}>
              <Icon name="list" size={11} />
              {fa(item.program.days.length)} روز برنامه
            </span>
          )}
          {item.level && (
            <span className={metaChipClass}>
              <Icon name="target" size={11} />
              {item.level}
            </span>
          )}
          {Number(item.participantsCount) > 0 && (
            <span className={metaChipClass}>
              <Icon name="person" size={11} />
              {fa(Number(item.participantsCount).toLocaleString('en-US'))} نفر
            </span>
          )}
        </div>

        {highlights.length > 0 && (
          <ul className="m-0 space-y-1 p-0">
            {highlights.map(highlight => (
              <li key={highlight} className="flex items-start gap-1.5 text-[10.5px] font-bold text-[var(--label-2)]">
                <Icon name="check" size={11} className="mt-0.5 shrink-0 text-emerald-500" />
                <span className="line-clamp-1">{highlight}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
          <button
            type="button"
            onClick={onOpenCatalog}
            aria-label="مشاهده قالب در کاتالوگ"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
          >
            <Icon name="eye" size={13} />
          </button>
          <button
            type="button"
            onClick={onUse}
            className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-indigo-600 px-3 text-[10.5px] font-black text-white shadow-sm shadow-indigo-600/25 transition-colors hover:bg-indigo-500"
          >
            <Icon name="plus" size={12} />
            <span>استفاده و شخصی‌سازی</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export function EmptyPanel({ icon, title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-10 text-center">
      <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
        <Icon name={icon} size={22} />
      </span>
      <div className="text-sm font-black text-[var(--label)]">{title}</div>
      <p className="mx-auto mt-1 max-w-sm text-[11px] font-bold leading-relaxed text-[var(--label-3)]">{description}</p>
      {action ? <div className="mt-3 flex flex-wrap items-center justify-center gap-2">{action}</div> : null}
    </div>
  )
}
