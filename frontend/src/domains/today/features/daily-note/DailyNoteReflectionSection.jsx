import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { NOTE_MAX } from '../../../../lib/history/history.js'

const QUICK_PROMPTS = [
  'رکورد جدید وزنه',
  'خواب کمتر از ۶ ساعت',
  'تمرکز ذهنی بالا',
  'سفتی جزئی مفاصل',
  'انرژی عالی تا آخرین ست',
]

export default function DailyNoteReflectionSection({
  text,
  onChangeText,
  onSave,
  onClear,
  isLogged,
  isSaving,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const handleAppendPrompt = prompt => {
    const current = (text || '').trim()
    const next = current ? `${current} · ${prompt}` : prompt
    onChangeText(next.slice(0, NOTE_MAX))
  }

  return (
    <section className="card p-4 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs flex flex-col gap-3.5 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="note" tone="purple" size="md" />
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? '۵. یادداشت و تجربیات روز' : t('5. Personal Notes')}
            </h3>
            <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
              {isFa ? 'توضیحات تکمیلی عملکرد وزنه، خواب یا تغذیه' : t('Lifting feel, sensations and details')}
            </p>
          </div>
        </div>

        <span className="text-[11px] text-[var(--label-3)] tabular-nums font-bold">
          {isFa ? toPersianDigits(text.length) : text.length} / {isFa ? toPersianDigits(NOTE_MAX) : NOTE_MAX}
        </span>
      </div>

      {/* Quick Prompts Chips */}
      {isFa && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[11px] text-[var(--label-3)] shrink-0 font-bold">پیشنهاد سریع:</span>
          {QUICK_PROMPTS.map(p => (
            <button
              key={p}
              type="button"
              onClick={() => handleAppendPrompt(p)}
              className="px-2.5 py-1 rounded-xl text-[11px] bg-[var(--surface-2)]/70 hover:bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 transition-all cursor-pointer shrink-0 select-none active:scale-95"
            >
              + {p}
            </button>
          ))}
        </div>
      )}

      {/* Textarea */}
      <textarea
        value={text}
        maxLength={NOTE_MAX}
        onChange={e => onChangeText(e.target.value)}
        placeholder={isFa ? 'توضیحات تکمیلی درباره احساس تمرین، توان عضلانی، خواب یا تغذیه...' : t('Additional notes, lifting feel, sleep or nutrition...')}
        rows={3}
        className="input !min-h-[84px] !text-[13px] !p-3 !rounded-xl !bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5 focus:!bg-[var(--surface)] resize-none leading-relaxed"
      />

      {/* Action Buttons Row */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="btn primary !h-10 !px-5 !rounded-xl !text-xs !font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-purple-600/20 active:scale-95 transition-all"
        >
          <Icon name="check" style={{ fontSize: 14 }} />
          <span>{isSaving ? (isFa ? 'در حال ذخیره...' : 'Saving...') : (isFa ? 'ذخیره و همگام‌سازی با سرور' : t('Save & Sync'))}</span>
        </button>

        {isLogged && (
          <button
            type="button"
            onClick={onClear}
            className="px-3 py-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 border border-rose-500/20 transition-all cursor-pointer active:scale-95 shrink-0"
            title={isFa ? 'حذف یادداشت این روز' : t('Clear note')}
          >
            {isFa ? 'حذف این روز' : t('Clear')}
          </button>
        )}
      </div>
    </section>
  )
}
