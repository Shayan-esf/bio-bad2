import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'

export function CustomExerciseMediaSection({
  draft,
  setDraft,
  activeMediaTab,
  setActiveMediaTab,
  mediaPreviewError,
  setMediaPreviewError,
  isVideo,
  fileInputRef,
  onFileUpload,
  SectionHead,
  SECTION_CLASS,
  LABEL_CLASS,
  FIELD_CLASS,
}) {
  return (
    <div className={SECTION_CLASS}>
      <SectionHead icon="video">گیف یا ویدیوی تکنیک</SectionHead>

      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1 text-[11px] font-bold sm:max-w-xs">
        <button
          type="button"
          aria-pressed={activeMediaTab === 'url'}
          onClick={() => setActiveMediaTab('url')}
          className={`bank-lift h-9 rounded-xl transition-all ${
            activeMediaTab === 'url'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          لینک (URL)
        </button>
        <button
          type="button"
          aria-pressed={activeMediaTab === 'upload'}
          onClick={() => setActiveMediaTab('upload')}
          className={`bank-lift h-9 rounded-xl transition-all ${
            activeMediaTab === 'upload'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          آپلود فایل
        </button>
      </div>

      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_184px] lg:items-start">
        <div className="min-w-0 space-y-3">
          {activeMediaTab === 'url' ? (
            <div>
              <label htmlFor="cex-media-url" className={LABEL_CLASS}>
                آدرس مستقیم گیف یا ویدیو
              </label>
              <div className="relative" dir="ltr">
                <input
                  id="cex-media-url"
                  type="url"
                  value={draft.gifUrl}
                  onChange={e => {
                    setDraft(prev => ({ ...prev, gifUrl: e.target.value }))
                    setMediaPreviewError(false)
                  }}
                  placeholder="https://example.com/exercise.gif"
                  className={`${FIELD_CLASS} pe-9 text-left focus:border-amber-500`}
                />
                {draft.gifUrl && (
                  <button
                    type="button"
                    aria-label="پاک کردن آدرس رسانه"
                    onClick={() => {
                      setDraft(prev => ({ ...prev, gifUrl: '' }))
                      setMediaPreviewError(false)
                    }}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] hover:text-[var(--label)]"
                  >
                    <Icon name="xmark" size={14} />
                  </button>
                )}
              </div>
              <p className="m-0 mt-1.5 text-[10.5px] font-medium text-[var(--label-3)]">
                لینک مستقیم GIF، MP4 یا تصویر متحرک.
              </p>
            </div>
          ) : (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/gif,image/webp,video/mp4,video/webm"
                onChange={onFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bank-lift flex w-full items-center gap-2.5 rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)] p-2.5 text-start transition-colors hover:border-amber-500/50 hover:bg-amber-500/5"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Icon name="arrowUp" size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-black text-[var(--label)]">
                    انتخاب فایل از دستگاه
                  </span>
                  <span className="mt-0.5 block text-[10px] font-medium text-[var(--label-3)]">
                    GIF, MP4, WebM — حداکثر ۲۰ مگابایت
                  </span>
                </span>
              </button>
            </div>
          )}

          <p className="m-0 flex items-start gap-1.5 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-2.5 text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
            <Icon name="info" size={13} className="mt-0.5 shrink-0" />
            <span>این گیف فقط برای شما و شاگردانی که این حرکت را دارند نمایش داده می‌شود.</span>
          </p>
        </div>

        {/* Live Preview */}
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 lg:flex-col lg:items-stretch lg:gap-2">
          <div className="relative grid aspect-square w-[76px] shrink-0 place-items-center overflow-hidden rounded-xl bg-black/5 dark:bg-black/30 lg:w-full">
            {draft.gifUrl && !mediaPreviewError ? (
              isVideo ? (
                <video
                  src={publicMediaUrl(draft.gifUrl)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onError={() => setMediaPreviewError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={publicMediaUrl(draft.gifUrl)}
                  alt="پیش‌نمایش گیف مربی"
                  onError={() => setMediaPreviewError(true)}
                  className="h-full w-full object-cover"
                />
              )
            ) : (
              <Icon name="image" size={22} className="opacity-40" />
            )}
          </div>
          <div className="min-w-0 flex-1 lg:text-center">
            <p className="m-0 text-[11px] font-black text-[var(--label)]">پیش‌نمایش زنده</p>
            <p className="m-0 mt-0.5 text-[10px] font-medium text-[var(--label-3)]">
              {mediaPreviewError
                ? 'فایل قابل نمایش نیست'
                : draft.gifUrl
                  ? isVideo
                    ? 'ویدیو آماده پخش'
                    : 'گیف آماده نمایش'
                  : 'هنوز رسانه‌ای اضافه نشده'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
