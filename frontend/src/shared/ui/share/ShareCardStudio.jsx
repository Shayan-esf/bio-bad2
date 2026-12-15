import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { MOBILE, shareExportBlob } from '@app/lib/mobile.js'
import { copyText } from '@app/lib/clipboard.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  SHARE_FORMATS,
  SHARE_LAYERS,
  SHARE_THEMES,
  getShareTheme,
  nextThemeId,
  normalizeShareCard,
  shareCardFileName,
  shareCardText,
} from './share-card-model.js'
import { renderShareCardBlob } from './share-card-canvas.js'
import ShareCardPreview from './ShareCardPreview.jsx'
import {
  UGC_NOTE_MAX,
  UGC_STAMPS,
  addUgcEntry,
  compressUgcPhoto,
  entriesFor,
  loadUgcEntries,
  removeUgcEntry,
} from './ugc-store.js'

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const AWARDS_LAYER = { id: 'awards', labelFa: 'مدال‌های افتخار', labelEn: 'Earned medals', icon: 'trophy' }

// What the packer calls each block, in the athlete's words, when a short frame has to shed it.
const SHED_LABELS = {
  awards: ['مدال‌های افتخار', 'Earned medals'],
  basis: ['مبنای محاسبه', 'Data basis'],
  quote: ['جملهٔ مربی', 'Coach line'],
  metrics: ['شاخص‌ها', 'Metrics'],
  ladder: ['نوار مرحله‌ها', 'Stage ladder'],
  progress: ['نوار پیشرفت', 'Progress bar'],
  photo: ['عکس من', 'My photo'],
  chart: ['نمودار روند', 'Trend chart'],
}

const SCROLL = '[scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.45)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-400/40 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400/70'

function entryDate(createdAt, isFa) {
  const date = new Date(createdAt || Date.now())
  if (!isFa) return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'short' })
}

/**
 * The core share studio: one live canvas, a permanently visible control rail, and the four
 * export paths (download, native share, clipboard image, caption text). Every surface that has
 * something worth being proud of opens this same sheet with its own card.
 */
export default function ShareCardStudio({
  isOpen,
  onClose,
  card,
  tabs = null,
  initialTabId = null,
  scope,
  statKey,
  onSaved,
}) {
  const hasTabs = Array.isArray(tabs) && tabs.length > 1
  const [activeTabId, setActiveTabId] = useState(() => initialTabId || tabs?.[0]?.id || null)
  const activeTabCard = useMemo(() => {
    if (!hasTabs) return card
    const found = tabs.find((item) => item.id === activeTabId) || tabs[0]
    return found?.card || card
  }, [hasTabs, tabs, activeTabId, card])
  const base = useMemo(() => normalizeShareCard(activeTabCard), [activeTabCard])
  const baseRef = useRef(base)
  baseRef.current = base
  const isFa = base.isFa
  const [formatId, setFormatId] = useState(base.formatId)
  const [themeId, setThemeId] = useState(base.themeId)
  const [show, setShow] = useState(base.show)
  const [note, setNote] = useState(base.note)
  const [stamp, setStamp] = useState(base.stamp || UGC_STAMPS[0].emoji)
  const [photo, setPhoto] = useState(base.photo)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [shed, setShed] = useState([])
  const [entries, setEntries] = useState(() => loadUgcEntries())
  const fileRef = useRef(null)

  // Only on the open transition: a parent re-render must not wipe what the athlete is composing.
  useEffect(() => {
    if (!isOpen) return
    const nextTabId = hasTabs ? (initialTabId || tabs[0]?.id || null) : null
    setActiveTabId(nextTabId)
    const initialRaw = hasTabs ? ((tabs.find((item) => item.id === nextTabId) || tabs[0])?.card || card) : baseRef.current
    const b = normalizeShareCard(initialRaw)
    setFormatId(b.formatId)
    setThemeId(b.themeId)
    setShow(b.show)
    setNote(b.note)
    setStamp(b.stamp || UGC_STAMPS[0].emoji)
    setPhoto(b.photo)
    setFeedback(null)
  }, [isOpen, hasTabs, initialTabId])

  const handleSelectTab = (tab) => {
    if (!tab || tab.id === activeTabId) return
    setActiveTabId(tab.id)
    const next = normalizeShareCard(tab.card)
    setShow(next.show)
    setFeedback(null)
  }

  useEffect(() => {
    if (!isOpen) return
    const wasHidden = document.body.classList.contains('hide-tabbar')
    document.body.classList.add('hide-tabbar')
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => {
      if (!wasHidden) document.body.classList.remove('hide-tabbar')
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose])

  const handleLayout = useCallback((layout) => {
    const next = layout?.dropped || []
    setShed((cur) => (cur.join('|') === next.join('|') ? cur : next))
  }, [])

  const liveCard = useMemo(() => normalizeShareCard({
    ...base,
    note,
    stamp,
    photo,
    formatId,
    themeId,
    show: { ...show, note: Boolean(note.trim()) && Boolean(show.note), photo: Boolean(photo) && Boolean(show.photo) },
  }), [base, note, stamp, photo, formatId, themeId, show])

  const layerHasContent = {
    achievement: Boolean(base.achievement),
    chart: Boolean(base.chart),
    awards: base.awards.length > 0,
    metrics: base.metrics.length > 0,
    quote: Boolean(base.quote),
    note: Boolean(note.trim()),
    photo: Boolean(photo),
    hashtags: base.hashtags.length > 0,
  }

  const resolvedScope = scope || base.scope
  const resolvedKey = statKey || base.statKey
  const mine = useMemo(() => entriesFor(entries, resolvedScope, resolvedKey), [entries, resolvedScope, resolvedKey])
  const theme = getShareTheme(themeId)

  if (!isOpen) return null

  const say = (text, kind = 'ok') => {
    setFeedback({ text, kind, at: Date.now() })
    setTimeout(() => setFeedback((cur) => (cur?.text === text ? null : cur)), 2800)
  }

  const toggleLayer = (id) => setShow((cur) => ({ ...cur, [id]: !cur[id] }))

  // The first keystroke puts the note on the card; after that the layer chip is a real switch.
  const handleNote = (event) => {
    const value = event.target.value.slice(0, UGC_NOTE_MAX)
    const wasEmpty = !note.trim()
    setNote(value)
    if (wasEmpty && value.trim()) setShow((cur) => ({ ...cur, note: true }))
  }

  const handleRemovePhoto = () => {
    setPhoto(null)
    setShow((cur) => ({ ...cur, photo: false }))
  }

  const handlePickPhoto = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    const dataUrl = await compressUgcPhoto(file)
    setBusy(false)
    if (!dataUrl) {
      say(isFa ? 'این تصویر قابل پردازش نبود' : 'That image could not be processed', 'warn')
      return
    }
    setPhoto(dataUrl)
    setShow((cur) => ({ ...cur, photo: true }))
    say(isFa ? 'عکس به کارت اضافه شد' : 'Photo added to the card')
  }

  const exportBlob = () => renderShareCardBlob(liveCard, { formatId, themeId, width: 1080 })

  const downloadBlob = (blob) => {
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = shareCardFileName(liveCard, formatId)
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
  }

  const handleDownload = async () => {
    if (busy) return
    setBusy(true)
    try {
      const blob = await exportBlob()
      if (!blob) {
        say(isFa ? 'ساخت تصویر در این مرورگر ممکن نشد' : 'This browser could not build the image', 'warn')
        return
      }
      downloadBlob(blob)
      say(isFa ? 'کارت تصویری ذخیره شد' : 'Card image saved')
    } catch {
      say(isFa ? 'ساخت کارت تصویری ممکن نشد' : 'The card image could not be built', 'warn')
    } finally {
      setBusy(false)
    }
  }

  const handleShareImage = async () => {
    if (busy) return
    setBusy(true)
    try {
      const blob = await exportBlob()
      if (!blob) {
        say(isFa ? 'ساخت تصویر در این مرورگر ممکن نشد' : 'This browser could not build the image', 'warn')
        return
      }
      const filename = shareCardFileName(liveCard, formatId)
      if (MOBILE) {
        await shareExportBlob(blob, filename)
        return
      }
      const file = typeof File === 'function' ? new File([blob], filename, { type: 'image/png' }) : null
      if (file && navigator.canShare?.({ files: [file] }) && navigator.share) {
        try {
          await navigator.share({ files: [file], title: liveCard.title, text: shareCardText(liveCard) })
          say(isFa ? 'کارت به اشتراک گذاشته شد' : 'Card shared')
          return
        } catch (error) {
          if (error?.name === 'AbortError') return
        }
      }
      downloadBlob(blob)
      say(isFa ? 'کارت تصویری ذخیره شد' : 'Card image saved')
    } catch (error) {
      if (error?.name === 'AbortError' || /cancel|dismiss/i.test(error?.message ?? '')) return
      say(isFa ? 'اشتراک‌گذاری ممکن نشد' : 'Sharing failed', 'warn')
    } finally {
      setBusy(false)
    }
  }

  const handleCopyImage = async () => {
    if (busy) return
    setBusy(true)
    try {
      const blob = await exportBlob()
      if (!blob) {
        say(isFa ? 'ساخت تصویر در این مرورگر ممکن نشد' : 'This browser could not build the image', 'warn')
        return
      }
      if (navigator.clipboard && window.ClipboardItem) {
        try {
          await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })])
          say(isFa ? 'تصویر کارت در کلیپ‌بورد کپی شد' : 'Card image copied to clipboard')
          return
        } catch { /* clipboard refused: download instead */ }
      }
      downloadBlob(blob)
      say(isFa ? 'کارت تصویری ذخیره شد' : 'Card image saved')
    } catch {
      say(isFa ? 'کپی تصویر ممکن نشد' : 'Copy failed', 'warn')
    } finally {
      setBusy(false)
    }
  }

  const handleCopyText = async () => {
    const ok = await copyText(shareCardText(liveCard))
    say(ok ? (isFa ? 'متن کارت کپی شد' : 'Caption copied') : (isFa ? 'کپی ممکن نشد' : 'Copy failed'), ok ? 'ok' : 'warn')
  }

  const handleSaveEntry = () => {
    if (!note.trim() && !photo) {
      say(isFa ? 'یک یادداشت بنویس یا عکس اضافه کن' : 'Write a note or attach a photo first', 'warn')
      return
    }
    const entry = {
      id: newId(),
      scope: resolvedScope,
      statKey: resolvedKey,
      kind: base.kind,
      tierId: base.achievement?.tierId || null,
      stageLabel: base.achievement?.stageLabel || '',
      epithet: base.achievement?.epithet || '',
      stageIndex: base.achievement?.stageIndex ?? 0,
      valueText: base.hero.value,
      unit: base.hero.unit,
      formatId,
      themeId,
      note: note.trim().slice(0, UGC_NOTE_MAX),
      stamp,
      photo,
      createdAt: Date.now(),
    }
    const result = addUgcEntry(entry)
    if (!result.ok) {
      say(isFa ? 'حافظه دستگاه پر است؛ ثبت نشد' : 'Device storage is full; not saved', 'warn')
      return
    }
    setEntries(result.entries)
    onSaved?.(entry)
    if (result.photoDropped) {
      setPhoto(null)
      say(isFa ? 'ثبت شد، ولی حافظه برای عکس‌ها جا نداشت' : 'Saved, but storage had no room for photos', 'warn')
      return
    }
    say(isFa ? 'دستاورد در گاه‌شمار ثبت شد' : 'Achievement saved to your timeline')
  }

  const handleDelete = (id) => {
    const result = removeUgcEntry(id)
    setEntries(result.entries)
    say(isFa ? 'ثبت حذف شد' : 'Entry removed')
  }

  const handleReset = () => {
    setFormatId(base.formatId)
    setThemeId(base.themeId)
    setShow(base.show)
    setNote(base.note)
    setStamp(base.stamp || UGC_STAMPS[0].emoji)
    setPhoto(base.photo)
    say(isFa ? 'کارت به حالت اول برگشت' : 'Card reset')
  }

  const num = (n) => (isFa ? toPersianDigits(n) : String(n))

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-md sm:items-center sm:p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-studio-title"
        dir={isFa ? 'rtl' : 'ltr'}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 30, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[30px] border-t border-slate-200/80 bg-white text-start shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:rounded-[30px] sm:border"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md"
                style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})` }}
              >
                <Icon name="share" size={16} />
              </span>
              <div className="min-w-0">
                <h3 id="share-studio-title" className="m-0 truncate text-[15px] font-black text-slate-900 dark:text-white">
                  {hasTabs
                    ? (isFa ? 'چی می‌خوای به اشتراک بذاری؟' : 'What do you want to show?')
                    : (isFa ? 'استودیوی کارت اشتراک' : 'Share card studio')}
                </h3>
                <p className="m-0 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {isFa ? 'همان چیزی که می‌بینی، دانلود می‌شود' : 'What you see is what downloads'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
              aria-label={isFa ? 'بستن' : 'Close'}
            >
              <Icon name="xmark" size={15} />
            </button>
          </div>

          {hasTabs && (
            <div className="shrink-0 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800 sm:px-6">
              <div
                role="tablist"
                aria-label={isFa ? 'انتخاب نوع کارت اشتراک' : 'Share card type'}
                className="mx-auto grid max-w-md grid-cols-2 gap-1 rounded-full border border-slate-200/80 bg-slate-100/90 p-1 dark:border-white/10 dark:bg-slate-800/80"
              >
                {tabs.map((tab) => {
                  const active = tab.id === activeTabId
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectTab(tab)}
                      className={`cursor-pointer rounded-full px-3 py-2 text-[12px] font-extrabold transition-all ${
                        active
                          ? 'text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                      style={active ? { background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})` } : undefined}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Body: preview + control rail */}
          <div className={`grid flex-1 gap-4 overflow-y-auto p-4 sm:p-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] ${SCROLL}`}>
            {/* Live preview */}
            <div className="mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:sticky lg:top-0 lg:max-w-none lg:self-start">
              <ShareCardPreview
                card={liveCard}
                formatId={formatId}
                themeId={themeId}
                width={540}
                onLayout={handleLayout}
              />
              <div className="mt-2 flex items-center justify-between text-[10.5px] font-bold text-slate-400 dark:text-slate-500">
                <span>{isFa ? `${num(liveCard.hero.value)} ${liveCard.hero.unit}` : `${liveCard.hero.value} ${liveCard.hero.unit}`}</span>
                <span>{SHARE_FORMATS.find((f) => f.id === formatId)?.[isFa ? 'hintFa' : 'hintEn']}</span>
              </div>
            </div>

            {/* Control rail */}
            <div className="flex min-w-0 flex-col gap-4">
              {/* Format */}
              <section>
                <h4 className="mb-2 text-[11px] font-black uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {isFa ? 'قالب انتشار' : 'Format'}
                </h4>
                <div className="grid grid-cols-3 gap-1.5">
                  {SHARE_FORMATS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormatId(f.id)}
                      aria-pressed={formatId === f.id}
                      className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border px-2 py-2.5 text-[11px] font-bold transition-all ${
                        formatId === f.id
                          ? 'border-transparent text-white shadow-md'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                      style={formatId === f.id ? { background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})` } : undefined}
                    >
                      <Icon name={f.icon} size={15} />
                      <span>{isFa ? f.labelFa : f.labelEn}</span>
                      <span className={`text-[9px] font-semibold ${formatId === f.id ? 'text-white/80' : 'text-slate-400'}`}>
                        {isFa ? f.hintFa : f.hintEn}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Theme */}
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-[11px] font-black uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    {isFa ? 'حال‌وهوای رنگ' : 'Mood'}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setThemeId(nextThemeId(themeId))}
                    className="flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <Icon name="shuffle" size={11} />
                    {isFa ? 'بعدی' : 'Next'}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {SHARE_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      aria-pressed={themeId === t.id}
                      title={isFa ? t.nameFa : t.nameEn}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-2 py-1.5 text-[10px] font-bold transition-all ${
                        themeId === t.id
                          ? 'border-slate-900/20 bg-white shadow-sm dark:border-white/30 dark:bg-slate-800'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-800/40 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-black/10"
                        style={{ background: `linear-gradient(135deg, ${t.accent}, ${t.accent2})` }}
                      />
                      <span className="truncate text-slate-700 dark:text-slate-200">{isFa ? t.nameFa : t.nameEn}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Layers */}
              <section>
                <h4 className="mb-2 text-[11px] font-black uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {isFa ? 'لایه‌های کارت' : 'Card layers'}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(layerHasContent.awards ? [...SHARE_LAYERS, AWARDS_LAYER] : SHARE_LAYERS).map((layer) => {
                    const available = layerHasContent[layer.id]
                    const on = available && Boolean(show[layer.id])
                    const label = layer.id === 'chart' && base.chart?.calendar
                      ? (isFa ? 'تقویم پیوستگی' : 'Consistency calendar')
                      : (isFa ? layer.labelFa : layer.labelEn)
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => toggleLayer(layer.id)}
                        disabled={!available}
                        aria-pressed={on}
                        title={available ? undefined : (isFa ? 'این کارت داده‌ای برای این لایه ندارد' : 'This card has no data for that layer')}
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10.5px] font-bold transition-all ${
                          on
                            ? 'cursor-pointer border-transparent text-white shadow-sm'
                            : available
                              ? 'cursor-pointer border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:bg-slate-800'
                              : 'cursor-not-allowed border-dashed border-slate-200 bg-transparent text-slate-300 dark:border-white/10 dark:text-slate-600'
                        }`}
                        style={on ? { background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent3})` } : undefined}
                      >
                        <Icon name={layer.icon} size={12} />
                        <span>{label}</span>
                      </button>
                    )
                  })}
                </div>
                {shed.length > 0 && (
                  <p className="m-0 mt-2 flex items-start gap-1.5 rounded-xl bg-amber-500/10 px-2.5 py-2 text-[10.5px] font-bold leading-relaxed text-amber-700 dark:text-amber-300">
                    <Icon name="info" size={12} />
                    <span>
                      {isFa
                        ? `در این قاب جا نشد: ${shed.map((t) => SHED_LABELS[t]?.[0] || t).join('، ')}.${formatId === 'story' ? '' : ' قاب بلندتر همه را برمی‌گرداند.'}`
                        : `No room in this frame for: ${shed.map((t) => SHED_LABELS[t]?.[1] || t).join(', ')}.${formatId === 'story' ? '' : ' A taller frame brings them back.'}`}
                    </span>
                  </p>
                )}
              </section>
              <section className="rounded-2xl border border-slate-200/70 bg-slate-50 p-3 dark:border-white/10 dark:bg-slate-800/40">
                <div className="relative">
                  <textarea
                    value={note}
                    onChange={handleNote}
                    rows={3}
                    placeholder={isFa ? 'این دستاورد را با جملهٔ خودت جاودانه کن…' : 'Make this achievement yours in one line…'}
                    className="w-full resize-none rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-[12px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-white/25"
                  />
                  <span className="absolute bottom-2 left-2.5 text-[9.5px] font-bold text-slate-400">
                    {num(note.length)}/{num(UGC_NOTE_MAX)}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  {UGC_STAMPS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStamp(s.emoji)}
                      aria-pressed={stamp === s.emoji}
                      title={isFa ? s.labelFa : s.labelEn}
                      className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[15px] transition-all ${
                        stamp === s.emoji
                          ? 'scale-105 bg-white shadow-sm ring-2 ring-slate-900/10 dark:bg-slate-900 dark:ring-white/25'
                          : 'bg-white/60 hover:bg-white dark:bg-slate-900/40 dark:hover:bg-slate-900/70'
                      }`}
                    >
                      <span aria-hidden="true">{s.emoji}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="ms-auto flex h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200/80 bg-white px-2.5 text-[10.5px] font-bold text-slate-600 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300"
                  >
                    <Icon name="camera" size={13} />
                    <span>{photo ? (isFa ? 'تعویض عکس' : 'Change photo') : (isFa ? 'افزودن عکس' : 'Add photo')}</span>
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handlePickPhoto} className="hidden" />
                </div>
                {photo && (
                  <div className="relative mt-2 overflow-hidden rounded-xl border border-slate-200/70 dark:border-white/10">
                    <img src={photo} alt={isFa ? 'عکس پیوست کارت' : 'Attached card photo'} className="h-24 w-full object-cover" />
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      aria-label={isFa ? 'حذف عکس' : 'Remove photo'}
                      className="absolute left-1.5 top-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white"
                    >
                      <Icon name="xmark" size={12} />
                    </button>
                  </div>
                )}
              </section>

              {/* Actions */}
              <section className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={busy}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 text-[13px] font-black text-white shadow-md transition-all active:scale-[0.99] disabled:opacity-60"
                  style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})` }}
                >
                  <Icon name={busy ? 'hourglass' : 'download'} size={16} />
                  <span>{isFa ? 'ذخیرهٔ تصویر کارت' : 'Save card image'}</span>
                </button>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={handleShareImage}
                    aria-label={isFa ? 'اشتراک‌گذاری تصویر' : 'Share image'}
                    disabled={busy}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-bold text-slate-700 transition-all active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
                  >
                    <Icon name="share" size={13} />
                    <span>{isFa ? 'ارسال' : 'Share'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyImage}
                    disabled={busy}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-bold text-slate-700 transition-all active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
                  >
                    <Icon name="image" size={13} />
                    <span>{isFa ? 'کپی تصویر' : 'Copy image'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-bold text-slate-700 transition-all active:scale-[0.98] dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
                  >
                    <Icon name="copy" size={13} />
                    <span>{isFa ? 'کپی متن' : 'Copy text'}</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={handleSaveEntry}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-[11px] font-bold text-white transition-all active:scale-[0.98] dark:bg-white dark:text-slate-900"
                  >
                    <Icon name="bookmark" size={13} />
                    <span>{isFa ? 'ثبت در گاه‌شمار' : 'Save to timeline'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-bold text-slate-600 transition-all active:scale-[0.98] dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300"
                  >
                    <Icon name="reset" size={13} />
                    <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
                  </button>
                </div>
              </section>

              <AnimatePresence>
                {feedback && (
                  <motion.div
                    key={feedback.at}
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4 }}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold ${
                      feedback.kind === 'warn'
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    <Icon name={feedback.kind === 'warn' ? 'info' : 'checkCircle'} size={13} />
                    <span>{feedback.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Timeline */}
              {mine.length > 0 && (
                <section className="border-t border-slate-200/70 pt-3 dark:border-white/10">
                  <div className="mb-2 text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    {isFa ? `گاه‌شمار این کارنامه · ${num(mine.length)} ثبت` : `This report's timeline · ${mine.length} entries`}
                  </div>
                  <div className="flex flex-col gap-2">
                    {mine.slice(0, 4).map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-start gap-2 rounded-xl border border-slate-200/60 bg-white p-2.5 dark:border-white/5 dark:bg-slate-900/50"
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
                          style={{ background: `linear-gradient(140deg, ${getShareTheme(entry.themeId).accent}, ${getShareTheme(entry.themeId).accent2})` }}
                          aria-hidden="true"
                        >
                          <Icon name="bookmark" size={12} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-black text-slate-800 dark:text-slate-100">
                            <span className="truncate">{entry.stageLabel || entry.valueText}</span>
                            <span className="whitespace-nowrap font-semibold text-slate-400">· {entryDate(entry.createdAt, isFa)}</span>
                            {entry.stamp && <span aria-hidden="true">{entry.stamp}</span>}
                          </div>
                          {entry.note && (
                            <p className="m-0 mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{entry.note}</p>
                          )}
                        </div>
                        {entry.photo && (
                          <img src={entry.photo} alt="" className="h-9 w-9 shrink-0 rounded-lg border border-slate-200/60 object-cover dark:border-white/10" />
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          aria-label={isFa ? 'حذف این ثبت' : 'Remove this entry'}
                          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          <Icon name="trash" size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
