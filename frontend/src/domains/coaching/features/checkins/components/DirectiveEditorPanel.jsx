import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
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
    <div className="coach-directive">
      <div className="coach-directive__head">
        <span className="flex items-center gap-1.5">
          <Icon name="bell" size={14} className="text-[var(--amber)]" />
          ابلاغیه و تکالیف هفته برای «{traineeName}»
        </span>
        {directiveNotice && <StatusPill tone="ok" icon="check">{directiveNotice}</StatusPill>}
      </div>

      {/* Directive Presets */}
      <div className="coach-review__presets" role="group" aria-label="قالب‌های آماده ابلاغیه">
        {DIRECTIVE_PRESETS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setDirectiveMessage(p)}
            className="coach-review__preset"
          >
            قالب {toPersianDigits(idx + 1)}
          </button>
        ))}
      </div>

      <textarea
        value={directiveMessage}
        onChange={e => setDirectiveMessage(e.target.value)}
        placeholder="دستورالعمل، تاکید روی ثبت وزن، رژیم یا تغییرات این هفته..."
        rows={2}
        className="field area"
      />

      {/* Required Tasks Checkboxes */}
      <div>
        <span className="coach-review__label">تکالیف الزامی ارزیابی هفته برای شاگرد:</span>
        <div className="coach-directive__tasks">
          {COACH_AVAILABLE_TASKS.map(task => {
            const isChecked = requiredTasks.includes(task.id)
            return (
              <label
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`coach-directive__task${isChecked ? ' is-on' : ''}`}
              >
                <span aria-hidden="true">{isChecked ? '☑' : '☐'}</span>
                <span>{task.label}</span>
              </label>
            )
          })}
        </div>
      </div>

      <Button
        variant="primary"
        type="button"
        icon={isSavingDirective ? 'repeat' : 'check'}
        onClick={onSave}
        disabled={isSavingDirective}
        className="coach-directive__save"
      >
        {isSavingDirective ? 'در حال ذخیره...' : 'ثبت و ابلاغ به شاگرد'}
      </Button>
    </div>
  )
}
