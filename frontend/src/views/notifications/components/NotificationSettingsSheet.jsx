import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { Switch } from '@shared/ui/controls.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { NotificationsCard } from '@domains/settings/index.js'

export const NOTIFICATION_CATEGORIES = [
  {
    key: 'workout',
    titleFa: 'یادآورهای تمرین و برنامه روزانه',
    titleEn: 'Workout & Routine Reminders',
    descFa: 'جلسات تمرین برنامه‌ریزی‌شده و ساعات طلایی تمرین',
    descEn: 'Scheduled workout sessions and golden hours',
    icon: 'dumbbell',
    tint: '#8b5cf6',
  },
  {
    key: 'gym',
    titleFa: 'هشدارهای اشتراک و دسترسی باشگاه',
    titleEn: 'Gym Membership & Passes',
    descFa: 'انقضای اعتبار باشگاه و یادآوری تمدید کارت',
    descEn: 'Gym pass expiry and access renewals',
    icon: 'gymMembership',
    tint: '#ef4444',
  },
  {
    key: 'calorie',
    titleFa: 'اهداف کالری و تغذیه',
    titleEn: 'Calorie & Nutrition Tracking',
    descFa: 'یادآوری ثبت وعده‌ها و هشدارهای تعادل انرژی',
    descEn: 'Meal logging and daily energy balance alerts',
    icon: 'calorieFood',
    tint: '#f97316',
  },
  {
    key: 'water',
    titleFa: 'یادآور نوشیدن آب و هیدراتاسیون',
    titleEn: 'Water & Hydration Reminders',
    descFa: 'اعلان‌های منظم مصرف آب در طول روز',
    descEn: 'Regular daily hydration reminders',
    icon: 'drop',
    tint: '#0284c7',
  },
  {
    key: 'weight',
    titleFa: 'ثبت وزن و تغییرات بدنی',
    titleEn: 'Weight Tracking & Weigh-in',
    descFa: 'یادآوری توزین ناشتا و تغییرات ترکیب بدنی',
    descEn: 'Morning weigh-in reminders and trend updates',
    icon: 'scale',
    tint: '#f59e0b',
  },
  {
    key: 'medication',
    titleFa: 'یادآور مصرف داروها و مکمل‌ها',
    titleEn: 'Medication & Supplement Reminders',
    descFa: 'یادآوری نوبت‌های دارویی روزانه و هشدارهای مصرف',
    descEn: 'Daily medication dose alerts and reminders',
    icon: 'pill',
    tint: '#6366f1',
  },
  {
    key: 'health',
    titleFa: 'ریکاوری، خواب و سلامت',
    titleEn: 'Sleep & Health Recovery',
    descFa: 'کیفیت خواب، آمادگی سیستم عصبی و چرخه سلامت',
    descEn: 'Sleep quality, CNS readiness and cycle check-ins',
    icon: 'sleepGoal',
    tint: '#06b6d4',
  },
  {
    key: 'announcements',
    titleFa: 'اطلاعیه‌های مدیریت و چنج‌لاگ',
    titleEn: 'Admin Announcements & Updates',
    descFa: 'پیام‌های فوری، هشدارهای سرور و بروزرسانی نسخه‌ها',
    descEn: 'Broadcast announcements and app version changes',
    icon: 'announcement',
    tint: 'var(--blue)',
  },
  {
    key: 'remarketing',
    titleFa: 'پیشنهادات اختصاصی و تخفیف‌ها',
    titleEn: 'Special Offers & Promo Codes',
    descFa: 'کدهای تخفیف، تمدید اشتراک و آفرها',
    descEn: 'Discount codes and tailored promotional perks',
    icon: 'tag',
    tint: '#ec4899',
  },
]

export default function NotificationSettingsSheet({
  initialFilters = {},
  onFiltersChange,
  onClose,
  isFa = true,
  nav,
  S,
  update,
  toast,
}) {
  const [filters, setFilters] = useState(() => ({
    workout: initialFilters.workout !== false,
    gym: initialFilters.gym !== false,
    calorie: initialFilters.calorie !== false,
    water: initialFilters.water !== false,
    weight: initialFilters.weight !== false,
    medication: initialFilters.medication !== false,
    health: initialFilters.health !== false,
    announcements: initialFilters.announcements !== false,
    remarketing: initialFilters.remarketing !== false,
  }))

  const handleToggle = (key, val) => {
    const next = { ...filters, [key]: val }
    setFilters(next)
    onFiltersChange?.(next)
  }

  const handleToggleAll = enableAll => {
    const next = NOTIFICATION_CATEGORIES.reduce((acc, cat) => {
      acc[cat.key] = enableAll
      return acc
    }, {})
    setFilters(next)
    onFiltersChange?.(next)
  }

  const activeCount = NOTIFICATION_CATEGORIES.filter(c => filters[c.key] !== false).length
  const totalCount = NOTIFICATION_CATEGORIES.length

  return (
    <div className="p-4 max-h-[85vh] overflow-y-auto [--acc:#2563eb]" data-testid="notification-settings-sheet">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--sep)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-[var(--acc)]/10 text-[var(--acc)]">
            <Icon name="sliders" size={17} />
          </div>
          <div>
            <h3 className="font-extrabold text-[15.5px] text-[var(--label)] leading-snug">
              {t("Notification Filters & Settings")}
            </h3>
            <p className="text-[11.5px] text-[var(--label-2)] mt-0.5">
              {isFa
                ? `${toPersianDigits(activeCount)} از ${toPersianDigits(totalCount)} دسته فعال است`
                : `${activeCount} of ${totalCount} categories active`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="iconbtn p-1.5 text-[var(--label-2)] hover:text-[var(--label)] transition-colors"
          aria-label={t('Close')}
        >
          <Icon name="xmark" size={17} />
        </button>
      </div>

      {/* Optional Push Notifications system permission card */}
      {S && update && (
        <div className="mb-4">
          <h4 className="font-bold text-[13px] text-[var(--label-2)] mb-2 px-1">
            {t("System & Push Notifications")}
          </h4>
          <NotificationsCard S={S} update={update} toast={toast} />
        </div>
      )}

      {/* Quick toggle actions */}
      <div className="flex items-center justify-between gap-2 mb-3.5 px-2 py-1.5 rounded-xl bg-[var(--surface-2)]">
        <span className="text-[12px] font-semibold text-[var(--label-2)] ps-1">
          {t("Quick toggle:")}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleToggleAll(true)}
            className="text-[11.5px] font-bold text-[var(--acc)] px-2.5 py-1 rounded-lg hover:bg-[var(--surface-3)] transition-colors active:scale-95"
          >
            {t("Enable all")}
          </button>
          <span className="text-[var(--sep)]">|</span>
          <button
            type="button"
            onClick={() => handleToggleAll(false)}
            className="text-[11.5px] font-bold text-[var(--label-2)] px-2.5 py-1 rounded-lg hover:bg-[var(--surface-3)] transition-colors active:scale-95"
          >
            {t("Disable all")}
          </button>
        </div>
      </div>

      {/* Category Toggle List */}
      <div className="space-y-2">
        {NOTIFICATION_CATEGORIES.map(cat => {
          const isChecked = filters[cat.key] !== false
          return (
            <div
              key={cat.key}
              className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] transition-colors hover:bg-[var(--surface-3)]"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-none"
                  style={{
                    background: `color-mix(in srgb, ${cat.tint} 15%, transparent)`,
                    color: cat.tint,
                  }}
                >
                  <IllustratedIcon name={cat.icon} size={27} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-[13.5px] text-[var(--label)] leading-snug">
                    {isFa ? cat.titleFa : cat.titleEn}
                  </h4>
                  <p className="text-[11.5px] text-[var(--label-2)] leading-normal mt-0.5 line-clamp-1">
                    {isFa ? cat.descFa : cat.descEn}
                  </p>
                </div>
              </div>
              <div className="flex-none">
                <Switch
                  checked={isChecked}
                  onChange={val => handleToggle(cat.key, val)}
                  aria-label={isFa ? cat.titleFa : cat.titleEn}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer Actions */}
      <div className="mt-5 pt-3 border-t border-[var(--sep)] flex items-center justify-between flex-wrap gap-2">
        {nav && (
          <button
            type="button"
            onClick={() => {
              onClose?.()
              nav('/settings')
            }}
            className="text-[12.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)] flex items-center gap-1.5 transition-colors"
          >
            <Icon name="gear" size={14} />
            <span>{t("General settings")}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="btn btn-primary px-5 py-2 rounded-xl text-[13px] font-bold shadow-xs active:scale-95 transition-transform ms-auto"
        >
          {t("Save & Done")}
        </button>
      </div>
    </div>
  )
}
