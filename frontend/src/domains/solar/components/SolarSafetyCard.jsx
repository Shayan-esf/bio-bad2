import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SOLAR_SPF_THRESHOLD } from '../lib/solar-model.js'

const n = value => toPersianDigits(value)

export default function SolarSafetyCard({ isFa }) {
  return (
    <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
      <div className="flex items-center gap-2">
        <span
          className="grid h-8 w-8 place-items-center rounded-xl"
          style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
        >
          <Icon name="shield" size={16} />
        </span>
        <div className="text-[13px] font-black text-[var(--label)]">
          {t("Lotion & skin protection")}
        </div>
      </div>
      <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
        {[
          {
            icon: 'shieldCheck',
            text: isFa
              ? `لوسیون با SPF حداقل ${n(SOLAR_SPF_THRESHOLD)} برای هر جلسه؛ SPF ۳۰ برای پوست روشن یا حساس.`
              : `Use lotion with SPF ${SOLAR_SPF_THRESHOLD}+ per session; SPF 30 for fair or sensitive skin.`,
          },
          {
            icon: 'clock',
            text: isFa
              ? 'لوسیون را ۱۵ تا ۲۰ دقیقه قبل از ورود بزن و بعد از هر ۲ جلسه تجدید کن.'
              : 'Apply 15–20 minutes before exposure and reapply after every two sessions.',
          },
          {
            icon: 'sun',
            text: isFa
              ? 'در UV بالای ۷ جلسه را کوتاه‌تر کن و نواحی حساس مثل صورت را بپوشان.'
              : 'Above UV 7 keep sessions short and cover sensitive areas such as the face.',
          },
          {
            icon: 'drop',
            text: isFa
              ? 'بعد از جلسه مرطوب‌کننده بزن و آب بدنت را جبران کن.'
              : 'Moisturise after each session and rehydrate.',
          },
        ].map(item => (
          <li key={item.icon} className="flex items-start gap-2 text-[11.5px] font-medium leading-relaxed text-[var(--label-2)]">
            <Icon name={item.icon} size={14} className="mt-0.5 shrink-0 text-[var(--label-3)]" />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
