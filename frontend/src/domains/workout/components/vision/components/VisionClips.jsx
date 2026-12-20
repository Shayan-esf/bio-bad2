import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { MOBILE } from '@app/lib/mobile.js'
import { getLang, RTL_LANGS, t, useLang } from '@shared/lib/i18n/i18n.js'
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
  useLang()
  const album = useContext(Album)
  const [open, setOpen] = useState(false)
  if (!album?.clips.length) return null
  return <div className="my-2 text-center">
    <button type="button" className="min-h-11 rounded-xl bg-sky-500/15 px-4 text-sm font-bold text-sky-600" onClick={() => setOpen(true)}>
      {t('Workout clips ({0})', album.clips.length)}
    </button>
    {open && <ClipEditor album={album} onClose={() => setOpen(false)} />}
  </div>
}

export function ClipReview({ album, current, onOpen }) {
  useLang()
  if (!album.clips.length && !current.primary.length && !current.secondary.length) return null
  return <button type="button" className="min-h-11 w-full rounded-xl bg-sky-400/15 text-sm font-bold text-sky-200" onClick={onOpen}>
    {album.clips.length ? t('View clips & share') : t('Muscle card for this set')}
  </button>
}

export function ClipEditor({ album, current, onClose }) {
  useLang()
  const dir = RTL_LANGS.has(getLang()) ? 'rtl' : 'ltr'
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
      if (!controller.signal.aborted) setError(t('Could not create output. Try again or create a muscle card.'))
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
      if (err?.name !== 'AbortError') setError(t('Could not send. Please try again.'))
    } finally { setSending(false) }
  }

  const busy = progress !== null || sending
  return <dialog ref={dialog} aria-label={t('Workout clips')} dir={dir}
    className="m-auto max-h-[92dvh] w-[94vw] max-w-md overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-4 text-white backdrop:bg-black/70"
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose() }}>
    <div className="flex items-center justify-between">
      <strong>{t('Workout clips')}</strong>
      <button type="button" className={button} onClick={onClose}>{t('Back')}</button>
    </div>
    <p className="my-3 text-xs leading-6 text-slate-300">{t('Clips are temporary. Save your export before leaving the workout screen.')}</p>
    {clips.map(clip => <div key={clip.id} className="mb-2 flex items-center gap-2 rounded-xl bg-slate-800 p-2">
      <label className="flex min-h-11 flex-1 items-center gap-2 text-xs">
        <input type="checkbox" className="size-5 accent-sky-400" disabled={busy} checked={selected.includes(clip)}
          onChange={event => changeSelection(event.target.checked
            ? clips.filter(item => selected.includes(item) || item === clip)
            : selected.filter(item => item !== clip))} />
        {clip.title} · {setCaption(clip)}
      </label>
      <button type="button" disabled={busy} className={button} onClick={() => {
        if (!window.confirm(t('Delete this clip?'))) return
        setClips(list => list.filter(item => item !== clip))
        changeSelection(selected.filter(item => item !== clip))
        if (clips.length === 1 && !current) onClose()
      }}>{t('Delete')}</button>
    </div>)}
    <div className="flex flex-wrap justify-center gap-2">
      {clips.length > 0 && <button className={button} disabled={busy || !selected.length} onClick={() => prepare(false)}>{t('Create video')}</button>}
      <button className={button} disabled={busy || (!selected.length && !current)} onClick={() => prepare(true)}>{t('Muscle card only')}</button>
    </div>
    {progress !== null && <div role="status" className="mt-4 text-center text-sm">
      {t('Preparing · {0}%', progress)}
      <button className={button + ' ms-2'} onClick={() => job.current?.abort()}>{t('Cancel')}</button>
    </div>}
    {media && <>
      {media.cardOnly
        ? <img className="mx-auto my-3 max-h-[43dvh] rounded-xl" src={media.url} alt={t('Workout muscle map')} />
        : <video className="mx-auto my-3 max-h-[43dvh] rounded-xl" controls playsInline muted autoPlay src={media.url} />}
      <div className="flex justify-center gap-2">
        {!MOBILE && <button disabled={busy} className={button} onClick={() => send(true)}>{t('Save')}</button>}
        <button disabled={busy} className="min-h-11 rounded-xl bg-sky-300 px-5 text-sm font-bold text-slate-950" onClick={() => send(false)}>
          {MOBILE ? t('Save or share') : t('Share')}
        </button>
      </div>
    </>}
    {error && <p role="alert" className="mt-3 text-xs text-amber-300">{error}</p>}
  </dialog>
}
