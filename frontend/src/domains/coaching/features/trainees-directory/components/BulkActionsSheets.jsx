import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { TextArea } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import { STARTER_TEMPLATES } from '@domains/coaching/lib/coach-trainees-data.js'

const DEFAULT_REMINDER =
  'یادآوری ارزیابی هفتگی: لطفاً وزن ناشتا، درصد پایبندی به تمرین و رژیم و عکس‌های پیشرفت این هفته را ثبت کنید تا برنامه هفته آینده به‌روزرسانی شود.'

export function BulkCheckinReminderSheet({ count, onSend, close }) {
  const [message, setMessage] = useState(DEFAULT_REMINDER)

  const handleConfirm = () => {
    if (!message.trim()) return
    onSend?.(message.trim())
    close?.()
  }

  return (
    <SheetShell
      title="ارسال یادآوری چک‌این گروهی"
      subtitle={`ارسال ابلاغیه و یادآوری هفتگی برای ${toPersianDigits(count)} شاگرد انتخاب‌شده`}
      icon="clipboard"
      onClose={close}
      footer={
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={close}
            className="min-h-11 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-[12px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!message.trim()}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--acc)] px-4 text-[12.5px] font-black text-[var(--on-acc)] disabled:opacity-45"
          >
            <Icon name="checkCircle" size={15} />
            <span>ارسال برای {toPersianDigits(count)} شاگرد</span>
          </button>
        </div>
      }
    >
      <div className="space-y-2" dir="rtl">
        <label htmlFor="bulk-reminder-msg" className="block text-[11.5px] font-extrabold text-[var(--label-2)]">
          متن یادآوری (در پرونده و ابلاغیه هفتگی شاگردان ثبت می‌شود):
        </label>
        <TextArea
          id="bulk-reminder-msg"
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows={4}
        />
      </div>
    </SheetShell>
  )
}

export function BulkTemplateAssignSheet({ count, coachBankWorkouts = [], onApply, close }) {
  const options = [
    ...coachBankWorkouts
      .filter(item => Array.isArray(item.payload?.days) && item.payload.days.length > 0)
      .map(item => ({
        id: `bank_${item.id}`,
        title: item.title,
        subtitle: `${toPersianDigits(item.payload.days.length)} جلسه · بانک اختصاصی مربی`,
        days: item.payload.days,
        split: item.payload.split || item.title,
      })),
    ...STARTER_TEMPLATES.map(tpl => ({
      id: `starter_${tpl.id}`,
      title: tpl.title,
      subtitle: `${toPersianDigits((tpl.days || []).length)} جلسه · الگوی آماده`,
      days: tpl.days,
      split: tpl.title.split('(')[0].trim(),
    })),
  ]

  const [selectedId, setSelectedId] = useState(options[0]?.id || null)
  const chosen = options.find(o => o.id === selectedId) || null

  const handleConfirm = () => {
    if (!chosen) return
    onApply?.(chosen.days, chosen.split)
    close?.()
  }

  return (
    <SheetShell
      title="انتساب الگوی تمرینی گروهی"
      subtitle={`اعمال یک الگو برای ${toPersianDigits(count)} شاگرد انتخاب‌شده`}
      icon="barbell"
      onClose={close}
      footer={
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={close}
            className="min-h-11 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-[12px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!chosen}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--amber)] px-4 text-[12.5px] font-black text-[#20160a] disabled:opacity-45"
          >
            <Icon name="check" size={15} />
            <span>اعمال برای {toPersianDigits(count)} شاگرد</span>
          </button>
        </div>
      }
    >
      <div className="flex max-h-72 flex-col gap-1.5 overflow-y-auto" dir="rtl">
        {options.map(opt => {
          const active = opt.id === selectedId
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedId(opt.id)}
              aria-pressed={active}
              className={`flex min-h-[54px] items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-start transition-colors ${
                active
                  ? 'border-[var(--amber)] bg-[var(--amber)]/10'
                  : 'border-[var(--sep)] bg-[var(--surface-2)]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-black text-[var(--label)]">{opt.title}</div>
                <div className="truncate text-[10.5px] font-semibold text-[var(--label-3)]">{opt.subtitle}</div>
              </div>
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                  active
                    ? 'border-[var(--amber)] bg-[var(--amber)] text-[#20160a]'
                    : 'border-[var(--sep-strong)] bg-[var(--surface)]'
                }`}
                aria-hidden="true"
              >
                {active && <Icon name="check" size={12} />}
              </span>
            </button>
          )
        })}
      </div>
    </SheetShell>
  )
}
