import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/persian-date.js'

export default function CustomExerciseMistakesAndParams({
  draft,
  setDraft,
  updateMistake,
  removeMistake,
  addMistake,
  SectionHead,
  SECTION_CLASS,
  LABEL_CLASS,
  FIELD_CLASS,
}) {
  return (
    <>
      <div className="space-y-3.5 rounded-3xl border border-rose-500/20 bg-rose-500/5 p-3.5 sm:p-5">
        <SectionHead icon="xmark" tone="rose">
          نبایدها و اشتباهات رایج
        </SectionHead>
        <p className="m-0 text-[10.5px] font-medium text-[var(--label-2)]">
          در صفحه حرکت با هشدار قرمز نمایش داده می‌شود.
        </p>

        <div className="space-y-2">
          {draft.mistakes.map((mistake, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-rose-500/15 text-[11px] font-black text-rose-600 dark:text-rose-400">
                {fa(idx + 1)}
              </span>
              <input
                type="text"
                value={mistake}
                onChange={e => updateMistake(idx, e.target.value)}
                placeholder="مثال: قوس دادن شدید به کمر."
                aria-label={`خطای رایج ${idx + 1}`}
                className={`${FIELD_CLASS} min-w-0 flex-1 focus:border-rose-500`}
              />
              {draft.mistakes.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeMistake(idx)}
                  title="حذف این خطای رایج"
                  aria-label="حذف این خطای رایج"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                >
                  <Icon name="trash" size={14} />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addMistake}
          className="bank-lift flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-rose-500/40 bg-rose-500/5 text-xs font-black text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
        >
          <Icon name="plus" size={14} />
          <span>افزودن خطای رایج</span>
        </button>
      </div>

      <div className={SECTION_CLASS}>
        <SectionHead icon="sliders">پارامترها و توضیحات مربی</SectionHead>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="cex-tempo" className={LABEL_CLASS}>
              تمپو (Tempo)
            </label>
            <input
              id="cex-tempo"
              type="text"
              dir="ltr"
              value={draft.tempo}
              onChange={e => setDraft(prev => ({ ...prev, tempo: e.target.value }))}
              placeholder="3-0-1-0"
              className={`${FIELD_CLASS} text-left font-mono focus:border-amber-500`}
            />
          </div>

          <div>
            <label htmlFor="cex-rest" className={LABEL_CLASS}>
              استراحت (ثانیه)
            </label>
            <input
              id="cex-rest"
              type="number"
              inputMode="numeric"
              min="0"
              step="5"
              value={draft.rest}
              onChange={e => setDraft(prev => ({ ...prev, rest: e.target.value }))}
              placeholder="90"
              className={`${FIELD_CLASS} focus:border-amber-500`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cex-desc" className={LABEL_CLASS}>
            توضیحات مربی
          </label>
          <textarea
            id="cex-desc"
            rows={3}
            value={draft.desc}
            onChange={e => setDraft(prev => ({ ...prev, desc: e.target.value }))}
            placeholder="راهنمای اختصاصی برای اجرای بهتر این حرکت..."
            className="min-h-[88px] w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-base font-bold leading-relaxed text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] focus:border-amber-500 sm:text-xs"
          />
        </div>
      </div>
    </>
  )
}
