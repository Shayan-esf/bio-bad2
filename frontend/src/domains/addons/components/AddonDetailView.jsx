import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CardHeader } from '@shared/ui'
import Icon, { ICON_NAMES } from '@shared/ui/Icon.jsx'
import { confirmSheet } from '@app/sheets.jsx'
import {
  addonById,
  addonsInGroup,
  ADDON_ACCESS,
  ADDON_NEEDS,
} from '@domains/addons/lib/addons-data.js'
import { sortAddonsForMarket } from '@domains/addons/lib/addons-market.js'
import {
  addonStatusOf,
  activateAddon,
  toggleAddon,
  removeAddon,
  canAccessAddon,
  getRequiredTierForAddon,
  ADDON_STATUS,
} from '@domains/addons/lib/addon-store.js'
import { effectiveSubscription } from '@domains/subscription/index.js'
import AddonSubscriptionModal from './AddonSubscriptionModal.jsx'
import { isLocalhost } from '@app/lib/dev-auth.js'
import AddonPreview from './AddonPreview.jsx'

function formatInstalls(value, isFa) {
  const count = Number(value) || 0
  if (count >= 1000) {
    const short = (Math.round((count / 1000) * 10) / 10).toString().replace(/\.0$/, '')
    return isFa ? `${toPersianDigits(short)} هزار` : `${short}k`
  }
  return isFa ? toPersianDigits(count) : String(count)
}

function Stat({ icon, value, label, accent }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-2 py-2.5 text-center">
      <Icon name={icon} size={12} style={{ color: accent || 'var(--label-3)' }} className="mx-auto" />
      <div
        className="mt-1 truncate text-[13px] font-black leading-none"
        style={{ color: accent || 'var(--label)' }}
      >
        {value}
      </div>
      <div className="mt-1 truncate text-[9.5px] font-bold text-[var(--label-3)]">{label}</div>
    </div>
  )
}

function SectionHeader({ icon, title, tone = 'blue' }) {
  return (
    <CardHeader
      title={title}
      icon={icon}
      tone={tone}
      size="sm"
      showOpen={false}
      className="!mb-2.5"
    />
  )
}

export default function AddonDetailView() {
  const { addonId } = useParams()
  const nav = useNavigate()
  const location = useLocation()
  const returnTo = location.state?.returnTo
  const directFromReturnTo = Boolean(location.state?.directFromReturnTo)
  const handleBack = () => {
    if (directFromReturnTo && window.history.length > 1) {
      nav(-1)
      return
    }
    if (returnTo) {
      nav(returnTo, { replace: true })
      return
    }
    if (window.history.length > 1) {
      nav(-1)
    } else {
      nav('/marketplace')
    }
  }
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const presenterMode = useStore(s => s.presenterMode)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const isAdmin = !presenterMode && Boolean(user?.admin || isLocalhost())
  const currentSub = useMemo(() => effectiveSubscription(S?.subscription), [S?.subscription])
  const addon = useMemo(() => addonById(addonId), [addonId])
  const addonIcon = ICON_NAMES.includes(addon?.icon) ? addon.icon : 'sparkles'

  const [showSubModal, setShowSubModal] = useState(false)
  const [selectedPlanIdx, setSelectedPlanIdx] = useState(0)

  useEffect(() => {
    setSelectedPlanIdx(addon?.plans?.length > 1 ? 1 : 0)
  }, [addon])

  useEffect(() => {
    if (addonId === 'readiness_recovery') nav('/marketplace', { replace: true })
  }, [addonId, nav])

  const related = useMemo(() => {
    if (!addon) return []
    return sortAddonsForMarket(
      addonsInGroup(addon.group).filter(
        item => item.id !== addon.id && (isAdmin || item.id !== 'readiness_recovery')
      ),
      'priority'
    ).slice(0, 4)
  }, [addon, isAdmin])

  if (addonId === 'readiness_recovery') return null

  if (!addon) {
    return (
      <div className="narrow py-12 text-center">
        <p className="text-[14px] text-[var(--label-2)]">
          {isFa ? 'افزودنی مورد نظر یافت نشد.' : 'Add-on not found.'}
        </p>
        <button
          type="button"
          onClick={handleBack}
          className="mt-4 rounded-xl bg-[var(--surface-2)] px-4 py-2 text-[13px] font-bold text-[var(--label)]"
        >
          {isFa ? 'بازگشت' : 'Go back'}
        </button>
      </div>
    )
  }

  const primaryColor = addon.colors?.[0] || '#0284C7'
  const secondaryColor = addon.colors?.[1] || primaryColor
  const accessMeta = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
  const needsMeta = ADDON_NEEDS[addon.needs] || ADDON_NEEDS.phone

  const status = addonStatusOf(S, addonId)
  const isActive = status === ADDON_STATUS.active
  const isDisabled = status === ADDON_STATUS.disabled
  const onAccount = isActive || isDisabled

  const hasAccess = isAdmin || canAccessAddon(currentSub.tier, addon, S)
  const required = getRequiredTierForAddon(addon, S)

  const handleActivate = () => {
    if (!hasAccess) {
      setShowSubModal(true)
      return
    }
    activateAddon(update, addon.id, toast, isFa)
  }

  const handleToggle = () => {
    if (!hasAccess && !isActive) {
      setShowSubModal(true)
      return
    }
    toggleAddon(update, addon.id, !isActive, toast, isFa)
  }

  const handleRemove = () => {
    confirmSheet({
      title: isFa ? `حذف «${addon.name}»؟` : `Remove "${addon.englishName}"?`,
      message: isFa
        ? 'از حسابت برداشته می‌شود و کارت‌هایش دیگر نمایش داده نمی‌شوند. داده‌های ثبت‌شده‌ات پاک نمی‌شوند و هر زمان خواستی می‌توانی دوباره فعالش کنی.'
        : 'This add-on is removed from your account. Its cards stop showing, but your recorded data stays and you can reactivate it anytime.',
      confirmText: isFa ? 'حذف از حساب' : 'Remove',
      danger: true,
      onConfirm: () => removeAddon(update, addon.id, toast, isFa),
    })
  }

  const primaryAction = () => {
    if (!hasAccess) {
      setShowSubModal(true)
      return
    }
    if (isActive) {
      if (addon.route) nav(addon.route)
      return
    }
    if (isDisabled) {
      toggleAddon(update, addon.id, true, toast, isFa)
      return
    }
    activateAddon(update, addon.id, toast, isFa)
  }

  const primaryLabel = !hasAccess
    ? (isFa ? `ارتقا به ${required.titleFa}` : `Upgrade to ${required.titleEn}`)
    : isActive
      ? (isFa ? 'ورود به قابلیت' : 'Open feature')
      : isDisabled
        ? (isFa ? 'فعال‌سازی مجدد' : 'Enable again')
        : (isFa ? 'فعال‌سازی افزودنی' : 'Activate add-on')

  const primaryIcon = !hasAccess
    ? 'lock'
    : isActive
      ? (isFa ? 'arrowLeft' : 'arrowRight')
      : isDisabled
        ? 'play'
        : 'plus'
  const primaryBackground = !hasAccess
    ? `linear-gradient(135deg, ${required.color}, ${required.color}CC)`
    : isActive || isDisabled
      ? `linear-gradient(135deg, #0284C7, #0369A1)`
      : `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`

  return (
    <div className="narrow pb-24">
      <header className="mb-3 mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleBack}
          className="iconbtn"
          title={isFa ? 'بازگشت' : 'Back'}
          aria-label={isFa ? 'بازگشت' : 'Back'}
        >
          <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} />
        </button>
        <span className="text-[12px] font-bold text-[var(--label-2)]">
          {isFa ? 'جزئیات افزودنی' : 'Add-on details'}
        </span>
        <span className="h-10 w-10" aria-hidden="true" />
      </header>

      <section className="relative mb-4 overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface-card)] shadow-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32"
          style={{ background: `linear-gradient(160deg, ${primaryColor}26, transparent 78%)` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-14 -top-16 h-40 w-40 rounded-full opacity-25 blur-3xl"
          style={{ background: primaryColor }}
        />

        <div className="relative p-4">
          <div className="flex items-start gap-3">
            <div
              className="grid h-16 w-16 shrink-0 place-items-center rounded-[20px] text-white shadow-lg"
              style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
            >
              <Icon name={addonIcon} size={30} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[9.5px] font-black"
                  style={{
                    background: accessMeta.bg,
                    color: accessMeta.color,
                    border: `1px solid ${accessMeta.border}`,
                  }}
                >
                  <Icon name={accessMeta.icon} size={10} />
                  {isFa ? accessMeta.label : accessMeta.labelEn}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-bold text-[var(--label-2)]">
                  <Icon name={needsMeta.icon} size={10} />
                  {isFa ? needsMeta.label : needsMeta.labelEn}
                </span>
                {isActive && (
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9.5px] font-black text-emerald-600 dark:text-emerald-400">
                    <Icon name="checkCircle" size={10} />
                    {isFa ? 'فعال' : 'Active'}
                  </span>
                )}
                {isDisabled && (
                  <span className="inline-flex shrink-0 whitespace-nowrap rounded-full bg-[var(--surface-3)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-3)]">
                    {isFa ? 'خاموش' : 'Off'}
                  </span>
                )}
              </div>

              <h1 className="mt-1.5 text-[20px] font-black leading-tight text-[var(--label)]">
                {isFa ? addon.name : addon.englishName}
              </h1>
              {isFa && (
                <p className="mt-0.5 truncate text-[11px] font-bold text-[var(--label-3)]">
                  {addon.englishName}
                </p>
              )}
            </div>
          </div>

          <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--label-2)]">
            {addon.tagline}
          </p>

          {addon.installs != null && addon.rating != null && addon.retention != null && <div className="mt-3.5 grid grid-cols-3 gap-2">
            <Stat
              icon="download"
              value={formatInstalls(addon.installs, isFa)}
              label={isFa ? 'نصب فعال' : 'Installs'}
            />
            <Stat
              icon="starFill"
              value={toPersianDigits(Number(addon.rating).toFixed(2))}
              label={isFa ? 'امتیاز کاربران' : 'Rating'}
              accent="#D97706"
            />
            <Stat
              icon="bolt"
              value={`${toPersianDigits(addon.retention)}٪`}
              label={isFa ? 'ماندگاری' : 'Retention'}
              accent="#10B981"
            />
          </div>}
        </div>
      </section>

      {isFa && addon.recommendedBecause && (
        <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[#0284C7]/20 bg-[#0284C7]/[0.06] p-3">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[#0284C7]/12 text-[#0284C7]">
            <Icon name="lightbulb" size={12} />
          </span>
          <p className="m-0 text-[11.5px] leading-relaxed text-[var(--label-2)]">
            <span className="font-black text-[var(--label)]">چرا پیشنهاد می‌شود؟ </span>
            {addon.recommendedBecause}
          </p>
        </div>
      )}

      <section className="mb-5">
        <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5">
            <Icon name="sparkles" size={14} style={{ color: primaryColor }} />
            <h2 className="text-[13.5px] font-extrabold text-[var(--label)]">
              {isFa ? 'نمای زنده در برنامه' : 'Live in-app experience'}
            </h2>
          </div>
          <span className="max-w-[55%] truncate whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
            {isFa ? addon.surface : 'Interactive preview'}
          </span>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[var(--border)] shadow-sm">
          <AddonPreview addon={addon} isFa={isFa} />
        </div>
      </section>

      {isFa && addon.jobs?.length > 0 && (
        <section className="mb-5">
          <SectionHeader
            icon="target"
            color="#0284C7"
            title="چه زمانی به دادت می‌رسد؟"
          />
          <div className="space-y-2">
            {addon.jobs.map((job, index) => (
              <div
                key={index}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] p-3 shadow-xs"
              >
                <div className="flex items-center gap-1.5 text-[10.5px] font-black text-[#0284C7]">
                  <Icon name="clock" size={11} />
                  <span>{job.when}</span>
                </div>
                <p className="m-0 mt-1 text-[12px] leading-relaxed text-[var(--label)]">
                  {job.want}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {addon.features?.length > 0 && (
        <section className="mb-5">
          <SectionHeader
            icon="list"
            color={primaryColor}
            title={isFa ? 'امکانات و توانایی‌ها' : 'Features & capabilities'}
          />
          <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] shadow-xs">
            {addon.features.map((feature, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 p-3.5 ${
                  index > 0 ? 'border-t border-[var(--border)]' : ''
                }`}
              >
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
                  style={{ background: `${primaryColor}15`, color: primaryColor }}
                >
                  <Icon name={feature.icon || 'check'} size={14} />
                </span>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold leading-snug text-[var(--label)]">
                    {feature.title}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-[var(--label-2)]">
                    {feature.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {addon.plans?.length > 0 && (
        <section className="mb-5">
          <SectionHeader
            icon="crown"
            color="#D97706"
            title={isFa ? 'طرح‌های اشتراک' : 'Subscription plans'}
          />
          <div className="grid grid-cols-2 gap-2.5">
            {addon.plans.map((plan, index) => {
              const selected = selectedPlanIdx === index
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedPlanIdx(index)}
                  className={`relative rounded-2xl border p-3 text-start transition-all ${
                    selected
                      ? 'border-[#0284C7] bg-[#0284C7]/[0.06] ring-2 ring-[#0284C7]/15'
                      : 'border-[var(--border)] bg-[var(--surface-card)]'
                  }`}
                >
                  {plan.savingPercent > 0 && (
                    <span className="absolute end-2 top-2 whitespace-nowrap rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-400">
                      {isFa
                        ? `${toPersianDigits(plan.savingPercent)}٪ تخفیف`
                        : `${plan.savingPercent}% off`}
                    </span>
                  )}
                  <div className="text-[11px] font-bold text-[var(--label-2)]">{plan.label}</div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-1">
                    <span className="text-[16px] font-black text-[var(--label)]">
                      {toPersianDigits(plan.priceToman.toLocaleString('en-US'))}
                    </span>
                    <span className="text-[9.5px] font-bold text-[var(--label-3)]">
                      {isFa ? 'تومان' : 'Toman'}
                    </span>
                  </div>
                  {plan.note && (
                    <div className="mt-1 line-clamp-1 text-[9.5px] text-[var(--label-3)]">
                      {plan.note}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mb-5">
          <SectionHeader
            icon="layers"
            color={primaryColor}
            title={isFa ? 'افزودنی‌های مرتبط' : 'Related add-ons'}
          />
          <div className="flex gap-2.5 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1">
            {related.map(item => {
              const meta = ADDON_ACCESS[item.access] || ADDON_ACCESS.free
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => nav(`/addons/${item.id}`)}
                  className="w-[210px] shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] p-3 text-start shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white"
                      style={{
                        background: `linear-gradient(135deg, ${item.colors?.[0] || '#0284C7'}, ${item.colors?.[1] || item.colors?.[0] || '#0284C7'})`,
                      }}
                    >
                      <Icon name={item.icon || 'sparkles'} size={15} />
                    </span>
                    <span
                      className="shrink-0 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9px] font-black"
                      style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}
                    >
                      {isFa ? meta.label : meta.labelEn}
                    </span>
                  </div>
                  <div className="mt-2 line-clamp-1 text-[12px] font-black text-[var(--label)]">
                    {isFa ? item.name : item.englishName}
                  </div>
                  <p className="m-0 mt-0.5 line-clamp-2 min-h-[28px] text-[10.5px] leading-relaxed text-[var(--label-2)]">
                    {item.tagline}
                  </p>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {onAccount && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--border)] px-3.5 py-3">
          <div className="min-w-0">
            <div className="text-[11.5px] font-bold text-[var(--label-2)]">
              {isFa ? 'حذف از حساب کاربری' : 'Remove from account'}
            </div>
            <div className="mt-0.5 text-[10px] leading-relaxed text-[var(--label-3)]">
              {isFa
                ? 'داده‌های ثبت‌شده پاک نمی‌شوند و هر زمان می‌توانی دوباره فعالش کنی.'
                : 'Your recorded data stays and you can reactivate anytime.'}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="shrink-0 whitespace-nowrap text-[11px] font-black text-[#EF4444]"
          >
            {isFa ? 'حذف' : 'Remove'}
          </button>
        </div>
      )}

      <div className="sticky bottom-[calc(var(--sab,0px)+76px)] z-30 mt-4">
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/95 p-2 shadow-[0_14px_34px_-18px_rgba(0,0,0,.45)] backdrop-blur-xl">
          {isActive && (
            <button
              type="button"
              onClick={handleToggle}
              aria-label={isFa ? 'غیرفعال کردن افزودنی' : 'Disable add-on'}
              title={isFa ? 'غیرفعال کردن' : 'Disable'}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:bg-[var(--surface-3)]"
            >
              <Icon name="pause" size={16} />
            </button>
          )}

          <button
            type="button"
            onClick={primaryAction}
            disabled={isActive && !addon.route}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-[13px] font-black text-white shadow-sm transition-all active:scale-[0.99] disabled:opacity-70"
            style={{ background: primaryBackground }}
          >
            <Icon name={primaryIcon} size={15} />
            <span className="truncate">{primaryLabel}</span>
          </button>
        </div>
      </div>

      <AddonSubscriptionModal
        addon={addon}
        isOpen={showSubModal}
        isFa={isFa}
        onClose={() => setShowSubModal(false)}
      />
    </div>
  )
}
