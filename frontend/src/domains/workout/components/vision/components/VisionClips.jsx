import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { MOBILE } from '@app/lib/mobile.js'
import { muscleCard, renderClips, sendMedia, setCaption } from '../lib/vision-media.js'

const Album = createContext(null)

export function useClipAlbum() {
  const parent = useContext(Album)
  const [clips, setClips] = useState([])
  const addClip = useCallback(clip => setClips(list => [...list, clip]), [])
  return parent || { clips, setClips, addClip }
}

export function VisionAlbum({ children, body, profile }) {
  const album = useClipAlbum()
  return <Album.Provider value={{ ...album, body, profile }}>{children}</Album.Provider>
}

const button = 'min-h-11 rounded-xl bg-white/10 px-3 text-xs font-bold text-white disabled:opacity-40'

export function ClipLibraryButton() {
  const album = useContext(Album)
  const [open, setOpen] = useState(false)
  if (!album?.clips.length) return null
  return <div className="my-2 text-center">
    <button type="button" className="min-h-11 rounded-xl bg-sky-500/15 px-4 text-sm font-bold text-sky-600" onClick={() => setOpen(true)}>
      کلیپ‌های تمرین ({album.clips.length})
    </button>
    {open && <ClipEditor album={album} onClose={() => setOpen(false)} />}
  </div>
}

export function ClipReview({ album, current, onOpen }) {
  if (!album.clips.length && !current.primary.length && !current.secondary.length) return null
  return <button type="button" className="min-h-11 w-full rounded-xl bg-sky-400/15 text-sm font-bold text-sky-200" onClick={onOpen}>
    {album.clips.length ? 'دیدن کلیپ‌ها و اشتراک' : 'کارت عضلات این ست'}
  </button>
}

export function ClipEditor({ album, current, onClose }) {
  const dialog = useRef(null)
  const job = useRef(null)
  const { clips, setClips, body } = album
  const [selected, setSelected] = useState(() => current ? clips.filter(clip => clip.id === current.id) : clips.slice(-1))
  const [media, setMedia] = useState(null)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => {
      job.current?.abort()
      node.close()
    }
  }, [])
  useEffect(() => () => {
    if (media) URL.revokeObjectURL(media.url)
  }, [media])

  function changeSelection(list) {
    setMedia(null)
    setError('')
    setSelected(list)
  }

  async function prepare(cardOnly) {
    const controller = new AbortController()
    job.current = controller
    setError('')
    setMedia(null)
    setProgress(0)
    try {
      let blob
      if (cardOnly) {
        const card = await muscleCard(selected.length ? selected : [current], body)
        blob = await new Promise(resolve => card.toBlob(resolve, 'image/png'))
      } else {
        blob = await renderClips(selected, body, controller.signal, setProgress)
      }
      if (!controller.signal.aborted) setMedia({ blob, url: URL.createObjectURL(blob), cardOnly })
    } catch {
      if (!controller.signal.aborted) setError('ساخت خروجی ممکن نشد. دوباره تلاش کن یا کارت عضلات را بساز.')
    } finally {
      controller.abort()
      if (job.current === controller) setProgress(null)
    }
  }

  async function send(save) {
    setSending(true)
    setError('')
    try { await sendMedia(media.blob, save) }
    catch (err) {
      if (err?.name !== 'AbortError') setError('ارسال انجام نشد. دوباره تلاش کن.')
    } finally { setSending(false) }
  }

  const busy = progress !== null || sending
  return <dialog ref={dialog} aria-label="کلیپ‌های تمرین" dir="rtl"
    className="m-auto max-h-[92dvh] w-[94vw] max-w-md overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-4 text-white backdrop:bg-black/70"
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose() }}>
    <div className="flex items-center justify-between">
      <strong>کلیپ‌های تمرین</strong>
      <button type="button" className={button} onClick={onClose}>بازگشت</button>
    </div>
    <p className="my-3 text-xs leading-6 text-slate-300">کلیپ‌ها موقت‌اند. قبل از خروج از صفحهٔ تمرین، خروجی را ذخیره کن.</p>
    {clips.map(clip => <div key={clip.id} className="mb-2 flex items-center gap-2 rounded-xl bg-slate-800 p-2">
      <label className="flex min-h-11 flex-1 items-center gap-2 text-xs">
        <input type="checkbox" className="size-5 accent-sky-400" disabled={busy} checked={selected.includes(clip)}
          onChange={event => changeSelection(event.target.checked
            ? clips.filter(item => selected.includes(item) || item === clip)
            : selected.filter(item => item !== clip))} />
        {clip.title} · {setCaption(clip)}
      </label>
      <button type="button" disabled={busy} className={button} onClick={() => {
        if (!window.confirm('این کلیپ حذف شود؟')) return
        setClips(list => list.filter(item => item !== clip))
        changeSelection(selected.filter(item => item !== clip))
        if (clips.length === 1 && !current) onClose()
      }}>حذف</button>
    </div>)}
    <div className="flex flex-wrap justify-center gap-2">
      {clips.length > 0 && <button className={button} disabled={busy || !selected.length} onClick={() => prepare(false)}>ساخت ویدیو</button>}
      <button className={button} disabled={busy || (!selected.length && !current)} onClick={() => prepare(true)}>کارت عضلات بدون فیلم</button>
    </div>
    {progress !== null && <div role="status" className="mt-4 text-center text-sm">
      در حال آماده‌سازی · {progress}٪
      <button className={button + ' ms-2'} onClick={() => job.current?.abort()}>لغو</button>
    </div>}
    {media && <>
      {media.cardOnly
        ? <img className="mx-auto my-3 max-h-[43dvh] rounded-xl" src={media.url} alt="نقشهٔ عضلات تمرین" />
        : <video className="mx-auto my-3 max-h-[43dvh] rounded-xl" controls playsInline muted autoPlay src={media.url} />}
      <div className="flex justify-center gap-2">
        {!MOBILE && <button disabled={busy} className={button} onClick={() => send(true)}>ذخیره</button>}
        <button disabled={busy} className="min-h-11 rounded-xl bg-sky-300 px-5 text-sm font-bold text-slate-950" onClick={() => send(false)}>
          {MOBILE ? 'ذخیره یا اشتراک‌گذاری' : 'اشتراک‌گذاری'}
        </button>
      </div>
    </>}
    {error && <p role="alert" className="mt-3 text-xs text-amber-300">{error}</p>}
  </dialog>
}
