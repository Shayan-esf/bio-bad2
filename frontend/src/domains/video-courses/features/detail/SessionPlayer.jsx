import { useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import VideoEmbed from '../../components/VideoEmbed.jsx'

export default function SessionPlayer({ session, poster, onClose }) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = event => { if (event.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  if (!session) return null

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-black" role="dialog" aria-modal="true" aria-label={session.title || 'پخش ویدیو'}>
      <div className="flex items-center gap-2 px-3 pb-2 pt-[max(12px,env(safe-area-inset-top,0px))]">
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پخش‌کننده"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/12 text-white active:scale-95"
        >
          <Icon name="xmark" size={17} />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="m-0 truncate text-[12.5px] font-black text-white">{session.title || 'پخش ویدیو'}</h2>
          {session.description && <p className="m-0 mt-0.5 line-clamp-1 text-[10px] font-bold text-white/60">{session.description}</p>}
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-2">
        <div className="w-full max-w-3xl">
          <VideoEmbed url={session.videoUrl} title={session.title} poster={poster} rounded="rounded-xl" />
        </div>
      </div>

      <div className="px-4 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-3 text-center">
        <p className="m-0 text-[10px] font-bold text-white/45">برای بستن، دکمه بالا یا کلید Esc را بزن.</p>
      </div>
    </div>
  )
}
