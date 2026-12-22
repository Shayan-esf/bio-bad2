import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { parseVideoSource } from '../lib/video-source.js'

export function SectionHeader({ icon, iconBg, iconColor, title, subtitle, badge }) {
  return (
    <div className="flex items-center justify-between gap-2.5">
      <div className="flex items-center gap-3">
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px]"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          <Icon name={icon} size={18} />
        </span>
        <div>
          <h3 className="m-0 text-[15px] font-black text-[var(--label)]">{title}</h3>
          {subtitle && <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">{subtitle}</p>}
        </div>
      </div>
      {badge && (
        <span className="shrink-0 rounded-full bg-[var(--surface-3)] px-2.5 py-1 text-[10.5px] font-black text-[var(--label-2)]">
          {badge}
        </span>
      )}
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2 text-[11.5px] font-extrabold text-[var(--label-2)]">
        <span>{label}</span>
        {hint && <span className="text-[10px] font-bold text-[var(--label-3)]">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

const inputClass =
  'h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-[12.5px] font-bold text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--brand-blue)] focus:bg-[var(--surface)]'
const areaClass =
  'w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3 text-[12.5px] font-bold leading-relaxed text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--brand-blue)] focus:bg-[var(--surface)]'

export function SourceHint({ url }) {
  if (!String(url || '').trim()) return null
  const source = parseVideoSource(url)
  const label = {
    native: 'فایل مستقیم — داخل برنامه پخش می‌شود',
    youtube: 'یوتیوب — داخل برنامه پخش می‌شود',
    vimeo: 'ویمئو — داخل برنامه پخش می‌شود',
    aparat: 'آپارات — داخل برنامه پخش می‌شود',
    external: 'لینک خارجی — فقط باز شدن در مرورگر',
  }[source.kind]
  const good = source.kind !== 'external'
  return (
    <span className={`mt-1.5 flex items-center gap-1.5 text-[10.5px] font-bold ${good ? 'text-[#15803d] dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
      <Icon name={good ? 'checkCircle' : 'warning'} size={12} />
      <span>{label}</span>
    </span>
  )
}

