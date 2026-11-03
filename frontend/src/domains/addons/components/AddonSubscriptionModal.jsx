import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { profileOf, calculateProfileCompletion } from '@shared/lib/profile/profile-model.js'
import { ComprehensiveBodyAnalysisSheet } from '@domains/weight/index.js'
import { getRequiredTierForAddon } from '../lib/addon-store.js'
import { ADDON_ACCESS } from '../lib/addons-data.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AddonSubscriptionModal({
  addon,
  isOpen,
  onClose,
  isFa = true,
}) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const currentProfile = useMemo(() => profileOf(S, user), [S, user])
  const profilePercent = useMemo(
    () => calculateProfileCompletion(currentProfile, S),
    [currentProfile, S]
  )
  const isProfileIncomplete = !S?.subscription?.profileBonusClaimed || profilePercent < 80

  if (!isOpen || !addon) return null

  const required = getRequiredTierForAddon(addon)
  const accessMeta = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
  const primaryColor = required.tier === 'premium' ? '#8B5CF6' : '#0284C7'

  const handleGoToSubscription = () => {
    onClose?.()
    nav('/settings/subscription')
  }

  const handleStartProfileCompletion = () => {
    onClose?.()
    openSheet(closeSheet => (
      <ComprehensiveBodyAnalysisSheet
        S={useStore.getState().S}
        update={update}
        toast={toast}
        close={closeSheet}
        isFa={isFa}
      />
    ))
  }

  return (
    <AnimatePresence>
      <div
        dir="rtl"
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in duration-200"
        style={{ fontFamily: '"IRANYekanX", "IRANYekan", "Vazirmatn", sans-serif' }}
      >
        {/* Backdrop dismiss */}
        <div
          className="fixed inset-0"
          onClick={onClose}
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 14 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="relative w-full max-w-md bg-[var(--surface-card,var(--surface))] text-[var(--label)] rounded-3xl p-5 sm:p-6 shadow-2xl border border-black/10 dark:border-white/10 overflow-hidden z-10"
        >
          {/* Ambient Corner Glow */}
          <div
            className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full blur-3xl opacity-35 dark:opacity-25"
            style={{ backgroundColor: primaryColor }}
          />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[var(--label-2)] transition-colors cursor-pointer z-20"
            aria-label="بستن"
          >
            <Icon name="xmark" style={{ fontSize: 15 }} />
          </button>

          {/* Addon Identity & Required Tier Badge */}
          <div className="flex items-start gap-3.5 mb-4 relative z-10">
            <div
              className="w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 shadow-md"
              style={{
                background: `linear-gradient(135deg, ${addon.colors?.[0] || primaryColor} 0%, ${addon.colors?.[1] || primaryColor} 100%)`,
                color: '#FFFFFF',
              }}
            >
              <Icon name={addon.icon || 'sparkles'} style={{ fontSize: 26 }} />
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-black text-white shadow-2xs"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Icon name="lock" style={{ fontSize: 10 }} />
                  <span>
                    {isFa ? `پلن ${required.titleFa}` : `${required.titleEn} Tier`}
                  </span>
                </span>
                <span className="text-[11px] font-bold text-[var(--label-3)]">
                  {addon.surface || (isFa ? 'ماژول اختصاصی' : 'Module')}
                </span>
              </div>

              <h3 className="text-[16px] sm:text-[17px] font-black text-[var(--label)] leading-tight m-0">
                {isFa ? addon.name : addon.englishName}
              </h3>
            </div>
          </div>

          {/* Description & Value Proposition */}
          <p className="text-[12.5px] text-[var(--label-2)] leading-relaxed mb-4 relative z-10 font-medium">
            {isFa
              ? `دسترسی و فعال‌سازی این افزودنی نیازمند اشتراک «${required.titleFa}» است. با فعال‌سازی این پلن به تمامی امکانات و تحلیل‌های پیشرفته این بخش دسترسی خواهید داشت.`
              : `Accessing "${addon.englishName}" requires an active ${required.titleEn} subscription.`}
          </p>

          {/* Special Incentive: Free Subscription by Completing Profile */}
          {isProfileIncomplete && (
            <div className="mb-4 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-sky-500/15 border border-emerald-500/30 text-start relative z-10">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Icon name="gift" style={{ fontSize: 13 }} />
                  </span>
                  <span className="text-[12.5px] font-black text-emerald-950 dark:text-emerald-200">
                    {isFa ? 'هدیه ویژه: اشتراک رایگان!' : 'Bonus: Free Subscription!'}
                  </span>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                  {isFa ? `${toPersianDigits(100 - profilePercent)}٪ تا تکمیل` : 'Incomplete'}
                </span>
              </div>

              <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0 mb-3">
                {isFa
                  ? 'هنوز پروفایل ورزشی‌ات را تکمیل نکرده‌ای! با پاسخ به پرسشنامه بیوپاد، اشتراک هدیه دریافت کن و این افزونه رایگان برای حسابت فعال می‌شود.'
                  : 'Complete your profile analysis questionnaire to unlock a complimentary subscription bonus!'}
              </p>

              <button
                type="button"
                onClick={handleStartProfileCompletion}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] text-white text-[12px] font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Icon name="sparkles" style={{ fontSize: 13 }} />
                <span>{isFa ? 'تکمیل پروفایل و دریافت اشتراک رایگان' : 'Complete Profile & Get Bonus'}</span>
                <span className="text-xs">‹</span>
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 relative z-10">
            <button
              type="button"
              onClick={handleGoToSubscription}
              className="w-full py-3 px-4 rounded-2xl active:scale-[0.98] text-white text-[13.5px] font-black flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)`,
                boxShadow: `0 8px 20px -4px ${primaryColor}40`,
              }}
            >
              <Icon name="crown" style={{ fontSize: 15 }} />
              <span>
                {isFa
                  ? `مشاهده پلن‌های اشتراک (${required.titleFa})`
                  : `View ${required.titleEn} Plans`}
              </span>
              <span className="text-xs">‹</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-3 rounded-xl bg-transparent hover:bg-black/5 dark:hover:bg-white/5 text-[var(--label-3)] hover:text-[var(--label)] text-[12px] font-bold transition-colors cursor-pointer"
            >
              {isFa ? 'شاید بعداً' : 'Maybe Later'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
