import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import VideoEmbed from '../../components/VideoEmbed.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { sessionKind, KIND_LABEL } from '../../lib/sessions.js'
import { BRAND_BLUE } from '../../lib/brand.js'

function Article({ text, dark }) {
  const paragraphs = String(text || '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 180))
  return (
    <article>
      <div className="mb-3 flex items-center gap-2">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-black"
          style={{ backgroundColor: `${BRAND_BLUE}1f`, color: dark ? '#7fb2ff' : BRAND_BLUE }}
        >
          <Icon name="fileText" size={11} />
          <span>درس متنی</span>
        </span>
        <span className={`inline-flex items-center gap-1 text-[9.5px] font-bold ${dark ? 'text-white/50' : 'text-[var(--label-3)]'}`}>
          <Icon name="clock" size={10} />
          <span>≈ {toPersianDigits(minutes)} دقیقه مطالعه</span>
        </span>
      </div>
      <div className="space-y-3">
        {paragraphs.map((paragraph, i) => (
          <p
            key={i}
            className={`m-0 whitespace-pre-line text-[13px] font-medium leading-8 ${dark ? 'text-white/85' : 'text-[var(--label)]'}`}
          >
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  )
}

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

  const hasVideo = !!String(session.videoUrl || '').trim()
  const hasText = !!String(session.textContent || '').trim()
  const kind = sessionKind(session)
  const dark = hasVideo

  return (
    <div
      className={`fixed inset-0 z-[80] flex flex-col ${dark ? 'bg-black' : 'bg-[var(--bg)]'}`}
      role="dialog"
      aria-modal="true"
      aria-label={session.title || 'پخش ویدیو'}
    >
      <div className={`flex items-center gap-2 px-3 pb-2 pt-[max(12px,env(safe-area-inset-top,0px))] ${dark ? '' : 'border-b border-[var(--border)]'}`}>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پخش‌کننده"
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full active:scale-95 ${dark ? 'bg-white/12 text-white' : 'bg-[var(--surface-2)] text-[var(--label)]'}`}
        >
          <Icon name="xmark" size={17} />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className={`m-0 truncate text-[12.5px] font-black ${dark ? 'text-white' : 'text-[var(--label)]'}`}>{session.title || 'پخش ویدیو'}</h2>
          {session.description && (
            <p className={`m-0 mt-0.5 line-clamp-1 text-[10px] font-bold ${dark ? 'text-white/60' : 'text-[var(--label-3)]'}`}>{session.description}</p>
          )}
        </div>
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-black"
          style={{ backgroundColor: `${BRAND_BLUE}26`, color: dark ? '#7fb2ff' : BRAND_BLUE }}
        >
          {KIND_LABEL[kind]}
        </span>
      </div>

      <div
        className={`flex-1 overflow-y-auto px-3 pt-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar]:w-1.5 ${
          dark ? '[&::-webkit-scrollbar-thumb]:bg-white/20' : '[&::-webkit-scrollbar-thumb]:bg-[var(--border)]'
        }`}
      >
        <div className="mx-auto w-full max-w-3xl space-y-3 pb-4">
          {hasVideo && <VideoEmbed url={session.videoUrl} title={session.title} poster={poster} rounded="rounded-xl" />}
          {session.attachmentUrl && (
            <div className={`flex items-center justify-between gap-3 rounded-xl p-3 ${
              dark ? 'bg-white/[.08] ring-1 ring-white/15' : 'border border-[var(--border)] bg-[var(--surface-2)] shadow-xs'
            }`}>
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${dark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-500/10 text-blue-500'}`}>
                  <Icon name="fileText" size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`truncate text-[11.5px] font-black ${dark ? 'text-white' : 'text-[var(--label)]'}`}>
                      {session.attachmentTitle || 'فایل ضمیمه جلسه'}
                    </span>
                    <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${dark ? 'bg-white/15 text-white/80' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                      {session.attachmentType || 'فایل'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-medium ${dark ? 'text-white/60' : 'text-[var(--label-3)]'}`}>
                    فایل تکمیلی و آموزشی این جلسه
                  </span>
                </div>
              </div>
              <a
                href={publicMediaUrl(session.attachmentUrl)}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-500 px-3 py-2 text-[11px] font-black text-white shadow-md active:scale-95"
              >
                <Icon name="download" size={12} />
                <span>دانلود فایل</span>
              </a>
            </div>
          )}
          {hasText && (
            <div className={dark ? 'rounded-xl bg-white/[.06] p-4 ring-1 ring-white/10' : 'rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs'}>
              <Article text={session.textContent} dark={dark} />
            </div>
          )}
          {!hasVideo && !hasText && (
            <div className={`grid place-items-center gap-2 py-20 text-center ${dark ? 'text-white/50' : 'text-[var(--label-3)]'}`}>
              <Icon name="video" size={26} />
              <span className="text-[11px] font-bold">محتوایی برای این جلسه ثبت نشده است.</span>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-2 text-center">
        <p className={`m-0 text-[10px] font-bold ${dark ? 'text-white/45' : 'text-[var(--label-3)]'}`}>برای بستن، دکمه بالا یا کلید Esc را بزن.</p>
      </div>
    </div>
  )
}
