import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { parseTextToRoutine } from '@domains/workout/index.js'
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

export default function TextToRoutineTab({ onClose }) {
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [text, setText] = useState('')
  const [parsedData, setParsedData] = useState(null)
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

  const handleParse = () => {
    setErrorMsg('')
    if (!text.trim()) {
      setErrorMsg('لطفاً ابتدا متن تمرین خود را وارد کنید.')
      return
    }

    try {
      const result = parseTextToRoutine(text)
      if (!result.routine?.ex?.length) {
        setErrorMsg('هیچ حرکتی از متن شما شناسایی نشد. لطفاً نام حرکات را دقیق‌تر وارد کنید (مثال: پرس سینه، اسکوات، زیربغل).')
        return
      }
      setParsedData(result)
    } catch (err) {
      setErrorMsg(err.message || 'خطا در تحلیل متن')
    }
  }

  const handleApply = ({ routine, mode }) => {
    update(s => {
      if (mode === 'replace') {
        s.routines = [routine]
        if (s.schedule) {
          s.schedule = { '6': [routine.id], '1': [routine.id], '3': [routine.id] }
        }
      } else {
        if (!s.routines) s.routines = []
        s.routines.push(routine)
      }
    })

    toast(mode === 'replace' ? 'برنامه تمرینی با موفقیت جایگزین شد!' : `روتین «${routine.name}» به برنامه اضافه شد!`)
    if (onClose) onClose()
  }

  if (parsedData) {
    return (
      <TextRoutinePreview
        routine={parsedData.routine}
        unmatchedLines={parsedData.unmatchedLines}
        onUpdateRoutine={newRoutine => setParsedData(prev => ({ ...prev, routine: newRoutine }))}
        onApply={handleApply}
        onBack={() => setParsedData(null)}
      />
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
          disabled={!text.trim()}
          className={`flex-1 h-11 rounded-xl text-xs font-black transition-all shadow-sm border-0 flex items-center justify-center gap-2 ${
            text.trim()
              ? 'bg-[var(--primary-action)] hover:opacity-90 active:scale-[0.98] text-white cursor-pointer'
              : 'bg-black/5 dark:bg-white/5 text-[var(--label-3)] cursor-not-allowed'
          }`}
        >
          <Icon name="sparkles" style={{ fontSize: 14 }} />
          <span>تحلیل و استخراج حرکات</span>
        </button>
      </div>
    </div>
  )
}
