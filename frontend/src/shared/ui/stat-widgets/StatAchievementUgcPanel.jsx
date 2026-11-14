import React, { useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { copyText } from '@app/lib/clipboard.js'
import Icon from '@shared/ui/Icon.jsx'
import { tierUi, getTier } from './widget-tiers.js'
import {
  UGC_NOTE_MAX,
  UGC_STAMPS,
  addUgcEntry,
  compressUgcPhoto,
  entriesFor,
  loadUgcEntries,
  removeUgcEntry,
} from '../share/ugc-store.js'
import { achievementShareCard, achievementShareText, renderAchievementCardBlob } from './achievement-share-card.js'
import ShareCardStudio from '../share/ShareCardStudio.jsx'
import { useShareCard } from '../share/useShareCard.js'

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

function entryDate(createdAt, isFa) {
  const date = new Date(createdAt || Date.now())
  if (!isFa) return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const p = getPersianDate(date)
  return `${toPersianDigits(p.day)} ${p.monthName}`
}

export default function StatAchievementUgcPanel({
  scope = 'activity',
  achievement,
  metricLabel = '',
  valueText = '',
  unitText = '',
  isFa = true,
}) {
  const [entries, setEntries] = useState(() => loadUgcEntries())
  const [note, setNote] = useState('')
  const [stamp, setStamp] = useState(UGC_STAMPS[0].id)
  const [photo, setPhoto] = useState(null)
  const [cardDark, setCardDark] = useState(true)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const fileRef = useRef(null)
  const studio = useShareCard()

  const mine = useMemo(() => entriesFor(entries, scope, achievement?.statKey), [entries, scope, achievement?.statKey])
  const ui = tierUi(achievement?.tierId)

  if (!achievement) return null

  const say = (text, kind = 'ok') => {
    setFeedback({ text, kind, at: Date.now() })
    setTimeout(() => setFeedback((current) => (current?.text === text ? null : current)), 2600)
  }

  const stampEmoji = UGC_STAMPS.find((s) => s.id === stamp)?.emoji || ''
  const pDate = getPersianDate(new Date())
  const dateText = isFa
    ? `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
    : new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

  const card = {
    isFa,
    scope,
    statKey: achievement.statKey,
    metricLabel,
    valueText: valueText || achievement.valueText,
    unit: unitText || achievement.unit,
    stageLabel: achievement.stageLabel,
    epithet: achievement.epithet,
    stageIndex: achievement.stageIndex,
    stageCount: achievement.stageCount,
    stages: achievement.stages.map((stage) => ({
      name: stage.name,
      reached: stage.reached,
      current: stage.current,
      color: stage.tier.primary,
    })),
    percent: achievement.percent,
    nextHint: achievement.nextHint,
    basis: achievement.basis,
    note: note.trim(),
    stamp: stampEmoji,
    dateText,
    photo,
    tier: achievement.tier,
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
    say(isFa ? 'تصویر به کارت اضافه شد' : 'Photo added to the card')
  }

  const handleSave = () => {
    if (!note.trim() && !photo) {
      say(isFa ? 'یک یادداشت بنویس یا عکس اضافه کن' : 'Write a note or attach a photo first', 'warn')
      return
    }
    const entry = {
      id: newId(),
      scope,
      statKey: achievement.statKey,
      tierId: achievement.tierId,
      stageId: achievement.stage.id,
      stageLabel: achievement.stageLabel,
      epithet: achievement.epithet,
      stageIndex: achievement.stageIndex,
      valueText: card.valueText,
      unit: card.unit,
      note: note.trim().slice(0, UGC_NOTE_MAX),
      stamp: stampEmoji,
      photo,
      createdAt: Date.now(),
    }
    const result = addUgcEntry(entry)
    if (!result.ok) {
      say(isFa ? 'حافظه دستگاه پر است؛ ثبت نشد' : 'Device storage is full; not saved', 'warn')
      return
    }
    setEntries(result.entries)
    if (result.photoDropped) {
      setPhoto(null)
      say(isFa ? 'ثبت شد، ولی حافظه برای عکس‌ها جا نداشت' : 'Saved, but storage had no room for photos', 'warn')
      return
    }
    say(isFa ? 'دستاورد ثبت شد' : 'Achievement saved')
  }

  const handleCopyText = async () => {
    const ok = await copyText(achievementShareText(card))
    say(ok ? (isFa ? 'متن دستاورد کپی شد' : 'Achievement text copied') : (isFa ? 'کپی ممکن نشد' : 'Copy failed'), ok ? 'ok' : 'warn')
  }

  const handleShareImage = async () => {
    if (busy) return
    setBusy(true)
    try {
      const blob = await renderAchievementCardBlob(card, { isDark: cardDark })
      if (!blob) {
        say(isFa ? 'ساخت تصویر در این مرورگر ممکن نشد' : 'This browser could not build the image', 'warn')
        return
      }
      const file = new File([blob], `biopad-${achievement.statKey}-${achievement.tierId}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        try {
          await navigator.share({ files: [file], title: isFa ? 'کارت دستاورد بیوپاد' : 'BioPad achievement card', text: achievementShareText(card) })
          say(isFa ? 'کارت به اشتراک گذاشته شد' : 'Card shared')
          return
        } catch { /* dismissed: fall through to the download */ }
      }
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = file.name
      anchor.click()
      URL.revokeObjectURL(url)
      say(isFa ? 'کارت تصویری ذخیره شد' : 'Card image saved')
    } catch {
      say(isFa ? 'ساخت کارت تصویری ممکن نشد' : 'The card image could not be built', 'warn')
    } finally {
      setBusy(false)
    }
  }

  const handleShareText = async () => {
    const text = achievementShareText(card)
    if (navigator.share) {
      try {
        await navigator.share({ title: isFa ? 'دستاورد تمرینی بیوپاد' : 'BioPad training achievement', text })
        return
      } catch { /* dismissed or refused: copy instead */ }
    }
    handleCopyText()
  }

  const handleDelete = (id) => {
    const result = removeUgcEntry(id)
    setEntries(result.entries)
    say(isFa ? 'ثبت حذف شد' : 'Entry removed')
  }

  return (
    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-white/5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${ui.badge}`}>
            <Icon name="note" size={15} />
          </span>
          <div className="min-w-0">
            <h4 className="text-[12.5px] font-black text-slate-900 dark:text-white m-0 truncate">
              {isFa ? 'ثبت دستاورد من' : 'Log my achievement'}
            </h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 m-0 truncate">
              {isFa
                ? `${toPersianDigits(mine.length)} ثبت برای این شاخص · روی همین دستگاه`
                : `${mine.length} entries for this metric · on this device`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-white/5 shrink-0">
          {[{ id: true, icon: 'moon', label: isFa ? 'تیره' : 'Dark' }, { id: false, icon: 'sun', label: isFa ? 'روشن' : 'Light' }].map((option) => (
            <button
              key={String(option.id)}
              type="button"
              onClick={() => setCardDark(option.id)}
              aria-pressed={cardDark === option.id}
              title={isFa ? `کارت ${option.label}` : `${option.label} card`}
              className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                cardDark === option.id ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
              }`}
            >
              <Icon name={option.icon} size={12} />
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value.slice(0, UGC_NOTE_MAX))}
          rows={3}
          placeholder={isFa ? 'این مرحله را با جمله خودت ثبت کن…' : 'Capture this stage in your own words…'}
          className="w-full resize-none rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/70 dark:border-white/10 px-3 py-2.5 text-[12px] leading-relaxed text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 dark:focus:border-white/25"
        />
        <span className="absolute bottom-2 left-2.5 text-[9.5px] font-bold text-slate-400 whitespace-nowrap">
          {isFa ? `${toPersianDigits(note.length)}/${toPersianDigits(UGC_NOTE_MAX)}` : `${note.length}/${UGC_NOTE_MAX}`}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        {UGC_STAMPS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setStamp(option.id)}
            aria-pressed={stamp === option.id}
            title={isFa ? option.labelFa : option.labelEn}
            className={`w-9 h-9 rounded-xl text-[15px] flex items-center justify-center cursor-pointer transition-all shrink-0 ${
              stamp === option.id
                ? 'bg-white dark:bg-slate-900 shadow-xs scale-105 ring-2 ring-slate-900/10 dark:ring-white/25'
                : 'bg-white/60 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-900/70'
            }`}
          >
            <span aria-hidden="true">{option.emoji}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="ms-auto h-9 px-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/70 dark:border-white/10 text-[10.5px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Icon name="camera" size={13} />
          <span>{photo ? (isFa ? 'تعویض عکس' : 'Change photo') : (isFa ? 'افزودن عکس' : 'Add photo')}</span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={handlePickPhoto} className="hidden" />
      </div>

      {photo && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative rounded-xl overflow-hidden border border-slate-200/70 dark:border-white/10"
        >
          <img src={photo} alt={isFa ? 'تصویر پیوست دستاورد' : 'Attached achievement photo'} className="w-full h-28 object-cover" />
          <button
            type="button"
            onClick={() => setPhoto(null)}
            aria-label={isFa ? 'حذف عکس' : 'Remove photo'}
            className="absolute top-1.5 left-1.5 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
          >
            <Icon name="xmark" size={12} />
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={handleSave}
          className={`py-2.5 rounded-xl text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer shadow-xs active:scale-[0.98] transition-all ${ui.btn}`}
        >
          <Icon name="check" size={13} />
          <span>{isFa ? 'ثبت' : 'Save'}</span>
        </button>
        <button
          type="button"
          onClick={handleShareImage}
          disabled={busy}
          className="py-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/70 dark:border-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 active:scale-[0.98] transition-all"
        >
          <Icon name={busy ? 'hourglass' : 'image'} size={13} />
          <span>{isFa ? 'کارت' : 'Card'}</span>
        </button>
        <button
          type="button"
          onClick={handleCopyText}
          className="py-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/70 dark:border-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] transition-all"
        >
          <Icon name="copy" size={13} />
          <span>{isFa ? 'متن' : 'Text'}</span>
        </button>
        <button
          type="button"
          onClick={handleShareText}
          className="py-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/70 dark:border-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] transition-all"
        >
          <Icon name="share" size={13} />
          <span>{isFa ? 'ارسال' : 'Share'}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => studio.open(achievementShareCard(card, { isDark: cardDark }))}
        className="w-full py-2.5 rounded-xl text-white text-[11.5px] font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.98] transition-all"
        style={{ background: `linear-gradient(120deg, ${achievement.tier.primary}, ${achievement.tier.secondary})` }}
      >
        <Icon name="sparkles" size={14} />
        <span>{isFa ? 'استودیوی کارت اینستاگرام' : 'Instagram card studio'}</span>
      </button>

      <AnimatePresence>
        {feedback && (
          <motion.div
            key={feedback.at}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            className={`px-3 py-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 ${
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

      {mine.length > 0 && (
        <div className="pt-2.5 border-t border-slate-200/60 dark:border-white/5 space-y-2">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
            {isFa ? 'گاه‌شمار دستاوردهای این شاخص' : 'Achievement timeline for this metric'}
          </div>
          {mine.slice(0, 4).map((entry) => {
            const tier = getTier(entry.tierId)
            return (
              <div
                key={entry.id}
                className="flex items-start gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200/50 dark:border-white/5"
              >
                <span
                  className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-white"
                  style={{ background: `linear-gradient(140deg, ${tier.primaryLight}, ${tier.primary})` }}
                  aria-hidden="true"
                >
                  <Icon name={tier.icon} size={12} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-black text-slate-800 dark:text-slate-100">
                    <span className="truncate">{entry.stageLabel}</span>
                    <span className="text-slate-400 font-semibold whitespace-nowrap">· {entryDate(entry.createdAt, isFa)}</span>
                    {entry.stamp && <span aria-hidden="true">{entry.stamp}</span>}
                  </div>
                  {entry.note && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 m-0 mt-0.5 line-clamp-2 leading-relaxed">{entry.note}</p>
                  )}
                </div>
                {entry.photo && (
                  <img src={entry.photo} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200/60 dark:border-white/10" />
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  aria-label={isFa ? 'حذف این ثبت' : 'Remove this entry'}
                  className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Icon name="trash" size={12} />
                </button>
              </div>
            )
          })}
        </div>
      )}

      <ShareCardStudio
        {...studio.studioProps}
        scope={scope}
        statKey={achievement.statKey}
        onSaved={() => setEntries(loadUgcEntries())}
      />
    </div>
  )
}