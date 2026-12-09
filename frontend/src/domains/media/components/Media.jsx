import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { imgSrc, gifSrc, isVideoSrc, isCustomEx, figureOf } from '../../exercises/lib/exercises.js'
import { useStore } from '@store/core/useStore.js'
import { t, exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CustomMedia, { CustomThumb } from './CustomMedia.jsx'
import ExerciseArtFallback from './ExerciseArtFallback.jsx'

// An exercise's picture, wherever one shows. A custom exercise goes to CustomMedia.jsx — its own
// photo, GIF, video or link, from the local media store — and never through imgSrc/gifSrc, which
// name files of the shipped dataset (a stray img/gif on a custom exercise, written by a fork, is
// ignored). The split is by component, not by branch, so each side keeps its own hooks in order.
export default function Media(p) {
  const hasDirectMedia = !!((p.ex?.img && (p.ex.img.startsWith('/') || p.ex.img.startsWith('http') || p.ex.img.startsWith('data:'))) ||
                            (p.ex?.gif && (p.ex.gif.startsWith('/') || p.ex.gif.startsWith('http') || p.ex.gif.startsWith('data:'))))
  return (isCustomEx(p.ex) && !hasDirectMedia) ? <CustomMedia {...p} /> : <BuiltinMedia {...p} />
}

function MediaFullscreenModal({ ex, body, onClose }) {
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [gifKey, setGifKey] = useState(0)
  const videoRef = useRef(null)

  const isVid = isVideoSrc(gifSrc(ex, body))
  const mediaUrl = gifSrc(ex, body)
  const posterUrl = imgSrc(ex, body)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = true
    v.defaultMuted = true
    v.setAttribute('muted', '')
    v.setAttribute('playsinline', '')
    v.setAttribute('webkit-playsinline', 'true')
    v.playbackRate = speed
    const p = v.play?.()
    if (p && typeof p.then === 'function') {
      p.then(() => setPlaying(true)).catch(() => setPlaying(false))
    }
  }, [isVid, mediaUrl])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed
      videoRef.current.defaultPlaybackRate = speed
    }
  }, [speed])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    return () => {
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
    }
  }, [isVid, mediaUrl])

  const togglePlay = e => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    const v = videoRef.current
    if (isVid && v) {
      if (v.paused) {
        v.muted = true
        v.setAttribute('muted', '')
        v.play?.().then(() => setPlaying(true)).catch(() => {})
      } else {
        v.pause()
        setPlaying(false)
      }
    } else {
      setPlaying(p => !p)
    }
  }

  const cycleSpeed = e => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    const speeds = [0.5, 1, 1.5, 2]
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length]
    setSpeed(next)
    const v = videoRef.current
    if (v) {
      v.playbackRate = next
      v.defaultPlaybackRate = next
    }
  }

  const cycleZoom = e => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    const zooms = [1, 1.4, 1.8, 2.2]
    const next = zooms[(zooms.indexOf(zoom) + 1) % zooms.length]
    setZoom(next)
  }

  const replay = e => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    const v = videoRef.current
    if (isVid && v) {
      v.currentTime = 0
      v.muted = true
      v.setAttribute('muted', '')
      v.play?.().then(() => setPlaying(true)).catch(() => {})
    } else {
      setGifKey(k => k + 1)
      setPlaying(true)
    }
  }

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  const modal = (
    <div className="fs-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="fs-modal-content" onClick={e => e.stopPropagation()}>
        <div className="fs-modal-top">
          <button type="button" className="fs-circle-btn fs-close-btn" onClick={onClose} aria-label={t('Close')}>
            <Icon name="xmark" />
          </button>
          <div className="fs-modal-title">{exerciseNameFor(ex, false)}</div>
          <div className="fs-top-spacer" />
        </div>

        <div className="fs-media-container" onClick={togglePlay}>
          {isVid ? (
            <video
              ref={videoRef}
              key={mediaUrl}
              style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s ease' }}
              className="fs-media-element"
              src={mediaUrl}
              poster={posterUrl}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img
              key={gifKey}
              style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s ease' }}
              className="fs-media-element"
              src={playing ? (gifKey ? `${mediaUrl}?k=${gifKey}` : mediaUrl) : posterUrl}
              alt={exerciseNameFor(ex, false)}
            />
          )}
        </div>

        <div className="fs-modal-bottom">
          <button
            type="button"
            className="fs-ctrl-btn"
            onClick={togglePlay}
            title={playing ? t('tap to pause') : t('tap to play')}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <button
            type="button"
            className={`fs-ctrl-btn fs-speed-btn${speed !== 1 ? ' active' : ''}`}
            onClick={cycleSpeed}
            title={t('Speed')}
            aria-label="Speed"
          >
            {speed}x
          </button>
          <button
            type="button"
            className={`fs-ctrl-btn${zoom > 1 ? ' active' : ''}`}
            onClick={cycleZoom}
            title={t('Zoom')}
            aria-label="Zoom"
          >
            <Icon name="magnifier" />
            {zoom > 1 && <span className="fs-badge">{zoom}x</span>}
          </button>
          <button
            type="button"
            className="fs-ctrl-btn"
            onClick={replay}
            title={t('Reset')}
            aria-label="Reset"
          >
            <Icon name="repeat" />
          </button>
          <button
            type="button"
            className="fs-ctrl-btn"
            onClick={e => { e.preventDefault(); e.stopPropagation(); onClose(); }}
            title={t('Close')}
            aria-label="Close"
          >
            <Icon name="minimize" />
          </button>
        </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal
}

function BuiltinMedia({ ex, id, compact, minimizable }) {
  const [playing, setPlaying] = useState(true)
  const [failed, setFailed] = useState(null)
  const [fullscreen, setFullscreen] = useState(false)
  const gifSize = useStore(s => s.S.gifSize)
  const body = useStore(s => figureOf(s.S))
  const update = useStore(s => s.update)
  if (!ex.gif && !ex.img) return null
  if (minimizable && gifSize === 'off') return null
  const mini = minimizable && gifSize === 'mini'
  const toggleSize = e => { e.stopPropagation(); update(s => { s.gifSize = mini ? 'full' : 'mini' }) }
  const showGif = !!ex.gif && playing && failed == null
  const onError = () => setFailed(showGif ? 'gif' : 'all')
  const onTap = () => {
    if (failed) { setFailed(null); setPlaying(true); return }
    setPlaying(p => !p)
  }
  return (
    <>
      <div className={'exmedia' + (compact ? ' compact' : '') + (mini ? ' mini' : '') + (failed === 'all' ? ' broken' : '')} id={id} onClick={onTap}>
        {failed === 'all'
          ? <ExerciseArtFallback exerciseId={ex.id} label={exerciseNameFor(ex)} />
          : showGif && isVideoSrc(gifSrc(ex, body))
            ? <video ref={autoplayMuted} className="catvid" src={gifSrc(ex, body)} poster={imgSrc(ex, body)} autoPlay muted loop playsInline disablePictureInPicture
                aria-label={exerciseNameFor(ex)} onError={onError} />
            : <img decoding="async" draggable={false} src={showGif ? gifSrc(ex, body) : imgSrc(ex, body)} alt={exerciseNameFor(ex)} onError={onError} />}
        {minimizable && (
          <button className="giftoggle" onClick={toggleSize}>
            <Icon name={mini ? 'expand' : 'minimize'} />{mini ? t('Expand') : t('Minimize')}
          </button>
        )}
        {ex.gif && !mini && !failed && (
          <button
            className="exmedia-fs-btn"
            type="button"
            onClick={e => { e.stopPropagation(); setFullscreen(true) }}
            aria-label={t('Fullscreen')}
            title={t('Fullscreen')}
          >
            <Icon name="expand" />
          </button>
        )}
        {ex.gif && !mini && !failed && (
          <span className="gifhint">
            <Icon name={playing ? 'pause' : 'play'} />{playing ? t('tap to pause') : t('tap to play')}
          </span>
        )}
      </div>
      {fullscreen && <MediaFullscreenModal ex={ex} body={body} onClose={() => setFullscreen(false)} />}
    </>
  )
}

// React sets `muted` as a property only, never as the attribute, and Android's WebView (the phone
// app) allows autoplay only for a video that carries the attribute: the loop sat on its first frame
// there while every desktop browser played it. Set it before the first frame and start playback
// ourselves; a refusal leaves the still showing, which a tap can still start.
export function autoplayMuted(el) {
  if (!el) return
  el.muted = true
  el.defaultMuted = true
  el.setAttribute('muted', '')
  const p = el.play?.()
  if (p && typeof p.catch === 'function') p.catch(() => {})
}

// A still that will not load (offline and never cached, a lapsed session on a gated instance, a
// CDN hiccup) gets the same neutral tile as an exercise without media, instead of the browser's
// broken-image glyph in a list of them (#281). The failure is remembered per image, so a list
// that re-renders does not ask again; a new exercise in the same slot tries its own.
export function Thumb(p) {
  const hasDirectMedia = !!((p.ex?.img && (p.ex.img.startsWith('/') || p.ex.img.startsWith('http') || p.ex.img.startsWith('data:'))) ||
                            (p.ex?.gif && (p.ex.gif.startsWith('/') || p.ex.gif.startsWith('http') || p.ex.gif.startsWith('data:'))))
  return (isCustomEx(p.ex) && !hasDirectMedia) ? <CustomThumb {...p} /> : <BuiltinThumb {...p} />
}
function BuiltinThumb({ ex }) {
  const body = useStore(s => figureOf(s.S))
  const src = ex?.img ? imgSrc(ex, body) : null
  const [broken, setBroken] = useState(null)
  if (!src || broken === src) return <div className="thumb thumb-x"><Icon name="dumbbell" /></div>
  return <img className="thumb" loading="lazy" decoding="async" draggable={false} src={src} alt="" onError={() => setBroken(src)} />
}
