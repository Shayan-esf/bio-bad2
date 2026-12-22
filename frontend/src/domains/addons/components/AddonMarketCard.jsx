import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { ADDON_ACCESS } from '@domains/addons/lib/addons-data.js'
import { addonStatusOf, ADDON_STATUS } from '@domains/addons/lib/addon-store.js'
import AddonArtwork from './AddonArtwork.jsx'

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
  const detailsLabel = t("Details")
  const actionLabel = hasAccess
    ? (t("Activate"))
    : (t("Upgrade"))

  return (
    <article
      dir={isFa ? 'rtl' : 'ltr'}
      className="addon-market-card"
      style={{ '--addon-color': primaryColor }}
    >
      <button
        type="button"
        aria-label={`${detailsLabel} ${name}`}
        onClick={onSelect}
        className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
      />

      <div className="addon-market-card-body">
        <AddonArtwork id={addon.id} icon={addon.icon} size={60} />

        <div className="min-w-0 flex-1">
          <h3 className="m-0 break-words text-[14px] font-extrabold leading-snug text-[var(--label)] sm:text-[15px]">
            {name}
          </h3>
          <p className="m-0 mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--label-2)]">
            {addon.tagline}
          </p>
        </div>
      </div>

      <div className="addon-market-card-footer">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-[11px]">
          {isActive ? (
            <span className="rounded-lg bg-emerald-500/12 px-2.5 py-1 font-bold text-emerald-700 dark:text-emerald-300">
              {isFa ? 'فعال' : t("Active")}
            </span>
          ) : isDisabled ? (
            <span className="rounded-lg bg-[var(--surface-2)] px-2.5 py-1 font-bold text-[var(--label-2)]">
              {isFa ? 'خاموش' : t("Off")}
            </span>
          ) : (
            <span className="rounded-lg px-2.5 py-1 font-bold" style={{ background: accessMeta.bg, color: accessMeta.color }}>
              {isFa ? accessMeta.label : accessMeta.labelEn}
            </span>
          )}
          {addon.needs !== 'phone' && (
            <span className="inline-flex items-center gap-1 text-[var(--label-3)] font-medium">
              <Icon name="sensors" size={12} />
              {t("Band required")}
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
            className={`relative z-20 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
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
