import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { getShareTheme } from './share-card-model.js'

function entryDate(createdAt, isFa) {
  const date = new Date(createdAt || Date.now())
  if (!isFa) return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'short' })
}

export function ShareCardActions({
  theme,
  busy,
  onDownload,
  onShareImage,
  onCopyImage,
  onCopyText,
  onSaveEntry,
  onReset,
}) {
  return (
    <section className="flex flex-col gap-2">
      <button
        type="button"
        onClick={onDownload}
        disabled={busy}
        className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 text-[13px] font-black text-white shadow-md transition-all active:scale-[0.99] disabled:opacity-60"
        style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})` }}
      >
        <Icon name={busy ? 'hourglass' : 'download'} size={16} />
        <span>{t("Save card image")}</span>
      </button>
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={onShareImage}
          aria-label={t("Share image")}
          disabled={busy}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-bold text-slate-700 transition-all active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
        >
          <Icon name="share" size={13} />
          <span>{t("Share")}</span>
        </button>
        <button
          type="button"
          onClick={onCopyImage}
          disabled={busy}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-bold text-slate-700 transition-all active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
        >
          <Icon name="image" size={13} />
          <span>{t("Copy image")}</span>
        </button>
        <button
          type="button"
          onClick={onCopyText}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-bold text-slate-700 transition-all active:scale-[0.98] dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
        >
          <Icon name="copy" size={13} />
          <span>{t("Copy text")}</span>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={onSaveEntry}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-[11px] font-bold text-white transition-all active:scale-[0.98] dark:bg-white dark:text-slate-900"
        >
          <Icon name="bookmark" size={13} />
          <span>{t("Save to timeline")}</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-[11px] font-bold text-slate-600 transition-all active:scale-[0.98] dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300"
        >
          <Icon name="reset" size={13} />
          <span>{t("Reset")}</span>
        </button>
      </div>
    </section>
  )
}

export function ShareCardTimeline({ mine, isFa, num, onDelete }) {
  if (mine.length === 0) return null
  return (
    <section className="border-t border-slate-200/70 pt-3 dark:border-white/10">
      <div className="mb-2 text-[10px] font-bold text-slate-400 dark:text-slate-500">
        {isFa ? `گاه‌شمار این کارنامه · ${num(mine.length)} ثبت` : `This report's timeline · ${mine.length} entries`}
      </div>
      <div className="flex flex-col gap-2">
        {mine.slice(0, 4).map((entry) => (
          <div
            key={entry.id}
            className="flex items-start gap-2 rounded-xl border border-slate-200/60 bg-white p-2.5 dark:border-white/5 dark:bg-slate-900/50"
          >
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
              style={{ background: `linear-gradient(140deg, ${getShareTheme(entry.themeId).accent}, ${getShareTheme(entry.themeId).accent2})` }}
              aria-hidden="true"
            >
              <Icon name="bookmark" size={12} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10.5px] font-black text-slate-800 dark:text-slate-100">
                <span className="truncate">{entry.stageLabel || entry.valueText}</span>
                <span className="whitespace-nowrap font-semibold text-slate-400">· {entryDate(entry.createdAt, isFa)}</span>
                {entry.stamp && <span aria-hidden="true">{entry.stamp}</span>}
              </div>
              {entry.note && (
                <p className="m-0 mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{entry.note}</p>
              )}
            </div>
            {entry.photo && (
              <img src={entry.photo} alt="" className="h-9 w-9 shrink-0 rounded-lg border border-slate-200/60 object-cover dark:border-white/10" />
            )}
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              aria-label={t("Remove this entry")}
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Icon name="trash" size={12} />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
