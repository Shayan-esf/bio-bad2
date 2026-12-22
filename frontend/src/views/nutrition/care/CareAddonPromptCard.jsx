import { t } from '@shared/lib/i18n/i18n.js'
import { Link } from 'react-router-dom'
import { CardIcon } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import {
  ADDON_ACCESS,
  AddonArtwork,
  addonById,
  canAccessAddon,
  getRequiredTierForAddon,
} from '@domains/addons/index.js'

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

export default function CareAddonPromptCard({
  addonId,
  S,
  subscription,
  isFa,
  onActivate,
  fallbackRoute,
}) {
  const meta = addonById(addonId)
  if (!meta) return null

  const tierInfo = getRequiredTierForAddon(addonId, S)
  const accessMeta = ADDON_ACCESS[meta.access] || ADDON_ACCESS.free
  const canActivate = canAccessAddon(subscription, addonId, S)
  const tone = TONE_MAP[addonId] || 'slate'
  const targetRoute = fallbackRoute || meta.route || `/addons/${addonId}`

  return (
    <section
      className="card relative isolate mb-4 border border-dashed border-black/10 p-4 dark:border-white/15"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? meta.name : meta.englishName}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <CardIcon tone={tone} size="md">
            <AddonArtwork id={addonId} icon={meta.icon} size={30} />
          </CardIcon>
          <div className="min-w-0 flex-1 text-start">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="m-0 text-sm font-extrabold text-[var(--label)]">
                {isFa ? meta.name : meta.englishName}
              </h3>
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                style={{
                  background: accessMeta.bg,
                  color: tierInfo.color || accessMeta.color,
                }}
              >
                {isFa ? tierInfo.titleFa : tierInfo.titleEn}
              </span>
            </div>
            <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">
              {isFa ? (meta.tagline || meta.desc) : (meta.englishName)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <Link
          to={targetRoute}
          className="inline-flex min-h-9 items-center gap-1 rounded-xl bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--label)] no-underline transition-colors hover:bg-black/10 dark:hover:bg-white/10"
        >
          <span>{t("Details")}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={13} />
        </Link>

        {canActivate ? (
          <button
            type="button"
            onClick={() => onActivate(addonId)}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0a090a] px-3.5 py-1.5 text-xs font-extrabold text-white transition-transform active:scale-[0.98] dark:bg-white dark:text-[#0a090a]"
          >
            <Icon name="plus" size={13} />
            <span>{t("Quick Activate")}</span>
          </button>
        ) : (
          <Link
            to="/subscription"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-extrabold text-white no-underline transition-transform active:scale-[0.98]"
          >
            <Icon name="crown" size={13} />
            <span>{isFa ? `ارتقا به ${tierInfo.titleFa}` : `Upgrade to ${tierInfo.titleEn}`}</span>
          </Link>
        )}
      </div>
    </section>
  )
}
