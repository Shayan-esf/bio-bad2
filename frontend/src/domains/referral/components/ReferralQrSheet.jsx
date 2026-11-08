import React, { useEffect, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { renderQrToCanvas } from '@app/lib/qr.js'
import { buildReferralUrl, buildShareMessage } from '../lib/referral-model.js'

export default function ReferralQrSheet({
  referralCode,
  close,
  isFa = true,
  toast = () => {},
}) {
  const canvasRef = useRef(null)
  const [qrRendered, setQrRendered] = useState(false)
  const shareUrl = buildReferralUrl(referralCode)
  const shareMsg = buildShareMessage(referralCode, isFa)

  useEffect(() => {
    let active = true
    if (canvasRef.current && shareUrl) {
      renderQrToCanvas(canvasRef.current, shareUrl, {
        on: '#0f172a',
        off: '#ffffff',
      }).then(size => {
        if (active && size > 0) setQrRendered(true)
      }).catch(() => {
        if (active) setQrRendered(false)
      })
    }
    return () => { active = false }
  }, [shareUrl])

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast(isFa ? 'لینک دعوت اختصاصی کپی شد!' : 'Invite link copied!')
    } catch {
      toast(isFa ? 'امکان کپی خودکار فراهم نیست' : 'Failed to copy')
    }
  }

  const downloadQr = () => {
    if (!canvasRef.current) return
    try {
      const dataUrl = canvasRef.current.toDataURL('image/png')
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `BioPod-Referral-${referralCode || 'QR'}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      toast(isFa ? 'تصویر بارکد ذخیره شد' : 'QR Code downloaded')
    } catch {
      toast(isFa ? 'خطا در دانلود بارکد' : 'Failed to download QR')
    }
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
    <div className="w-full max-w-sm p-6 rounded-3xl bg-[var(--surface)] text-right" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-[var(--separator)]/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <Icon name="qrcode" size={17} />
          </div>
          <div>
            <h3 className="font-black text-sm text-[var(--label)]">
              {isFa ? 'بارکد و اشتراک هوشمند' : 'Smart QR & Quick Share'}
            </h3>
            <p className="text-[10.5px] text-[var(--label-2)] font-medium">
              {isFa ? 'اسکن مستقیم با دوربین گوشی' : 'Direct scan with phone camera'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={close}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          <Icon name="xmark" size={14} />
        </button>
      </div>

      {/* QR Canvas Box */}
      <div className="my-5 flex flex-col items-center justify-center">
        <div className="p-3.5 rounded-3xl bg-white shadow-md border border-slate-200/80 flex flex-col items-center justify-center relative">
          <canvas
            ref={canvasRef}
            className="w-44 h-44 rounded-xl"
            style={{ imageRendering: 'pixelated' }}
          />
          <div className="mt-2 text-[10px] font-black tracking-wider text-slate-700 uppercase">
            {referralCode}
          </div>
        </div>

        <button
          type="button"
          onClick={downloadQr}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline active:opacity-80"
        >
          <Icon name="download" size={13} />
          <span>{isFa ? 'دانلود تصویر باکیفیت QR' : 'Download QR Image'}</span>
        </button>
      </div>

      {/* Quick Launch Social Buttons */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold text-[var(--label-2)] text-start">
          {isFa ? 'اشتراک‌گذاری مستقیم در پیام‌رسان‌ها:' : 'Share directly via:'}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={openTelegram}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 hover:bg-sky-500/15 active:scale-95 transition-all text-[11px] font-bold"
          >
            <span className="font-extrabold">تلگرام</span>
          </button>
          <button
            type="button"
            onClick={openWhatsApp}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/15 active:scale-95 transition-all text-[11px] font-bold"
          >
            <span className="font-extrabold">واتساپ</span>
          </button>
          <button
            type="button"
            onClick={openSms}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 hover:bg-purple-500/15 active:scale-95 transition-all text-[11px] font-bold"
          >
            <span className="font-extrabold">پیامک (SMS)</span>
          </button>
        </div>
      </div>

      {/* Footer Copy Action */}
      <div className="mt-4 pt-3 border-t border-[var(--separator)]/40 flex items-center gap-2">
        <button
          type="button"
          onClick={copyUrl}
          className="flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Icon name="link" size={14} />
          <span>{isFa ? 'کپی آدرس عضویت' : 'Copy Link'}</span>
        </button>
        <button
          type="button"
          onClick={close}
          className="py-2.5 px-4 rounded-2xl bg-[var(--surface-sunken)] text-[var(--label)] font-bold text-xs hover:bg-[var(--surface-highlight)] transition-colors"
        >
          {isFa ? 'بستن' : 'Close'}
        </button>
      </div>
    </div>
  )
}
