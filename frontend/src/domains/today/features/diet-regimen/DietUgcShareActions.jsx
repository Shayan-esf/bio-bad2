import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function DietUgcShareActions({
  copied,
  copiedImg,
  isExporting,
  handleCopyText,
  handleCopyImage,
  handleNativeShare,
}) {
  return (
    <>
      <button
        type="button"
        onClick={handleCopyText}
        className="py-2.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <Icon name={copied ? 'check' : 'clipboard'} style={{ fontSize: 13 }} />
        <span>{copied ? 'کپی شد!' : 'کپی متن کامل'}</span>
      </button>

      <button
        type="button"
        onClick={handleCopyImage}
        disabled={isExporting}
        className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-500/20"
      >
        <Icon name={copiedImg ? 'check' : 'image'} style={{ fontSize: 13 }} />
        <span>{isExporting ? 'در حال صدور...' : copiedImg ? 'تصویر ذخیره شد' : 'صدور کارت عکس'}</span>
      </button>

      <div className="col-span-2">
        <button
          type="button"
          onClick={handleNativeShare}
          className="w-full py-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 text-[var(--label-2)] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Icon name="share" style={{ fontSize: 12 }} />
          <span>اشتراک‌گذاری در شبکه‌های اجتماعی</span>
        </button>
      </div>
    </>
  )
}