import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  GALLERY_MAX,
  galleryToText,
  uploadCoachMedia,
} from '@domains/coaching/lib/coach-media.js'

export default function CoachGalleryManager({
  galleryPreview = [],
  setGalleryText,
  toast,
}) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false)
  const [urlInput, setUrlInput] = useState('')
  const [captionInput, setCaptionInput] = useState('')
  const fileInputRef = useRef(null)

  const updateGallery = newList => {
    setGalleryText(galleryToText(newList))
  }

  const handleMultipleFilesChange = async e => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    const remainingSlots = GALLERY_MAX - galleryPreview.length
    if (remainingSlots <= 0) {
      toast?.(`حداکثر سقف گالری (${toPersianDigits(GALLERY_MAX)} عکس) پر شده است.`)
      e.target.value = ''
      return
    }

    const filesToUpload = files.slice(0, remainingSlots)
    if (files.length > remainingSlots) {
      toast?.(`فقط ${toPersianDigits(remainingSlots)} عکس باقیمانده به گالری افزوده خواهد شد.`)
    }

    try {
      setUploading(true)
      const newItems = []
      for (let i = 0; i < filesToUpload.length; i++) {
        const file = filesToUpload[i]
        setUploadProgress(`در حال آپلود عکس ${toPersianDigits(i + 1)} از ${toPersianDigits(filesToUpload.length)}...`)
        const url = await uploadCoachMedia(file, `coach_gallery_${Date.now()}_${i}`)
        newItems.push({ url, caption: '' })
      }
      updateGallery([...galleryPreview, ...newItems])
      toast?.(`${toPersianDigits(newItems.length)} عکس با موفقیت به گالری مربی اضافه شد.`)
    } catch (err) {
      toast?.(err?.message || 'خطا در بارگذاری تصاویر گالری')
    } finally {
      setUploading(false)
      setUploadProgress('')
      e.target.value = ''
    }
  }

  const handleRemoveItem = index => {
    const updated = galleryPreview.filter((_, i) => i !== index)
    updateGallery(updated)
    toast?.('عکس از گالری حذف شد.')
  }

  const handleCaptionChange = (index, newCaption) => {
    const updated = galleryPreview.map((item, i) =>
      i === index ? { ...item, caption: newCaption } : item
    )
    updateGallery(updated)
  }

  const handleMoveItem = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= galleryPreview.length) return
    const updated = [...galleryPreview]
    const [moved] = updated.splice(fromIndex, 1)
    updated.splice(toIndex, 0, moved)
    updateGallery(updated)
  }

  const handleAddByUrl = e => {
    e.preventDefault()
    const trimmed = urlInput.trim()
    if (!trimmed) {
      toast?.('لطفاً آدرس اینترنتی عکس را وارد نمایید.')
      return
    }
    if (galleryPreview.length >= GALLERY_MAX) {
      toast?.(`حداکثر سقف مجاز (${toPersianDigits(GALLERY_MAX)} عکس) تکمیل است.`)
      return
    }
    updateGallery([...galleryPreview, { url: trimmed, caption: captionInput.trim() }])
    setUrlInput('')
    setCaptionInput('')
    setIsUrlModalOpen(false)
    toast?.('عکس با لینک مستقیم به گالری اضافه شد.')
  }

  return (
    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
      {/* Header and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-[var(--label)]">
              گالری تصاویر و سبک زندگی مربی
            </label>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black">
              {toPersianDigits(galleryPreview.length)} از {toPersianDigits(GALLERY_MAX)}
            </span>
          </div>
          <p className="text-[11px] text-[var(--label-3)] mt-0.5">
            ۶ عکس نخست در صفحه اختصاصی مربی به شکل بنتو چیده شده و بقیه در آلبوم نمایش داده می‌شوند.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={handleMultipleFilesChange}
          />
          <button
            type="button"
            disabled={uploading || galleryPreview.length >= GALLERY_MAX}
            onClick={() => fileInputRef.current?.click()}
            className="py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow-xs transition-all active:scale-[0.98]"
          >
            <Icon name="camera" size={14} />
            <span>{uploading ? uploadProgress || 'در حال آپلود...' : 'افزودن عکس از دستگاه'}</span>
          </button>

          <button
            type="button"
            disabled={galleryPreview.length >= GALLERY_MAX}
            onClick={() => setIsUrlModalOpen(prev => !prev)}
            className="py-1.5 px-2.5 rounded-xl bg-[var(--surface-card)] hover:bg-[var(--surface-3)] disabled:opacity-50 text-[var(--label-2)] hover:text-[var(--label)] font-bold text-xs cursor-pointer border border-[var(--sep)] flex items-center gap-1 transition-colors"
            title="افزودن با وارد کردن آدرس عکس اینترنتی"
          >
            <Icon name="plus" size={13} />
            <span>لینک URL</span>
          </button>
        </div>
      </div>

      {/* Direct URL Form (Optional Popdown) */}
      {isUrlModalOpen && (
        <form onSubmit={handleAddByUrl} className="p-3 rounded-xl bg-[var(--surface-card)] border border-amber-500/40 space-y-2">
          <div className="text-[11px] font-bold text-amber-500">افزودن عکس با لینک اینترنتی</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              dir="ltr"
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono"
            />
            <input
              type="text"
              value={captionInput}
              onChange={e => setCaptionInput(e.target.value)}
              placeholder="عنوان اختیاری عکس (مثال: اجرای اسکوات)"
              className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsUrlModalOpen(false)}
              className="px-2.5 py-1 rounded-lg text-xs text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-amber-500 text-stone-950 font-bold text-xs cursor-pointer shadow-xs"
            >
              افزودن
            </button>
          </div>
        </form>
      )}

      {/* Gallery Items Grid */}
      {galleryPreview.length === 0 ? (
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className="p-6 rounded-2xl border-2 border-dashed border-[var(--sep)] hover:border-amber-500/60 cursor-pointer flex flex-col items-center justify-center text-center group transition-all"
        >
          <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Icon name="image" size={20} />
          </div>
          <span className="text-xs font-bold text-[var(--label)]">گالری تصاویر خالی است</span>
          <span className="text-[11px] text-[var(--label-3)] mt-0.5">
            برای انتخاب و آپلود یک یا چند عکس ورزشی، اینجا کلیک کنید
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {galleryPreview.map((item, index) => {
            const isBento = index < 6
            return (
              <div
                key={`${item.url}-${index}`}
                className={`flex items-center gap-2.5 p-2 rounded-xl bg-[var(--surface-card)] border transition-all ${
                  isBento ? 'border-amber-500/30' : 'border-[var(--sep)] opacity-85'
                }`}
              >
                {/* Thumbnail Preview */}
                <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-[var(--surface-3)] border border-[var(--sep)]">
                  <img src={publicMediaUrl(item.url)} alt={item.caption || ''} className="w-full h-full object-cover" />
                  <span
                    className={`absolute bottom-0.5 start-0.5 px-1 py-0.2 rounded text-[7.5px] font-black ${
                      isBento ? 'bg-amber-500 text-stone-950' : 'bg-black/75 text-white'
                    }`}
                  >
                    {isBento ? `بنتو ${toPersianDigits(index + 1)}` : `صف ${toPersianDigits(index + 1)}`}
                  </span>
                </div>

                {/* Caption input and reorder controls */}
                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="text"
                    value={item.caption || ''}
                    onChange={e => handleCaptionChange(index, e.target.value)}
                    placeholder="عنوان یا توضیح عکس..."
                    className="w-full px-2 py-1 rounded-md bg-[var(--surface-2)] text-[11px] text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 truncate"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[9.5px] text-[var(--label-3)] font-mono truncate max-w-[120px]" dir="ltr">
                      {item.url.slice(-25)}
                    </span>
                    <div className="flex items-center gap-1">
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => handleMoveItem(index, index - 1)}
                          className="p-1 rounded text-[var(--label-3)] hover:text-amber-500 cursor-pointer"
                          title="انتقال به جلو"
                        >
                          <Icon name="arrowRight" size={11} />
                        </button>
                      )}
                      {index < galleryPreview.length - 1 && (
                        <button
                          type="button"
                          onClick={() => handleMoveItem(index, index + 1)}
                          className="p-1 rounded text-[var(--label-3)] hover:text-amber-500 cursor-pointer"
                          title="انتقال به عقب"
                        >
                          <Icon name="arrowLeft" size={11} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="p-1 rounded text-red-500/70 hover:text-red-500 hover:bg-red-500/10 cursor-pointer transition-colors"
                        title="حذف از گالری"
                      >
                        <Icon name="trash" size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
