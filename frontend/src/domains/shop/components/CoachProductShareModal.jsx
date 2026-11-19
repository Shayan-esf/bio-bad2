import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { fmtToman } from '../lib/format.js'

export default function CoachProductShareModal({ product, coachId = '', onClose }) {
  const [copied, setCopied] = useState(false)
  const [copiedText, setCopiedText] = useState(false)

  if (!product) return null

  const origin = typeof window !== 'undefined' && window.location ? window.location.origin : 'https://biopad.app'
  const shareUrl = `${origin}/shop/${product.id}${coachId ? `?coach=${encodeURIComponent(coachId)}` : ''}`
  const promoText = `🔥 پیشنهاد ویژه: «${product.title}»\n💰 قیمت: ${fmtToman(product.price)}\n🛒 جهت مشاهده و سفارش از لینک زیر اقدام کنید:\n${shareUrl}`

  const handleCopyLink = () => {
    try {
      navigator.clipboard?.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* fallback */
    }
  }

  const handleCopyPromo = () => {
    try {
      navigator.clipboard?.writeText(promoText)
      setCopiedText(true)
      setTimeout(() => setCopiedText(false), 2000)
    } catch {
      /* fallback */
    }
  }

  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(promoText)}`
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(promoText)}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" dir="rtl">
      <div className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Icon name="share" size={16} />
            </span>
            <div>
              <h3 className="text-[13px] font-black text-[var(--label)]">اشتراک و بازاریابی کالا</h3>
              <p className="text-[10px] font-bold text-[var(--label-3)]">لینک اختصاصی، کانال‌ها و استوری</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--label-3)] hover:bg-[var(--surface-2)]"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Product mini card */}
        <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/50 p-2.5">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
            {product.image ? (
              <img src={product.image} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                <Icon name="package" size={18} />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="line-clamp-1 text-[11.5px] font-black text-[var(--label)]">{product.title}</h4>
            <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400">
              {fmtToman(product.price)}
            </span>
          </div>
        </div>

        {/* Direct Link Box */}
        <div className="mt-3 rounded-2xl border border-[var(--border)] p-2.5">
          <label className="text-[10px] font-bold text-[var(--label-2)]">لینک مستقیم فروشگاه شما</label>
          <div className="mt-1 flex items-center gap-1.5">
            <input
              readOnly
              value={shareUrl}
              className="h-8 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[10.5px] font-bold text-[var(--label)] outline-hidden"
              dir="ltr"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="h-8 shrink-0 rounded-xl bg-emerald-600 px-3 text-[10.5px] font-black text-white active:scale-95 transition-transform"
            >
              {copied ? 'کپی شد!' : 'کپی لینک'}
            </button>
          </div>
        </div>

        {/* Social Share Buttons */}
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl bg-sky-500/10 text-[11px] font-black text-sky-600 dark:text-sky-400 hover:bg-sky-500/20"
          >
            <Icon name="paperplane" size={14} />
            ارسال به تلگرام
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/10 text-[11px] font-black text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
          >
            <Icon name="chat" size={14} />
            ارسال به واتساپ
          </a>
        </div>

        {/* Promo text box */}
        <div className="mt-3 rounded-2xl border border-[var(--border)] p-2.5">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-[var(--label-2)]">متن آماده استوری و کانال</label>
            <button
              type="button"
              onClick={handleCopyPromo}
              className="text-[9.5px] font-black text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {copiedText ? 'کپی شد!' : 'کپی متن'}
            </button>
          </div>
          <textarea
            readOnly
            rows={3}
            value={promoText}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[10px] font-medium text-[var(--label)] outline-hidden leading-relaxed"
          />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full rounded-xl bg-[var(--surface-2)] py-2 text-[11px] font-bold text-[var(--label-2)]"
        >
          بستن
        </button>
      </div>
    </div>
  )
}
