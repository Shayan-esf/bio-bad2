import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextArea } from '@shared/ui/controls.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

const EASE = [0.22, 1, 0.36, 1]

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
  const reduce = useReducedMotion()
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
      <DossierCard
        icon="chat"
        title={`یادداشت‌ها و توصیه‌های مربی به ${selectedTrainee?.name || 'شاگرد'}`}
        subtitle="ثبت بازخورد، اصلاح تکنیک و دستورالعمل‌های مربی در پرونده اختصاصی شاگرد"
        status={<StatusPill>{toPersianDigits(coachLogs.length)} یادداشت ثبت‌شده</StatusPill>}
      />

      <DossierCard icon="pencil" title="ثبت یادداشت یا توصیه جدید" delay={0.05}>
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-extrabold text-[var(--label-3)]">الگوهای آماده:</span>
          <DossierChipRail ariaLabel="الگوهای آماده یادداشت">
            {QUICK_CUES.map((cue, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleInsertCue(cue)}
                title={cue}
                className="dossier-chip"
              >
                <Icon name="plus" size={12} className="dossier-chip__icon" />
                {cue}
              </button>
            ))}
          </DossierChipRail>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
          <TextArea
            rows={4}
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            placeholder={`نکته، فیدبک یا دستورالعمل مدنظر برای ${selectedTrainee?.name || 'شاگرد'} را اینجا بنویسید...`}
            aria-label="متن یادداشت مربی"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="m-0 text-[10.5px] font-semibold text-[var(--label-3)]">
              این یادداشت در پرونده آموزشی شاگرد بایگانی خواهد شد.
            </p>
            <span className="text-[10.5px] font-bold tabular-nums text-[var(--label-3)]">
              {toPersianDigits(noteText.trim().length)} نویسه
            </span>
          </div>

          <button
            type="submit"
            disabled={!noteText.trim()}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--acc)] px-4 text-[12.5px] font-black text-[var(--on-acc)] transition-transform active:scale-[0.98] disabled:opacity-45 min-[520px]:w-auto min-[520px]:self-end min-[520px]:px-6"
          >
            <Icon name="check" size={16} />
            ثبت یادداشت برای شاگرد
          </button>
        </form>
      </DossierCard>

      <DossierCard
        icon="bookmark"
        title="سوابق یادداشت‌های ثبت‌شده برای شاگرد"
        delay={0.1}
        status={coachLogs.length > 0 ? <StatusPill>{toPersianDigits(coachLogs.length)} مورد</StatusPill> : null}
      >
        {coachLogs.length === 0 ? (
          <DossierEmptyState
            icon="note"
            title={`هنوز یادداشتی برای «${selectedTrainee?.name || 'شاگرد'}» ثبت نشده است.`}
            hint="توصیه‌های تمرینی خود را از فرم بالا ثبت کنید."
          />
        ) : (
          <div className="flex flex-col gap-2">
            {coachLogs.map((log, idx) => (
              <motion.article
                key={log._id || idx}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.24, delay: reduce ? 0 : Math.min(idx, 6) * 0.035, ease: EASE }}
                className="flex flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--surface-3)] text-[var(--label-3)]" aria-hidden="true">
                    <Icon name="person" size={13} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-black text-[var(--label-2)]">
                      نویسنده: {log.author || 'مربی'}
                    </span>
                    <span className="block text-[10.5px] font-semibold tabular-nums text-[var(--label-3)]">
                      {toPersianDigits(log.date || '')}
                    </span>
                  </span>

                  {onDeleteCoachNote && (
                    <button
                      type="button"
                      onClick={() => onDeleteCoachNote(idx)}
                      aria-label="حذف این یادداشت"
                      title="حذف این یادداشت"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[var(--label-3)] transition-colors active:bg-[var(--red)]/10 active:text-[var(--red)]"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  )}
                </div>

                <p className="m-0 border-t border-[var(--sep)] pt-2 text-[12px] font-medium leading-7 text-[var(--label)]">
                  {log.text}
                </p>
              </motion.article>
            ))}
          </div>
        )}
      </DossierCard>
    </div>
  )
}
