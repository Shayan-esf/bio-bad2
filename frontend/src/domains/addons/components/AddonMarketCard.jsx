import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ADDON_ACCESS } from '@domains/addons/lib/addons-data.js'
import { addonStatusOf, ADDON_STATUS } from '@domains/addons/lib/addon-store.js'

function formatInstalls(value, isFa) {
  const count = Number(value) || 0
  if (count >= 1000) {
    const short = (Math.round((count / 1000) * 10) / 10).toString().replace(/\.0$/, '')
    return isFa ? `${toPersianDigits(short)} هزار` : `${short}k`
  }
  return isFa ? toPersianDigits(count) : String(count)
}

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

  const primaryColor = addon.colors?.[0] || '#0284C7'
  const secondaryColor = addon.colors?.[1] || primaryColor
  const needsSensor = addon.needs !== 'phone'

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
      className="group relative cursor-pointer overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--label-3)]/30 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] active:translate-y-0 active:scale-[0.995]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-10 -top-12 h-28 w-28 rounded-full opacity-[0.09] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.16]"
        style={{ background: primaryColor }}
      />

      <div className="relative flex items-start gap-3">
        <div
          className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-white shadow-sm transition-transform duration-200 group-hover:scale-105"
          style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
        >
          <Icon name={addon.icon || 'sparkles'} size={20} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <h3 className="truncate text-[13.5px] font-black leading-tight text-[var(--label)] transition-colors group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8]">
              {isFa ? addon.name : addon.englishName}
            </h3>

            {needsSensor && (
              <span
                className="shrink-0 text-[var(--label-3)]"
                title={isFa ? 'نیازمند پایشگر یا ساعت هوشمند' : 'Requires a fitness band'}
              >
                <Icon name="sensors" size={12} />
              </span>
            )}

            {isActive && (
              <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-500/12 px-1.5 py-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-400">
                {isFa ? 'فعال' : 'Active'}
              </span>
            )}
            {isDisabled && (
              <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--surface-3)] px-1.5 py-0.5 text-[9px] font-black text-[var(--label-3)]">
                {isFa ? 'خاموش' : 'Off'}
              </span>
            )}
          </div>

          <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[var(--label-2)]">
            {addon.tagline}
          </p>
        </div>
      </div>

      <div className="relative mt-3 flex items-end justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[10.5px] font-bold text-[var(--label-3)]">
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap font-black text-[#D97706] dark:text-[#F59E0B]">
            <Icon name="starFill" size={10} />
            {toPersianDigits(Number(addon.rating).toFixed(1))}
          </span>
          <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
          <span className="whitespace-nowrap">{formatInstalls(addon.installs, isFa)}</span>
          <span
            className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9.5px] font-black"
            style={{
              background: accessMeta.bg,
              color: accessMeta.color,
              border: `1px solid ${accessMeta.border}`,
            }}
          >
            {isFa ? accessMeta.label : accessMeta.labelEn}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {isActive || isDisabled ? (
            <Icon
              name={isFa ? 'chevronLeft' : 'chevronRight'}
              size={14}
              className="text-[var(--label-3)] transition-transform group-hover:-translate-x-0.5"
            />
          ) : (
            <button
              type="button"
              onClick={onQuickActivate}
              className={`inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 text-[10.5px] font-black transition-all active:scale-95 ${
                hasAccess
                  ? 'bg-[#0284C7] text-white shadow-sm hover:bg-[#0369A1]'
                  : 'border'
              }`}
              style={
                hasAccess
                  ? undefined
                  : {
                      background: accessMeta.bg,
                      color: accessMeta.color,
                      borderColor: accessMeta.border,
                    }
              }
            >
              <Icon name={hasAccess ? 'plus' : 'lock'} size={11} />
              <span>
                {hasAccess
                  ? (isFa ? 'فعال‌سازی' : 'Activate')
                  : (isFa ? 'ارتقا' : 'Upgrade')}
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
