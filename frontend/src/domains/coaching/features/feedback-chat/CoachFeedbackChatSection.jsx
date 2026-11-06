import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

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
    <div className="dossier-section-wrap text-start font-sans">
      {/* 1. Header Card */}
      <div className="coach-card">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--amber)]">
              <Icon name="chat" size={16} />
            </span>
            <div className="min-w-0">
              <h2 className="m-0 text-sm font-extrabold text-[var(--label)]">
                یادداشت‌ها و توصیه‌های مربی به {selectedTrainee?.name || 'شاگرد'}
              </h2>
              <p className="m-0 mt-0.5 text-[11px] font-semibold text-[var(--label-3)]">
                ثبت بازخورد، اصلاح تکنیک و دستورالعمل‌های مربی در پرونده اختصاصی شاگرد
              </p>
            </div>
          </div>

          <StatusPill>{toPersianDigits(coachLogs.length)} یادداشت ثبت‌شده</StatusPill>
        </div>
      </div>

      {/* 2. New Note Editor Card */}
      <div className="coach-card space-y-3">
        <div className="flex items-center gap-2 border-b border-[var(--sep)] pb-2.5">
          <Icon name="pencil" size={15} className="text-[var(--amber)]" />
          <h3 className="m-0 text-sm font-extrabold text-[var(--label)]">
            ثبت یادداشت یا توصیه جدید
          </h3>
        </div>

        {/* Quick Cues Chips */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[var(--label-3)]">الگوهای آماده:</span>
          <div className="dossier-rail" aria-label="الگوهای آماده یادداشت">
            {QUICK_CUES.map((cue, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleInsertCue(cue)}
                className="dossier-chip"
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
            className="min-h-[92px] w-full resize-none rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-base leading-relaxed text-[var(--label)] transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--amber)] focus:outline-none"
          />

          <p className="m-0 text-[11px] text-[var(--label-3)]">
            این یادداشت در پرونده آموزشی شاگرد بایگانی خواهد شد.
          </p>

          <Button variant="primary" type="submit" icon="check" disabled={!noteText.trim()}>
            ثبت یادداشت برای شاگرد
          </Button>
        </form>
      </div>

      {/* 3. Notes Archive Feed */}
      <div className="coach-card space-y-3">
        <div className="flex items-center gap-2 border-b border-[var(--sep)] pb-2.5">
          <Icon name="bookmark" size={15} className="text-[var(--label-3)]" />
          <h3 className="m-0 text-sm font-extrabold text-[var(--label)]">
            سوابق یادداشت‌های ثبت‌شده برای شاگرد
          </h3>
        </div>

        {coachLogs.length === 0 ? (
          <div className="py-6 text-center">
            <Icon name="note" size={24} className="mx-auto text-[var(--label-3)] opacity-40" />
            <p className="m-0 mt-2 text-xs font-bold text-[var(--label-3)]">
              هنوز یادداشتی برای «{selectedTrainee?.name || 'شاگرد'}» ثبت نشده است.
            </p>
            <p className="m-0 mt-1 text-[11px] text-[var(--label-3)] opacity-75">
              توصیه‌های تمرینی خود را از فرم بالا ثبت کنید.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {coachLogs.map((log, idx) => (
              <div
                key={log._id || idx}
                className="space-y-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--label-3)]">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="font-bold text-[var(--label-2)]">
                      نویسنده: {log.author || 'مربی'}
                    </span>
                    <span>•</span>
                    <span className="font-mono">{toPersianDigits(log.date || '')}</span>
                  </div>

                  {onDeleteCoachNote && (
                    <button
                      type="button"
                      onClick={() => onDeleteCoachNote(idx)}
                      aria-label="حذف این یادداشت"
                      title="حذف این یادداشت"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--label-3)] transition-colors hover:text-[var(--red)]"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  )}
                </div>

                <p className="m-0 text-xs font-medium leading-relaxed text-[var(--label)]">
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
