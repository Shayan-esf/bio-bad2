import React, { useState, useRef } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { Button } from '../../../../components/ui/controls.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { POSE_ANGLES } from '../../lib/progress-photos-meta.js'

export default function ProgressPhotoUploadModal({
  isOpen,
  onClose,
  onConfirmUpload,
  initialWeight = null,
  initialPose = 'front',
  isFa = true,
  busy = false,
}) {
  const [selectedPose, setSelectedPose] = useState(initialPose || 'front')
  const [shareWithCoach, setShareWithCoach] = useState(true)
  const [weightKg, setWeightKg] = useState(initialWeight ? String(initialWeight) : '')
  const [notes, setNotes] = useState('')
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  // Sync initialPose when modal opens or prop changes
  React.useEffect(() => {
    if (isOpen && initialPose) {
      setSelectedPose(initialPose)
    }
  }, [isOpen, initialPose])

  if (!isOpen) return null

  const applyFile = f => {
    if (f && f.type.startsWith('image/')) {
      setFile(f)
      const url = URL.createObjectURL(f)
      setPreviewUrl(url)
    }
  }

  const handleFileChange = e => {
    const f = e.target.files && e.target.files[0]
    applyFile(f)
  }

  const handleDragOver = e => {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = e => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = e => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const dt = e.dataTransfer
    if (dt && dt.files && dt.files[0]) {
      applyFile(dt.files[0])
    }
  }

  const handleSubmit = e => {
    e.preventDefault()
    if (!file) return
    onConfirmUpload({
      file,
      meta: {
        pose: selectedPose,
        shareWithCoach,
        weightKg: weightKg ? Number(weightKg) : null,
        notes: notes.trim(),
      },
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in font-sans text-start">
      <div className="relative w-full max-w-lg rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xl p-5 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-[var(--sep)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20 shadow-2xs">
              <Icon name="camera" size={19} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0 tracking-tight">
                {isFa ? 'ثبت تصویر جدید پیشرفت بدنی' : 'Log Progress Photo'}
              </h2>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                {isFa ? 'پایش عینی تغییرات فیزیکی و همگام‌سازی با مربی' : 'Visual progress tracking & coach sync'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Image Preview / Picker */}
        <div className="space-y-2">
          {previewUrl ? (
            <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-zinc-950 flex items-center justify-center border border-[var(--sep)] shadow-inner">
              <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
              <button
                type="button"
                onClick={() => {
                  setFile(null)
                  setPreviewUrl(null)
                }}
                className="absolute top-2.5 end-2.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-black/70 text-white backdrop-blur-md hover:bg-black cursor-pointer flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
              >
                <Icon name="trash" size={13} />
                <span>{isFa ? 'تغییر عکس' : 'Change'}</span>
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragEnter={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`aspect-4/3 w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2.5 cursor-pointer transition-all p-5 text-center group active:scale-[0.99] ${
                isDragging
                  ? 'border-emerald-500 bg-emerald-500/10 scale-[1.01]'
                  : 'border-[var(--sep)] hover:border-emerald-500 bg-[var(--surface-2)]'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xs transition-transform ${
                isDragging
                  ? 'bg-emerald-500 text-white scale-110'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 group-hover:scale-105'
              }`}>
                <Icon name={isDragging ? 'arrow-down' : 'camera'} size={26} />
              </div>
              <div className="text-xs font-bold text-[var(--label)]">
                {isDragging
                  ? (isFa ? 'عکس را اینجا رها کنید' : 'Drop photo here')
                  : (isFa ? 'برای انتخاب، درگ یا گرفتن عکس کلیک کنید' : 'Tap, drag or drop photo here')}
              </div>
              <div className="text-[11px] text-[var(--label-3)]">
                {isFa ? 'پشتیبانی از انواع فرمت‌های JPG، PNG و WEBP' : 'Supports JPG, PNG, WEBP'}
              </div>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleFileChange}
          />
        </div>

        {/* 1. Pose Angle Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-black text-[var(--label)] block">
            {isFa ? 'زاویه فیگور (Pose Angle):' : 'Pose Angle:'}
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {POSE_ANGLES.filter(p => p.id !== 'all').map(p => {
              const active = selectedPose === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPose(p.id)}
                  className={`p-2.5 rounded-xl border text-start flex items-center gap-2.5 transition-all cursor-pointer active:scale-95 ${
                    active
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black shadow-2xs ring-1 ring-emerald-500/30'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-[var(--label-3)]'
                  }`}
                >
                  <Icon name={p.icon} size={15} />
                  <span className="text-[11px] truncate">{isFa ? p.labelFa : p.labelEn}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 2. Coach Sharing Toggle */}
        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${shareWithCoach ? 'bg-orange-500/20 text-orange-600' : 'bg-black/10 text-zinc-400'}`}>
              <Icon name="share" size={16} />
            </div>
            <div>
              <div className="text-xs font-bold text-[var(--label)]">
                {isFa ? 'ارسال به کارتابل ارزیابی مربی' : 'Share to Coach Panel'}
              </div>
              <div className="text-[10px] text-[var(--label-3)]">
                {isFa ? 'مربی در پرونده آنتروپومتری این عکس را مشاهده و تحلیل خواهد کرد' : 'Coach can review this photo in your file'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShareWithCoach(!shareWithCoach)}
            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
              shareWithCoach ? 'bg-orange-500' : 'bg-[var(--sep-opaque,#444)]'
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                shareWithCoach ? 'end-0.5' : 'start-0.5'
              }`}
            />
          </button>
        </div>

        {/* 3. Weight and Notes */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] mb-1 block">
              {isFa ? 'وزن در روز عکس (kg):' : 'Weight (kg):'}
            </label>
            <input
              type="number"
              step="0.1"
              placeholder={isFa ? 'مثلاً ۷۸.۵' : 'e.g. 78.5'}
              value={weightKg}
              onChange={e => setWeightKg(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] mb-1 block">
              {isFa ? 'یادداشت وضعیت:' : 'Condition Note:'}
            </label>
            <input
              type="text"
              placeholder={isFa ? 'ناشتا، بعد تمرین، پمپ...' : 'Fasted, post-workout...'}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-emerald-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--sep)]">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            {isFa ? 'انصراف' : 'Cancel'}
          </Button>
          <button
            type="button"
            disabled={!file || busy}
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 active:scale-95 whitespace-nowrap"
          >
            <Icon name="check" size={15} />
            <span>{busy ? (isFa ? 'در حال ثبت...' : 'Saving...') : (isFa ? 'ثبت عکس' : 'Save Photo')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
