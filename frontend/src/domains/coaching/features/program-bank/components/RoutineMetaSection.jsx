import Icon from '@shared/ui/Icon.jsx'
import { CATEGORIES } from './ExerciseGifThumb.jsx'

export function RoutineMetaSection({ draft, setDraft, setError, isEdit, starterSplits, onLoadTemplate }) {
  return (
    <section className="bank-rise space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
        <span className="grid h-7 w-7 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
          <Icon name="bookmark" size={14} />
        </span>
        <span>شناسنامه برنامه</span>
      </div>

      <div className="space-y-3">
        <div>
          <label htmlFor="routine-title" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
            نام برنامه / اسپلیت *
          </label>
          <input
            id="routine-title"
            type="text"
            value={draft.title}
            onChange={event => {
              setDraft(current => ({ ...current, title: event.target.value }))
              setError('')
            }}
            placeholder="مثال: اسپلیت ۴ روزه هایپرتروفی مربی (Upper/Lower)"
            className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[13px] font-bold text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] focus:border-amber-500"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-[11px] font-bold text-[var(--label-2)]">دسته‌بندی</span>
          <div className="bank-scroll-x flex gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map(category => {
              const isActive = draft.category === category.id
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setDraft(current => ({ ...current, category: category.id }))}
                  aria-pressed={isActive}
                  className={`bank-lift h-9 shrink-0 rounded-xl px-3 text-[11px] font-bold ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/25'
                      : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  {category.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label htmlFor="routine-desc" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
            توضیحات و اهداف روتین
          </label>
          <input
            id="routine-desc"
            type="text"
            value={draft.desc}
            onChange={event => setDraft(current => ({ ...current, desc: event.target.value }))}
            placeholder="توضیح کوتاه پیرامون متدولوژی، سیستم تمرینی و سطح ورزشکار..."
            className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs text-[var(--label)] outline-none transition-colors placeholder:text-[var(--label-3)] focus:border-amber-500"
          />
        </div>

        {!isEdit && starterSplits.length > 0 && (
          <div className="rounded-2xl border border-dashed border-amber-500/35 bg-amber-500/5 p-3">
            <label htmlFor="starter-template" className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-amber-700 dark:text-amber-300">
              <Icon name="bolt" size={13} />
              <span>شروع سریع از اسپلیت پایه</span>
            </label>
            <select
              id="starter-template"
              value=""
              onChange={event => onLoadTemplate(event.target.value)}
              className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label-2)] outline-none focus:border-amber-500"
            >
              <option value="">یک اسپلیت آماده را به‌عنوان پیش‌نویس بارگذاری کنید…</option>
              {starterSplits.map(split => (
                <option key={split.id} value={split.id}>
                  {split.title}
                </option>
              ))}
            </select>
            <p className="m-0 mt-1.5 text-[10px] leading-4 text-[var(--label-3)]">
              روزها و حرکات اسپلیت انتخابی در پیش‌نویس کپی می‌شود؛ سپس آزادانه ویرایش کنید.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
