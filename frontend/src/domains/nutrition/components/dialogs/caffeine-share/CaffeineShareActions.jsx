import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function CaffeineShareActions({ copied, copiedImg, isExporting, handleNativeShare, handleCopyImage, handleCopy, onClose }) {
  return (
    <>
      {/* Action Buttons */}
      <div className="mt-3.5 flex items-center gap-2">
        <button
          type="button"
          onClick={handleNativeShare}
          className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#A77450] to-[#784728] hover:from-[#94613D] hover:to-[#6E3F22] text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-[#A77450]/25 active:scale-98 transition-all cursor-pointer"
        >
          <Icon name="share" size={16} />
          <span>{copied ? 'کپی شد ✓' : 'اشتراک‌گذاری کارنامه'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyImage}
          disabled={isExporting}
          className={`w-11 h-11 rounded-2xl border transition-all active:scale-95 cursor-pointer shadow-sm flex items-center justify-center ${
            copiedImg
              ? 'bg-[#A77450] text-white border-[#A77450]'
              : 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
          }`}
          title="کپی عکس کارت با کیفیت بالا"
          aria-label="کپی عکس کارت با کیفیت بالا"
        >
          {copiedImg ? <Icon name="check" size={16} /> : <Icon name="image" size={16} />}
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-sm"
          title="کپی متن"
          aria-label="کپی متن"
        >
          <Icon name="link" size={16} />
        </button>

        <button
          type="button"
          onClick={onClose}
          className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-stone-300 hover:text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-sm"
          title="بستن"
          aria-label="بستن"
        >
          <Icon name="xmark" size={16} />
        </button>
      </div>
    </>
  )
}