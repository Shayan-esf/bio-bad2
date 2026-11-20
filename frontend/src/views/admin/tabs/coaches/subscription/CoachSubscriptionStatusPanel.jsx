import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatSubscriptionDay } from '../coach-subscription-helper.js'

function Fact({ label, value, mono = false }) {
  return (
    <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2">
      <div className="text-[10px] font-bold text-[var(--label-3)]">{label}</div>
      <div className={'mt-0.5 text-[11.5px] font-black text-[var(--label)]' + (mono ? ' tabular-nums' : '')}>
        {value || '—'}
      </div>
    </div>
  )
}

/**
 * What the admin sees first: whether the coach has PRO, how much of it is left, and how the
 * monthly quota has been spent. `meta` comes from getCoachSubscriptionMeta so the numbers here
 * and the badge on the coach row can never disagree.
 */
export default function CoachSubscriptionStatusPanel({ coach, meta, quotaRows = [], onOpenManage }) {
  const heroTone = meta.isPro
    ? 'border-purple-500/25 bg-gradient-to-bl from-purple-500/12 via-purple-500/5 to-transparent'
    : meta.isExpired
      ? 'border-rose-500/25 bg-gradient-to-bl from-rose-500/12 via-rose-500/5 to-transparent'
      : 'border-[var(--sep)] bg-[var(--surface-2)]'

  const quotaTotal = quotaRows.reduce((sum, row) => sum + row.max, 0)

  return (
    <div className="flex flex-col gap-3">
      <section className={`rounded-2xl border p-4 ${heroTone}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`grid h-8 w-8 place-items-center rounded-xl ${meta.isPro ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                <Icon name={meta.isPro ? 'crown' : meta.isExpired ? 'hourglass' : 'creditCard'} size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-black text-[var(--label)]">{meta.label}</div>
                <div className="mt-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                  {meta.isPro
                    ? (meta.hasExpiry
                      ? `${meta.cycleLabel} · ${toPersianDigits(meta.elapsedDays)} روز از ${toPersianDigits(meta.totalDays)} سپری شده`
                      : 'اشتراک PRO فعال بدون تاریخ انقضا')
                    : meta.isExpired
                      ? 'دسترسی PRO پایان یافته است'
                      : 'بدون اشتراک فعال؛ پرداخت به ازای هر ارسال'}
                </div>
              </div>
            </div>
          </div>

          {meta.isPro && meta.hasExpiry && (
            <div className="text-center">
              <div className="text-3xl font-black leading-none tabular-nums text-purple-600 dark:text-purple-400">
                {toPersianDigits(meta.daysRemaining)}
              </div>
              <div className="mt-1 text-[10px] font-bold text-[var(--label-2)]">روز باقی‌مانده</div>
            </div>
          )}

          {meta.isExpired && (
            <span className="rounded-full bg-rose-500/12 px-3 py-1 text-[10.5px] font-black text-rose-600 dark:text-rose-400">
              منقضی شده
            </span>
          )}
          {meta.isEndingSoon && (
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-[10.5px] font-black text-amber-700 dark:text-amber-400">
              کمتر از یک هفته مانده
            </span>
          )}
        </div>

        {meta.isPro && meta.hasExpiry && (
          <>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-3)]" role="presentation">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${meta.isEndingSoon ? 'bg-amber-500' : 'bg-purple-500'}`}
                style={{ width: `${meta.remainingPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] font-bold text-[var(--label-3)]">
              <span>{toPersianDigits(meta.remainingPct)}٪ از دوره باقی مانده</span>
              <span>اعتبار تا {meta.expiresAtJalali || '—'}</span>
            </div>
          </>
        )}

        {!meta.isPro && (
          <button
            type="button"
            onClick={onOpenManage}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-blue)] px-3 py-2 text-[11.5px] font-black text-white active:scale-[0.98] transition-transform"
          >
            <Icon name="sparkles" size={13} />
            {meta.isExpired ? 'تمدید اشتراک PRO' : 'اعطای اشتراک PRO'}
          </button>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5">
        <div className="mb-2.5 flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
          <Icon name="calendar" size={13} className="text-[var(--label-3)]" />
          مشخصات دوره
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Fact label="پلن فعلی" value={meta.isPro ? 'PRO' : meta.isExpired ? 'پایان‌یافته' : 'رایگان'} />
          <Fact label="نوع دوره" value={meta.cycleLabel} />
          <Fact label="شروع دوره" value={meta.startedAtJalali} mono />
          <Fact label="پایان اعتبار" value={meta.expiresAtJalali} mono />
          <Fact label="آخرین به‌روزرسانی" value={meta.updatedAtJalali} mono />
          <Fact label="آخرین تغییر توسط" value={meta.updatedByAdmin || '—'} />
        </div>
        {coach?.joinDate && (
          <div className="mt-2 text-[10px] font-bold text-[var(--label-3)]">
            عضویت مربی از {formatSubscriptionDay(coach.joinDate)}
          </div>
        )}
      </section>

      {quotaTotal > 0 && (
        <section className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5">
          <div className="mb-1 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
              <Icon name="layers" size={13} className="text-[var(--label-3)]" />
              سهمیه ماهانه PRO
            </div>
            <span className="text-[10px] font-bold text-[var(--label-3)]">
              {meta.isPro ? 'دوره جاری' : 'دوره پایان‌یافته'}
            </span>
          </div>
          <div className="flex flex-col divide-y divide-[var(--sep)]">
            {quotaRows.map(row => (
              <div key={row.key} className="py-2 first:pt-1 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--label-2)]">
                    <Icon name={row.icon} size={12} className="text-[var(--label-3)]" />
                    {row.label}
                  </span>
                  <span className="text-[10.5px] font-black tabular-nums text-[var(--label)]">
                    {row.usedText} از {row.maxText}
                    <span className="ms-1 font-bold text-[var(--label-3)]">· {row.remainingText} باقی</span>
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <div
                    className={`h-full rounded-full ${row.pct >= 100 ? 'bg-rose-500' : row.pct >= 75 ? 'bg-amber-500' : 'bg-[var(--brand-blue)]'}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
