import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ADDON_ACCESS, BIOPOD_ADDONS } from '@domains/addons/lib/addons-data.js'
import { AddonArtwork } from '@domains/addons/index.js'
import { vibrate } from '@app/lib/sound.js'

const ONBOARDING_SECTIONS = [
  {
    id: 'nutrition',
    titleFa: 'تغذیه و مراقبت روزانه',
    titleEn: 'Nutrition & Self-Care',
    subtitleFa: 'ابزارهای اصلی صفحه تغذیه، رژیم، آب و کافئین',
    subtitleEn: 'Core nutrition, diet, hydration and caffeine tools',
    icon: 'utensils',
    artwork: 'diet_regimen',
    color: '#10B981',
    addonIds: [
      'calorie_counter',
      'protein_nutrition',
      'diet_regimen',
      'water_hydration',
      'caffeine_window',
      'fasting_protocol',
      'nutrition_analytics',
      'glp1_companion',
    ],
  },
  {
    id: 'sleep',
    titleFa: 'خواب و ریکاوری',
    titleEn: 'Sleep & Recovery',
    subtitleFa: 'پایش خواب و بازیابی انرژی روزانه',
    subtitleEn: 'Track sleep debt and daily recovery',
    icon: 'moon',
    artwork: 'sleep_recovery',
    color: '#6366F1',
    addonIds: ['sleep_recovery'],
  },
  {
    id: 'body',
    titleFa: 'بدن و پیشرفت',
    titleEn: 'Body & Progress',
    subtitleFa: 'روند وزن، سایزگیری، تقارن و عکس پیشرفت',
    subtitleEn: 'Weight trend, measurements, symmetry and photos',
    icon: 'scale',
    artwork: 'body_measurements',
    color: '#0284C7',
    addonIds: [
      'weight_trend',
      'body_measurements',
      'structural_balance',
      'progress_photos',
    ],
  },
  {
    id: 'lifestyle',
    titleFa: 'سبک زندگی و ابزارهای هوشمند',
    titleEn: 'Lifestyle & Smart Tools',
    subtitleFa: 'مربی هوشمند، چالش‌ها، باشگاه و یادداشت روزانه',
    subtitleEn: 'AI coach, challenges, gym pass and daily notes',
    icon: 'sparkles',
    artwork: 'ai_coach',
    color: '#8B5CF6',
    addonIds: [
      'ai_coach',
      'challenges_gamification',
      'gym_membership',
      'daily_journal',
      'smart_tip',
      'solar_lotion',
      'strava',
    ],
  },
]

export function isHealthPageAddon(addon) {
  if (!addon) return true
  return addon.route === '/health' || String(addon.id || '').startsWith('health_')
}

export const ONBOARDING_ADDONS = BIOPOD_ADDONS.filter(addon => !isHealthPageAddon(addon))

export function getOnboardingAddonSections() {
  const byId = new Map(ONBOARDING_ADDONS.map(addon => [addon.id, addon]))
  const placed = new Set()

  const sections = ONBOARDING_SECTIONS.map(section => {
    const items = section.addonIds
      .map(id => byId.get(id))
      .filter(Boolean)
    items.forEach(item => placed.add(item.id))
    return { ...section, items }
  })

  const remaining = ONBOARDING_ADDONS.filter(addon => !placed.has(addon.id))
  if (remaining.length > 0) {
    const lifestyleSection = sections.find(s => s.id === 'lifestyle')
    if (lifestyleSection) {
      lifestyleSection.items = [...lifestyleSection.items, ...remaining]
    }
  }

  return sections.filter(section => section.items.length > 0)
}

export function renderStep17({ selectedAddons = [], toggleOnboardingAddon, isFa = true }) {
  const sections = getOnboardingAddonSections()
  const selectedSet = new Set(selectedAddons)
  const selectedCount = ONBOARDING_ADDONS.filter(addon => selectedSet.has(addon.id)).length

  return (
    <motion.div
      key="s17"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="space-y-4 pb-2"
    >
      <div className="text-center space-y-1.5">
        <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
          {isFa ? 'کدام افزودنی‌ها به کارتان می‌آید؟' : 'Which add-ons do you need?'}
        </h2>
        <p className="text-[11.5px] leading-relaxed text-[var(--label-3)]">
          {isFa
            ? 'افزودنی‌های مورد نیازتان را تیک بزنید تا در صفحه تغذیه، امروز و آمار فعال شوند. هر زمان بخواهید می‌توانید از فروشگاه افزودنی‌ها تغییرشان دهید.'
            : 'Check the add-ons you want active across Nutrition, Today, and Progress. You can change them anytime in the Add-ons Market.'}
        </p>
        <div className="pt-1 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0284C7]/12 px-3 py-1 text-[11px] font-black text-[#0284C7] dark:text-sky-300 tabular-nums">
            <Icon name="check" size={12} />
            <span>
              {isFa
                ? `${toPersianDigits(selectedCount)} افزودنی فعال انتخاب شده`
                : `${selectedCount} active add-ons selected`}
            </span>
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map(section => (
          <section
            key={section.id}
            aria-label={isFa ? section.titleFa : section.titleEn}
            className="rounded-2xl border border-black/5 bg-[var(--surface-card)] p-3 shadow-xs dark:border-white/10 space-y-2.5"
          >
            <div className="flex items-center gap-2.5 px-0.5">
              <span className="shrink-0" style={{ '--addon-color': section.color }}>
                <AddonArtwork id={section.artwork} icon={section.icon} size={36} />
              </span>
              <div className="min-w-0 text-start">
                <h3 className="m-0 text-[13.5px] font-black text-[var(--label)] leading-tight">
                  {isFa ? section.titleFa : section.titleEn}
                </h3>
                <p className="m-0 mt-0.5 text-[10.5px] text-[var(--label-3)] leading-snug">
                  {isFa ? section.subtitleFa : section.subtitleEn}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {section.items.map(addon => {
                const checked = selectedSet.has(addon.id)
                const accessMeta = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
                const title = isFa ? addon.name : addon.englishName

                return (
                  <button
                    key={addon.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    data-addon-id={addon.id}
                    style={{ '--addon-color': addon.colors?.[0] || section.color }}
                    onClick={() => {
                      vibrate(6)
                      toggleOnboardingAddon?.(addon.id)
                    }}
                    className={`w-full rounded-2xl border p-2.5 text-start flex items-center justify-between gap-2.5 cursor-pointer transition-all active:scale-[0.99] ${
                      checked
                        ? 'bg-[#0284C7]/12 border-[#0284C7] ring-1 ring-[#0284C7]/60'
                        : 'bg-[var(--surface-2)] border-transparent hover:bg-[var(--surface-3)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <AddonArtwork id={addon.id} icon={addon.icon} size={44} />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[12.5px] font-black text-[var(--label)] leading-snug">
                            {title}
                          </span>
                          <span
                            className="inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[9.5px] font-bold leading-none"
                            style={{ background: accessMeta.bg, color: accessMeta.color }}
                          >
                            {isFa ? accessMeta.label : accessMeta.labelEn}
                          </span>
                        </div>
                        <p className="m-0 mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-[var(--label-3)]">
                          {addon.tagline}
                        </p>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        checked
                          ? 'border-[#0284C7] bg-[#0284C7] text-white'
                          : 'border-black/20 bg-transparent dark:border-white/25'
                      }`}
                    >
                      {checked && <Icon name="check" size={11} />}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </motion.div>
  )
}
