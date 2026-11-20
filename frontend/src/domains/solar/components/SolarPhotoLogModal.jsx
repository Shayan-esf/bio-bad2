import { useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  SOLAR_SKIN_TONES,
  addSolarPhotoLog,
  removeSolarPhotoLog,
  solarPhotoLogsOf,
} from '../lib/solar-model.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

export default function SolarPhotoLogModal({
  isOpen,
  onClose,
  S,
  update,
  toast,
  isFa = true,
}) {
  const [addingNew, setAddingNew] = useState(false)
  const [photoData, setPhotoData] = useState('')
  const [toneRating, setToneRating] = useState(3)
  const [note, setNote] = useState('')
  const fileInputRef = useRef(null)

  if (!isOpen) return null

  const photoLogs = solarPhotoLogsOf(S)

  const handleFileChange = e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast?.(isFa ? 'فقط فایل تصویر مجاز است' : 'Image files only')
      return
    }
    const reader = new FileReader()
    reader.onload = ev => {
      setPhotoData(ev.target?.result || '')
      setAddingNew(true)
    }
    reader.readAsDataURL(file)
  }

  const handleSavePhoto = () => {
    if (!photoData) {
      toast?.(isFa ? 'لطفاً ابتدا عکس را انتخاب کنید' : 'Please select a photo')
      return
    }
    addSolarPhotoLog(
      update,
      {
        photoUrl: photoData,
        toneRating,
        note,
      },
      { toast, isFa }
    )
    setPhotoData('')
    setNote('')
    setAddingNew(false)
  }

  const handleDelete = id => {
    removeSolarPhotoLog(update, id, { toast, isFa })
  }

  const firstPhoto = photoLogs[photoLogs.length - 1]
  const latestPhoto = photoLogs[0]

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--sep)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-9 w-9 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
            >
              <Icon name="camera" size={18} />
            </span>
            <div>
              <div className="text-[14px] font-black text-[var(--label)]">
                {isFa ? 'دفترچه خصوصی عکس پیشرفت رنگ پوست' : 'Private Shade Photo Log'}
              </div>
              <div className="text-[10.5px] font-medium text-[var(--label-3)]">
                {isFa ? 'مقایسه تصویری قبل و بعد در نور ثابت' : 'Before & After comparison journal'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full text-[var(--label-3)] hover:bg-[var(--surface-2)]"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="xmark" size={14} />
          </button>
        </div>

        {/* Body content */}
        <div className="overflow-y-auto p-5 flex flex-col gap-4 text-[12px]">
          {/* Guide banner */}
          <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-[10.5px] text-[var(--label-2)] flex items-start gap-2">
            <Icon name="sun" size={15} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="m-0 leading-relaxed">
              {isFa
                ? 'راهنمای ثبت استاندارد: عکس را در نور طبیعی غیرمستقیم (کنار پنجره)، بدون فلش و از یک زاویه مشخص (مانند ساعد دست) ثبت کنید.'
                : 'Standard logging guide: Photograph in consistent indirect natural light without flash, targeting the same swatch area (e.g. forearm).'}
            </p>
          </div>

          {/* Before & After comparison card if 2+ photos exist */}
          {photoLogs.length >= 2 && firstPhoto && latestPhoto && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3.5">
              <div className="text-[11px] font-black text-[var(--label)] mb-2 flex items-center justify-between">
                <span>{isFa ? 'مقایسه قبل و بعد (اولین جلسه در برابر آخرین جلسه):' : 'Before vs Latest Progress:'}</span>
                <span className="text-[9.5px] font-bold text-amber-600">
                  {n(photoLogs.length)} {isFa ? 'عکس ثبت‌شده' : 'photos'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2">
                  <div className="text-[9px] font-bold text-[var(--label-3)] mb-1">
                    {isFa ? 'قبل (اولین ثبت)' : 'Before (First)'} · {fmtDate(firstPhoto.d, true)}
                  </div>
                  <img
                    src={firstPhoto.photoUrl}
                    alt="Before"
                    className="h-28 w-full rounded-lg object-cover"
                  />
                </div>
                <div className="rounded-xl border border-amber-500/40 bg-[var(--surface)] p-2">
                  <div className="text-[9px] font-bold text-amber-600 mb-1">
                    {isFa ? 'اکنون (آخرین ثبت)' : 'Now (Latest)'} · {fmtDate(latestPhoto.d, true)}
                  </div>
                  <img
                    src={latestPhoto.photoUrl}
                    alt="Latest"
                    className="h-28 w-full rounded-lg object-cover ring-1 ring-amber-500/50"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Add photo trigger / new photo form */}
          {!addingNew ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-black text-[12px] active:scale-98 transition-transform"
              >
                <Icon name="camera" size={16} />
                <span>{isFa ? 'ثبت عکس جدید از تناژ پوست' : 'Capture / upload skin shade photo'}</span>
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-500/40 bg-[var(--surface-2)] p-4 flex flex-col gap-3">
              <div className="text-[12px] font-black text-[var(--label)]">
                {isFa ? 'تکمیل مشخصات عکس جدید' : 'New Photo Details'}
              </div>
              {photoData && (
                <img
                  src={photoData}
                  alt="Preview"
                  className="h-36 w-full rounded-xl object-cover border border-[var(--sep)]"
                />
              )}

              <div>
                <label className="text-[10px] font-bold text-[var(--label-3)] mb-1 block">
                  {isFa ? 'درجه تناژ رنگ پوست در این عکس:' : 'Skin tone rating:'}
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {SOLAR_SKIN_TONES.map(tone => (
                    <button
                      key={tone.value}
                      type="button"
                      onClick={() => setToneRating(tone.value)}
                      className={`rounded-xl border py-1.5 flex flex-col items-center gap-1 text-[9.5px] font-bold ${
                        toneRating === tone.value
                          ? 'border-amber-500 bg-amber-500/15 text-[var(--label)]'
                          : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-3)]'
                      }`}
                    >
                      <span className="h-1.5 w-4 rounded-full" style={{ background: tone.color }} />
                      <span>{isFa ? tone.labelFa : tone.labelEn}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[var(--label-3)] mb-1 block">
                  {isFa ? 'یادداشت یا توضیحات (اختیاری):' : 'Note (optional):'}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder={isFa ? 'مثال: بعد از جلسه سوم با لوسیون شکلاتی' : 'e.g. Session 3'}
                  className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2 text-[11px] text-[var(--label)]"
                />
              </div>

              <div className="flex gap-2 mt-1">
                <button
                  type="button"
                  onClick={handleSavePhoto}
                  className="flex-1 min-h-10 rounded-xl bg-amber-500 text-white font-black text-[12px] active:scale-98 transition-transform"
                >
                  {isFa ? 'ذخیره عکس در دفترچه' : 'Save to journal'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingNew(false)
                    setPhotoData('')
                  }}
                  className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[11px] font-bold text-[var(--label-2)]"
                >
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {/* List of saved photos */}
          <div className="flex flex-col gap-2 mt-1">
            <div className="text-[11px] font-black text-[var(--label)]">
              {isFa ? 'تاریخچه عکس‌ها' : 'Photo history'} ({n(photoLogs.length)})
            </div>

            {photoLogs.length === 0 ? (
              <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-4 text-center text-[10.5px] font-medium text-[var(--label-3)]">
                {isFa
                  ? 'هنوز تصویری ثبت نکرده‌اید. با دکمه بالا اولین تصویر را اضافه کنید.'
                  : 'No photos logged yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {photoLogs.map(item => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={item.photoUrl}
                        alt="Log"
                        className="h-12 w-12 shrink-0 rounded-lg object-cover border border-[var(--sep)]"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[var(--label)]">
                          {fmtDate(item.d, true)}
                        </div>
                        {item.note && (
                          <div className="truncate text-[10px] text-[var(--label-3)]">
                            {item.note}
                          </div>
                        )}
                        <span className="text-[9px] font-black text-amber-600">
                          {isFa ? `درجه تناژ: ${n(item.toneRating || 3)} از ۵` : `Tone: ${item.toneRating}/5`}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"
                      aria-label={isFa ? 'حذف عکس' : 'Delete'}
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--sep)] bg-[var(--surface-2)] p-3 text-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-10 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[12px] font-black text-[var(--label-2)]"
          >
            {isFa ? 'بستن دفترچه' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  )
}
