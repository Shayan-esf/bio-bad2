import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { COACH_FEATURES } from '@domains/coaching/lib/coach-access.js'
import { DEFAULT_COACH_PACKAGE_CONFIG } from '@domains/coaching/lib/coach-packages.js'
import { formatToman } from './CoachPackagesStatus.jsx'

const OFFER_URL = 'https://t.me/shayanesfd?text=' + encodeURIComponent(
  'سلام، برای «اپ اختصاصی با نام و نشان خودم + فروشگاه اختصاصی» میخواستم پیشنهاد بگیرم.'
)

const OFFER_POINTS = [
  { icon: 'palette', label: 'لوگو و برند اختصاصی' },
  { icon: 'tag', label: 'فروشگاه اختصاصی' },
  { icon: 'globe', label: 'دامنه و لینک اختصاصی' },
]

export function FeatureMatrix({ config }) {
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

export function InvoicesTable({ invoices = [], sendsHistory = [] }) {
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

export function DedicatedAppCta() {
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
