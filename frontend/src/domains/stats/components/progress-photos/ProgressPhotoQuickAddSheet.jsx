import React, { useEffect, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

export function BodyPoseOutlineIcon({ size = 22, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="5.2" r="2.1" />
      <path d="M9.4 9.2c.7-.4 1.6-.6 2.6-.6s1.9.2 2.6.6l2.8 4.2a1.1 1.1 0 0 1-1.7 1.4l-1.5-1.6v7.1a1.2 1.2 0 0 1-2.2.5l-.8-3.8-.8 3.8a1.2 1.2 0 0 1-2.2-.5v-7.1l-1.5 1.6a1.1 1.1 0 0 1-1.7-1.4l2.8-4.2Z" />
    </svg>
  )
}

const QUICK_POSES = [
  { id: 'front', labelFa: 'عکس از روبرو', labelEn: 'front photo' },
  { id: 'side', labelFa: 'عکس از پهلو', labelEn: 'side photo' },
  { id: 'back', labelFa: 'عکس از پشت', labelEn: 'back photo' },
]

export default function ProgressPhotoQuickAddSheet({
  isOpen,
  onClose,
  onQuickUpload,
  onOpenDetailedUpload,
  isFa = true,
  busy = false,
}) {
  const [step, setStep] = useState('pose') // 'pose' | 'source'
  const [selectedPose, setSelectedPose] = useState('front')
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      setStep('pose')
    }
  }, [isOpen])

  if (!isOpen) return null

  const handlePickPose = poseId => {
    setSelectedPose(poseId)
    setStep('source')
  }

  const handleFileChange = e => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file || !file.type.startsWith('image/')) return
    onQuickUpload?.({ file, pose: selectedPose })
  }

  const activePoseMeta = QUICK_POSES.find(p => p.id === selectedPose) || QUICK_POSES[0]

  return (
    <div
      className="pp-sheet-backdrop animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isFa ? 'افزودن عکس پیشرفت' : 'Add progress photo'}
    >
      <div
        className="pp-sheet-panel"
        onClick={e => e.stopPropagation()}
      >
        <div className="pp-sheet-handle" />

        {step === 'pose' ? (
          <div className="space-y-3">
            {QUICK_POSES.map(pose => (
              <button
                key={pose.id}
                type="button"
                disabled={busy}
                onClick={() => handlePickPose(pose.id)}
                className="pp-sheet-row"
              >
                <BodyPoseOutlineIcon size={22} className="text-[var(--label-3)] shrink-0" />
                <span>{isFa ? pose.labelFa : pose.labelEn}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1 pb-0.5">
              <button
                type="button"
                onClick={() => setStep('pose')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer bg-transparent border-none p-0"
              >
                <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} size={14} />
                <span>{isFa ? activePoseMeta.labelFa : activePoseMeta.labelEn}</span>
              </button>
            </div>

            <div className="pp-sheet-group">
              <button
                type="button"
                disabled={busy}
                onClick={() => cameraInputRef.current?.click()}
                className="pp-sheet-group-btn"
              >
                <Icon name="camera" size={20} className="text-[var(--label-3)] shrink-0" />
                <span>{isFa ? 'گرفتن عکس با دوربین' : 'Take a photo'}</span>
              </button>
              <div className="pp-sheet-group-divider" />
              <button
                type="button"
                disabled={busy}
                onClick={() => galleryInputRef.current?.click()}
                className="pp-sheet-group-btn"
              >
                <Icon name="image" size={20} className="text-[var(--label-3)] shrink-0" />
                <span>{isFa ? 'انتخاب از گالری' : 'Choose from gallery'}</span>
              </button>
            </div>

            {onOpenDetailedUpload && (
              <button
                type="button"
                onClick={() => {
                  onClose?.()
                  onOpenDetailedUpload(selectedPose)
                }}
                className="w-full py-2 text-center text-[11.5px] font-bold text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer bg-transparent border-none"
              >
                {isFa ? 'ثبت همراه با وزن، یادداشت و اشتراک با مربی' : 'Add with weight, notes & coach share'}
              </button>
            )}
          </div>
        )}

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={handleFileChange}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleFileChange}
        />
      </div>
    </div>
  )
}
