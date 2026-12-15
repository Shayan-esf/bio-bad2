import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Streak Freeze status meter & concise rules card (2-per-month freeze engine).
 */
export default function StreakFreezeRulesCard({
  freezesRemaining = 2,
  freezesUsed = 0,
  freezeShieldActive = false,
  isFa = true,
}) {
  const allowance = 2
  const remaining = Math.max(0, Math.min(allowance, Number(freezesRemaining) || 0))
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  const rules = isFa
    ? [
        { icon: 'snowflake', text: 'ماهانه تا ۲ سپر فریز خودکار برای جلسه‌های ازدست‌رفته داری.' },
        { icon: 'calendar', text: 'روزهای استراحت و جلسات جابه‌جا شده فریز مصرف نمی‌کنند.' },
        { icon: 'flame', text: 'پس از مصرف هر ۲ فریز، زنجیره با تمرین بعدی از نو شروع می‌شود.' },
      ]
    : [
        { icon: 'snowflake', text: 'Up to 2 auto-freezes per month protect missed sessions.' },
        { icon: 'calendar', text: 'Rest days and rescheduled workouts never spend a freeze.' },
        { icon: 'flame', text: 'After both freezes are used, your streak restarts next workout.' },
      ]

  return (
    <section
      aria-labelledby="streak-freeze-rules-title"
      data-tone="cyan"
      className="card !border-0 !p-4 sm:!p-5"
    >
      <CardHeader
        title={
          <span id="streak-freeze-rules-title">
            {isFa ? 'فریز پیوستگی و قوانین زنجیره' : 'Streak Freeze & Rules'}
          </span>
        }
        subtitle={
          isFa
            ? `${fmt(remaining)} از ${fmt(allowance)} سپر فریز این ماه باقی‌مانده`
            : `${remaining} of ${allowance} monthly freezes left`
        }
        showSubtitle
        icon="snowflake"
        tone="cyan"
        showOpen={false}
        className="!mb-3.5"
        actions={
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {[0, 1].map(slot => {
              const active = slot < remaining
              return (
                <span
                  key={slot}
                  className={`size-8 rounded-xl flex items-center justify-center transition-colors ${
                    active
                      ? 'bg-cyan-500/14 text-cyan-600 dark:text-cyan-300'
                      : 'bg-[var(--surface-2)] text-[var(--label-3)] opacity-45'
                  }`}
                >
                  <Icon name="snowflake" size={14} />
                </span>
              )
            })}
          </div>
        }
      />

      {freezeShieldActive && (
        <div className="mb-3 p-3 rounded-2xl bg-cyan-500/10 flex items-center gap-2.5">
          <span className="size-8 rounded-xl bg-cyan-500/16 text-cyan-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
            <Icon name="shield" size={15} />
          </span>
          <div className="min-w-0 text-xs leading-relaxed text-cyan-950 dark:text-cyan-100">
            <span className="font-bold block">
              {isFa ? 'سپر فریز هم‌اکنون فعال است' : 'Freeze Shield Active'}
            </span>
            <span className="text-[11px] opacity-85">
              {isFa
                ? `${fmt(Math.max(1, freezesUsed))} فریز این ماه زنجیره را حفظ کرده؛ تمرین بعدی ادامه می‌دهد.`
                : `${Math.max(1, freezesUsed)} freeze protected your streak — next workout continues it.`}
            </span>
          </div>
        </div>
      )}

      <ul className="m-0 p-3 rounded-2xl bg-[var(--surface-2)]/75 list-none space-y-2.5">
        {rules.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--label-2)] font-medium"
          >
            <span className="mt-0.5 size-5 rounded-lg bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
              <Icon name={item.icon} size={11} />
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
