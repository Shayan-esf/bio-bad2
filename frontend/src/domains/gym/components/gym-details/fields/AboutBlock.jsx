import React from 'react'
import { Block } from '../GymDetailsPrimitives.jsx'

export default function AboutBlock({ values, patch }) {
  return (
    <Block
      icon="note"
      title="اطلاعات تکمیلی درباره باشگاه و مدیریت"
      hint="سال تأسیس، متراژ کل سالن و پیام اختصاصی مدیریت به اعضا"
      tone="sky"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">سال تأسیس یا سابقه فعالیت</label>
          <input
            type="text"
            value={values.establishedYear || ''}
            onChange={e => patch({ establishedYear: e.target.value })}
            placeholder="مثال: ۱۳۸۸ یا بیش از ۱۰ سال سابقه"
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">متراژ کل سالن (متر مربع)</label>
          <input
            type="number"
            min="0"
            value={values.hallArea || ''}
            onChange={e => patch({ hallArea: e.target.value })}
            placeholder="مثال: ۱۲۰۰"
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50 font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">پیام و نقل‌قول مدیریت به ورزشکاران</label>
        <textarea
          value={values.managerQuote || ''}
          onChange={e => patch({ managerQuote: e.target.value })}
          rows={2}
          placeholder="مثال: هدف ما ارائه مدرن‌ترین استانداردهای تمرینی در محیطی امن و حرفه‌ای است."
          className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none resize-none focus:border-blue-500/50 transition-colors"
        />
      </div>
    </Block>
  )
}