import React, { useCallback, useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { COACH_FEATURES } from '@domains/coaching/lib/coach-access.js'
import {
  DEFAULT_COACH_PACKAGE_CONFIG,
  getFreeTraineeCap,
  resolveCoachPackageConfig,
} from '@domains/coaching/lib/coach-packages.js'
import { openCoachProPaymentSheet } from './CoachProPaymentModal.jsx'

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatToman(n) {
  if (!n && n !== 0) return '—'
  return toPersianDigits(Number(n).toLocaleString('fa-IR')) + ' تومان'
}

function daysUntil(isoDate) {
  if (!isoDate) return 0
  return Math.max(0, Math.ceil((new Date(isoDate).getTime() - Date.now()) / 86400000))
}

// The dedicated-app pitch is a sales conversation, so the CTA opens Telegram with a short brief
// already typed — the coach only has to press send.
const OFFER_URL = 'https://t.me/shayanesfd?text=' + encodeURIComponent(
  'سلام، برای «اپ اختصاصی با نام و نشان خودم + فروشگاه اختصاصی» میخواستم پیشنهاد بگیرم.'
)

const OFFER_POINTS = [
  { icon: 'palette', label: 'لوگو و برند اختصاصی' },
  { icon: 'tag', label: 'فروشگاه اختصاصی' },
  { icon: 'globe', label: 'دامنه و لینک اختصاصی' },
]

// ─── Shared shells ──────────────────────────────────────────────────────────

function SectionHeading({ icon, title, hint }) {
  return (
    <div className="flex items-center gap-2 px-1">
      <span
        className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[var(--brand-blue)]"
        style={{ background: 'color-mix(in srgb, var(--brand-blue) 12%, transparent)' }}
      >
        <Icon name={icon} size={14} />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="text-[12.5px] font-black text-[var(--label)]">{title}</span>
        {hint && <span className="text-[10.5px] font-bold text-[var(--label-3)]">{hint}</span>}
      </div>
    </div>
  )
}

function Bullet({ children, tone = 'brand' }) {
  const color = tone === 'brand' ? 'text-[var(--brand-blue)]' : 'text-emerald-500'
  return (
    <li className="flex items-center gap-2 text-[11.5px] font-bold text-[var(--label-2)]">
      <Icon name="checkCircle" size={14} className={`shrink-0 ${color}`} />
      {children}
    </li>
  )
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function FestivalBanner({ festival }) {
  if (!festival?.active) return null
  return (
    <div
      dir="rtl"
      className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-l from-amber-500/12 to-transparent px-4 py-3"
    >
      <span
        className="pointer-events-none absolute -end-4 -top-6 h-20 w-20 rounded-full bg-amber-500/15 blur-2xl"
        aria-hidden="true"
      />
      <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
        <Icon name="sparkles" size={18} />
      </span>
      <div className="relative z-10 min-w-0 flex-1">
        <div className="text-[12px] font-black text-amber-700 dark:text-amber-300">
          {festival.title || 'جشنوارهٔ ویژه'}
        </div>
        <div className="mt-0.5 text-[11px] font-bold text-amber-600/80 dark:text-amber-400/80">
          {toPersianDigits(festival.discountPct)}٪ تخفیف · تا پایان {festival.endDate}
        </div>
      </div>
      <span className="relative z-10 shrink-0 rounded-full bg-amber-500 px-2.5 py-1 text-[10.5px] font-black text-white">
        فعال
      </span>
    </div>
  )
}

function QuotaBar({ used, max, label, color = 'brand' }) {
  const safeMax = Number(max) || 0
  const pct = safeMax > 0 ? Math.min(100, Math.round((Number(used) / safeMax) * 100)) : 0
  const colorMap = {
    brand: 'bg-[var(--brand-blue)]',
    emerald: 'bg-emerald-500',
    sky: 'bg-sky-500',
    amber: 'bg-amber-500',
  }
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-[var(--label-2)]">{label}</span>
        <span className="text-[11px] font-black text-[var(--label)]">
          {toPersianDigits(used)} از {toPersianDigits(max)}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
        <div
          className={`h-full rounded-full transition-all ${colorMap[color] || colorMap.brand}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function ActiveStatusCard({ subscription, config, traineeCount = 0, onUpgrade }) {
  const isPro = subscription?.tier === 'pro' && (!subscription.expiresAt || new Date(subscription.expiresAt).getTime() > Date.now())
  const days = daysUntil(subscription?.expiresAt)
  const quota = subscription?.quota || {}
  const traineeCap = getFreeTraineeCap(config)
  const atCap = traineeCount >= traineeCap

  return (
    <div
      dir="rtl"
      className="relative overflow-hidden rounded-3xl border p-5"
      style={isPro
        ? {
            borderColor: 'color-mix(in srgb, var(--brand-blue) 32%, transparent)',
            background: 'linear-gradient(135deg, color-mix(in srgb, var(--brand-blue) 14%, var(--surface)), var(--surface) 64%)',
          }
        : { borderColor: 'var(--border)', background: 'var(--surface)' }}
    >
      <span
        className="pointer-events-none absolute -end-8 -top-10 h-32 w-32 rounded-full blur-3xl"
        style={{ background: 'color-mix(in srgb, var(--brand-blue) 18%, transparent)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 mb-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${isPro ? 'text-white' : 'text-[var(--label-3)]'}`}
            style={isPro
              ? { background: 'linear-gradient(135deg, var(--brand-blue), #3b82f6)' }
              : { background: 'var(--surface-2)' }}
          >
            <Icon name={isPro ? 'sparkles' : 'creditCard'} size={18} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-black text-[var(--label)]">
                {isPro ? 'اشتراک PRO مربیان' : 'پرداخت به ازای ارسال'}
              </span>
              {isPro && (
                <span className="rounded-full bg-[var(--brand-blue)] px-2 py-0.5 text-[9.5px] font-black text-white">فعال</span>
              )}
            </div>
            {isPro && subscription?.expiresAt && (
              <div className="mt-0.5 text-[10.5px] font-bold text-[var(--brand-blue)]">
                {toPersianDigits(days)} روز باقیمانده · تا {formatJalaliNumeric?.(subscription.expiresAt) || subscription.expiresAt?.slice(0, 10)}
              </div>
            )}
            {!isPro && (
              <div className="mt-0.5 text-[10.5px] font-bold text-[var(--label-3)]">
                تا {toPersianDigits(traineeCap)} شاگرد رایگان · پنل رایگان
              </div>
            )}
          </div>
        </div>
        {!isPro && (
          <button
            type="button"
            onClick={onUpgrade}
            className="shrink-0 rounded-xl px-3.5 py-2 text-[11.5px] font-black text-white transition-transform active:scale-[0.97]"
            style={{ background: 'linear-gradient(135deg, var(--brand-blue), #3b82f6)' }}
          >
            ارتقا به PRO
          </button>
        )}
      </div>

      {isPro && (
        <div className="relative z-10 mt-3 flex flex-col gap-2.5">
          <div className="text-[11px] font-black uppercase tracking-wide text-[var(--label-3)]">
            سهمیه ماهانه ۵۰٪ تخفیف
          </div>
          <QuotaBar label="برنامه تمرینی" used={quota.workoutPlans?.used ?? 0} max={quota.workoutPlans?.max ?? config?.proQuota?.workoutPlans ?? 6} color="emerald" />
          <QuotaBar label="برنامه غذایی" used={quota.dietPlans?.used ?? 0} max={quota.dietPlans?.max ?? config?.proQuota?.dietPlans ?? 2} color="sky" />
          <QuotaBar label="برنامه مکمل" used={quota.supplementPlans?.used ?? 0} max={quota.supplementPlans?.max ?? config?.proQuota?.supplementPlans ?? 2} color="brand" />
          <QuotaBar label="پرسشنامه" used={quota.questionnaires?.used ?? 0} max={quota.questionnaires?.max ?? config?.proQuota?.questionnaires ?? 10} color="amber" />
        </div>
      )}

      {!isPro && (
        <div className="relative z-10 mt-3 flex flex-col gap-2.5">
          <div className="text-[11px] font-black uppercase tracking-wide text-[var(--label-3)]">
            سقف شاگردان رایگان
          </div>
          <QuotaBar label="شاگردان فعال" used={traineeCount} max={traineeCap} color={atCap ? 'amber' : 'brand'} />
        </div>
      )}
    </div>
  )
}

function PricingRow({ label, base, festival, festivalActive }) {
  return (
    <div dir="rtl" className="flex items-center justify-between gap-2 border-b border-[var(--sep)] py-2 last:border-0">
      <span className="text-[12px] font-bold text-[var(--label-2)]">{label}</span>
      <div className="flex items-center gap-2 text-end">
        {festivalActive && (
          <span className="text-[10.5px] font-bold text-[var(--label-3)] line-through">{formatToman(base)}</span>
        )}
        <span className="text-[12.5px] font-black text-emerald-600 dark:text-emerald-400">{formatToman(festivalActive ? festival : base)}</span>
      </div>
    </div>
  )
}

function FreePlanCard({ config, onSelectPro }) {
  const pricing = config?.pricing || DEFAULT_COACH_PACKAGE_CONFIG.pricing
  const festivalActive = config?.festival?.active
  const traineeCap = getFreeTraineeCap(config)
  return (
    <div dir="rtl" className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]">
          <Icon name="creditCard" size={15} />
        </span>
        <div>
          <div className="text-[13px] font-black text-[var(--label)]">پرداخت به ازای ارسال</div>
          <div className="text-[10.5px] font-bold text-[var(--label-3)]">پنل کاملاً رایگان</div>
        </div>
      </div>

      <div className="mb-3">
        <PricingRow label="برنامه تمرینی یا غذایی" base={pricing.sendWorkoutDiet?.base} festival={pricing.sendWorkoutDiet?.festival} festivalActive={festivalActive} />
        <PricingRow label="برنامه مکمل یا پرسشنامه" base={pricing.sendSupplementQuiz?.base} festival={pricing.sendSupplementQuiz?.festival} festivalActive={festivalActive} />
        <PricingRow label="ارزیابی بدنی یا روتین عمومی" base={0} festival={0} festivalActive={false} />
      </div>

      <ul dir="rtl" className="flex flex-col gap-2">
        {[`${toPersianDigits(traineeCap)} شاگرد رایگان`, ...(config?.planBullets?.free || [])].map(t => (
          <Bullet key={t} tone="emerald">{t}</Bullet>
        ))}
      </ul>

      <button
        type="button"
        onClick={onSelectPro}
        className="mt-auto pt-4"
      >
        <span className="block w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] py-2.5 text-center text-[12px] font-black text-[var(--label-2)] transition-transform active:scale-[0.98]">
          شروع رایگان
        </span>
      </button>
    </div>
  )
}

function ProPlanCard({ config, onUpgrade }) {
  const pricing = config?.pricing || DEFAULT_COACH_PACKAGE_CONFIG.pricing
  const festivalActive = config?.festival?.active
  const quota = config?.proQuota || DEFAULT_COACH_PACKAGE_CONFIG.proQuota
  const [cycle, setCycle] = useState('monthly')

  const price = cycle === 'halfYear'
    ? (festivalActive ? pricing.proHalfYear?.totalFestival : pricing.proHalfYear?.totalBase)
    : (festivalActive ? pricing.proMonthly?.festival : pricing.proMonthly?.base)
  const basePrice = cycle === 'halfYear' ? pricing.proHalfYear?.totalBase : pricing.proMonthly?.base

  return (
    <div
      dir="rtl"
      className="relative flex h-full flex-col overflow-hidden rounded-2xl border p-4"
      style={{
        borderColor: 'color-mix(in srgb, var(--brand-blue) 38%, transparent)',
        background: 'linear-gradient(160deg, color-mix(in srgb, var(--brand-blue) 10%, var(--surface)), var(--surface) 58%)',
      }}
    >
      <span className="pointer-events-none absolute -end-6 -top-8 h-24 w-24 rounded-full bg-[var(--brand-blue)]/10 blur-3xl" aria-hidden="true" />

      <div className="relative z-10 mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="grid h-8 w-8 place-items-center rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg, var(--brand-blue), #3b82f6)' }}
          >
            <Icon name="crown" size={15} />
          </span>
          <div>
            <div className="text-[13px] font-black text-[var(--label)]">اشتراک PRO مربیان</div>
            <div className="text-[10.5px] font-bold text-[var(--brand-blue)]">
              {toPersianDigits(quota.discountPct)}٪ تخفیف روی تمام ارسالها
            </div>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--brand-blue)] px-2.5 py-1 text-[9.5px] font-black text-white">
          پیشنهاد ویژه
        </span>
      </div>

      <div className="relative z-10 mb-3 flex gap-1 rounded-xl bg-[var(--surface-2)] p-1">
        {[
          { key: 'monthly', label: 'ماهانه' },
          { key: 'halfYear', label: '۶ ماهه (صرفهجویی بیشتر)' },
        ].map(opt => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setCycle(opt.key)}
            className={`flex-1 rounded-lg py-1.5 text-[11.5px] font-black transition-all ${cycle === opt.key ? 'bg-[var(--surface)] text-[var(--label)] shadow-sm' : 'text-[var(--label-3)]'}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="relative z-10 mb-3 flex items-baseline gap-1.5">
        {festivalActive && <span className="text-[11px] font-bold text-[var(--label-3)] line-through">{formatToman(basePrice)}</span>}
        <span className="text-[20px] font-black text-[var(--brand-blue)]">{formatToman(price)}</span>
        {cycle === 'halfYear' && <span className="text-[10px] font-bold text-[var(--label-3)]">یکجا</span>}
      </div>

      <div className="relative z-10 mb-3 flex flex-col gap-1">
        <div className="mb-1 text-[10.5px] font-black text-[var(--label-3)]">سهمیه تخفیف ماهانه:</div>
        <div className="flex flex-wrap gap-1.5">
          {[
            `${toPersianDigits(quota.workoutPlans)} برنامه تمرینی`,
            `${toPersianDigits(quota.dietPlans)} برنامه غذایی`,
            `${toPersianDigits(quota.supplementPlans)} برنامه مکمل`,
            `${toPersianDigits(quota.questionnaires)} پرسشنامه`,
          ].map(t => (
            <span
              key={t}
              className="rounded-lg px-2 py-1 text-[10.5px] font-black text-[var(--brand-blue)]"
              style={{ background: 'color-mix(in srgb, var(--brand-blue) 12%, transparent)' }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <ul dir="rtl" className="relative z-10 mb-4 flex flex-col gap-2">
        {(config?.planBullets?.pro || []).map(t => <Bullet key={t}>{t}</Bullet>)}
      </ul>

      <button
        type="button"
        onClick={() => onUpgrade(cycle)}
        className="relative z-10 mt-auto w-full rounded-xl py-3 text-[13px] font-black text-white transition-transform active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg, var(--brand-blue), #3b82f6)' }}
      >
        شروع اشتراک PRO
      </button>
    </div>
  )
}

function FeatureMatrix({ config }) {
  const freeList = config?.packageFeatures?.free || DEFAULT_COACH_PACKAGE_CONFIG.packageFeatures.free
  const proList = config?.packageFeatures?.pro || DEFAULT_COACH_PACKAGE_CONFIG.packageFeatures.pro

  return (
    <div dir="rtl" className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center gap-2 border-b border-[var(--sep)] px-4 py-3">
        <span className="grid h-7 w-7 place-items-center rounded-lg text-[var(--brand-blue)]" style={{ background: 'color-mix(in srgb, var(--brand-blue) 12%, transparent)' }}>
          <Icon name="layout" size={14} />
        </span>
        <span className="text-[12.5px] font-black text-[var(--label)]">ماتریس دسترسی فیچرها</span>
      </div>
      <div className="divide-y divide-[var(--sep)]">
        <div className="flex items-center gap-2 bg-[var(--surface-2)] px-4 py-2">
          <div className="flex-1 text-[11px] font-black text-[var(--label-3)]">ابزار</div>
          <div className="w-20 text-center text-[11px] font-black text-[var(--label-3)]">رایگان</div>
          <div className="w-20 text-center text-[11px] font-black text-[var(--brand-blue)]">PRO</div>
        </div>
        {COACH_FEATURES.map(f => (
          <div key={f.id} className="flex items-center gap-2 px-4 py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Icon name={f.icon} size={13} className="shrink-0 text-[var(--label-3)]" />
              <span className="truncate text-[11.5px] font-bold text-[var(--label-2)]">{f.label}</span>
            </div>
            <div className="flex w-20 justify-center">
              {freeList.includes(f.id)
                ? <Icon name="checkCircle" size={15} className="text-emerald-500" />
                : <Icon name="xCircle" size={15} className="text-[var(--label-4)]" />
              }
            </div>
            <div className="flex w-20 justify-center">
              {proList.includes(f.id)
                ? <Icon name="checkCircle" size={15} className="text-[var(--brand-blue)]" />
                : <Icon name="xCircle" size={15} className="text-[var(--label-4)]" />
              }
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function InvoicesTable({ invoices = [], sendsHistory = [] }) {
  const [tab, setTab] = useState('invoices')
  return (
    <div dir="rtl" className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex gap-1 border-b border-[var(--sep)] p-2">
        {[{ id: 'invoices', label: 'فاکتورهای اشتراک' }, { id: 'sends', label: 'تاریخچه ارسالها' }].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-xl py-2 text-[11.5px] font-black transition-all ${tab === t.id ? 'bg-[var(--surface-2)] text-[var(--label)]' : 'text-[var(--label-3)]'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'invoices' && (
        <div className="divide-y divide-[var(--sep)]">
          {invoices.length === 0 && (
            <div className="py-8 text-center text-[12px] font-bold text-[var(--label-3)]">فاکتوری ثبت نشده</div>
          )}
          {invoices.map(inv => (
            <div key={inv.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-black text-[var(--label)]">{inv.title}</div>
                <div className="mt-0.5 text-[10.5px] font-bold text-[var(--label-3)]">
                  {inv.date} · {inv.refId}
                </div>
              </div>
              <div className="shrink-0 text-end">
                <div className="text-[12.5px] font-black text-emerald-600 dark:text-emerald-400">{formatToman(inv.amount)}</div>
                <div className="mt-0.5 text-[10px] font-bold text-emerald-500">{inv.status === 'paid' ? 'پرداختشده' : inv.status}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'sends' && (
        <div className="divide-y divide-[var(--sep)]">
          {sendsHistory.length === 0 && (
            <div className="py-8 text-center text-[12px] font-bold text-[var(--label-3)]">تاریخچهای وجود ندارد</div>
          )}
          {sendsHistory.slice(0, 50).map(s => (
            <div key={s.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11.5px] font-black text-[var(--label)]">{s.planTitle}</div>
                <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">
                  {s.traineeName} · {s.sentAt?.slice(0, 10)}
                </div>
              </div>
              <div className="shrink-0 text-end">
                <div className={`text-[12px] font-black ${s.chargedPrice === 0 ? 'text-emerald-500' : 'text-[var(--label)]'}`}>
                  {s.chargedPrice === 0 ? 'رایگان' : formatToman(s.chargedPrice)}
                </div>
                {s.usedQuota && (
                  <div className="mt-0.5 text-[9.5px] font-bold text-[var(--brand-blue)]">سهمیه PRO</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function DedicatedAppCta() {
  return (
    <div
      dir="rtl"
      className="relative overflow-hidden rounded-3xl border p-5 text-white sm:p-6"
      style={{
        borderColor: 'color-mix(in srgb, var(--brand-blue) 45%, transparent)',
        background: 'linear-gradient(135deg, #0b1b3f 0%, #12306e 46%, #155dfc 135%)',
      }}
    >
      <span className="pointer-events-none absolute -end-10 -top-12 h-40 w-40 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -bottom-14 -start-8 h-36 w-36 rounded-full bg-[var(--brand-blue)]/40 blur-3xl" aria-hidden="true" />

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
            <Icon name="mobile" size={22} />
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-[10.5px] font-black ring-1 ring-white/15">
            پیشنهاد اختصاصی
          </span>
        </div>

        <div>
          <h3 className="text-[15px] font-black leading-snug sm:text-[16.5px]">
            اپ اختصاصی با نام و نشان خودت
          </h3>
          <p className="mt-1.5 text-[11.5px] font-bold leading-relaxed text-white/80">
            یک اپلیکیشن مستقل با برند، لوگو و فروشگاه اختصاصی شما؛ شاگردان مستقیم از استور خودتان خرید میکنند.
          </p>
        </div>

        <ul className="flex flex-wrap gap-2">
          {OFFER_POINTS.map(p => (
            <li
              key={p.label}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10.5px] font-black ring-1 ring-white/15"
            >
              <Icon name={p.icon} size={13} />
              {p.label}
            </li>
          ))}
        </ul>

        <a
          href={OFFER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-[13.5px] font-black text-[#0b1b3f] shadow-lg shadow-black/20 transition-transform active:scale-[0.98]"
        >
          <Icon name="telegram" size={17} />
          دریافت پیشنهاد
        </a>

        <p className="text-center text-[10px] font-bold text-white/60">
          پاسخگویی مستقیم در تلگرام
        </p>
      </div>
    </div>
  )
}

// ─── Pending Request Banner ──────────────────────────────────────────────────

function PendingRequestBanner({ request, onCancel }) {
  const [showSlip, setShowSlip] = useState(false)
  const isPending = request?.status === 'pending'
  const isRejected = request?.status === 'rejected'

  if (!request || (!isPending && !isRejected)) return null

  if (isRejected) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-700 dark:text-rose-300">
        <div className="flex items-center gap-2">
          <Icon name="alertCircle" size={18} className="shrink-0" />
          <span className="text-[13px] font-black">درخواست ارتقا شما تایید نشد</span>
        </div>
        <p className="text-[11.5px] font-bold">
          دلیل رد: {request.rejectReason || 'عدم تطابق فیش واریزی یا مبلغ'}
        </p>
        <span className="text-[10px] text-[var(--label-3)]">
          شماره پیگیری قبلی: {request.refNumber || '—'} · می‌توانید مجدداً از بخش پلن PRO فیش صحیح را ارسال نمایید.
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-[var(--label)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
            <Icon name="clock" size={16} />
          </span>
          <div>
            <span className="text-[13px] font-black text-amber-800 dark:text-amber-200">
              درخواست اشتراک PRO در صف بررسی ادمین است
            </span>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--label-2)]">
              <span>دوره: {request.cycle === 'halfYear' ? '۶ ماهه' : '۱ ماهه'}</span>
              <span>·</span>
              <span>مبلغ: {formatToman(request.amount)}</span>
              <span>·</span>
              <span>کد پیگیری: <strong dir="ltr" className="font-mono">{request.refNumber}</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {request.receiptImage && (
            <button
              type="button"
              onClick={() => setShowSlip(v => !v)}
              className="rounded-lg border border-amber-500/40 bg-[var(--surface)] px-2.5 py-1 text-[11px] font-black text-[var(--label)] hover:bg-[var(--surface-2)] transition-colors"
            >
              {showSlip ? 'بستن تصویر فیش' : 'مشاهده فیش'}
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-rose-500/30 bg-[var(--surface)] px-2.5 py-1 text-[11px] font-black text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 transition-colors"
          >
            لغو درخواست
          </button>
        </div>
      </div>

      {showSlip && request.receiptImage && (
        <div className="mt-1 max-w-sm overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
          <img src={request.receiptImage} alt="فیش واریزی" className="max-h-56 w-full rounded-lg object-contain" />
        </div>
      )}
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function CoachPackagesPage({ ct }) {
  const { toast } = ct || {}
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pendingRequest, setPendingRequest] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [subRes, reqRes] = await Promise.all([
        api('/api/coach/my-subscription'),
        api('/api/coach/subscription/my-request').catch(() => null),
      ])
      if (subRes?.ok) setData(subRes)
      if (reqRes?.ok) setPendingRequest(reqRes.request || null)
    } catch {
      /* noop */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const config = resolveCoachPackageConfig(data?.config)
  const sub = data?.subscription || null

  const handleUpgrade = useCallback((cycle = 'monthly') => {
    if (pendingRequest?.status === 'pending') {
      toast?.('در حال حاضر یک درخواست در انتظار تایید برای شما ثبت شده است')
      return
    }
    openCoachProPaymentSheet({
      config,
      defaultCycle: cycle,
      onSuccess: newReq => {
        setPendingRequest(newReq)
        load()
      },
    })
  }, [config, load, pendingRequest, toast])

  const handleCancelRequest = useCallback(async () => {
    if (!pendingRequest?.id) return
    try {
      const res = await api('/api/coach/subscription/cancel-request', {
        method: 'POST',
        body: JSON.stringify({ requestId: pendingRequest.id }),
      })
      if (res?.ok) {
        toast?.('درخواست با موفقیت لغو شد')
        setPendingRequest(null)
        await load()
      } else {
        toast?.(res?.error || 'خطا در لغو درخواست')
      }
    } catch {
      toast?.('خطا در ارتباط با سرور')
    }
  }, [load, pendingRequest, toast])

  if (loading) {
    return (
      <div dir="rtl" className="flex flex-col gap-3">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
        ))}
      </div>
    )
  }

  return (
    <div dir="rtl" className="flex flex-col gap-5">
      <FestivalBanner festival={config?.festival} />

      <PendingRequestBanner request={pendingRequest} onCancel={handleCancelRequest} />

      <ActiveStatusCard
        subscription={sub}
        config={config}
        traineeCount={data?.traineeCount ?? 0}
        onUpgrade={() => handleUpgrade('monthly')}
      />

      <div className="flex flex-col gap-3">
        <SectionHeading icon="creditCard" title="انتخاب پلن" hint="رایگان شروع کن، هر وقت خواستی ارتقا بده" />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <FreePlanCard config={config} onSelectPro={() => handleUpgrade('monthly')} />
          <ProPlanCard config={config} onUpgrade={handleUpgrade} />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <SectionHeading icon="layout" title="ابزار و دسترسیها" hint="هر پلن چه امکاناتی دارد" />
        <FeatureMatrix config={config} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionHeading icon="documentText" title="تاریخچه مالی" hint="فاکتورها و ارسالهای شما" />
        <InvoicesTable
          invoices={sub?.invoices || []}
          sendsHistory={sub?.sendsHistory || []}
        />
      </div>

      <DedicatedAppCta />
    </div>
  )
}
