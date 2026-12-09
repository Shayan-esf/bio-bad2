import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Section, Row, Segmented, Switch } from '@shared/ui/controls.jsx'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import {
  listThemePacks,
  resolveTheme,
  resolveThemeOptions,
  resolveThemePackId,
} from '@app/lib/theme-registry.js'

/**
 * Redesigned Theme Manager & Display Options Studio:
 * - Hero summary + Light / Dark / System mode selector
 * - Theme Packs gallery (active official theme + reserved "Coming Soon" placeholders)
 * - Extensible structural display options (`radius`, `density`, `surface`, `reducedMotion`)
 */
export default function ThemeManagerSection({ S, update, footer }) {
  const isFa = baseLang(getLang()) === 'fa'
  const packs = listThemePacks()
  const activePackId = resolveThemePackId(S)
  const modeValue = S?.theme || 'light'
  const previewMode = resolveTheme(modeValue)
  const opts = resolveThemeOptions(S)

  const setOption = (key, value) => {
    update(draft => {
      draft.themeOptions = {
        ...resolveThemeOptions(draft),
        [key]: value,
      }
    })
  }

  const handleSelectPack = (pack) => {
    if (pack.status !== 'active') return
    update(draft => {
      draft.themePack = pack.id
    })
  }

  const modeCards = [
    { value: 'light', icon: 'sun', label: isFa ? 'روشن' : t('Light') },
    { value: 'dark', icon: 'moon', label: isFa ? 'تیره' : t('Dark') },
    { value: 'system', icon: 'mobile', label: isFa ? 'خودکار سیستم' : t('System') },
  ]

  return (
    <div className="space-y-4">
      {/* 1. Color Mode Selector Card */}
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface-card)] p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
              <Icon name={previewMode === 'dark' ? 'moon' : 'sun'} style={{ fontSize: 17 }} />
            </span>
            <div className="min-w-0">
              <h3 className="m-0 text-[13.5px] font-black text-[var(--label)]">
                {isFa ? 'حالت نمایش رنگ' : t('Theme')}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                {isFa ? 'تنظیم نور صفحه در کل اپلیکیشن' : 'Choose light, dark, or system appearance'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {modeCards.map(item => {
            const active = modeValue === item.value
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => update(s => { s.theme = item.value })}
                aria-pressed={active}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border py-2.5 px-2 text-[11.5px] font-extrabold transition-all active:scale-[0.97] cursor-pointer ${
                  active
                    ? 'border-[var(--acc)] bg-[var(--acc)]/10 text-[var(--label)] shadow-2xs'
                    : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <Icon name={item.icon} style={{ fontSize: 16 }} />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Theme Packs Gallery (Active Official Theme + Coming Soon Placeholders) */}
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface-card)] p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="m-0 text-[13.5px] font-black text-[var(--label)]">
              {isFa ? 'تم‌های اپلیکیشن' : 'App Themes'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              {isFa
                ? 'تم‌های جدید در مراحل بعدی به این بخش اضافه می‌شوند'
                : 'Additional app themes will appear here in upcoming releases'}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-extrabold text-[var(--label-2)]">
            {isFa ? 'آماده توسعه' : 'Extensible'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {packs.map(pack => {
            const isComingSoon = pack.status !== 'active'
            const isActive = !isComingSoon && pack.id === activePackId
            const palette = pack.preview?.[previewMode] || pack.preview?.light

            if (isComingSoon) {
              return (
                <div
                  key={pack.id}
                  aria-disabled="true"
                  className="relative flex flex-col rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-2)]/60 p-2.5 text-start opacity-75 select-none"
                >
                  <div className="relative w-full h-14 rounded-xl mb-2 border border-dashed border-[var(--border)] bg-[var(--surface-3)]/50 flex flex-col items-center justify-center gap-1 text-[var(--label-3)]">
                    <Icon name="sparkles" style={{ fontSize: 15 }} />
                    <span className="text-[9.5px] font-extrabold">
                      {isFa ? 'به‌زودی' : 'Coming soon'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11.5px] font-extrabold text-[var(--label-2)] truncate">
                      {isFa ? pack.nameFa : pack.nameEn}
                    </span>
                  </div>
                  <span className="mt-0.5 text-[10px] text-[var(--label-3)] leading-snug line-clamp-1">
                    {isFa ? pack.descriptionFa : pack.descriptionEn}
                  </span>
                </div>
              )
            }

            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => handleSelectPack(pack)}
                aria-pressed={isActive}
                className={`relative flex flex-col rounded-2xl border p-2.5 text-start transition-all active:scale-[0.98] cursor-pointer ${
                  isActive
                    ? 'border-[var(--acc)] bg-[var(--surface-2)] ring-1 ring-[var(--acc)]/30 shadow-xs'
                    : 'border-[var(--border)] bg-[var(--surface-card)] hover:bg-[var(--surface-2)]'
                }`}
              >
                <div
                  className="relative w-full h-14 rounded-xl p-2 mb-2 border overflow-hidden flex flex-col justify-between"
                  style={{
                    backgroundColor: palette?.bg || '#f5f7fb',
                    borderColor: previewMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                  }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="h-1.5 w-10 rounded-full opacity-80"
                      style={{ backgroundColor: palette?.text || '#0a090a' }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: palette?.accent || '#15803d' }}
                    />
                  </div>
                  <div
                    className="rounded-lg p-1.5 flex items-center justify-between gap-1.5 shadow-2xs"
                    style={{ backgroundColor: palette?.surface || '#ffffff' }}
                  >
                    <div className="flex flex-col gap-1 flex-1">
                      <span
                        className="h-1.5 w-3/4 rounded-full opacity-75"
                        style={{ backgroundColor: palette?.text || '#0a090a' }}
                      />
                      <span
                        className="h-1 w-1/2 rounded-full opacity-35"
                        style={{ backgroundColor: palette?.text || '#0a090a' }}
                      />
                    </div>
                    <span
                      className="h-3 w-5 rounded-md shrink-0"
                      style={{ backgroundColor: palette?.primary || '#0a090a' }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11.5px] font-black text-[var(--label)] truncate">
                    {isFa ? pack.nameFa : pack.nameEn}
                  </span>
                  {isActive && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--acc)] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[var(--on-acc)] shrink-0">
                      <Icon name="check" style={{ fontSize: 9 }} />
                      <span>{isFa ? 'فعال' : 'Active'}</span>
                    </span>
                  )}
                </div>
                <span className="mt-0.5 text-[10px] text-[var(--label-2)] leading-snug line-clamp-1">
                  {isFa ? pack.descriptionFa : pack.descriptionEn}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. Extensible Theme Infrastructure Options (Radius, Density, Surface, Motion) */}
      <Section
        title={isFa ? 'تنظیمات تکمیلی تم و چیدمان' : 'Theme & Layout Options'}
        footer={footer || (isFa
          ? 'این تنظیمات روی زیرساخت تم ذخیره می‌شوند و توسط تمام تم‌های آینده پشتیبانی خواهند شد.'
          : 'Stored in the theme engine and honored across future app themes.')}
      >
        <Row
          icon="grid"
          iconTint="var(--blue)"
          title={isFa ? 'انحنای کارت‌ها' : 'Corner radius'}
        >
          <Segmented
            className="seg-inline"
            options={[
              { value: 'sharp', label: isFa ? 'تیز' : 'Sharp' },
              { value: 'default', label: isFa ? 'استاندارد' : 'Default' },
              { value: 'rounded', label: isFa ? 'گرد' : 'Round' },
            ]}
            value={opts.radius}
            onChange={v => setOption('radius', v)}
          />
        </Row>

        <Row
          icon="layout"
          iconTint="var(--teal)"
          title={isFa ? 'تراکم چیدمان' : 'Layout density'}
        >
          <Segmented
            className="seg-inline"
            options={[
              { value: 'compact', label: isFa ? 'فشرده' : 'Compact' },
              { value: 'comfortable', label: isFa ? 'متعادل' : 'Normal' },
              { value: 'spacious', label: isFa ? 'باز' : 'Airy' },
            ]}
            value={opts.density}
            onChange={v => setOption('density', v)}
          />
        </Row>

        <Row
          icon="sparkles"
          iconTint="var(--purple)"
          title={isFa ? 'جنس سطوح' : 'Surface style'}
        >
          <Segmented
            className="seg-inline"
            options={[
              { value: 'glass', label: isFa ? 'شیشه‌ای' : 'Glass' },
              { value: 'solid', label: isFa ? 'مات' : 'Solid' },
              { value: 'minimal', label: isFa ? 'مینیمال' : 'Flat' },
            ]}
            value={opts.surface}
            onChange={v => setOption('surface', v)}
          />
        </Row>

        <Row
          icon="bolt"
          iconTint="var(--orange)"
          title={isFa ? 'کاهش انیمیشن‌ها' : 'Reduce motion'}
          subtitle={isFa ? 'حرکات و انتقال‌های نرم‌تر و سبک‌تر' : 'Minimize transitions and visual motion'}
        >
          <Switch
            checked={opts.reducedMotion}
            onChange={v => setOption('reducedMotion', v)}
          />
        </Row>
      </Section>
    </div>
  )
}
