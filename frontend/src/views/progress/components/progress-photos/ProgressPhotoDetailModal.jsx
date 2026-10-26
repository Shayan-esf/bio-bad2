import React, { useState } from 'react'
import { MediaView } from '../../../../components/media/CustomMedia.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { fmtDate } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { POSE_ANGLES } from '../../lib/progress-photos-meta.js'

export default function ProgressPhotoDetailModal({
  photo,
  meta,
  onClose,
  onUpdateMeta,
  onDeletePhoto,
  onStartCompareWithThis,
  isFa = true,
}) {
  const [pose, setPose] = useState(meta.pose || 'front')
  const [shareWithCoach, setShareWithCoach] = useState(Boolean(meta.shareWithCoach))
  const [weightKg, setWeightKg] = useState(meta.weightKg ? String(meta.weightKg) : '')
  const [notes, setNotes] = useState(meta.notes || '')
  const [isEditing, setIsEditing] = useState(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)

  if (!photo) return null

  const handleSave = () => {
    onUpdateMeta(photo.key, {
      pose,
      shareWithCoach,
      weightKg: weightKg ? Number(weightKg) : null,
      notes: notes.trim(),
    })
    setIsEditing(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5 font-sans text-start animate-fade-in">
      <div className="relative w-full max-w-4xl h-[90vh] rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xl overflow-hidden flex flex-col md:flex-row">
        {/* Close button */}
        <div className="absolute top-3 end-3 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-black/60 text-white backdrop-blur-md flex items-center justify-center hover:bg-black transition-all cursor-pointer shadow-md"
            aria-label="Close"
          >
            <Icon name="xmark" size={17} />
          </button>
        </div>

        {/* 1. Image Viewer (Left / Top) */}
        <div className="relative flex-1 bg-zinc-950 flex items-center justify-center overflow-hidden min-h-[300px]">
          <div className="w-full h-full flex items-center justify-center p-3">
            <MediaView m={photo.m} cls="max-h-full max-w-full object-contain rounded-2xl shadow-2xl" />
          </div>

          {/* Quick badge on image */}
          <div className="absolute bottom-3 start-3 flex items-center gap-2 pointer-events-none z-10">
            <span className="px-3 py-1 rounded-xl text-xs font-black bg-black/70 backdrop-blur-md text-white border border-white/10 shadow-xs">
              {fmtDate(photo.d, true, true)}
            </span>
            {meta.weightKg && (
              <span className="px-3 py-1 rounded-xl text-xs font-black bg-black/70 backdrop-blur-md text-white border border-white/10 shadow-xs">
                {isFa ? `${toPersianDigits(meta.weightKg)} کیلوگرم` : `${meta.weightKg} kg`}
              </span>
            )}
          </div>
        </div>

        {/* 2. Controls & Details Panel (Right / Bottom) */}
        <div className="w-full md:w-80 lg:w-96 p-5 flex flex-col justify-between overflow-y-auto bg-[var(--surface)] border-t md:border-t-0 md:border-s border-[var(--sep)] gap-4">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  {isFa ? 'شناسنامه تصویر' : 'Photo Dossier'}
                </span>
                <span className="text-[11px] font-bold text-[var(--label-3)]">
                  {fmtDate(photo.d, true)}
                </span>
              </div>
              <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 tracking-tight">
                {photo.w?.name || (isFa ? 'پایش پیشرفت بدنی' : 'Check-in Session')}
              </h3>
            </div>

            {/* Coach Share Status Card */}
            <div className={`p-3.5 rounded-2xl border transition-all ${
              shareWithCoach
                ? 'bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400'
                : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-3)]'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${shareWithCoach ? 'bg-orange-500 text-white shadow-2xs' : 'bg-black/10 dark:bg-white/10 text-[var(--label-3)]'}`}>
                    <Icon name={shareWithCoach ? 'share' : 'lock'} size={14} />
                  </div>
                  <span className="text-xs font-bold text-[var(--label)]">
                    {shareWithCoach ? (isFa ? 'در کارتابل مربی' : 'Shared with Coach') : (isFa ? 'کاملاً خصوصی' : 'Private to You')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !shareWithCoach
                    setShareWithCoach(next)
                    onUpdateMeta(photo.key, { shareWithCoach: next })
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
                    shareWithCoach
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'bg-[var(--surface-3)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {shareWithCoach ? (isFa ? 'شخصی‌سازی' : 'Private') : (isFa ? 'ارسال به مربی' : 'To Coach')}
                </button>
              </div>
            </div>

            {/* Pose and Metadata Edit Form */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[var(--label)]">
                  {isFa ? 'مشخصات آناتومیک فیگور:' : 'Pose & Anatomy:'}
                </span>
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {isFa ? 'ویرایش جزئیات' : 'Edit info'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSave}
                    className="text-xs font-black text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {isFa ? 'ذخیره' : 'Save'}
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-3 p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
                  <div>
                    <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
                      {isFa ? 'زاویه فیگور:' : 'Pose Angle:'}
                    </label>
                    <select
                      value={pose}
                      onChange={e => setPose(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:border-emerald-500 focus:outline-hidden"
                    >
                      {POSE_ANGLES.filter(p => p.id !== 'all').map(p => (
                        <option key={p.id} value={p.id}>
                          {isFa ? p.labelFa : p.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
                      {isFa ? 'وزن بدن (kg):' : 'Body Weight (kg):'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={weightKg}
                      onChange={e => setWeightKg(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-emerald-500 focus:outline-hidden"
                      placeholder={isFa ? 'مثلاً ۷۸.۵' : '78.5'}
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
                      {isFa ? 'یادداشت وضعیت:' : 'Condition Note:'}
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-emerald-500 focus:outline-hidden"
                      placeholder={isFa ? 'ناشتا، پمپ، نور طبیعی...' : 'Fasted, pump...'}
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-[var(--label-2)]">
                    <span>{isFa ? 'زاویه ثبت:' : 'Pose Angle:'}</span>
                    <span className="font-bold text-[var(--label)]">
                      {POSE_ANGLES.find(p => p.id === pose)?.labelFa || pose}
                    </span>
                  </div>
                  {meta.weightKg && (
                    <div className="flex items-center justify-between text-[var(--label-2)]">
                      <span>{isFa ? 'وزن ثبت‌شده:' : 'Weight:'}</span>
                      <span className="font-bold text-[var(--label)]">
                        {isFa ? `${toPersianDigits(meta.weightKg)} کیلوگرم` : `${meta.weightKg} kg`}
                      </span>
                    </div>
                  )}
                  {meta.notes && (
                    <div className="pt-2 border-t border-[var(--sep)]">
                      <span className="text-[11px] font-bold text-[var(--label-3)] block mb-1">{isFa ? 'یادداشت:' : 'Notes:'}</span>
                      <p className="text-[11px] text-[var(--label)] m-0 bg-[var(--surface)] p-2.5 rounded-xl border border-[var(--sep)] leading-relaxed">
                        {meta.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-3 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={() => {
                onClose()
                onStartCompareWithThis(photo)
              }}
              className="w-full h-11 rounded-2xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap"
            >
              <Icon name="repeat" size={16} />
              <span>{isFa ? 'مقایسه قبل و بعد' : 'Compare with another photo'}</span>
            </button>

            {showConfirmDelete ? (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-center space-y-2.5">
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 block">
                  {isFa ? 'آیا از حذف این عکس مطمئن هستید؟' : 'Are you sure to delete this photo?'}
                </span>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowConfirmDelete(false)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] active:scale-95 whitespace-nowrap"
                  >
                    {isFa ? 'انصراف' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeletePhoto(photo)
                      onClose()
                    }}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-rose-600 text-white shadow-xs active:scale-95 whitespace-nowrap"
                  >
                    {isFa ? 'بله، حذف کن' : 'Delete'}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmDelete(true)}
                className="w-full h-9 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 whitespace-nowrap"
              >
                <Icon name="trash" size={14} />
                <span>{isFa ? 'حذف این عکس' : 'Delete photo'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
