import { useState, useMemo, useRef, useEffect } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { parseTextToRoutine } from '@domains/workout/index.js'
import { activeProfile, profileEquipment } from '@domains/exercises/lib/equipment.js'
import { parseTextWithBackend, pickedExercise, storedRoutine } from '../../lib/remote-plan-parse.js'
import { exercisePicker } from '@app/sheets.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { uid } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  MAX_SESSIONS_PER_WEEK, MIN_SESSIONS_PER_WEEK, clampSessionCount, daysLabel, trainingDays,
} from '../../lib/week-schedule.js'
import TextRoutinePreview from './TextRoutinePreview.jsx'
import {
  SAMPLES,
  SAMPLE_TEXT,
  TextToRoutineSyntaxGuide,
  TextToRoutineSamplesRow,
} from './TextToRoutineGuideAndSamples.jsx'

export { SAMPLES, SAMPLE_TEXT }

// Why the catalogue did not read the note. The routine on screen came from the table on this
// device either way, and a person reviewing it should know which of the two answers they are
// looking at — and that a name it guessed is not the same kind of answer as a catalogue id.
const NO_BACKEND = {
  'not-paired': 'این گوشی به سروری وصل نیست',
  timeout: 'سرور در زمان لازم پاسخ نداد',
  'bad-response': 'سرور پاسخ قابل‌فهمی نداد',
  server: 'سرور خطا داد',
  locked: 'سهم تحلیل سرور تمام شده بود',
  'signed-out': 'نشست شما باز نبود',
  forbidden: 'سرور این کار را برای شما مجاز ندید',
  'too-large': 'متن برای سرور خیلی بلند بود',
  offline: 'اتصال به سرور برقرار نشد',
  empty: 'سرور حرکتی از این متن پیدا نکرد',
}

export default function TextToRoutineTab({ onClose, onSwitchToJson }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [text, setText] = useState('')
  const [parsedData, setParsedData] = useState(null)
  const [active, setActive] = useState(0)
  const [parsing, setParsing] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [showGuide, setShowGuide] = useState(false)
  // Full-screen composer for long multi-day plans, opened explicitly via the expand button.
  const [wide, setWide] = useState(false)
  // How many sessions of this note go on the week calendar. It starts at the number of sessions the
  // note has, which is the week the person wrote; changing it reshapes the week instead.
  const [sessionsPerWeek, setSessionsPerWeek] = useState(MIN_SESSIONS_PER_WEEK)
  // Guards against stale async parse responses when the modal closes, cancels, or re-parses.
  const parseReqIdRef = useRef(0)

  useEffect(() => () => { parseReqIdRef.current += 1 }, [])

  const { lineCount, looksLikeJson, estimatedDays } = useMemo(() => {
    const trimmed = text.trim()
    const lines = trimmed ? trimmed.split(/\r?\n/).map(l => l.trim()).filter(Boolean) : []
    const json = /^\s*\{[\s\S]*"routines"/.test(text) || /^\s*\{\s*"opengym_plan"/.test(text)
    // Note: JS `\b` does not treat Persian letters as word chars, so match whitespace/punctuation bounds.
    const headingRe = /^(?:[\s•●▪▫▸▹►➤➜➔✓✔✅🔥💪🏋️‍♂️🏋️‍♀️🏋️⚡⭐🔹🔸📌🎯📋🗓️📅👉👈\-–—]*)(?:روز|جلسه|شنبه|یک\s*شنبه|دوشنبه|سه\s*شنبه|چهار\s*شنبه|پنج\s*شنبه|جمعه|day|session)(?:$|[\s:.\-–—])/i
    const days = lines.filter(l => headingRe.test(l)).length
    return { lineCount: lines.length, looksLikeJson: json, estimatedDays: days }
  }, [text])

  const handleSelectSample = (sample) => {
    setText(sample.text)
    setErrorMsg('')
    toast(`نمونه «${sample.title}» درج شد`)
  }

  const handlePasteClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText()
      if (clip?.trim()) {
        setText(clip)
        setErrorMsg('')
        toast('متن از کلیپ‌بورد جای‌گذاری شد')
      } else {
        toast('کلیپ‌بورد خالی است')
      }
    } catch {
      toast('امکان دسترسی به کلیپ‌بورد فراهم نشد')
    }
  }

  const handleCancelParse = () => {
    parseReqIdRef.current += 1
    setParsing(false)
  }

  const handleParse = async () => {
    setErrorMsg('')
    if (!text.trim()) {
      setErrorMsg('لطفاً ابتدا متن تمرین خود را وارد کنید.')
      return
    }

    const reqId = ++parseReqIdRef.current
    setParsing(true)
    // The person's own exercises travel with the note, so the server can answer «فلان حرکت من»
    // instead of missing it, and the kit they ticked only ever tilts the choice of a lift.
    const remote = await parseTextWithBackend(text, {
      customs: S.customEx || [],
      equipment: profileEquipment(activeProfile(S)),
    })

    // Ignore response if cancelled, unmounted, or superseded by a newer request.
    if (reqId !== parseReqIdRef.current) return
    setParsing(false)

    if (remote.ok) {
      setActive(0)
      setSessionsPerWeek(clampSessionCount(remote.routines.length))
      setWide(false)
      setParsedData(remote)
      return
    }

    /* The catalogue on the server could not read this note, so the table on this device tries.
       It knows a few hundred names rather than 5,632, and of the lines it used to answer it got
       most wrong, so every row it produces is marked for a look: a name here is a suggestion, not
       a catalogue id. */
    let local
    try {
      local = parseTextToRoutine(text)
    } catch (err) {
      setErrorMsg(err.message || 'خطا در تحلیل متن')
      return
    }
    // A heading with no lift under it is an empty session: not something to store.
    const routines = local.routines.filter(r => r.ex.length)
    if (!routines.length) {
      setErrorMsg('هیچ حرکتی از متن شما شناسایی نشد. لطفاً نام حرکات را دقیق‌تر وارد کنید (مثال: پرس سینه، اسکوات، زیربغل).')
      return
    }
    setActive(0)
    setSessionsPerWeek(clampSessionCount(routines.length))
    setWide(false)
    setParsedData({
      source: 'local',
      status: remote.status,
      // The note's own days, with the lifts the table found under each. Every row it produced is
      // marked for a look: this table recognizes names, it does not open the catalogue.
      routines,
      unmatchedLines: local.unmatchedLines,
      unmatched: local.unmatched,
      stats: local.stats,
      warnings: [],
    })
  }

  const handleUpdateRoutine = next => setParsedData(prev => {
    const routines = prev.routines.slice()
    routines[active] = next
    return { ...prev, routines }
  })

  /* A line the catalogue could not name is a lift the person wrote down anyway. The picker the rest
     of the app already uses opens seeded on the closest name the server found, and what is chosen
     keeps the numbers that were read off the line — then the line is gone from the box below,
     because the plan now holds the lift it was asking for. */
  const handlePickForLine = (read, chosen) => {
    const add = pick => setParsedData(prev => {
      const routines = prev.routines.slice()
      const targetIdx = (typeof read?.sessionIndex === 'number' && routines[read.sessionIndex]) ? read.sessionIndex : active
      routines[targetIdx] = { ...routines[targetIdx], ex: [...(routines[targetIdx].ex || []), pickedExercise(pick, read)] }
      const left = prev.unmatched.filter(u => u !== read)
      return { ...prev, routines, unmatched: left, unmatchedLines: left.map(u => u.line) }
    })
    // A suggestion chip already names the lift: no second chooser for a choice just made.
    if (chosen) {
      add({ id: chosen.id, nameFa: chosen.name || chosen.nameFa, n: chosen.n || chosen.nameEn })
      return
    }
    const picker = exercisePicker(pick => {
      add(pick)
      picker.close()
    }, { title: 'انتخاب حرکت برای این خط', like: read.alternatives?.[0]?.id })
  }

  const handleDismissUnmatched = (read) => {
    setParsedData(prev => {
      if (!prev) return prev
      const left = prev.unmatched.filter(u => u !== read)
      return { ...prev, unmatched: left, unmatchedLines: left.map(u => u.line) }
    })
  }

  const handleConfirmAll = () => {
    setParsedData(prev => {
      if (!prev) return prev
      return {
        ...prev,
        routines: prev.routines.map(r => ({
          ...r,
          ex: (r.ex || []).map(e => e.confidence === 'low' ? { ...e, confidence: 'high', alternatives: [] } : e),
        })),
      }
    })
  }

  const handleRemoveDay = (idx) => {
    if (!parsedData || parsedData.routines.length <= 1) return
    setParsedData(prev => {
      const routines = prev.routines.filter((_, i) => i !== idx)
      return { ...prev, routines }
    })
    setActive(prev => (prev >= idx ? Math.max(0, prev - 1) : prev))
    setSessionsPerWeek(prev => clampSessionCount(Math.min(prev, parsedData.routines.length - 1)))
  }

  /* A day the note did not have. The review starts from what was read, but a plan is the person's:
     a session can be added, named, filled with lifts and applied with the rest. It starts empty so
     nothing is stored that nobody wrote. */
  const handleAddDay = () => {
    const index = parsedData.routines.length
    setParsedData(prev => ({
      ...prev,
      routines: [...prev.routines, {
        id: uid(),
        name: `روز ${toPersianDigits(index + 1)}`,
        emoji: 'dumbbell',
        ex: [],
      }],
    }))
    setActive(index)
  }

  /* A session is not finished at what the note happened to say. The same chooser the routine form
     uses opens, and what is picked joins the session at the plain starting numbers — this row was
     never read off a line, so there are no numbers on it to carry over. */
  const handleAddExercise = () => {
    const picker = exercisePicker(pick => {
      setParsedData(prev => {
        const routines = prev.routines.slice()
        routines[active] = { ...routines[active], ex: [...(routines[active].ex || []), pickedExercise(pick)] }
        return { ...prev, routines }
      })
      picker.close()
    }, { title: 'افزودن حرکت به این جلسه' })
  }

  const handleApply = ({ mode, sessionsPerWeek: count }) => {
    const all = parsedData.routines.map(storedRoutine)
    const days = trainingDays(parsedData.routines, count)
    update(s => {
      if (mode === 'replace') {
        s.routines = all
        // A fresh plan means the week is this note's week: the days it does not name are rest days.
        s.week = {}
        // The day comes from the heading, or, once the person asked for a different number of
        // sessions, from the even spread over the week. Either way it is read off the preview copy
        // by position, because `storedRoutine` has just removed the heading from the plan copy.
        // Sessions past the count stay in the routine list and off the calendar.
        days.forEach((day, i) => {
          s.week[day] = [...(s.week[day] || []), all[i].id]
        })
      } else {
        if (!s.routines) s.routines = []
        s.routines.push(...all)
      }
    })

    const added = all.length > 1
      ? `${toPersianDigits(all.length)} روتین به برنامه اضافه شد!`
      : `روتین «${all[0].name}» به برنامه اضافه شد!`
    const replaceNote = days.length > 1
      ? `برنامه جایگزین شد: ${toPersianDigits(days.length)} جلسه در هفته (${daysLabel(days)})`
      : `برنامه جایگزین شد: ${toPersianDigits(days.length)} جلسه در هفته`
    toast(mode === 'replace' ? replaceNote : added)
    if (onClose) onClose()
  }

  /* The note's own screen. A whole plan — six days, thirty-odd lines — does not fit in a box six
     rows tall, and the person is usually copying it off paper or out of another app while typing.
     The samples and the clipboard stay one tap away and the analysis button never scrolls off. */
  if (wide) {
    return (
      <div
        className="fixed inset-0 z-[120] flex flex-col bg-[var(--surface)]"
        role="dialog"
        aria-modal="true"
        aria-label="نگارش تمام‌صفحه متن برنامه"
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-black/8 dark:border-white/8 shrink-0">
          <button
            type="button"
            onClick={() => setWide(false)}
            className="flex items-center gap-1 text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 border-0 bg-transparent cursor-pointer"
          >
            <Icon name="arrowRight" style={{ fontSize: 14 }} />
            <span>بازگشت</span>
          </button>
          <div className="text-xs font-black text-[var(--label)]">نگارش متن برنامه</div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePasteClipboard}
              className="flex items-center gap-1 text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)] px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 border-0 bg-transparent cursor-pointer"
              title="چسباندن متن از حافظه کلیپ‌بورد"
            >
              <Icon name="clipboard" style={{ fontSize: 12 }} />
              <span>جای‌گذاری</span>
            </button>
            {text && (
              <button
                type="button"
                onClick={() => setText('')}
                className="flex items-center gap-1 text-[11px] font-bold text-rose-500 hover:text-rose-600 px-2 py-1 rounded-lg hover:bg-rose-500/10 border-0 bg-transparent cursor-pointer"
              >
                <Icon name="trash" style={{ fontSize: 12 }} />
                <span>پاک کردن</span>
              </button>
            )}
          </div>
        </div>

        <div className="chips px-3 py-2 flex gap-1.5 flex-wrap shrink-0">
          {SAMPLES.map(sample => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSelectSample(sample)}
              className={'chip nocap' + (text.trim() === sample.text.trim() ? ' on' : '')}
            >
              {sample.title}
            </button>
          ))}
        </div>

        <textarea
          autoFocus
          value={text}
          onChange={e => { setText(e.target.value); if (errorMsg) setErrorMsg('') }}
          onKeyDown={e => {
            if (e.key === 'Escape') { e.stopPropagation(); setWide(false) }
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && text.trim() && !parsing) handleParse()
          }}
          placeholder={`مثال:\nروز اول: سینه و بازو\nپرس سینه با هالتر ۴ ست ۱۰ تایی با ۵۰ کیلو\nبالاسینه دمبل ۳*۱۲ با ۲۰ کیلو\nشنا سوئدی ۳ تا ۲۰`}
          className="flex-1 w-full min-h-0 p-4 bg-transparent text-sm font-medium leading-loose text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none resize-none"
          aria-label="متن برنامه تمرینی"
        />

        {looksLikeJson && onSwitchToJson && (
          <div className="mx-3 mb-2 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-bold text-[11px]">
              <Icon name="info" style={{ fontSize: 14 }} className="shrink-0" />
              <span>این متن فرمت JSON دارد. می‌خواهید مستقیماً وارد تب JSON شود؟</span>
            </div>
            <button
              type="button"
              onClick={() => onSwitchToJson(text)}
              className="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-[11px] font-bold border-0 cursor-pointer shrink-0 hover:bg-blue-700 transition-colors"
            >
              بررسی JSON
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mx-3 mb-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 font-bold flex items-start gap-2 shrink-0">
            <Icon name="info" style={{ fontSize: 14 }} className="shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        <div className="px-3 py-3 border-t border-black/8 dark:border-white/8 flex items-center gap-3 shrink-0">
          <div className="text-[10px] text-[var(--label-3)] leading-tight shrink-0">
            <div>{toPersianDigits(lineCount)} خط</div>
            <div>{toPersianDigits(text.length)} کاراکتر</div>
          </div>
          {parsing && (
            <button
              type="button"
              onClick={handleCancelParse}
              className="h-11 px-3 rounded-xl text-xs font-bold bg-black/5 dark:bg-white/10 text-[var(--label-2)] hover:text-[var(--label)] border-0 cursor-pointer shrink-0"
            >
              انصراف
            </button>
          )}
          <button
            type="button"
            onClick={handleParse}
            disabled={!text.trim() || parsing}
            className={`flex-1 h-11 rounded-xl text-xs font-black transition-all shadow-sm border-0 flex items-center justify-center gap-2 ${
              text.trim() && !parsing
                ? 'bg-[var(--primary-action)] hover:opacity-90 active:scale-[0.98] text-white cursor-pointer'
                : 'bg-black/5 dark:bg-white/5 text-[var(--label-3)] cursor-not-allowed'
            }`}
          >
            <Icon name="sparkles" style={{ fontSize: 14 }} />
            <span>{parsing ? 'در حال تحلیل…' : 'تحلیل و استخراج حرکات'}</span>
          </button>
        </div>
      </div>
    )
  }

  const StepIndicator = ({ step }) => (
    <div className="flex items-center gap-2 text-[11px] font-bold">
      <button
        type="button"
        onClick={() => { if (step === 2) setParsedData(null) }}
        disabled={step === 1}
        className={`flex items-center gap-1.5 border-0 bg-transparent p-0 ${
          step === 1 ? 'text-[var(--label)] cursor-default' : 'text-emerald-600 dark:text-emerald-400 cursor-pointer hover:underline'
        }`}
      >
        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
          step === 1 ? 'bg-blue-600 text-white' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
        }`}>
          {step === 1 ? toPersianDigits(1) : <Icon name="check" style={{ fontSize: 10 }} />}
        </span>
        <span>ورود متن</span>
      </button>
      <div className="flex-1 h-px bg-black/10 dark:bg-white/10" />
      <div className={`flex items-center gap-1.5 ${step === 2 ? 'text-[var(--label)]' : 'text-[var(--label-3)]'}`}>
        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
          step === 2 ? 'bg-blue-600 text-white' : 'bg-black/8 dark:bg-white/8 text-[var(--label-3)]'
        }`}>
          {toPersianDigits(2)}
        </span>
        <span>بررسی و ذخیره</span>
      </div>
    </div>
  )

  if (parsedData) {
    const notes = [
      parsedData.source === 'local' && `«${NO_BACKEND[parsedData.status] || 'سرور پاسخ نداد'}»؛ این حرکات را جدول نام‌های داخل برنامه ساخته و هر کدام باید تأیید شوند.`,
      ...parsedData.warnings,
    ].filter(Boolean)
    const totalExercises = parsedData.routines.reduce((sum, r) => sum + (r.ex?.length || 0), 0)
    const lowConfidenceCount = parsedData.routines.reduce((sum, r) => sum + (r.ex || []).filter(e => e.confidence === 'low').length, 0)
    return (
      <div className="flex flex-col gap-3">
        <StepIndicator step={2} />

        {/* Session Tabs */}
        <div className="chips flex items-center gap-1.5 flex-wrap">
          {parsedData.routines.map((r, i) => {
            const hasLow = (r.ex || []).some(e => e.confidence === 'low')
            return (
              <div key={r.id} className="inline-flex items-center">
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  className={'chip nocap inline-flex items-center gap-1.5' + (i === active ? ' on' : '')}
                >
                  <span>{r.name || `جلسه ${toPersianDigits(i + 1)}`}</span>
                  <span className="text-[10px] opacity-75">({toPersianDigits(r.ex?.length || 0)})</span>
                  {hasLow && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" title="دارای حرکت نیازمند تأیید" />}
                </button>
              </div>
            )
          })}
          <button
            type="button"
            onClick={handleAddDay}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold border border-dashed border-blue-500/40 text-blue-600 dark:text-blue-400 bg-blue-500/5 hover:bg-blue-500/10 active:scale-95 transition-all cursor-pointer shrink-0"
            title="افزودن یک روز (جلسه) تازه به این برنامه"
          >
            <Icon name="plusCircle" style={{ fontSize: 12 }} />
            <span>روز جدید</span>
          </button>
        </div>

        {notes.length > 0 && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300 flex flex-col gap-1.5">
            {notes.map((n, i) => (
              <div key={i} className="font-bold flex items-start gap-1.5">
                <Icon name="info" style={{ fontSize: 13 }} className="shrink-0 mt-0.5" />
                <span>{n}</span>
              </div>
            ))}
            {parsedData.source === 'local' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleParse}
                  disabled={parsing}
                  className="text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-800 dark:text-amber-200 cursor-pointer disabled:opacity-50"
                >
                  {parsing ? 'در حال تلاش…' : 'تلاش مجدد با سرور'}
                </button>
              </div>
            )}
          </div>
        )}

        <TextRoutinePreview
          routine={parsedData.routines[active]}
          sessionIndex={active}
          sessionNames={parsedData.routines.map(r => r.name)}
          unmatched={parsedData.unmatched}
          sessionsTotal={parsedData.routines.length}
          totalExercises={totalExercises}
          lowConfidenceCount={lowConfidenceCount}
          sessionsPerWeek={sessionsPerWeek}
          weekDays={trainingDays(parsedData.routines, sessionsPerWeek)}
          maxSessionsPerWeek={MAX_SESSIONS_PER_WEEK}
          onSessionsPerWeekChange={setSessionsPerWeek}
          onUpdateRoutine={handleUpdateRoutine}
          onRemoveDay={parsedData.routines.length > 1 ? () => handleRemoveDay(active) : null}
          onPickForLine={handlePickForLine}
          onDismissUnmatched={handleDismissUnmatched}
          onConfirmAll={lowConfidenceCount > 0 ? handleConfirmAll : null}
          onAddExercise={handleAddExercise}
          onApply={handleApply}
          onBack={() => { setParsedData(null); setWide(false) }}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <StepIndicator step={1} />

      {/* Unified Text Editor Card — Primary focus immediately visible */}
      <div className="rounded-2xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/15 transition-all overflow-hidden">
        {/* Editor Toolbar */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-black/6 dark:border-white/6 bg-black/[0.015] dark:bg-white/[0.02]">
          <label htmlFor="plan-text-input" className="text-xs font-bold text-[var(--label)] flex items-center gap-1.5">
            <Icon name="note" style={{ fontSize: 13 }} className="text-blue-500" />
            <span>متن برنامه تمرینی</span>
          </label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePasteClipboard}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/15 transition-colors border-0 cursor-pointer flex items-center gap-1"
              title="چسباندن متن از حافظه کلیپ‌بورد"
            >
              <Icon name="clipboard" style={{ fontSize: 11 }} />
              <span>جای‌گذاری</span>
            </button>
            <button
              type="button"
              onClick={() => setWide(true)}
              className="text-[11px] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 px-2 py-1 rounded-lg font-bold flex items-center gap-1 border-0 bg-transparent cursor-pointer transition-colors"
              title="نگارش تمام‌صفحه"
            >
              <Icon name="expand" style={{ fontSize: 11 }} />
              <span>تمام‌صفحه</span>
            </button>
            {text && (
              <button
                type="button"
                onClick={() => { setText(''); setErrorMsg('') }}
                className="text-[11px] text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 px-2 py-1 rounded-lg font-bold flex items-center gap-1 border-0 bg-transparent cursor-pointer transition-colors"
                title="پاک کردن متن"
              >
                <Icon name="trash" style={{ fontSize: 11 }} />
                <span>پاک کردن</span>
              </button>
            )}
          </div>
        </div>

        {/* Textarea */}
        <textarea
          id="plan-text-input"
          rows={7}
          value={text}
          onChange={e => { setText(e.target.value); if (errorMsg) setErrorMsg('') }}
          onKeyDown={e => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && text.trim() && !parsing) {
              e.preventDefault()
              handleParse()
            }
          }}
          placeholder={`مثال:\nروز اول: سینه و جلو بازو\nپرس سینه هالتر ۴ ست ۱۰ تایی با ۵۰ کیلو\nبالاسینه دمبل ۳*۱۲ با ۲۰ کیلو\nشنا سوئدی ۳ تا ۱۵`}
          className="w-full p-3.5 bg-transparent border-0 text-xs font-medium text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none resize-none leading-7 block"
        />

        {/* Non-overlapping Status Bar */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-black/6 dark:border-white/6 bg-black/[0.015] dark:bg-white/[0.02] text-[10.5px] text-[var(--label-3)]">
          <div className="flex items-center gap-2 min-w-0">
            {text.trim() ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                <span>
                  {estimatedDays > 0
                    ? `${toPersianDigits(estimatedDays)} روز · ${toPersianDigits(lineCount)} خط`
                    : `${toPersianDigits(lineCount)} خط آماده تحلیل`}
                </span>
              </span>
            ) : (
              <span>از تلگرام، واتساپ یا یادداشت کپی کنید</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowGuide(v => !v)}
            className="text-[10.5px] font-bold text-[var(--label-2)] hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 border-0 bg-transparent cursor-pointer shrink-0 p-0"
          >
            <Icon name="lightbulb" style={{ fontSize: 12 }} />
            <span>راهنمای نگارش</span>
            <Icon name={showGuide ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 10 }} />
          </button>
        </div>
      </div>

      {/* Smart JSON Detection Banner */}
      {looksLikeJson && onSwitchToJson && (
        <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-bold text-[11px]">
            <Icon name="info" style={{ fontSize: 14 }} className="shrink-0" />
            <span>این متن فرمت JSON دارد. می‌خواهید مستقیماً وارد تب JSON شود؟</span>
          </div>
          <button
            type="button"
            onClick={() => onSwitchToJson(text)}
            className="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-[11px] font-bold border-0 cursor-pointer shrink-0 hover:bg-blue-700 transition-colors"
          >
            بررسی به عنوان JSON
          </button>
        </div>
      )}

      {/* Collapsible Syntax Guide */}
      {showGuide && <TextToRoutineSyntaxGuide />}

      {/* Compact Quick Samples Row */}
      <TextToRoutineSamplesRow text={text} onSelectSample={handleSelectSample} />

      {/* Error Message */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 font-bold flex items-start gap-2">
          <Icon name="info" style={{ fontSize: 14 }} className="shrink-0 mt-0.5" />
          <span className="leading-relaxed">{errorMsg}</span>
        </div>
      )}

      {/* Action CTA */}
      <div className="flex items-center gap-2 pt-0.5">
        {parsing && (
          <button
            type="button"
            onClick={handleCancelParse}
            className="h-11 px-3.5 rounded-xl text-xs font-bold bg-black/5 dark:bg-white/10 text-[var(--label-2)] hover:text-[var(--label)] border-0 cursor-pointer shrink-0 transition-colors"
          >
            انصراف
          </button>
        )}
        <button
          type="button"
          onClick={handleParse}
          disabled={!text.trim() || parsing}
          className={`flex-1 h-11 rounded-xl text-xs font-black transition-all shadow-sm border-0 flex items-center justify-center gap-2 ${
            text.trim() && !parsing
              ? 'bg-[var(--primary-action)] hover:opacity-90 active:scale-[0.98] text-white cursor-pointer'
              : 'bg-black/5 dark:bg-white/5 text-[var(--label-3)] cursor-not-allowed'
          }`}
        >
          <Icon name={parsing ? 'clock' : 'check'} style={{ fontSize: 14 }} />
          <span>{parsing ? 'در حال تحلیل و تطبیق با کاتالوگ…' : 'تحلیل و استخراج حرکات'}</span>
        </button>
      </div>
    </div>
  )
}
