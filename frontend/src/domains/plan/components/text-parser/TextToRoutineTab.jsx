import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { parseTextToRoutine } from '@domains/workout/index.js'
import { activeProfile, profileEquipment } from '@domains/exercises/lib/equipment.js'
import { parseTextWithBackend, pickedExercise, storedRoutine } from '../../lib/remote-plan-parse.js'
import { exercisePicker } from '@app/sheets.jsx'
import { SATURDAY, weekOrder } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import TextRoutinePreview from './TextRoutinePreview.jsx'

export const SAMPLES = [
  {
    id: 'chest-arms',
    title: 'سینه و جلو بازو',
    category: 'بدنسازی تفکیکی',
    badge: '۵ حرکت',
    icon: 'dumbbell',
    text: `روز اول: سینه و جلو بازو
پرس سینه با هالتر ۴ ست ۱۰ تایی با ۵۰ کیلو
پرس بالاسینه دمبل ۳*۱۲ با ۲۰ کیلو
قفسه سینه با دمبل (فلای) ۳ تا ۱۵
جلو بازو هالتر ۴ ست ۱۰ تایی
جلو بازو دمبل ۳*۱۲ با ۱۲ کیلو`,
  },
  {
    id: 'legs',
    title: 'عضلات پا و اسکوات',
    category: 'پایین‌تنه و ساق',
    badge: '۵ حرکت',
    icon: 'legs',
    text: `روز دوم: عضلات پا
اسکوات هالتر ۴ ست ۱۰ تایی با ۶۰ کیلو
پرس پا با دستگاه ۳*۱۲ با ۱۰۰ کیلو
لانگز با دمبل ۳ ست ۱۲ تایی
پشت پا دستگاه ۳ تا ۱۵ با ۳۵ کیلو
ساق پا ایستاده ۴ ست ۱۵ تایی`,
  },
  {
    id: 'back-pull',
    title: 'زیربغل و پشت',
    category: 'عضلات پشتی و فیله',
    badge: '۵ حرکت',
    icon: 'pullup',
    text: `روز سوم: زیربغل و پشت
بارفیکس ۴ ست ۸ تایی
زیربغل هالتر خم ۴ ست ۱۰ تایی با ۴۰ کیلو
زیربغل سیمکش دست باز ۳*۱۲ با ۵۰ کیلو
قایقی سیمکش ۳ تا ۱۲ با ۴۵ کیلو
فیله کمر ۳ ست ۱۵ تایی`,
  },
  {
    id: 'home-bodyweight',
    title: 'فول‌بادی در منزل',
    category: 'بدون وسیله / وزن بدن',
    badge: '۵ حرکت',
    icon: 'house',
    text: `برنامه تمرین در منزل
شنا سوئدی ۴ ست ۱۵ تایی
اسکوات با وزن بدن ۴ تا ۲۰
پلانک ۳ ست ۶۰ ثانیه
دیپ روی صندلی ۳*۱۲
کرانچ شکم ۳ تا ۲۵`,
  },
]

export const SAMPLE_TEXT = SAMPLES[0].text

// The week as the plan draws it, starting where a Persian week starts.
const DAYS = weekOrder(SATURDAY)

/* Which day of the week a session of the note belongs to.

   A heading can name the day («شنبه») or only count it («روز سوم»). The catalogue answers the
   second one with 1=شنبه…7=جمعه while the plan keys its days by getDay(), where Saturday is 6.
   A session the note never placed takes the next round of the week it was written in, so a note
   of three bare headings lands on three separate days instead of stacking on one. */
function dayOf(routine, index) {
  const weekday = Number(routine.weekday)
  if (weekday >= 1 && weekday <= 7) return (weekday + 5) % 7
  const sequence = Number(routine.sequence)
  const at = Number.isFinite(sequence) && sequence >= 1 ? sequence - 1 : index
  return DAYS[at % DAYS.length]
}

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

export default function TextToRoutineTab({ onClose }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [text, setText] = useState('')
  const [parsedData, setParsedData] = useState(null)
  const [active, setActive] = useState(0)
  const [parsing, setParsing] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const lineCount = text.trim() ? text.trim().split('\n').filter(Boolean).length : 0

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

  const handleParse = async () => {
    setErrorMsg('')
    if (!text.trim()) {
      setErrorMsg('لطفاً ابتدا متن تمرین خود را وارد کنید.')
      return
    }

    setParsing(true)
    // The person's own exercises travel with the note, so the server can answer «فلان حرکت من»
    // instead of missing it, and the kit they ticked only ever tilts the choice of a lift.
    const remote = await parseTextWithBackend(text, {
      customs: S.customEx || [],
      equipment: profileEquipment(activeProfile(S)),
    }).finally(() => setParsing(false))

    if (remote.ok) {
      setActive(0)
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
    if (!local.routine?.ex?.length) {
      setErrorMsg('هیچ حرکتی از متن شما شناسایی نشد. لطفاً نام حرکات را دقیق‌تر وارد کنید (مثال: پرس سینه، اسکوات، زیربغل).')
      return
    }
    setActive(0)
    setParsedData({
      source: 'local',
      status: remote.status,
      routines: [{
        ...local.routine,
        ex: local.routine.ex.map(e => ({ ...e, confidence: 'low', alternatives: [] })),
      }],
      unmatchedLines: local.unmatchedLines,
      unmatched: local.unmatchedLines.map(line => ({ line, reason: 'not-found', alternatives: [] })),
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
  const handlePickForLine = read => {
    const picker = exercisePicker(pick => {
      setParsedData(prev => {
        const routines = prev.routines.slice()
        routines[active] = { ...routines[active], ex: [...(routines[active].ex || []), pickedExercise(pick, read)] }
        const left = prev.unmatched.filter(u => u !== read)
        return { ...prev, routines, unmatched: left, unmatchedLines: left.map(u => u.line) }
      })
      picker.close()
    }, { title: 'انتخاب حرکت برای این خط', like: read.alternatives?.[0]?.id })
  }

  const handleApply = ({ mode }) => {
    const all = parsedData.routines.map(storedRoutine)
    update(s => {
      if (mode === 'replace') {
        s.routines = all
        // A fresh plan means the week is this note's week: the days it did not name are rest days.
        s.week = {}
        // The day comes from the heading, which `storedRoutine` just removed, so it is read off the
        // preview copy and written to the plan copy by position.
        parsedData.routines.forEach((read, i) => {
          const day = dayOf(read, i)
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
    toast(mode === 'replace' ? 'برنامه تمرینی با موفقیت جایگزین شد!' : added)
    if (onClose) onClose()
  }

  if (parsedData) {
    const notes = [
      parsedData.source === 'local' && `«${NO_BACKEND[parsedData.status] || 'سرور پاسخ نداد'}»؛ این حرکات را جدول نام‌های داخل برنامه ساخته و هر کدام باید تأیید شوند.`,
      ...parsedData.warnings,
    ].filter(Boolean)
    return (
      <div className="flex flex-col gap-3">
        {parsedData.routines.length > 1 && (
          <div className="chips">
            {parsedData.routines.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActive(i)}
                className={'chip nocap' + (i === active ? ' on' : '')}
              >
                {r.name || `جلسه ${toPersianDigits(i + 1)}`}
              </button>
            ))}
          </div>
        )}

        {notes.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300 flex flex-col gap-1">
            {notes.map((n, i) => (
              <div key={i} className="font-bold flex items-start gap-1.5">
                <Icon name="info" style={{ fontSize: 13 }} className="shrink-0 mt-0.5" />
                <span>{n}</span>
              </div>
            ))}
          </div>
        )}

        <TextRoutinePreview
          routine={parsedData.routines[active]}
          unmatched={parsedData.unmatched}
          onUpdateRoutine={handleUpdateRoutine}
          onPickForLine={handlePickForLine}
          onApply={handleApply}
          onBack={() => setParsedData(null)}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Intro Hero Card */}
      <div className="relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-purple-500/10 border border-blue-500/15">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 text-base shadow-2xs">
            <Icon name="sparkles" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-black text-[var(--label)]">
                تبدیل هوشمند متن عامیانه به روتین استاندارد
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                هوشمند و خودکار
              </span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] mt-1 leading-relaxed">
              برنامه تمرینی خود را به زبان ساده بنویسید یا کپی کنید. ست‌ها، تکرارها و وزنه‌ها به صورت خودکار تفکیک و به حرکات ورزشی کاتالوگ متصل می‌شوند.
            </p>
          </div>
        </div>
      </div>

      {/* Preset Samples Section */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--label)]">
            <Icon name="dumbbell" style={{ fontSize: 13 }} className="text-blue-500" />
            <span>نمونه‌های آماده (کلیک برای درج سریع):</span>
          </div>
          <button
            type="button"
            onClick={() => handleSelectSample(SAMPLES[0])}
            className="text-[11px] text-blue-600 dark:text-blue-400 font-bold hover:underline border-0 bg-transparent cursor-pointer flex items-center gap-1"
          >
            <Icon name="sparkles" style={{ fontSize: 11 }} />
            <span>درج نمونه آماده</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SAMPLES.map(sample => {
            const isSelected = text.trim() === sample.text.trim()
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectSample(sample)}
                className={`flex flex-col text-right p-2.5 rounded-xl border transition-all cursor-pointer text-xs ${
                  isSelected
                    ? 'bg-blue-500/10 border-blue-500/40 shadow-2xs ring-1 ring-blue-500/30'
                    : 'bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border-black/8 dark:border-white/8'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs ${
                    isSelected ? 'bg-blue-500 text-white' : 'bg-black/5 dark:bg-white/5 text-[var(--label-2)]'
                  }`}>
                    <Icon name={sample.icon} />
                  </span>
                  <span className="text-[10px] text-[var(--label-3)] font-medium">
                    {sample.badge}
                  </span>
                </div>
                <span className="font-bold text-[11px] text-[var(--label)] line-clamp-1">
                  {sample.title}
                </span>
                <span className="text-[10px] text-[var(--label-2)] mt-0.5 line-clamp-1">
                  {sample.category}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Syntax Guide Bar */}
      <div className="p-2.5 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/15 flex flex-col gap-1.5 text-[11px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-400">
            <Icon name="lightbulb" style={{ fontSize: 13 }} />
            <span>راهنمای ساختار نگارش:</span>
          </div>
          <span className="text-[10px] text-[var(--label-3)]">انعطاف‌پذیر با زبان عامیانه</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap text-[10px] text-[var(--label-2)]">
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
            <span className="font-bold text-[var(--label)]">ست و تکرار:</span>
            <code className="text-blue-600 dark:text-blue-400 font-mono">۴ ست ۱۰ تایی</code>
            <span>یا</span>
            <code className="text-blue-600 dark:text-blue-400 font-mono">3x12</code>
            <span>یا</span>
            <code className="text-blue-600 dark:text-blue-400 font-mono">۳ تا ۱۵</code>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
            <span className="font-bold text-[var(--label)]">وزنه و استراحت:</span>
            <code className="text-indigo-600 dark:text-indigo-400 font-mono">با ۵۰ کیلو</code>
            <span>•</span>
            <code className="text-indigo-600 dark:text-indigo-400 font-mono">استراحت ۶۰ ثانیه</code>
          </div>
        </div>
      </div>

      {/* Text Area Input */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[var(--label-2)] flex items-center gap-1.5">
            <Icon name="note" style={{ fontSize: 13 }} />
            <span>متن برنامه تمرینی:</span>
          </label>
          <div className="flex items-center gap-2">
            {text && (
              <button
                type="button"
                onClick={() => setText('')}
                className="text-[11px] text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 border-0 bg-transparent cursor-pointer transition-colors"
              >
                <Icon name="trash" style={{ fontSize: 11 }} />
                <span>پاک کردن</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePasteClipboard}
              className="text-[11px] text-[var(--label-2)] hover:text-[var(--label)] font-bold flex items-center gap-1 border-0 bg-transparent cursor-pointer transition-colors"
              title="چسباندن متن از حافظه کلیپ‌بورد"
            >
              <Icon name="clipboard" style={{ fontSize: 11 }} />
              <span>جای‌گذاری متن</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <textarea
            rows={6}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={`مثال:\nروز اول: سینه و بازو\nپرس سینه با هالتر ۴ ست ۱۰ تایی با ۵۰ کیلو\nبالاسینه دمبل ۳*۱۲ با ۲۰ کیلو\nشنا سوئدی ۳ تا ۲۰`}
            className="w-full p-3.5 pb-8 rounded-2xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-medium text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all resize-y leading-relaxed"
          />
          <div className="absolute bottom-2.5 start-3 end-3 flex items-center justify-between text-[10px] pointer-events-none text-[var(--label-3)]">
            <span>
              {text.trim() ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                  آماده برای تحلیل
                </span>
              ) : (
                <span>متن خود را وارد کنید یا یک نمونه انتخاب کنید</span>
              )}
            </span>
            <span>
              {toPersianDigits(lineCount)} خط • {toPersianDigits(text.length)} کاراکتر
            </span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 font-bold flex items-start gap-2">
          <Icon name="info" style={{ fontSize: 14 }} className="shrink-0 mt-0.5" />
          <span className="leading-relaxed">{errorMsg}</span>
        </div>
      )}

      {/* Action CTA */}
      <div className="flex items-center gap-2 pt-1">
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
