import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import ReferralGift3dSvg from '@shared/ui/ReferralGift3dSvg.jsx'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { buildReferralUrl, buildShareMessage } from '../lib/referral-model.js'
import ReferralQrSheet from './ReferralQrSheet.jsx'
import CustomizeCodeSheet from './CustomizeCodeSheet.jsx'

export default function ReferralShareCard({
  referralCode,
  referralTokens = 0,
  totalReferredCount = 0,
  toast,
  isFa = true,
  onCodeUpdated = () => {},
}) {
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const openSheet = useUI(s => s.openSheet)
  const shareUrl = buildReferralUrl(referralCode)
  const shareMsg = buildShareMessage(referralCode, isFa)

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode || '')
      setCopiedCode(true)
      toast(isFa ? `کد معرف ${referralCode} کپی شد!` : 'Referral code copied!')
      setTimeout(() => setCopiedCode(false), 2200)
    } catch {
      toast(isFa ? 'امکان کپی خودکار فراهم نیست' : 'Failed to copy')
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedLink(true)
      toast(isFa ? 'لینک اختصاصی دعوت کپی شد!' : 'Invite link copied!')
      setTimeout(() => setCopiedLink(false), 2200)
    } catch {
      toast(isFa ? 'امکان کپی خودکار فراهم نیست' : 'Failed to copy')
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: isFa ? 'دعوت به بیوپاد (BioPod)' : 'Join BioPod',
          text: shareMsg,
          url: shareUrl,
        })
      } catch (err) {
        if (err.name !== 'AbortError') {
          copyLink()
        }
      }
    } else {
      copyLink()
    }
  }

  const openQrModal = () => {
    openSheet(
      close => (
        <ReferralQrSheet
          referralCode={referralCode}
          close={close}
          isFa={isFa}
          toast={toast}
        />
      ),
      { kind: 'center' }
    )
  }

  const openCustomizeModal = () => {
    openSheet(
      close => (
        <CustomizeCodeSheet
          currentCode={referralCode}
          onUpdated={onCodeUpdated}
          close={close}
          isFa={isFa}
          toast={toast}
        />
      ),
      { kind: 'center' }
    )
  }

  const openTelegram = () => {
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareMsg)}`
    window.open(tgUrl, '_blank', 'noopener,noreferrer')
  }

  const openWhatsApp = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMsg)}`
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  const openSms = () => {
    const smsUrl = `sms:?body=${encodeURIComponent(shareMsg)}`
    window.location.href = smsUrl
  }

  return (
    <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-amber-500/5 dark:from-amber-500/20 dark:via-orange-500/15 dark:to-transparent border border-amber-500/30 dark:border-amber-400/25 shadow-lg shadow-amber-500/5 transition-all duration-300">
      {/* Ambient Lighting Orbs */}
      <div className="pointer-events-none absolute -top-16 -end-16 w-52 h-52 rounded-full blur-3xl opacity-50 bg-gradient-to-br from-amber-400 via-orange-500 to-transparent" />
      <div className="pointer-events-none absolute -bottom-16 -start-16 w-44 h-44 rounded-full blur-3xl opacity-40 bg-amber-400/20" />

      {/* Top Section: 3D Illustration & Headline */}
      <div className="flex items-start justify-between gap-4 relative z-10">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/30 text-[11px] font-black">
            <Icon name="sparkles" size={13} className="text-amber-500" />
            <span>{isFa ? 'برنامه ویژه معرفان بیوپاد' : 'BioPod Ambassador Club'}</span>
          </div>

          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
            {isFa ? 'کد و لینک دعوت اختصاصی شما' : 'Your Referral Code & Link'}
          </h2>

          <p className="text-xs text-[var(--label-2)] leading-relaxed font-medium">
            {isFa
              ? 'دوستانتان را به ورزش هوشمند دعوت کنید؛ هر دو طرف هدیه و تخفیف ویژه می‌گیرید.'
              : 'Invite friends to workout smarter; both of you unlock rewards & perks.'}
          </p>
        </div>

        {/* 3D Isometric Gift Box Hero */}
        <div className="shrink-0 p-1.5 rounded-3xl bg-white/70 dark:bg-black/25 backdrop-blur-sm border border-amber-500/25 shadow-md shadow-amber-500/10">
          <ReferralGift3dSvg size={64} idPrefix="shareCard3d" />
        </div>
      </div>

      {/* Mutual Benefits Breakdown Pills (دو سر سود) */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 relative z-10">
        <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm border border-amber-500/20 text-xs">
          <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 font-black">
            🎁
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-[var(--label)] text-[11.5px]">
              {isFa ? 'برای دوستان شما:' : 'For your friends:'}
            </div>
            <div className="text-[10.5px] font-semibold text-amber-700 dark:text-amber-300">
              {isFa ? '۲۰٪ تخفیف اولین خرید اشتراک' : '20% OFF first subscription'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm border border-orange-500/20 text-xs">
          <div className="w-7 h-7 rounded-xl bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 font-black">
            🪙
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-[var(--label)] text-[11.5px]">
              {isFa ? 'برای شما:' : 'For you:'}
            </div>
            <div className="text-[10.5px] font-semibold text-orange-700 dark:text-orange-300">
              {isFa ? '۱ توکن پاداش + روزهای رایگان اشتراک' : '1 Token + Free Subscription days'}
            </div>
          </div>
        </div>
      </div>

      {/* Live Available Tokens & Referrals Counter Strip */}
      <div className="mt-4 p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-amber-500/25 relative z-10 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center font-black text-base shadow-sm">
            🪙
          </div>
          <div>
            <div className="text-[10px] font-bold text-[var(--label-2)]">
              {isFa ? 'توکن موجود شما' : 'Available Tokens'}
            </div>
            <div className="text-sm sm:text-base font-black text-amber-600 dark:text-amber-400">
              {isFa ? `${toPersianDigits(referralTokens)} توکن` : `${referralTokens} Tokens`}
            </div>
          </div>
        </div>

        <div className="h-8 w-px bg-[var(--separator)]/60" />

        <div className="flex items-center gap-2.5 text-end">
          <div>
            <div className="text-[10px] font-bold text-[var(--label-2)]">
              {isFa ? 'دعوت‌های موفق شما' : 'Total Referred'}
            </div>
            <div className="text-sm sm:text-base font-black text-sky-600 dark:text-sky-400">
              {isFa ? `${toPersianDigits(totalReferredCount)} نفر` : `${totalReferredCount} Friends`}
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center font-black text-sm">
            <Icon name="users" size={17} />
          </div>
        </div>
      </div>

      {/* Referral Code Voucher Display Box */}
      <div className="mt-4 p-4 rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-2 border-dashed border-amber-500/40 relative z-10 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-[10.5px] font-bold text-[var(--label-2)] uppercase tracking-wider">
              {isFa ? 'کد معرف اختصاصی شما' : 'Your Vanity Code'}
            </span>
            <button
              type="button"
              onClick={openCustomizeModal}
              className="inline-flex items-center gap-1 text-[11px] font-black text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
              title={isFa ? 'شخصی‌سازی به نام دلخواه' : 'Customize Code'}
            >
              <Icon name="edit" size={11} />
              <span>{isFa ? 'شخصی‌سازی کد' : 'Customize'}</span>
            </button>
          </div>

          <span className="text-[10px] font-extrabold text-amber-600/80 dark:text-amber-400/80">
            {isFa ? '۱ کلیک برای کپی' : 'Click to copy'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div
            role="button"
            tabIndex={0}
            onClick={copyCode}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') copyCode() }}
            className="font-mono text-2xl sm:text-3xl font-black tracking-widest text-slate-900 dark:text-white cursor-pointer select-all hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
          >
            {referralCode || 'BIOPOD-VIP'}
          </div>

          <button
            type="button"
            onClick={copyCode}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl font-black text-xs transition-all active:scale-95 shadow-sm ${
              copiedCode
                ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                : 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-105 shadow-amber-500/20'
            }`}
          >
            <Icon name={copiedCode ? 'check' : 'copy'} size={15} />
            <span>{copiedCode ? (isFa ? 'کپی شد!' : 'Copied!') : (isFa ? 'کپی کد' : 'Copy Code')}</span>
          </button>
        </div>

        {/* Share URL preview pill */}
        <div className="mt-3 pt-3 border-t border-[var(--separator)]/50 flex items-center justify-between gap-2 text-xs">
          <div className="font-mono text-[11px] text-[var(--label-2)] truncate max-w-[240px] sm:max-w-none" dir="ltr">
            {shareUrl}
          </div>
          <button
            type="button"
            onClick={copyLink}
            className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline shrink-0 inline-flex items-center gap-1"
          >
            <Icon name={copiedLink ? 'check' : 'link'} size={12} />
            <span>{copiedLink ? (isFa ? 'لینک کپی شد' : 'Copied') : (isFa ? 'کپی لینک' : 'Copy Link')}</span>
          </button>
        </div>
      </div>

      {/* Direct Social Messenger Chips (تلگرام، واتساپ، پیامک) */}
      <div className="mt-4 relative z-10">
        <div className="text-[11px] font-extrabold text-[var(--label-2)] mb-2 text-start">
          {isFa ? 'ارسال سریع به پیام‌رسان‌ها:' : 'Quick Share to:'}
        </div>

        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={openTelegram}
            className="flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 hover:bg-sky-500/20 active:scale-95 transition-all text-xs font-bold"
          >
            <span className="text-base leading-none">✈️</span>
            <span className="text-[10.5px] font-extrabold">تلگرام</span>
          </button>

          <button
            type="button"
            onClick={openWhatsApp}
            className="flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 active:scale-95 transition-all text-xs font-bold"
          >
            <span className="text-base leading-none">💬</span>
            <span className="text-[10.5px] font-extrabold">واتساپ</span>
          </button>

          <button
            type="button"
            onClick={openSms}
            className="flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 hover:bg-purple-500/20 active:scale-95 transition-all text-xs font-bold"
          >
            <span className="text-base leading-none">📱</span>
            <span className="text-[10.5px] font-extrabold">پیامک</span>
          </button>

          <button
            type="button"
            onClick={openQrModal}
            className="flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 active:scale-95 transition-all text-xs font-bold"
          >
            <Icon name="qrcode" size={17} />
            <span className="text-[10.5px] font-extrabold">بارکد QR</span>
          </button>
        </div>
      </div>

      {/* Main Smart Native Share Button */}
      <div className="mt-3 relative z-10">
        <button
          type="button"
          onClick={handleNativeShare}
          className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-black text-xs sm:text-sm hover:brightness-105 active:scale-[0.98] transition-all shadow-md shadow-orange-500/20 cursor-pointer"
        >
          <Icon name="share" size={17} />
          <span>{isFa ? 'اشتراک‌گذاری هوشمند در تمام اپلیکیشن‌ها' : 'Smart Share in All Apps'}</span>
        </button>
      </div>
    </div>
  )
}
