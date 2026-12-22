import { t } from '@shared/lib/i18n/i18n.js'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CardIcon } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { AddonArtwork, addonById } from '@domains/addons/index.js'

const TONE_MAP = {
  diet_regimen: 'emerald',
  fasting_protocol: 'blue',
  water_hydration: 'blue',
  caffeine_window: 'amber',
  sleep_recovery: 'purple',
  daily_journal: 'blue',
  glp1_companion: 'blue',
  solar_lotion: 'amber',
  nutrition_analytics: 'amber',
  protein_nutrition: 'blue',
  calorie_counter: 'emerald',
  health_menstrual_cycle: 'pink',
}

export default function InactiveAddonsAccordion({ addonIds, isFa }) {
  const [open, setOpen] = useState(false)

  const items = (addonIds || [])
    .map(id => {
      const meta = addonById(id)
      return meta ? { id, meta } : null
    })
    .filter(Boolean)

  if (items.length === 0) return null

  const countLabel = isFa ? toPersianDigits(items.length) : String(items.length)

  return (
    <section
      className="mt-4 overflow-hidden rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={t("Other add-ons")}
    >
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 bg-transparent px-4 py-3.5 text-start transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]">
            <IllustratedIcon name="nutritionAddons" size={28} />
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[14px] font-extrabold text-[var(--label)]">
              {t("Other add-ons")}
            </span>
            <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] px-1.5 text-[11px] font-bold tabular-nums text-[var(--label-2)]">
              {countLabel}
            </span>
          </div>
        </div>

        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)]">
          <Icon
            name="chevronDown"
            size={15}
            className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open && (
        <ul className="m-0 list-none divide-y divide-[var(--border)] border-t border-[var(--border)] p-0">
          {items.map(({ id, meta }) => (
            <li
              key={id}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <CardIcon
                  name={meta.icon || 'sparkles'}
                  tone={TONE_MAP[id] || 'slate'}
                  size="sm"
                >
                  <AddonArtwork id={id} icon={meta.icon} size={26} />
                </CardIcon>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-bold text-[var(--label)]">
                    {isFa ? meta.name : meta.englishName}
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--label-3)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
                    <span>{t("Inactive")}</span>
                  </div>
                </div>
              </div>

              <Link
                to={`/addons/${id}`}
                state={{ returnTo: '/nutrition-care', directFromReturnTo: true }}
                className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-xl bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--label)] no-underline transition-colors hover:bg-emerald-500/12"
              >
                <span>{t("View")}</span>
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={13} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
