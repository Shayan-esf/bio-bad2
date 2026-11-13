import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { confirmSheet } from '@app/sheets.jsx'
import {
  addonById,
  ADDON_ACCESS,
  ADDON_NEEDS,
} from '@domains/addons/lib/addons-data.js'
import {
  addonStatusOf,
  isAddonActive,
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

export default function AddonDetailView() {
  const { addonId } = useParams()
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const isAdmin = Boolean(user?.admin || isLocalhost())
  const currentSub = useMemo(() => effectiveSubscription(S?.subscription), [S?.subscription])
  const [showSubModal, setShowSubModal] = useState(false)

  if (addonId === 'readiness_recovery') {
    nav('/marketplace', { replace: true })
    return null
  }

  const addon = useMemo(() => addonById(addonId), [addonId])
  const status = addonStatusOf(S, addonId)
  const isActive = status === ADDON_STATUS.active
  const isDisabled = status === ADDON_STATUS.disabled
  const isRemoved = status === ADDON_STATUS.removed

  const hasAccess = isAdmin || canAccessAddon(currentSub.tier, addon)
  const required = getRequiredTierForAddon(addon)

  const [selectedPlanIdx, setSelectedPlanIdx] = useState(
    addon?.plans?.length > 1 ? 1 : 0
  )
  const [isActivating, setIsActivating] = useState(false)

  if (!addon) {
    return (
      <div className="narrow py-12 text-center">
        <p className="text-[14px] text-[var(--label-2)]">
          {isFa ? 'افزودنی مورد نظر یافت نشد.' : 'Add-on not found.'}
        </p>
        <button
          type="button"
          onClick={() => nav('/marketplace')}
          className="mt-4 px-4 py-2 rounded-xl bg-[var(--surface-2)] text-[13px] font-bold text-[var(--label)]"
        >
          {isFa ? 'بازگشت به مارکت‌پلیس' : 'Back to Market'}
        </button>
      </div>
    )
  }

  const accessMeta = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
  const needsMeta = ADDON_NEEDS[addon.needs] || ADDON_NEEDS.phone

  // Activation handler with smooth feedback
  const handleActivate = () => {
    if (!hasAccess) {
      setShowSubModal(true)
      return
    }
    setIsActivating(true)
    setTimeout(() => {
      activateAddon(update, addon.id, toast, isFa)
      setIsActivating(false)
    }, 450)
  }

  // Toggle active / disabled
  const handleToggle = () => {
    if (!hasAccess && !isActive) {
      setShowSubModal(true)
      return
    }
    toggleAddon(update, addon.id, !isActive, toast, isFa)
  }

  // Remove confirm modal
  const handleRemove = () => {
    confirmSheet({
      title: isFa ? `حذف «${addon.name}»؟` : `Remove "${addon.name}"?`,
      message: isFa
        ? 'از حسابت برداشته می‌شود و کارت‌هایش دیگر نمایش داده نمی‌شوند. داده‌های ثبت‌شده‌ات پاک نمی‌شوند و هر زمان خواستی می‌توانی دوباره فعالش کنی.'
        : 'This add-on will be removed from your active profile. Your recorded data is preserved and you can reactivate it anytime.',
      confirmText: isFa ? 'حذف از حساب' : 'Remove',
      danger: true,
      onConfirm: () => {
        removeAddon(update, addon.id, toast, isFa)
      },
    })
  }

  return (
    <div className="narrow pb-24 animate-in fade-in duration-200">
      {/* 1. Header Navigation */}
      <header className="mb-4 mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => nav(-1)}
            className="iconbtn"
            title={isFa ? 'بازگشت' : 'Back'}
            aria-label="Back"
          >
            <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} />
          </button>
          <div className="text-[12px] font-bold text-[var(--label-2)]">
            {isFa ? 'جزئیات افزودنی' : 'Add-on Details'}
          </div>
        </div>

        {addon.route && (
          <button
            type="button"
            onClick={() => nav(addon.route)}
            className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[12px] font-bold text-[var(--label)] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>{isFa ? 'ورود به صفحه' : 'Open Page'}</span>
            <Icon name={isFa ? 'chevronRight' : 'chevronRight'} style={{ fontSize: 11 }} />
          </button>
        )}
      </header>

      {/* 2. Hero Detail Card with Color Glow */}
      <div
        className="rounded-3xl p-5 mb-5 shadow-sm border border-black/5 dark:border-white/5 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, var(--surface-card) 0%, ${addon.colors[0]}15 100%)`,
        }}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
            style={{
              background: `linear-gradient(135deg, ${addon.colors[0]} 0%, ${addon.colors[1]} 100%)`,
              color: '#FFFFFF',
            }}
          >
            <Icon name={addon.icon || 'sparkles'} style={{ fontSize: 28 }} />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1"
              style={{
                background: accessMeta.bg,
                color: accessMeta.color,
                border: `1px solid ${accessMeta.border}`,
              }}
            >
              <Icon name={accessMeta.icon} style={{ fontSize: 11 }} />
              <span>{isFa ? accessMeta.label : accessMeta.labelEn}</span>
            </span>

            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)] flex items-center gap-1">
              <Icon name={needsMeta.icon} style={{ fontSize: 11 }} />
              <span>{isFa ? needsMeta.label : needsMeta.labelEn}</span>
            </span>
          </div>
        </div>

        <h1 className="text-[20px] font-black text-[var(--label)] leading-tight mb-0.5">
          {isFa ? addon.name : addon.englishName}
        </h1>
        <div className="text-[12px] font-bold text-[var(--label-3)] mb-2">
          {addon.englishName}
        </div>

        <p className="text-[13px] text-[var(--label-2)] leading-relaxed mb-4">
          {addon.tagline}
        </p>

        {/* Stats Row */}
        <div className="rounded-2xl bg-white/70 dark:bg-black/30 backdrop-blur-md p-3 flex items-center justify-around border border-black/5 dark:border-white/5 text-center">
          <div className="flex-1">
            <div className="text-[15px] font-black text-[var(--label)]">
              {toPersianDigits(addon.installs)}
            </div>
            <div className="text-[10px] font-semibold text-[var(--label-3)] mt-0.5">
              {isFa ? 'نصب فعال' : 'Installs'}
            </div>
          </div>
          <div className="w-[1px] h-6 bg-[var(--sep)] opacity-60" />
          <div className="flex-1">
            <div className="text-[15px] font-black text-[#F59E0B] flex items-center justify-center gap-1">
              <span>★</span>
              <span>{toPersianDigits(addon.rating)}</span>
            </div>
            <div className="text-[10px] font-semibold text-[var(--label-3)] mt-0.5">
              {isFa ? 'امتیاز کاربران' : 'Rating'}
            </div>
          </div>
          <div className="w-[1px] h-6 bg-[var(--sep)] opacity-60" />
          <div className="flex-1">
            <div className="text-[15px] font-black text-[#10B981]">
              {toPersianDigits(addon.retention)}٪
            </div>
            <div className="text-[10px] font-semibold text-[var(--label-3)] mt-0.5">
              {isFa ? 'ماندگاری' : 'Retention'}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Live Interactive Component Preview (Shown when active or previewing) */}
      <section className="mb-6">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <div className="flex items-center gap-2">
            <Icon name="sparkles" style={{ fontSize: 14, color: addon.colors[0] }} />
            <h3 className="text-[13.5px] font-extrabold text-[var(--label)]">
              {isFa ? 'نمای زنده در برنامه' : 'Live In-App Experience'}
            </h3>
          </div>
          <span className="text-[11px] text-[var(--label-3)]">
            {isFa ? addon.surface : 'Component'}
          </span>
        </div>

        <div className="rounded-2xl overflow-hidden shadow-sm">
          <AddonPreview addon={addon} isFa={isFa} />
        </div>
      </section>

      {/* 4. Jobs To Be Done (لحظه‌های واقعی ارزش فیزیولوژیک) */}
      {addon.jobs && addon.jobs.length > 0 && (
        <section className="mb-6">
          <div className="flex items-center gap-2 mb-3 px-1">
            <Icon name="target" style={{ fontSize: 14, color: '#0284C7' }} />
            <h3 className="text-[13.5px] font-extrabold text-[var(--label)]">
              {isFa ? 'چه زمانی به این قابلیت نیاز داری؟' : 'When Does It Matter?'}
            </h3>
          </div>

          <div className="space-y-2.5">
            {addon.jobs.map((job, idx) => (
              <div
                key={idx}
                className="rounded-2xl p-3.5 bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm"
              >
                <div className="text-[11px] font-extrabold text-[#0284C7] mb-1">
                  {job.when}
                </div>
                <div className="text-[12.5px] text-[var(--label)] leading-relaxed font-medium">
                  {job.want}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Features & Capabilities Breakdown */}
      {addon.features && addon.features.length > 0 && (
        <section className="mb-6">
          <div className="flex items-center gap-2 mb-3 px-1">
            <Icon name="list" style={{ fontSize: 14, color: addon.colors[0] }} />
            <h3 className="text-[13.5px] font-extrabold text-[var(--label)]">
              {isFa ? 'امکانات و توانایی‌ها' : 'Features & Capabilities'}
            </h3>
          </div>

          <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
            {addon.features.map((feat, idx) => (
              <div key={idx} className="p-3.5 flex items-start gap-3">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    background: `${addon.colors[0]}15`,
                    color: addon.colors[0],
                  }}
                >
                  <Icon name={feat.icon || 'check'} style={{ fontSize: 13 }} />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[var(--label)] leading-snug">
                    {feat.title}
                  </div>
                  <div className="text-[11.5px] text-[var(--label-2)] mt-0.5 leading-relaxed">
                    {feat.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Subscription / Pricing Plans (if paid) */}
      {addon.plans && addon.plans.length > 0 && (
        <section className="mb-6">
          <div className="flex items-center gap-2 mb-3 px-1">
            <Icon name="crown" style={{ fontSize: 14, color: '#D97706' }} />
            <h3 className="text-[13.5px] font-extrabold text-[var(--label)]">
              {isFa ? 'طرح‌های اشتراک' : 'Subscription Plans'}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {addon.plans.map((p, idx) => {
              const selected = selectedPlanIdx === idx
              return (
                <div
                  key={idx}
                  onClick={() => setSelectedPlanIdx(idx)}
                  className={`rounded-2xl p-3.5 border transition-all cursor-pointer relative ${
                    selected
                      ? 'bg-[var(--surface-card)] border-[#0284C7] ring-2 ring-[#0284C7]/20 shadow-sm'
                      : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                  }`}
                >
                  {p.savingPercent > 0 && (
                    <span className="absolute top-2.5 end-2.5 text-[9.5px] font-black px-1.5 py-0.5 rounded-md bg-[#10B981]/15 text-[#059669]">
                      {isFa ? `${toPersianDigits(p.savingPercent)}٪ تخفیف` : `${p.savingPercent}% off`}
                    </span>
                  )}
                  <div className="text-[12px] font-bold text-[var(--label-2)]">
                    {p.label}
                  </div>
                  <div className="text-[16px] font-black text-[var(--label)] mt-1">
                    {toPersianDigits(p.priceToman.toLocaleString())}
                    <span className="text-[10px] font-medium text-[var(--label-3)] ms-1">
                      {isFa ? 'تومان' : 'Toman'}
                    </span>
                  </div>
                  {p.note && (
                    <div className="text-[10px] text-[var(--label-3)] mt-1 line-clamp-1">
                      {p.note}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* 7. Action Controls Bar (Bottom / In-place) */}
      <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 p-4 shadow-sm space-y-3">
        {isRemoved ? (
          <button
            type="button"
            disabled={isActivating}
            onClick={handleActivate}
            className={`w-full h-12 rounded-2xl text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
              !hasAccess
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-500/25'
                : 'bg-[#0284C7] hover:bg-[#0369A1]'
            }`}
          >
            {isActivating ? (
              <>
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>{isFa ? 'در حال فعال‌سازی…' : 'Activating…'}</span>
              </>
            ) : !hasAccess ? (
              <>
                <Icon name="lock" style={{ fontSize: 16 }} />
                <span>
                  {isFa
                    ? `ارتقا به ${required.titleFa} برای فعال‌سازی`
                    : `Upgrade to ${required.titleEn} to Activate`}
                </span>
              </>
            ) : (
              <>
                <Icon name="sparkles" style={{ fontSize: 16 }} />
                <span>
                  {isFa
                    ? accessMeta.isPaid
                      ? `${accessMeta.action} (${addon.plans[selectedPlanIdx]?.label || 'پلاس'})`
                      : 'فعال‌سازی این افزودنی'
                    : accessMeta.action}
                </span>
              </>
            )}
          </button>
        ) : (
          <>
            {/* When already on account: Quick launch & status toggle */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isActive ? 'bg-[#10B981]' : 'bg-[#9CA3AF]'
                  }`}
                />
                <span className="text-[13px] font-extrabold text-[var(--label)]">
                  {isActive
                    ? (isFa ? 'افزودنی فعال است' : 'Addon is active')
                    : (isFa ? 'افزودنی موقتاً غیرفعال است' : 'Addon is disabled')}
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggle}
                className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[12px] font-bold text-[var(--label-2)] border border-[var(--sep)] transition-colors cursor-pointer"
              >
                {isActive
                  ? (isFa ? 'غیرفعال کن' : 'Disable')
                  : (isFa ? 'فعال کن' : 'Enable')}
              </button>
            </div>

            {addon.route && isActive && (
              <button
                type="button"
                onClick={() => nav(addon.route)}
                className="w-full h-11 rounded-xl bg-[#0284C7] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <span>{isFa ? 'مشاهده و کار با این قابلیت' : 'Open Feature'}</span>
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 12 }} />
              </button>
            )}

            <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between">
              <span className="text-[11px] text-[var(--label-3)]">
                {isFa ? 'حذف کامل ماژول از حساب کاربری:' : 'Remove module from account:'}
              </span>
              <button
                type="button"
                onClick={handleRemove}
                className="text-[11.5px] font-bold text-[#EF4444] hover:underline cursor-pointer"
              >
                {isFa ? 'حذف از حساب' : 'Remove Addon'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Addon Subscription & Profile Bonus Modal */}
      <AddonSubscriptionModal
        addon={addon}
        isOpen={showSubModal}
        onClose={() => setShowSubModal(false)}
        isFa={isFa}
      />
    </div>
  )
}
