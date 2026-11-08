import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextArea } from '@shared/ui/controls.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import { COACH_AVAILABLE_TASKS, DIRECTIVE_PRESETS } from '../constants/checkin-presets.js'

export default function DirectiveEditorPanel({
  traineeName,
  directiveMessage,
  setDirectiveMessage,
  requiredTasks,
  onToggleTask,
  onSave,
  isSavingDirective,
  directiveNotice,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--amber)]/30 bg-[var(--amber)]/6 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
          <Icon name="bell" size={14} className="shrink-0 text-[var(--amber)]" />
          <span className="min-w-0">ابلاغیه و تکالیف هفته برای «{traineeName}»</span>
        </span>
        {directiveNotice && <StatusPill tone="ok" icon="check">{directiveNotice}</StatusPill>}
      </div>

      <DossierChipRail ariaLabel="قالب‌های آماده ابلاغیه">
        {DIRECTIVE_PRESETS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setDirectiveMessage(p)}
            title={p}
            className="dossier-chip"
          >
            <Icon name="plus" size={12} className="dossier-chip__icon" />
            قالب {toPersianDigits(idx + 1)}
          </button>
        ))}
      </DossierChipRail>

      <TextArea
        value={directiveMessage}
        onChange={e => setDirectiveMessage(e.target.value)}
        placeholder="دستورالعمل، تاکید روی ثبت وزن، رژیم یا تغییرات این هفته..."
        rows={3}
        aria-label="متن ابلاغیه هفته"
      />

      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-extrabold text-[var(--label-2)]">
          تکالیف الزامی ارزیابی هفته برای شاگرد:
        </span>
        <div className="grid grid-cols-1 gap-1.5 min-[520px]:grid-cols-2">
          {COACH_AVAILABLE_TASKS.map(task => {
            const isChecked = requiredTasks.includes(task.id)
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleTask(task.id)}
                aria-pressed={isChecked}
                className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2 text-start transition-colors ${
                  isChecked
                    ? 'border-[var(--amber)]/45 bg-[var(--surface)]'
                    : 'border-[var(--sep)] bg-[var(--surface-2)]/60 active:bg-[var(--surface-3)]'
                }`}
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                    isChecked
                      ? 'border-[var(--amber)] bg-[var(--amber)] text-white'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Icon name="check" size={12} />
                </span>
                <span className={`min-w-0 flex-1 text-[11.5px] font-bold leading-5 ${isChecked ? 'text-[var(--label)]' : 'text-[var(--label-2)]'}`}>
                  {task.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onSave}
        disabled={isSavingDirective}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--acc)] px-4 text-[12.5px] font-black text-[var(--on-acc)] transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        <Icon name={isSavingDirective ? 'repeat' : 'check'} size={16} className={isSavingDirective ? 'animate-spin' : ''} />
        {isSavingDirective ? 'در حال ذخیره...' : 'ثبت و ابلاغ به شاگرد'}
      </button>
    </div>
  )
}
