import { useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { uploadCoachMedia } from '@domains/coaching/lib/coach-media.js'

export default function CoachPortraitPhotoUploader({ photoUrl, setPhotoUrl, toast }) {
  const [uploading, setUploading] = useState(false)
  const [showManualUrl, setShowManualUrl] = useState(false)
  const fileInputRef = useRef(null)

  const handleFileChange = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploading(true)
      const url = await uploadCoachMedia(file, 'coach_portrait')
      setPhotoUrl(url)
      toast?.('تصویر پرتره ورزشی با موفقیت در سرور آپلود و ذخیره شد.')
    } catch (err) {
      toast?.(err?.message || 'خطا در بارگذاری تصویر پرتره')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleRemovePhoto = () => {
    setPhotoUrl('')
    toast?.('تصویر پرتره حذف شد.')
  }

  return (
    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-bold text-[var(--label)]">
            تصویر پرتره ورزشی مربی
          </label>
          <p className="text-[11px] text-[var(--label-3)] mt-0.5">
            این تصویر به عنوان عکس اصلی در صفحه پروفایل و کارت اختصاصی شما نمایش داده می‌شود.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowManualUrl(prev => !prev)}
          className="text-[10.5px] font-bold text-amber-500 hover:text-amber-400 cursor-pointer transition-colors"
        >
          {showManualUrl ? 'بستن آدرس دستی' : 'ورود مستقیم لینک (URL)'}
        </button>
      </div>

      <div className="flex items-center gap-4">
        {/* Thumbnail Preview with click-to-upload */}
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[var(--surface-3)] shrink-0 border-2 border-dashed border-amber-500/50 hover:border-amber-500 cursor-pointer flex items-center justify-center group transition-all shadow-xs"
          title="کلیک برای انتخاب یا تغییر تصویر"
        >
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="پرتره ورزشی"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-[var(--label-3)] group-hover:text-amber-500 transition-colors">
              <Icon name="camera" size={24} />
              <span className="text-[9px] mt-1 font-bold">انتخاب عکس</span>
            </div>
          )}

          {uploading && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {photoUrl && !uploading && (
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
              <Icon name="camera" size={20} />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex-1 space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow-xs transition-all active:scale-[0.98]"
            >
              <Icon name="camera" size={14} />
              <span>{uploading ? 'در حال آپلود...' : photoUrl ? 'تغییر تصویر پرتره' : 'آپلود پرتره از دستگاه'}</span>
            </button>

            {photoUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="py-1.5 px-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold text-xs cursor-pointer flex items-center gap-1 transition-colors"
              >
                <Icon name="trash" size={13} />
                <span>حذف تصویر</span>
              </button>
            )}
          </div>
          <p className="text-[10px] text-[var(--label-3)]">
            فرمت‌های مجاز: JPG، PNG، WebP (حداکثر ۲۰ مگابایت — ذخیره امن در سرور)
          </p>
        </div>
      </div>

      {showManualUrl && (
        <div className="pt-2 border-t border-[var(--sep)]">
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            آدرس اینترنتی مستقیم تصویر:
          </label>
          <input
            type="text"
            dir="ltr"
            value={photoUrl}
            onChange={e => setPhotoUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
          />
        </div>
      )}
    </div>
  )
}
