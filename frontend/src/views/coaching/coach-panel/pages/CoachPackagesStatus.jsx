import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { getFreeTraineeCap } from '@domains/coaching/lib/coach-packages.js'

export function formatToman(n) {
  if (!n && n !== 0) return '–'
  return toPersianDigits(Number(n).toLocaleString('fa-IR')) + ' تومان'
}

function daysUntil(isoDate) {
  if (!isoDate) return 0
  return Math.max(0, Math.ceil((new Date(isoDate).getTime() - Date.now()) / 86400000))
}

export function SectionHeading({ icon, title, hint }) {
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

export function FestivalBanner({ festival }) {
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

export function ActiveStatusCard({ subscription, config, traineeCount = 0, onUpgrade }) {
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
