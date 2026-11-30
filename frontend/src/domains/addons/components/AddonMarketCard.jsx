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
      className="group relative isolate rounded-3xl bg-[var(--surface-card)] p-4 text-start shadow-sm transition-shadow hover:shadow-md"
      style={{
        backgroundImage: `radial-gradient(ellipse at top ${isFa ? 'right' : 'left'}, color-mix(in srgb, ${primaryColor} 13%, transparent), transparent 66%)`,
      }}
    >
      <button
        type="button"
        aria-label={`${detailsLabel} ${name}`}
        onClick={onSelect}
        className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
      />

      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-2xl text-white shadow-sm"
          style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
        >
          <Icon name={addon.icon || 'sparkles'} size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="m-0 break-words text-sm font-extrabold leading-6 text-[var(--label)] sm:text-base">
            {name}
          </h3>
          <p className="m-0 mt-0.5 line-clamp-2 text-xs leading-5 text-[var(--label-2)] sm:text-sm">
            {addon.tagline}
          </p>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          {isActive ? (
            <span className="rounded-full bg-emerald-500/12 px-2 py-1 font-bold text-emerald-700 dark:text-emerald-300">
              {isFa ? 'فعال' : 'Active'}
            </span>
          ) : isDisabled ? (
            <span className="rounded-full bg-[var(--surface-3)] px-2 py-1 font-bold text-[var(--label-2)]">
              {isFa ? 'غیرفعال' : 'Off'}
            </span>
          ) : (
            <span className="rounded-full px-2 py-1 font-bold" style={{ background: accessMeta.bg, color: accessMeta.color }}>
              {isFa ? accessMeta.label : accessMeta.labelEn}
            </span>
          )}
          {addon.needs !== 'phone' && (
            <span className="inline-flex items-center gap-1 text-[var(--label-2)]">
              <Icon name="sensors" size={13} />
              {isFa ? 'نیاز به مچ‌بند' : 'Band required'}
            </span>
          )}
        </div>

        {isActive || isDisabled ? (
          <span aria-hidden="true" className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-[var(--label-2)]">
            {detailsLabel}
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} />
          </span>
        ) : (
          <button
            type="button"
            aria-label={`${actionLabel} ${name}`}
            onClick={onQuickActivate}
            className={`relative z-20 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
              hasAccess
                ? 'bg-sky-700 text-white hover:bg-sky-800'
                : 'bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)]'
            }`}
          >
            <Icon name={hasAccess ? 'plus' : 'lock'} size={14} />
            {actionLabel}
          </button>
        )}
      </div>
    </article>
  )
}
