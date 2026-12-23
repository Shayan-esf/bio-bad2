import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DEFAULT_COACH_PACKAGE_CONFIG, getFreeTraineeCap } from '@domains/coaching/lib/coach-packages.js'
import { formatToman } from './CoachPackagesStatus.jsx'

function Bullet({ children, tone = 'brand' }) {
  const color = tone === 'brand' ? 'text-[var(--brand-blue)]' : 'text-emerald-500'
  return (
    <li className="flex items-center gap-2 text-[11.5px] font-bold text-[var(--label-2)]">
      <Icon name="checkCircle" size={14} className={`shrink-0 ${color}`} />
      {children}
    </li>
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

export function FreePlanCard({ config, onSelectPro }) {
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

export function ProPlanCard({ config, onUpgrade }) {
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
