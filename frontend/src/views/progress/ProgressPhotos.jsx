// Every progress photo across every logged workout, in one place, newest first — a quick way to
// add one to today, and a before/after comparison between any two.
//
// Structured modular architecture with specialized filtering by pose/angle, coach sharing
// management, direct check-in logging, and advanced visual comparison.
import React, { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { t, tn } from '../../lib/i18n/i18n.js'
import { fmtDate, todayISO } from '../../lib/i18n/format.js'
import { workoutMediaOf, WORKOUT_MEDIA_MAX } from '../../lib/media/media-refs.js'
import { addWorkoutMedia, removeWorkoutMedia } from '../../lib/media/workout-media.js'
import { syncMedia } from '../../lib/media/media-sync.js'
import { useMediaPicker } from '../../components/media/CustomMediaField.jsx'
import { Button } from '../../components/ui/controls.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits, isFaLang } from '../../lib/i18n/persian-date.js'
import ProgressPhotosShareDialog from './dialogs/ProgressPhotosShareDialog.jsx'
import ProgressPhotosInfoDialog from './dialogs/ProgressPhotosInfoDialog.jsx'

// Subcomponents & Features
import {
  getPhotoMeta,
  setPhotoMeta,
  toggleCoachShare,
  batchSetCoachShare,
  filterProgressPhotos,
  ensureCheckinWorkoutForToday,
} from './lib/progress-photos-meta.js'
import ProgressPhotosHeader from './components/progress-photos/ProgressPhotosHeader.jsx'
import ProgressPhotosMetricsGrid from './components/progress-photos/ProgressPhotosMetricsGrid.jsx'
import CoachSharingStatusBanner from './components/progress-photos/CoachSharingStatusBanner.jsx'
import ProgressPhotosFilterBar from './components/progress-photos/ProgressPhotosFilterBar.jsx'
import ProgressPhotoCard from './components/progress-photos/ProgressPhotoCard.jsx'
import ProgressPhotoUploadModal from './components/progress-photos/ProgressPhotoUploadModal.jsx'
import ProgressPhotoDetailModal from './components/progress-photos/ProgressPhotoDetailModal.jsx'
import ProgressCompareAdvancedModal from './components/progress-photos/ProgressCompareAdvancedModal.jsx'
import BatchCoachShareModal from './components/progress-photos/BatchCoachShareModal.jsx'

const toast = m => useUI.getState().toast(m)

/** Today's own logged workout, the latest one if there is more than one — where "Add photo"
 *  attaches to, same as opening that workout and using WorkoutMedia.jsx there directly. */
export function todaysWorkout(S) {
  const today = (S.workouts || []).filter(w => w.d === todayISO())
  if (!today.length) return null
  return today.reduce((a, b) => ((b.start || 0) > (a.start || 0) ? b : a))
}

/**
 * Every still photo (no video — the comparison wants two stills, not two clips) across every
 * logged workout, newest first. Each entry carries the date and the workout it came from, so the
 * grid and the comparator can both say when a photo was taken without re-deriving it.
 */
export function progressPhotosOf(S) {
  const out = []
  for (const w of (S && S.workouts) || []) {
    for (const m of workoutMediaOf(w)) {
      if (m.kind === 'video') continue
      // `key`: the same file can sit on two workouts (one hash), and each is its own photo here.
      out.push({ key: (w.id || w.start || w.d) + ':' + m.hash, d: w.d, start: w.start || 0, w, m })
    }
  }
  out.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : b.start - a.start))
  return out
}

/** Runs an already-sorted progressPhotosOf() list into { d, items }[] groups of the same date. */
export function groupByDate(photos) {
  const out = []
  for (const p of photos) {
    const last = out[out.length - 1]
    if (last && last.d === p.d) last.items.push(p)
    else out.push({ d: p.d, items: [p] })
  }
  return out
}

/** Whole days between two ISO dates, always ≥ 0 regardless of which comes first. */
export function daysBetween(a, b) {
  const ms = new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')
  return Math.abs(Math.round(ms / 86400000))
}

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

  // Photos lists
  const allPhotos = useMemo(() => progressPhotosOf(S), [S.workouts])
  const metaMap = S.progressPhotosMeta || {}

  // Filter state
  const [activePose, setActivePose] = useState('all')
  const [activeCoach, setActiveCoach] = useState('all')
  const [activeSource, setActiveSource] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Filtered photos
  const filteredPhotos = useMemo(() => {
    return filterProgressPhotos(
      allPhotos,
      { pose: activePose, coach: activeCoach, source: activeSource, search: searchQuery },
      S
    )
  }, [allPhotos, activePose, activeCoach, activeSource, searchQuery, S])

  const groups = useMemo(() => groupByDate(filteredPhotos), [filteredPhotos])

  // Count of coach-shared photos
  const coachSharedCount = useMemo(() => {
    return allPhotos.filter(p => getPhotoMeta(S, p.key).shareWithCoach).length
  }, [allPhotos, S])

  // Compare mode state
  const [comparing, setComparing] = useState(false)
  const [picked, setPicked] = useState([]) // photo keys

  // Dialog / Modal states
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showBatchShareModal, setShowBatchShareModal] = useState(false)
  const [detailPhoto, setDetailPhoto] = useState(null)

  const { pick, busy } = useMediaPicker()

  // Toggle selection for comparison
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

  // Toggle coach share on a single photo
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

  // Update photo metadata
  const handleUpdateMeta = (photoKey, patch) => {
    update(s => {
      setPhotoMeta(s, photoKey, patch)
    })
    toast(isFa ? 'اطلاعات عکس با موفقیت به‌روزرسانی شد' : 'Photo info updated')
  }

  // Delete photo from its workout
  const handleDeletePhoto = photo => {
    if (!photo || !photo.w || !photo.m?.hash) return
    update(s => {
      removeWorkoutMedia(s, photo.w, photo.m.hash)
    })
    toast(isFa ? 'عکس پیشرفت بدنی حذف شد' : 'Photo removed')
  }

  // Batch save coach share keys
  const handleSaveBatchShare = selectedKeysSet => {
    update(s => {
      for (const p of allPhotos) {
        setPhotoMeta(s, p.key, { shareWithCoach: selectedKeysSet.has(p.key) })
      }
    })
    toast(isFa ? 'تنظیمات دسترسی مربی ذخیره شد' : 'Coach access updated')
  }

  // Confirm upload from custom upload modal
  const handleConfirmUpload = async ({ file, meta }) => {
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
          pose: meta.pose || 'front',
          shareWithCoach: Boolean(meta.shareWithCoach),
          weightKg: meta.weightKg,
          notes: meta.notes || '',
        })
      }
    })

    setShowUploadModal(false)

    if (res === 'added') {
      toast(isFa ? 'عکس پیشرفت با موفقیت ثبت شد' : t('Photo added'))
      syncMedia({ force: true })
    } else if (res === 'full') {
      toast(t('Up to {0} photos or videos per workout.', WORKOUT_MEDIA_MAX))
    } else {
      toast(isFa ? 'خطا در ثبت تصویر' : 'Upload error')
    }
  }

  // User's current weight from profile / last log for initial weight suggestion
  const userCurrentWeight = useMemo(() => {
    return S.profile?.weight || S.profile?.weightKg || null
  }, [S.profile])

  return (
    <div className="narrow font-sans pb-16">
      {/* 1. Header */}
      <ProgressPhotosHeader
        photosCount={allPhotos.length}
        comparing={comparing}
        onToggleCompare={() => (comparing ? cancelCompare() : setComparing(true))}
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        onShare={() => setShowShareDialog(true)}
        onInfo={() => setShowInfoDialog(true)}
        onFastUpload={() => setShowUploadModal(true)}
        isFa={isFa}
        busy={busy}
      />

      {/* 2. Key Metrics Row */}
      {allPhotos.length > 0 && (
        <ProgressPhotosMetricsGrid
          totalPhotos={allPhotos.length}
          totalDays={groupByDate(allPhotos).length}
          coachSharedCount={coachSharedCount}
          latestDate={allPhotos[0]?.d}
          isFa={isFa}
          onCoachFilterClick={() => setActiveCoach(activeCoach === 'shared' ? 'all' : 'shared')}
        />
      )}

      {/* 3. Coach Review Sync Banner */}
      {allPhotos.length > 0 && !comparing && (
        <CoachSharingStatusBanner
          coachSharedCount={coachSharedCount}
          totalPhotos={allPhotos.length}
          onOpenBatchShare={() => setShowBatchShareModal(true)}
          onFilterCoachShared={() => setActiveCoach(activeCoach === 'shared' ? 'all' : 'shared')}
          isCoachFilterActive={activeCoach === 'shared'}
          isFa={isFa}
        />
      )}

      {/* 4. Comparison Status Banner */}
      {comparing && (
        <div className="p-3 mb-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <div className="flex items-center gap-2">
            <Icon name="repeat" size={16} />
            <span>
              {picked.length === 0
                ? (isFa ? 'دو عکس را برای مقایسه رو در رو انتخاب کنید.' : t('Pick two photos to compare.'))
                : picked.length === 1
                ? (isFa ? '۱ عکس انتخاب شد، عکس دوم را انتخاب کنید.' : '1 photo selected. Pick the second photo.')
                : (isFa ? 'آماده! برای باز کردن اسلایدر مقایسه دکمه زیر را بزنید.' : t('Ready! Open the comparison.'))}
            </span>
          </div>
          {picked.length > 0 && (
            <button
              type="button"
              onClick={() => setPicked([])}
              className="text-xs underline cursor-pointer"
            >
              {isFa ? 'پاک‌سازی انتخاب' : 'Clear'}
            </button>
          )}
        </div>
      )}

      {/* 5. Filter & Search Bar */}
      {allPhotos.length > 0 && !comparing && (
        <ProgressPhotosFilterBar
          activePose={activePose}
          onChangePose={setActivePose}
          activeCoach={activeCoach}
          onChangeCoach={setActiveCoach}
          activeSource={activeSource}
          onChangeSource={setActiveSource}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          filteredCount={filteredPhotos.length}
          totalCount={allPhotos.length}
          onResetFilters={() => {
            setActivePose('all')
            setActiveCoach('all')
            setActiveSource('all')
            setSearchQuery('')
          }}
          isFa={isFa}
        />
      )}

      {/* 6. Empty State */}
      {allPhotos.length === 0 ? (
        <div className="card card-spec-empty my-4 p-8 text-center">
          <div className="card-spec-empty-icon teal mx-auto mb-3">
            <Icon name="camera" size={32} />
          </div>
          <div className="card-spec-title text-base font-black mb-1">
            {isFa ? 'هنوز تصویری از پیشرفت بدنی ثبت نشده است' : t('No progress photos yet')}
          </div>
          <div className="card-spec-empty-sub text-xs text-[var(--label-2)] max-w-sm mx-auto mb-4">
            {isFa
              ? 'عکس‌های دوره‌ای در زوایای روبرو، پشت و پهلو بهترین سند عینی برای مشاهده تغییرات هایپرتروفی، چربی‌سوزی و تفکیک عضلانی هستند.'
              : t('No progress photos yet. Tap the button below to log your first progress photo.')}
          </div>
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-md cursor-pointer transition-all mx-auto whitespace-nowrap"
          >
            <Icon name="camera" size={16} />
            <span>{isFa ? 'ثبت اولین عکس' : t('Add a photo to today')}</span>
          </button>
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-[var(--surface)] border border-[var(--sep)] my-4 space-y-2">
          <Icon name="magnifier" size={24} className="text-[var(--label-3)] mx-auto" />
          <div className="text-xs font-bold text-[var(--label)]">
            {isFa ? 'هیچ عکسی با این فیلترها یافت نشد' : 'No photos match your filters'}
          </div>
          <button
            type="button"
            onClick={() => {
              setActivePose('all')
              setActiveCoach('all')
              setActiveSource('all')
              setSearchQuery('')
            }}
            className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer whitespace-nowrap"
          >
            {isFa ? 'حذف فیلترها' : 'Clear filters'}
          </button>
        </div>
      ) : (
        /* 7. Photos Grouped by Date */
        groups.map(g => (
          <div key={g.d} className="mb-6">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] mb-2 px-1">
              <span>{fmtDate(g.d, true, true)}</span>
              <span className="text-[11px] text-[var(--label-3)]">
                {isFa ? `${toPersianDigits(g.items.length)} عکس` : `${g.items.length} photos`}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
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

      {/* 8. Compare Action Bottom Button */}
      {comparing && picked.length === 2 && (
        <div className="fixed bottom-6 inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
          <button
            type="button"
            onClick={runCompare}
            className="pointer-events-auto px-6 py-3 rounded-2xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl cursor-pointer flex items-center gap-2 transition-all transform active:scale-95 shadow-emerald-600/30 border border-white/20 backdrop-blur-md whitespace-nowrap"
          >
            <Icon name="repeat" size={17} />
            <span>{isFa ? 'مقایسه رو در رو' : t('Compare')}</span>
          </button>
        </div>
      )}

      {/* 9. Upload Modal */}
      <ProgressPhotoUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onConfirmUpload={handleConfirmUpload}
        initialWeight={userCurrentWeight}
        isFa={isFa}
        busy={busy}
      />

      {/* 10. Photo Detail & Edit Modal */}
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

      {/* 11. Batch Coach Sharing Modal */}
      <BatchCoachShareModal
        isOpen={showBatchShareModal}
        onClose={() => setShowBatchShareModal(false)}
        photos={allPhotos}
        S={S}
        onSaveBatch={handleSaveBatchShare}
        isFa={isFa}
      />

      {/* 12. Share Card Dialog */}
      <ProgressPhotosShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalPhotos={allPhotos.length}
        totalDays={groups.length}
        latestDate={allPhotos[0] ? fmtDate(allPhotos[0].d, true) : null}
        onCopySuccess={msg => toast(msg)}
      />

      {/* 13. Info Science Dialog */}
      <ProgressPhotosInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
