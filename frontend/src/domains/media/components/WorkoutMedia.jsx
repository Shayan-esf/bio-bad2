// The photos and videos of a logged workout — a progress photo, a form-check clip — on the finish
// screen and in the workout's detail sheet, and the full-screen viewer they open in.
//
// The same machinery as a custom exercise's picture, on purpose: a pick runs through the same
// ingest and lands in the same local store as pending (useMediaPicker), the list is written to
// the saved workout through lib/media/workout-media.js (stamped, so the sync keeps the version edited
// last), the same sync uploads it and counts it as owed until the server has it, and thumbnails
// and the viewer show from the local store exactly as CustomMedia does — posters only in the
// grid, a main file only once it is opened (or made local by the sync), nothing ever loaded from
// a server URL. They are the owner's own: no Coach payload, MCP tool, plan file or "Copy as text"
// reads `media`; only the zip backup carries the files.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { isFaLang, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { workoutMediaOf, WORKOUT_MEDIA_MAX } from '../lib/media-refs.js'
import { addWorkoutMedia, removeWorkoutMedia } from '../lib/workout-media.js'
import { sameWorkout } from '../../workout/lib/workout-date.js'
import { syncMedia } from '../lib/media-sync.js'
import { useMediaPicker } from './CustomMediaField.jsx'
import { CustomThumb, MediaView } from './CustomMedia.jsx'
import { Button } from '@shared/ui/controls.jsx'
import Icon from '@shared/ui/Icon.jsx'

const toast = m => useUI.getState().toast(m)

// The saved record `w` stands for, as the store holds it now: another device, the date row or
// this very sheet may have written it since the caller got its copy.
const useRecord = w => useStore(s => {
  if (s.S?.active && (s.S.active === w || (w && s.S.active.id && s.S.active.id === w.id))) return s.S.active
  return (s.S?.workouts || []).find(x => x && sameWorkout(x, w)) || null
})

/** The number of photos and videos a workout shows — for the history row's small badge. */
export const workoutMediaCount = w => workoutMediaOf(w).length

/**
 * Whether a workout may be offered an Add at all, beside the picker's own reasons: signed in (a
 * paired phone included), the server has to say it keeps a workout's files (`media.workouts` in
 * /api/config) — one from before this feature stores an exercise's picture but its GC would sweep
 * a file only a workout names. A config not known yet (an offline start) is not that answer, and
 * a guest or a phone in local mode keeps its files on the device either way.
 */
export const serverTakesWorkoutMedia = (user, config) => !user || !config || !config.media || !!config.media.workouts

/**
 * The grid of a workout's photos and videos with its Add tile. `hint` adds the one-line
 * explanation shown on the finish screen while there is nothing yet. Nothing at all while there
 * is nothing to show and nothing could be added (a server that does not keep them, a browser
 * that cannot store them).
 */
export default function WorkoutMediaSection({ w, hint = false }) {
  const rec = useRecord(w)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)
  const config = useStore(s => s.config)
  const { pick, busy, warning, note, storable, showAdd: pickerShowsAdd, canAdd: pickerCanAdd } = useMediaPicker()
  const fileRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const isFa = isFaLang()
  if (!rec) return null
  const list = workoutMediaOf(rec)
  const room = WORKOUT_MEDIA_MAX - list.length
  const showAdd = pickerShowsAdd && serverTakesWorkoutMedia(user, config)
  const canAdd = pickerCanAdd && showAdd
  if (!list.length && !(showAdd && storable)) return null

  const processFiles = async filesList => {
    const picked = [...(filesList || [])]
    const S = useStore.getState().S
    const now = (S?.active && (S.active === w || (w && S.active.id && S.active.id === w.id))) ? S.active : S?.workouts?.find(x => x && sameWorkout(x, w))
    const files = picked.slice(0, Math.max(0, WORKOUT_MEDIA_MAX - workoutMediaOf(now).length))
    let added = 0
    let full = files.length < picked.length
    for (const file of files) {
      const got = await pick(file)
      if (!got) continue
      let res
      update(s => { res = addWorkoutMedia(s, w, got) })
      if (res === 'added') added++
      else if (res === 'full') { full = true; break }
      else if (res === 'gone') { toast(t('Workout deleted')); full = false; break }
    }
    if (full) toast(t('Up to {0} photos or videos per workout.', WORKOUT_MEDIA_MAX))
    if (added) syncMedia({ force: true })
  }

  const onFiles = async ev => {
    const picked = ev.target.files
    ev.target.value = ''
    if (picked?.length) {
      await processFiles(picked)
    }
  }

  const onDragOver = ev => {
    ev.preventDefault()
    ev.stopPropagation()
    if (canAdd && !busy) setIsDragging(true)
  }

  const onDragLeave = ev => {
    ev.preventDefault()
    ev.stopPropagation()
    setIsDragging(false)
  }

  const onDrop = async ev => {
    ev.preventDefault()
    ev.stopPropagation()
    setIsDragging(false)
    if (!canAdd || busy) return
    const files = ev.dataTransfer?.files
    if (files?.length) {
      await processFiles(files)
    }
  }

  const handleRemoveItem = (ev, hash) => {
    if (ev) {
      ev.stopPropagation()
      ev.preventDefault()
    }
    let removed = false
    update(s => {
      const target = rec || w
      removed = removeWorkoutMedia(s, target, hash)
      if (!removed && Array.isArray(s.workouts)) {
        for (const item of s.workouts) {
          if (Array.isArray(item?.media) && item.media.some(m => m?.hash === hash)) {
            removed = removeWorkoutMedia(s, item, hash)
            break
          }
        }
      }
    })
    if (removed) {
      toast(isFa ? 'فایل حذف شد' : t('Removed'))
    }
  }

  return <div
    className={`wmedia relative flex flex-col gap-3 p-3.5 sm:p-4 my-2.5 rounded-2xl bg-[var(--surface-1)] border transition-all duration-200 select-none ${
      isDragging
        ? 'border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/30'
        : 'border-[var(--sep)] shadow-2xs hover:border-[var(--border-glass)]'
    }`}
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
  >
    {/* Header */}
    <div className="wmedia-header flex items-center justify-between gap-3">
      <div className="wmedia-title-row flex items-center gap-2.5 min-w-0">
        <span className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Icon name="camera" size={15} />
        </span>
        <div className="min-w-0">
          <div className="wmedia-h text-xs sm:text-sm font-black text-[var(--label)] leading-snug truncate">
            {t('Photos & videos')}
          </div>
          <div className="wmedia-sub text-[11px] text-[var(--label-3)] truncate mt-0.5">
            {list.length > 0
              ? (isFa ? `${toPersianDigits(list.length)} از ${toPersianDigits(WORKOUT_MEDIA_MAX)} فایل ذخیره شده` : `${list.length} of ${WORKOUT_MEDIA_MAX} files`)
              : (isFa ? 'عکس‌های پیشرفت یا بررسی فرم حرکات' : t('A progress photo or a form-check video, kept with this workout.'))}
          </div>
        </div>
      </div>
      <span
        className={`wmedia-badge-count inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-black tabular-nums border shrink-0 transition-colors ${
          list.length > 0
            ? 'active bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'
            : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)]'
        }`}
      >
        {list.length > 0
          ? (isFa ? `${toPersianDigits(list.length)}/${toPersianDigits(WORKOUT_MEDIA_MAX)}` : `${list.length}/${WORKOUT_MEDIA_MAX}`)
          : (isFa ? 'بدون فایل' : 'Empty')}
      </span>
    </div>

    {/* Grid & Add Tile / Dropzone */}
    {(list.length > 0 || showAdd) && (
      <div
        className={`wmedia-grid ${
          list.length === 0
            ? 'empty block'
            : 'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5'
        }`}
      >
        {list.map((m, i) => (
          <div key={m.hash} className="wmedia-item-wrap group relative aspect-square rounded-xl overflow-hidden border border-[var(--sep)] bg-[var(--surface-2)]">
            <button
              type="button"
              className="wmedia-item w-full h-full p-0 border-0 rounded-xl overflow-hidden bg-transparent cursor-pointer block relative group-hover:scale-[1.02] transition-transform active:scale-95"
              data-swipe-ignore
              aria-label={t('Photo or video {0} of {1}', i + 1, list.length)}
              onClick={() => openWorkoutMediaViewer(w, i)}
            >
              <CustomThumb ex={{ custom: true, media: m }} />
              {m.kind !== 'image' && (
                <span className="wmedia-kind absolute bottom-1.5 end-1.5 w-6 h-6 rounded-full bg-black/75 backdrop-blur-xs border border-white/25 text-white flex items-center justify-center text-[10px] shadow-sm pointer-events-none">
                  <Icon name="play" size={11} />
                </span>
              )}
            </button>
            {/* Direct delete button with data-swipe-ignore & touch isolation */}
            <button
              type="button"
              data-swipe-ignore
              className="wmedia-item-del absolute top-1.5 end-1.5 w-7 h-7 rounded-full bg-red-600 hover:bg-red-700 active:scale-90 text-white border border-white/50 flex items-center justify-center transition-all cursor-pointer shadow-lg z-30"
              aria-label={isFa ? 'حذف این فایل' : t('Remove')}
              title={isFa ? 'حذف' : t('Remove')}
              onClick={e => handleRemoveItem(e, m.hash)}
              onPointerDown={e => e.stopPropagation()}
            >
              <Icon name="xmark" size={13} />
            </button>
          </div>
        ))}

        {showAdd && room > 0 && (
          <button
            type="button"
            disabled={!canAdd}
            data-swipe-ignore
            onClick={() => fileRef.current?.click()}
            className={`wmedia-add cursor-pointer transition-all duration-150 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed ${
              list.length === 0
                ? `wmedia-add-empty w-full p-4 sm:p-5 rounded-2xl border-2 border-dashed flex flex-col sm:flex-row items-center text-center sm:text-start gap-3 sm:gap-4 ${
                    isDragging
                      ? 'border-blue-500 bg-blue-500/10 scale-[1.01]'
                      : 'border-[var(--sep)] hover:border-blue-500/50 bg-[var(--surface-2)]/50 hover:bg-[var(--surface-2)]'
                  }`
                : `wmedia-add-tile aspect-square rounded-xl border-2 border-dashed border-[var(--sep)] hover:border-blue-500/60 bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] flex flex-col items-center justify-center gap-1.5 text-blue-600 dark:text-blue-400 font-extrabold text-[11px]`
            } ${isDragging ? 'dragging border-blue-500 bg-blue-500/10' : ''}`}
          >
            {list.length === 0 ? (
              <div className="wmedia-empty-zone flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full">
                <div className="wmedia-empty-plus-circle w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/20 text-xl shadow-xs transition-transform group-hover:scale-105">
                  <Icon name={busy ? 'spinner' : (isDragging ? 'arrowDown' : 'cloud')} size={22} />
                </div>
                <div className="wmedia-empty-info flex-1 min-w-0 flex flex-col items-center sm:items-start text-center sm:text-start gap-1">
                  <span className="wmedia-empty-cta text-sm font-black text-[var(--label)] leading-snug">
                    {busy ? t('Loading…') : (isDragging ? (isFa ? 'فایل را رها کنید' : 'Drop file here') : t('Add photo or video'))}
                  </span>
                  <span className="wmedia-empty-hint text-xs text-[var(--label-3)] leading-relaxed max-w-sm">
                    {isFa
                      ? 'فایل را بکشید یا برای انتخاب عکس یا ویدیوی فرم حرکت ضربه بزنید'
                      : t('A progress photo or a form-check video, kept with this workout.')}
                  </span>
                  <div className="wmedia-empty-chips flex items-center justify-center sm:justify-start gap-2 mt-2 flex-wrap">
                    <span className="wmedia-empty-chip inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-3)] text-[10.5px] font-bold text-[var(--label-2)] border border-[var(--sep)] whitespace-nowrap">
                      <Icon name="image" size={11} />
                      <span>{isFa ? 'عکس' : 'Photo'}</span>
                    </span>
                    <span className="wmedia-empty-chip inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-3)] text-[10.5px] font-bold text-[var(--label-2)] border border-[var(--sep)] whitespace-nowrap">
                      <Icon name="play" size={10} />
                      <span>{isFa ? 'ویدیو' : 'Video'}</span>
                    </span>
                    <span className="wmedia-empty-chip limit inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 text-[10.5px] font-black border border-blue-500/25 tabular-nums whitespace-nowrap">
                      <span>{isFa ? `حداکثر ${toPersianDigits(WORKOUT_MEDIA_MAX)} فایل` : `Max ${WORKOUT_MEDIA_MAX}`}</span>
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <span className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Icon name={busy ? 'spinner' : 'plus'} size={14} />
                </span>
                <span className="text-center leading-tight">
                  {busy ? t('Loading…') : (isDragging ? (isFa ? 'رها کنید' : 'Drop') : t('Add photo or video'))}
                </span>
              </>
            )}
          </button>
        )}
      </div>
    )}

    <input ref={fileRef} type="file" accept="image/*,video/*" multiple hidden onChange={onFiles} />
    {hint && !list.length && showAdd && <div className="small dim wmedia-note text-[11px] text-[var(--label-3)] mt-1">{t('A progress photo or a form-check video, kept with this workout.')}</div>}
    {room <= 0 && <div className="small dim wmedia-note text-[11px] text-[var(--label-3)] mt-1">{t('Up to {0} photos or videos per workout.', WORKOUT_MEDIA_MAX)}</div>}
    {warning && <div className="small dim wmedia-note text-[11px] text-[var(--label-3)] mt-1">{warning}</div>}
    {/* Where the files live, or why none can be added — about the ones there are, so not
        while there are none (the finish screen's hint says what the section is for). */}
    {note && list.length > 0 && <div className="small dim wmedia-note text-[11px] text-[var(--label-3)] mt-1">{note}</div>}
  </div>
}

/** Opens the full-screen viewer on the `index`-th photo or video of the saved workout `w`. */
export function openWorkoutMediaViewer(w, index = 0) {
  useUI.getState().openSheet(close => <WorkoutMediaViewer w={w} index={index} close={close} />, { kind: 'viewer' })
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, video[controls], [tabindex]:not([tabindex="-1"])'

export function WorkoutMediaViewer({ w, index = 0, close }) {
  const rec = useRecord(w)
  const update = useStore(s => s.update)
  const list = workoutMediaOf(rec)
  const [i, setI] = useState(index)
  const [asking, setAsking] = useState(false)
  const box = useRef(null)
  const at = Math.min(i, list.length - 1)
  const m = at >= 0 ? list[at] : null
  // The last one removed here, or the workout deleted on another device: nothing left to show.
  useEffect(() => { if (!m) close() }, [!m])
  // Focus moves in on open (onto Close) and back to what opened it on the way out.
  useEffect(() => {
    const before = document.activeElement
    box.current?.querySelector('button')?.focus()
    return () => { if (before && typeof before.focus === 'function' && before.isConnected) before.focus() }
  }, [])
  if (!m) return null
  const go = d => { setAsking(false); setI((at + d + list.length) % list.length) }
  const remove = () => {
    let removed = false
    update(s => { removed = removeWorkoutMedia(s, w, m.hash) })
    setAsking(false)
    if (removed && at >= list.length - 1) setI(Math.max(0, at - 1))
  }
  const rtl = typeof document !== 'undefined' && document.documentElement?.dir === 'rtl'
  // Tab stays inside the viewer (it covers the whole screen, and the page behind is not there to
  // reach); left and right step through the list — mirrored where the language reads right to
  // left, as the arrows on screen are. A video's own controls keep the arrows while focused.
  const onKeyDown = e => {
    if (e.key === 'Tab') {
      const items = [...(box.current?.querySelectorAll(FOCUSABLE) || [])]
      if (!items.length) return
      const first = items[0], last = items.at(-1)
      const inside = box.current.contains(document.activeElement)
      if (e.shiftKey && (!inside || document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus() }
      return
    }
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || list.length < 2 || asking) return
    if (e.target?.tagName === 'VIDEO' || e.target?.tagName === 'INPUT') return
    e.preventDefault()
    go((e.key === 'ArrowRight') !== rtl ? 1 : -1)
  }
  return <div className="mviewer" role="dialog" aria-modal="true" aria-label={t('Photos & videos')} ref={box} tabIndex={-1} onKeyDown={onKeyDown}>
    <div className="mviewer-bar">
      <button type="button" className="iconbtn" aria-label={t('Close')} onClick={close}><Icon name="xmark" /></button>
      <span className="mviewer-count" dir="ltr">{at + 1} / {list.length}</span>
      <button type="button" className="iconbtn" aria-label={t('Remove')} onClick={() => setAsking(a => !a)}><Icon name="trash" /></button>
    </div>
    <div className="mviewer-stage">
      <MediaView key={m.hash} m={m} cls="exmedia viewer" name={rec?.name || ''} />
    </div>
    {asking && <div className="mviewer-ask">
      <div className="mviewer-ask-t">{t('Remove this photo or video?')}</div>
      <div className="mviewer-ask-b">
        <Button variant="ghost" size="sm" onClick={() => setAsking(false)}>{t('Cancel')}</Button>
        <Button variant="danger" size="sm" onClick={remove}>{t('Remove')}</Button>
      </div>
    </div>}
    {list.length > 1 && !asking && <div className="mviewer-nav">
      <button type="button" className="iconbtn" aria-label={t('Previous')} onClick={() => go(-1)}><Icon name={rtl ? 'chevronRight' : 'chevronLeft'} /></button>
      <button type="button" className="iconbtn" aria-label={t('Next')} onClick={() => go(1)}><Icon name={rtl ? 'chevronLeft' : 'chevronRight'} /></button>
    </div>}
  </div>
}
