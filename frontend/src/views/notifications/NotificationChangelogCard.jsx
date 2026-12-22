import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export default function NotificationChangelogCard({
  changelog,
  changelogExpanded,
  setChangelogExpanded,
  onDismiss,
}) {
  return (
    <article className="px-4 py-3.5 transition-colors hover:bg-[var(--surface-2)]/40">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/12">
          <IllustratedIcon name="sparkles" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 truncate text-[13.5px] font-extrabold text-[var(--label-1)]">
            {changelog.title}
          </h3>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--label-3)]">
            <span>{changelog.badgeText || t("Update")}</span>
            {changelog.version && (
              <>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="tabular-nums">{changelog.version}</span>
              </>
            )}
            {changelog.releaseDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{changelog.releaseDate}</span>
              </>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-[var(--label-3)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label-1)] cursor-pointer"
          aria-label={t('Dismiss')}
        >
          <Icon name="xmark" size={14} />
        </button>
      </div>

      {changelog.summary && (
        <p className="m-0 mt-2.5 text-[12.5px] leading-relaxed text-[var(--label-2)]">
          {changelog.summary}
        </p>
      )}

      {changelogExpanded && Array.isArray(changelog.added) && changelog.added.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-[var(--sep)] pt-3">
          {changelog.added.map((item, idx) => (
            <div key={idx} className="rounded-xl bg-[var(--surface-2)]/70 p-2.5">
              <div className="mb-0.5 flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-bold text-[var(--label-1)]">{item.title}</span>
                {item.tag && (
                  <span className="rounded-md bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--label-3)]">
                    {item.tag}
                  </span>
                )}
              </div>
              <p className="m-0 text-[12px] leading-normal text-[var(--label-2)]">{item.desc}</p>
            </div>
          ))}
        </div>
      )}

      {Array.isArray(changelog.added) && changelog.added.length > 0 && (
        <div className="mt-2.5">
          <button
            type="button"
            onClick={() => setChangelogExpanded(x => !x)}
            className="inline-flex items-center gap-1 rounded-xl border-0 bg-blue-500/10 px-3 py-1.5 text-[12px] font-bold text-blue-600 transition-colors hover:bg-blue-500/16 dark:text-blue-400 cursor-pointer"
          >
            <span>{changelogExpanded ? t("Close details") : t("View new features")}</span>
            <Icon name={changelogExpanded ? 'chevronUp' : 'chevronDown'} size={12} />
          </button>
        </div>
      )}
    </article>
  )
}
