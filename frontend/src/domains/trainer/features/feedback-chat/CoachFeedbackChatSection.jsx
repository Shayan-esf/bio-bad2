import { useState } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'

const QUICK_CUES = [
  'تمرکز بر کنترل فاز منفی و عدم رهاسازی وزنه',
  'ارسال ویدیوی فرم اجرا برای بررسی زاویه مفاصل',
  'رعایت دقیق زمان استراحت بین ست‌ها (۹۰ ثانیه)',
  'افزایش مصرف آب و پروتئین بعد از تمرین',
  'کاهش ۱۰ درصدی وزنه در صورت احساس درد مفصلی',
]

export default function CoachFeedbackChatSection({
  selectedTrainee,
  onAddCoachNote,
  onDeleteCoachNote,
}) {
  const toast = useUI(s => s.toast)
  const [noteText, setNoteText] = useState('')

  const coachLogs = selectedTrainee?.notes?.coachLogs || []

  const handleSubmit = e => {
    e?.preventDefault()
    if (!noteText.trim()) return

    const todayDate = new Date().toLocaleDateString('fa-IR')
    const newNote = {
      date: todayDate,
      author: 'مربی',
      text: noteText.trim(),
      _id: `note_${Date.now()}`,
    }

    if (onAddCoachNote) {
      onAddCoachNote(newNote)
    } else {
      useStore.getState().update(draft => {
        if (!draft.dayNotes) draft.dayNotes = {}
        draft.dayNotes[Date.now()] = { tag: 'coach', text: newNote.text, _ts: Date.now() }
      })
      toast('یادداشت مربی برای شاگرد ذخیره شد.')
    }

    setNoteText('')
  }

  const handleInsertCue = cue => {
    setNoteText(prev => (prev ? `${prev} - ${cue}` : cue))
  }

  return (
    <div className="space-y-3.5 sm:space-y-4 font-sans text-start">
      {/* 1. Header Card */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center justify-between flex-wrap gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Icon name="messageSquare" size={16} />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate">
              یادداشت‌ها و توصیه‌های مربی به {selectedTrainee?.name || 'شاگرد'}
            </h2>
            <p className="text-[11px] sm:text-xs text-[var(--label-3)] m-0 mt-0.5 truncate">
              ثبت بازخورد، اصلاح تکنیک و دستورالعمل‌های مربی در پرونده اختصاصی شاگرد
            </p>
          </div>
        </div>

        <span className="text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)] shrink-0">
          {toPersianDigits(coachLogs.length)} یادداشت ثبت‌شده
        </span>
      </div>

      {/* 2. New Note Editor Card */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center gap-2 border-b border-[var(--sep)] pb-2.5">
          <Icon name="edit" size={15} className="text-amber-500" />
          <h3 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0">
            ثبت یادداشت یا توصیه جدید
          </h3>
        </div>

        {/* Quick Cues Chips */}
        <div className="space-y-1.5">
          <span className="text-[10.5px] font-bold text-[var(--label-3)]">
            الگوهای آماده برای توصیه مربی:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_CUES.map((cue, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleInsertCue(cue)}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[11px] text-[var(--label-2)] hover:text-[var(--label)] transition-colors cursor-pointer"
              >
                + {cue}
              </button>
            ))}
          </div>
        </div>

        {/* Input Textarea & Submit */}
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <textarea
            rows={3}
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            placeholder={`نکته، فیدبک یا دستورالعمل مدنظر برای ${selectedTrainee?.name || 'شاگرد'} را اینجا بنویسید...`}
            className="w-full p-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-blue-500 transition-colors resize-none leading-relaxed"
          />

          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[10.5px] text-[var(--label-3)]">
              این یادداشت در پرونده آموزشی شاگرد بایگانی خواهد شد.
            </span>
            <button
              type="submit"
              disabled={!noteText.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white shadow-xs cursor-pointer transition-all"
            >
              <Icon name="check" size={13} />
              <span>ثبت یادداشت برای شاگرد</span>
            </button>
          </div>
        </form>
      </div>

      {/* 3. Notes Archive Feed */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
          <div className="flex items-center gap-2">
            <Icon name="bookmark" size={15} className="text-purple-500" />
            <h3 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0">
              سوابق یادداشت‌های ثبت‌شده برای شاگرد
            </h3>
          </div>
        </div>

        {coachLogs.length === 0 ? (
          <div className="py-7 text-center space-y-1.5">
            <Icon name="fileText" size={24} className="mx-auto text-[var(--label-3)] opacity-40" />
            <p className="text-xs font-bold text-[var(--label-3)] m-0">
              هنوز یادداشتی برای «{selectedTrainee?.name || 'شاگرد'}» ثبت نشده است.
            </p>
            <p className="text-[11px] text-[var(--label-3)] opacity-75 m-0">
              توصیه‌های تمرینی خود را از فرم بالا ثبت کنید.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {coachLogs.map((log, idx) => (
              <div
                key={log._id || idx}
                className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5 transition-all"
              >
                <div className="flex items-center justify-between text-[11px] text-[var(--label-3)]">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[var(--label-2)]">نویسنده: {log.author || 'مربی'}</span>
                    <span>•</span>
                    <span className="font-mono">{toPersianDigits(log.date || '')}</span>
                  </div>

                  {onDeleteCoachNote && (
                    <button
                      type="button"
                      onClick={() => onDeleteCoachNote(idx)}
                      className="text-[var(--label-3)] hover:text-rose-500 p-1 cursor-pointer transition-colors"
                      title="حذف این یادداشت"
                    >
                      <Icon name="trash" size={12} />
                    </button>
                  )}
                </div>

                <p className="text-xs text-[var(--label)] leading-relaxed m-0 font-medium">
                  {log.text}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
