// Every progress photo across every logged workout, in one place, newest first — plus a
// before/after comparison gallery and a period-by-period muscle volume map timeline built
// directly from logged workout sets.
import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { workoutMediaOf, WORKOUT_MEDIA_MAX } from '@domains/media/lib/media-refs.js'
import { addWorkoutMedia, removeWorkoutMedia } from '@domains/media/lib/workout-media.js'
import { syncMedia } from '@domains/media/lib/media-sync.js'
import { useMediaPicker } from '@domains/media/components/CustomMediaField.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, isFaLang } from '@shared/lib/i18n/persian-date.js'
import {
  ProgressPhotosShareDialog,
  ProgressPhotosInfoDialog,
  ProgressPhotosHeader,
  ProgressBeforeAfterCard,
  ProgressPhotoCard,
  ProgressPhotoUploadModal,
  ProgressPhotoDetailModal,
  ProgressPhotoQuickAddSheet,
  BodyPoseOutlineIcon,
  ProgressCompareAdvancedModal,
  ProgressPhotosMuscleTimeline,
} from '@domains/stats/index.js'
import {
  POSE_ANGLES,
  getPhotoMeta,
  setPhotoMeta,
  toggleCoachShare,
  filterProgressPhotos,
  ensureCheckinWorkoutForToday,
  todaysWorkout,
  progressPhotosOf,
  groupByDate,
  daysBetween,
} from '@domains/stats/lib/progress-photos-meta.js'
import { PHOTO_REMINDER_OPTIONS } from '@domains/stats/lib/muscle-map-timeline.js'
import './progress-photos.css'

const toast = m => useUI.getState().toast(m)

export { todaysWorkout, progressPhotosOf, groupByDate, daysBetween }

/** Opens the before/after slider between two progressPhotosOf() entries, in date order either way. */
export function openProgressCompare(x, y, metaMap = {}) {
  const [a, b] = x.d <= y.d ? [x, y] : [y, x]
  useUI.getState().openSheet(
    close => (
      <ProgressCompareAdvancedModal
        a={a}
        b={b}
        close={close}
        metaA={metaMap[a?.key]}
        metaB={metaMap[b?.key]}
        isFa={isFaLang()}
      />
    ),
    { kind: 'viewer' }
  )
}

export default function ProgressPhotos() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const isFa = isFaLang()

  // Primary view mode: 'photos' | 'muscle-map'
  const [viewMode, setViewMode] = useState('photos')

  // Photos list
  const allPhotos = useMemo(() => progressPhotosOf(S), [S.workouts])
  const metaMap = S.progressPhotosMeta || {}

  // Pose filter in Photos gallery
  const [activePose, setActivePose] = useState('all')

  const filteredPhotos = useMemo(
    () => filterProgressPhotos(allPhotos, { pose: activePose }, S),
    [allPhotos, activePose, S]
  )

  const groups = useMemo(() => groupByDate(filteredPhotos), [filteredPhotos])

  // Reminder interval state (persisted in S.progressPhotoReminderDays, default 30)
  const savedReminder =
    typeof S.progressPhotoReminderDays === 'number' ? S.progressPhotoReminderDays : 30
  const isSavedPreset = PHOTO_REMINDER_OPTIONS.includes(savedReminder)
  const [customReminderOpen, setCustomReminderOpen] = useState(!isSavedPreset && savedReminder > 0)
  const [customReminderInput, setCustomReminderInput] = useState(
    !isSavedPreset && savedReminder > 0 ? String(savedReminder) : '45'
  )

  // Compare mode state
  const [comparing, setComparing] = useState(false)
  const [picked, setPicked] = useState([])

  // Dialog / Modal / Sheet states
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [showQuickAddSheet, setShowQuickAddSheet] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadInitialPose, setUploadInitialPose] = useState('front')
  const [detailPhoto, setDetailPhoto] = useState(null)

  const { pick, busy } = useMediaPicker()

  const handleSetReminder = days => {
    setCustomReminderOpen(false)
    update(s => {
      s.progressPhotoReminderDays = days
    })
    toast(
      days === 0
        ? (isFa ? 'یادآوری عکس پیشرفت غیرفعال شد' : 'Photo reminder turned off')
        : (isFa
            ? `یادآوری هر ${toPersianDigits(days)} روز تنظیم شد`
            : `Reminder set to every ${days} days`)
    )
  }

  const handleApplyCustomReminder = rawValue => {
    setCustomReminderInput(rawValue)
    const parsed = parseInt(rawValue, 10)
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 365) {
      update(s => {
        s.progressPhotoReminderDays = parsed
      })
    }
  }

  const togglePicked = p => {
    setPicked(cur => {
      if (cur.includes(p.key)) return cur.filter(k => k !== p.key)
      return cur.length >= 2 ? [cur[1], p.key] : [...cur, p.key]
    })
  }

  const cancelCompare = () => {
    setComparing(false)
    setPicked([])
  }

  const runCompare = () => {
    if (picked.length !== 2) return
    const [ha, hb] = picked
    const a = allPhotos.find(p => p.key === ha)
    const b = allPhotos.find(p => p.key === hb)
    cancelCompare()
    if (a && b) openProgressCompare(a, b, metaMap)
  }

  const handleToggleCoachShare = photoKey => {
    let nowShared = false
    update(s => {
      nowShared = toggleCoachShare(s, photoKey)
    })
    toast(
      nowShared
        ? (isFa ? 'عکس به کارتابل ارزیابی مربی اضافه شد' : 'Photo shared with coach')
        : (isFa ? 'عکس به حالت شخصی تغییر یافت' : 'Photo marked as private')
    )
  }

  const handleUpdateMeta = (photoKey, patch) => {
    update(s => {
      setPhotoMeta(s, photoKey, patch)
    })
    toast(isFa ? 'اطلاعات عکس با موفقیت به‌روزرسانی شد' : 'Photo info updated')
  }

  const handleDeletePhoto = photo => {
    if (!photo || !photo.w || !photo.m?.hash) return
    update(s => {
      removeWorkoutMedia(s, photo.w, photo.m.hash)
    })
    toast(isFa ? 'عکس پیشرفت بدنی حذف شد' : 'Photo removed')
  }

  const saveUploadedFile = async ({ file, meta }) => {
    if (!file) return
    const got = await pick(file)
    if (!got) return

    let targetWorkout = null
    let res = null

    update(s => {
      targetWorkout = ensureCheckinWorkoutForToday(s, isFa)
      if (workoutMediaOf(targetWorkout).length >= WORKOUT_MEDIA_MAX) {
        res = 'full'
        return
      }
      res = addWorkoutMedia(s, targetWorkout, got)
      if (res === 'added') {
        const photoKey = (targetWorkout.id || targetWorkout.start || targetWorkout.d) + ':' + got.hash
        setPhotoMeta(s, photoKey, {
          pose: meta?.pose || 'front',
          shareWithCoach: Boolean(meta?.shareWithCoach),
          weightKg: meta?.weightKg ?? null,
          notes: meta?.notes || '',
        })
      }
    })

    setShowUploadModal(false)
    setShowQuickAddSheet(false)

    if (res === 'added') {
      toast(isFa ? 'عکس پیشرفت با موفقیت ثبت شد' : t('Photo added'))
      syncMedia({ force: true })
    } else if (res === 'full') {
      toast(t('Up to {0} photos or videos per workout.', WORKOUT_MEDIA_MAX))
    } else {
      toast(isFa ? 'خطا در ثبت تصویر' : 'Upload error')
    }
  }

  const handleQuickUpload = ({ file, pose }) => {
    saveUploadedFile({
      file,
      meta: {
        pose,
        shareWithCoach: false,
        weightKg: userCurrentWeight ? Number(userCurrentWeight) : null,
        notes: '',
      },
    })
  }

  const userCurrentWeight = useMemo(
    () => S.profile?.weight || S.profile?.weightKg || null,
    [S.profile]
  )

  return (
    <div className="pp-page-shell narrow font-sans pb-28 relative isolate min-h-screen">
      {/* 1. Header */}
      <ProgressPhotosHeader
        photosCount={allPhotos.length}
        comparing={comparing}
        onToggleCompare={() => {
          setViewMode('photos')
          comparing ? cancelCompare() : setComparing(true)
        }}
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        onShare={() => setShowShareDialog(true)}
        onInfo={() => setShowInfoDialog(true)}
        onFastUpload={() => setShowQuickAddSheet(true)}
        isFa={isFa}
        busy={busy}
      />

      {/* 2. Top Segmented Mode Toggle (Photos / Muscle Map) */}
      <div className="my-4">
        <div
          className="pp-mode-switch"
          role="tablist"
          aria-label={isFa ? 'حالت نمایش پیشرفت بدنی' : 'Body progress mode'}
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'photos'}
            onClick={() => setViewMode('photos')}
            className={`pp-mode-btn ${viewMode === 'photos' ? 'is-active' : ''}`}
          >
            <Icon name="image" size={16} />
            <span>{isFa ? 'گالری تصاویر' : 'Photos'}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'muscle-map'}
            onClick={() => {
              cancelCompare()
              setViewMode('muscle-map')
            }}
            className={`pp-mode-btn ${viewMode === 'muscle-map' ? 'is-active' : ''}`}
          >
            <BodyPoseOutlineIcon size={17} />
            <span>{isFa ? 'نقشه عضلانی' : 'Muscle map'}</span>
          </button>
        </div>
      </div>

      {/* 3. Active Mode Content */}
      {viewMode === 'muscle-map' ? (
        <ProgressPhotosMuscleTimeline
          workouts={S.workouts}
          body={S.body}
          isFa={isFa}
        />
      ) : (
        <div className="space-y-5">
          {/* Comparison Status Banner */}
          {comparing && (
            <div className="p-3 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-between text-xs font-bold text-orange-700 dark:text-orange-300">
              <div className="flex items-center gap-2">
                <Icon name="repeat" size={16} />
                <span>
                  {picked.length === 0
                    ? (isFa ? 'دو عکس را برای مقایسه قبل و بعد انتخاب کنید.' : t('Pick two photos to compare.'))
                    : picked.length === 1
                    ? (isFa ? '۱ عکس انتخاب شد، عکس دوم را انتخاب کنید.' : '1 photo selected. Pick the second photo.')
                    : (isFa ? 'آماده! دکمه مقایسه پایین صفحه را بزنید.' : t('Ready! Open the comparison.'))}
                </span>
              </div>
              <button
                type="button"
                onClick={cancelCompare}
                className="text-xs underline cursor-pointer bg-transparent border-none text-current"
              >
                {isFa ? 'انصراف' : 'Cancel'}
              </button>
            </div>
          )}

          {/* Empty State OR Before/After + Gallery */}
          {allPhotos.length === 0 ? (
            <section className="pp-empty-hero">
              <div className="flex items-center justify-center gap-3 mb-5" aria-hidden="true">
                <div className="pp-pose-ghost-tile">
                  <BodyPoseOutlineIcon size={24} />
                </div>
                <div className="pp-pose-ghost-tile">
                  <BodyPoseOutlineIcon size={24} />
                </div>
                <div className="pp-pose-ghost-tile">
                  <BodyPoseOutlineIcon size={24} />
                </div>
              </div>

              <h2 className="text-[17px] font-black text-[var(--label)] m-0 mb-2 tracking-tight">
                {isFa ? 'اولین عکس، شمارشگر پیشرفت را شروع می‌کند' : 'Your first photo starts the clock'}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--label-3)] max-w-xs mx-auto m-0">
                {isFa
                  ? 'همان فیگور، همان مکان، همان نور. یک سال دیگر باورتان نمی‌شود.'
                  : 'Same pose, same spot, same light. In a year you will not believe it.'}
              </p>
            </section>
          ) : (
            <>
              {/* Before & After Progress Card */}
              {allPhotos.length >= 2 && !comparing && (
                <ProgressBeforeAfterCard
                  photos={allPhotos}
                  S={S}
                  onOpenSlider={(a, b) => openProgressCompare(a, b, metaMap)}
                  onStartPickCompare={() => setComparing(true)}
                  isFa={isFa}
                />
              )}

              {/* Compact Pose Filter Strip */}
              {!comparing && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {POSE_ANGLES.map(pose => {
                    const active = activePose === pose.id
                    return (
                      <button
                        key={pose.id}
                        type="button"
                        onClick={() => setActivePose(pose.id)}
                        className={`px-3.5 h-8 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors border ${
                          active
                            ? 'bg-[var(--label)] text-[var(--bg)] border-transparent'
                            : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
                        }`}
                      >
                        {isFa ? pose.labelFa : pose.labelEn}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Photos Grouped by Date */}
              {filteredPhotos.length === 0 ? (
                <div className="p-8 text-center rounded-[24px] bg-[var(--surface)] border border-[var(--sep)] space-y-2">
                  <div className="text-xs font-bold text-[var(--label)]">
                    {isFa ? 'عکسی در این زاویه ثبت نشده است' : 'No photos in this pose'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePose('all')}
                    className="text-xs font-bold text-orange-500 hover:underline cursor-pointer bg-transparent border-none"
                  >
                    {isFa ? 'نمایش همه عکس‌ها' : 'Show all photos'}
                  </button>
                </div>
              ) : (
                groups.map(g => (
                  <div key={g.d} className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] px-1">
                      <span>{fmtDate(g.d, true, true)}</span>
                      <span className="text-[11px] text-[var(--label-3)]">
                        {isFa ? `${toPersianDigits(g.items.length)} عکس` : `${g.items.length} photos`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {g.items.map(p => {
                        const meta = getPhotoMeta(S, p.key)
                        const isSelected = picked.includes(p.key)

                        return (
                          <ProgressPhotoCard
                            key={p.key}
                            photo={p}
                            meta={meta}
                            comparing={comparing}
                            isSelected={isSelected}
                            onSelect={() => togglePicked(p)}
                            onClick={() => setDetailPhoto(p)}
                            onToggleCoachShare={handleToggleCoachShare}
                            isFa={isFa}
                          />
                        )
                      })}
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          {/* Reminder Frequency Selector (matches reference screenshot) */}
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-bold tracking-wider uppercase text-[var(--label-3)] px-0.5">
              {isFa ? 'یادآوری ثبت عکس · روز' : 'REMIND ME · DAYS'}
            </div>

            <div className="pp-pill-bar" role="group" aria-label={isFa ? 'بازه یادآوری عکس' : 'Reminder days'}>
              {PHOTO_REMINDER_OPTIONS.map(days => {
                const active = !customReminderOpen && savedReminder === days
                const label =
                  days === 0
                    ? (isFa ? 'هرگز' : 'Never')
                    : (isFa ? toPersianDigits(days) : String(days))

                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => handleSetReminder(days)}
                    className={`pp-pill-option ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                  >
                    {label}
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => setCustomReminderOpen(true)}
                className={`pp-pill-option ${customReminderOpen ? 'is-active' : ''}`}
                aria-pressed={customReminderOpen}
              >
                {isFa ? 'دلخواه' : 'Custom'}
              </button>
            </div>

            {customReminderOpen && (
              <div className="flex items-center gap-2 pt-1 px-0.5">
                <label className="text-xs font-bold text-[var(--label-2)] shrink-0">
                  {isFa ? 'هر چند روز یک‌بار:' : 'Every N days:'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={customReminderInput}
                  onChange={e => handleApplyCustomReminder(e.target.value)}
                  className="w-24 h-9 px-3 rounded-full bg-[var(--surface)] border border-[var(--sep)] text-xs font-bold text-[var(--label)] text-center focus:outline-hidden focus:border-orange-500"
                />
                <span className="text-[11px] text-[var(--label-3)]">
                  {isFa ? 'روز' : 'days'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Sticky Bottom CTA Pill (Photos mode only) */}
      {viewMode === 'photos' && (
        <div className="pp-bottom-cta-wrap">
          {comparing && picked.length === 2 ? (
            <button
              type="button"
              onClick={runCompare}
              className="pp-bottom-cta"
            >
              <Icon name="repeat" size={17} />
              <span>{isFa ? 'مقایسه قبل و بعد' : t('Compare')}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => setShowQuickAddSheet(true)}
              className="pp-bottom-cta"
            >
              <Icon name="plus" size={17} />
              <span>
                {busy
                  ? (isFa ? 'در حال ثبت...' : 'Saving...')
                  : (isFa ? 'افزودن عکس‌های امروز' : "Add today's photos")}
              </span>
            </button>
          )}
        </div>
      )}

      {/* 5. Quick Add 2-Step Bottom Sheet (Pose -> Camera/Gallery) */}
      <ProgressPhotoQuickAddSheet
        isOpen={showQuickAddSheet}
        onClose={() => setShowQuickAddSheet(false)}
        onQuickUpload={handleQuickUpload}
        onOpenDetailedUpload={pose => {
          setUploadInitialPose(pose || 'front')
          setShowUploadModal(true)
        }}
        isFa={isFa}
        busy={busy}
      />

      {/* 6. Detailed Upload Modal (optional weight/notes/coach-share) */}
      <ProgressPhotoUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onConfirmUpload={saveUploadedFile}
        initialWeight={userCurrentWeight}
        initialPose={uploadInitialPose}
        isFa={isFa}
        busy={busy}
      />

      {/* 7. Photo Detail & Edit Modal */}
      {detailPhoto && (
        <ProgressPhotoDetailModal
          photo={detailPhoto}
          meta={getPhotoMeta(S, detailPhoto.key)}
          onClose={() => setDetailPhoto(null)}
          onUpdateMeta={handleUpdateMeta}
          onDeletePhoto={handleDeletePhoto}
          onStartCompareWithThis={photo => {
            setComparing(true)
            setPicked([photo.key])
          }}
          isFa={isFa}
        />
      )}

      {/* 8. Share Card Dialog */}
      <ProgressPhotosShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalPhotos={allPhotos.length}
        totalDays={groups.length}
        latestDate={allPhotos[0] ? fmtDate(allPhotos[0].d, true) : null}
        onCopySuccess={msg => toast(msg)}
      />

      {/* 9. Info Science Dialog */}
      <ProgressPhotosInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
