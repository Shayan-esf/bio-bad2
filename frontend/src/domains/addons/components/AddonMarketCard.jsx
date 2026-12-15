import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { ADDON_ACCESS } from '@domains/addons/lib/addons-data.js'
import { addonStatusOf, ADDON_STATUS } from '@domains/addons/lib/addon-store.js'

export default function AddonMarketCard({
  addon,
  S,
  isFa,
  hasAccess,
  onSelect,
  onQuickActivate,
}) {
  const currentStatus = addonStatusOf(S, addon.id)
  const isActive = currentStatus === ADDON_STATUS.active
  const isDisabled = currentStatus === ADDON_STATUS.disabled
  const accessMeta = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free

  const name = isFa ? addon.name : addon.englishName
  const primaryColor = addon.colors?.[0] || '#0284C7'
  const secondaryColor = addon.colors?.[1] || primaryColor
  const detailsLabel = isFa ? 'جزئیات' : 'Details'
  const actionLabel = hasAccess
    ? (isFa ? 'فعال‌سازی' : 'Activate')
    : (isFa ? 'ارتقای اشتراک' : 'Upgrade')

  return (
    <article
      dir={isFa ? 'rtl' : 'ltr'}
      className="card !m-0 !border-0 !p-4 group relative isolate text-start transition-opacity active:opacity-95"
      style={{
        '--card-glow-1': `color-mix(in srgb, ${primaryColor} 20%, transparent)`,
        '--card-glow-2': `color-mix(in srgb, ${primaryColor} 6%, transparent)`,
        '--card-glow-1-dark': `color-mix(in srgb, ${primaryColor} 16%, transparent)`,
        '--card-glow-2-dark': `color-mix(in srgb, ${primaryColor} 5%, transparent)`,
      }}
    >
      <button
        type="button"
        aria-label={`${detailsLabel} ${name}`}
        onClick={onSelect}
        className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
      />

      <div className="flex items-start gap-3.5">
        <div
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-2xl text-white shadow-xs"
          style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
        >
          <Icon name={addon.icon || 'sparkles'} size={20} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="m-0 break-words text-[14px] font-extrabold leading-snug text-[var(--label)] sm:text-[15px]">
            {name}
          </h3>
          <p className="m-0 mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--label-2)]">
            {addon.tagline}
          </p>
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-black/[0.05] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-[11px]">
          {isActive ? (
            <span className="rounded-lg bg-emerald-500/12 px-2.5 py-1 font-bold text-emerald-700 dark:text-emerald-300">
              {isFa ? 'فعال' : 'Active'}
            </span>
          ) : isDisabled ? (
            <span className="rounded-lg bg-[var(--surface-2)] px-2.5 py-1 font-bold text-[var(--label-2)]">
              {isFa ? 'غیرفعال' : 'Off'}
            </span>
          ) : (
            <span className="rounded-lg px-2.5 py-1 font-bold" style={{ background: accessMeta.bg, color: accessMeta.color }}>
              {isFa ? accessMeta.label : accessMeta.labelEn}
            </span>
          )}
          {addon.needs !== 'phone' && (
            <span className="inline-flex items-center gap-1 text-[var(--label-3)] font-medium">
              <Icon name="sensors" size={12} />
              {isFa ? 'نیاز به مچ‌بند' : 'Band required'}
            </span>
          )}
        </div>

        {isActive || isDisabled ? (
          <span aria-hidden="true" className="inline-flex h-9 items-center gap-1 text-xs font-bold text-[var(--label-2)]">
            {detailsLabel}
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={13} />
          </span>
        ) : (
          <button
            type="button"
            aria-label={`${actionLabel} ${name}`}
            onClick={onQuickActivate}
            className={`relative z-20 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
              hasAccess
                ? 'bg-sky-500/12 text-sky-700 hover:bg-sky-500/18 dark:text-sky-300'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
            }`}
          >
            <Icon name={hasAccess ? 'plus' : 'lock'} size={13} />
            {actionLabel}
          </button>
        )}
      </div>
    </article>
  )
}
