import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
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
    <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/10 via-[var(--surface-2)] to-emerald-500/10 border border-blue-500/25 space-y-3 pt-3 mt-2">
      <div className="flex items-center justify-between">
        <span className="font-black text-xs text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
          <span>✍️</span>
          <span>تدوین ابلاغیه و پیام هفتگی مربی برای «{traineeName}»:</span>
        </span>
        {directiveNotice && (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {directiveNotice}
          </span>
        )}
      </div>

      {/* Directive Presets */}
      <div className="flex flex-wrap gap-1.5">
        {DIRECTIVE_PRESETS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setDirectiveMessage(p)}
            className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[var(--label-2)] cursor-pointer"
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
        className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none resize-none"
      />

      {/* Required Tasks Checkboxes */}
      <div>
        <span className="font-bold text-[11px] text-[var(--label-3)] block mb-1.5">
          تکالیف الزامی ارزیابی هفته برای شاگرد:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {COACH_AVAILABLE_TASKS.map(task => {
            const isChecked = requiredTasks.includes(task.id)
            return (
              <label
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`p-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-all flex items-center gap-2 select-none ${
                  isChecked
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)]'
                }`}
              >
                <span>{isChecked ? '☑' : '☐'}</span>
                <span>{task.label}</span>
              </label>
            )
          })}
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onSave}
          disabled={isSavingDirective}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs cursor-pointer shadow-xs disabled:opacity-50 flex items-center gap-1.5"
        >
          {isSavingDirective ? (
            <>
              <Icon name="refreshCw" size={13} className="animate-spin" />
              <span>در حال ذخیره...</span>
            </>
          ) : (
            <>
              <span>📤</span>
              <span>ثبت و ابلاغ فوری به شیت شاگرد</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
