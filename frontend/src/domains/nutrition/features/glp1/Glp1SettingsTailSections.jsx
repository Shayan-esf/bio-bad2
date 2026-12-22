import { Link } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { useUI } from '@store/ui/useUI.js'
import { addonsInGroup } from '@domains/addons/lib/addons-data.js'
import { INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import Glp1ReminderSheet from './Glp1ReminderSheet.jsx'
import { PANEL, choice, formatDate, CollapsibleChoiceRow } from './Glp1SettingsWidgets.jsx'

const RELATED_ADDONS = addonsInGroup('nutrition').filter(addon => addon.id !== 'glp1')

export default function Glp1SettingsTailSections({
  protocol,
  weeklyReminder,
  reminderSummary,
  saveProtocol,
  preferredSites,
  openField,
  toggleField,
  togglePreferredSite,
  archivedCourses,
}) {
  return (
    <>
      <section className={PANEL}>
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl text-start focus-visible:outline-2 focus-visible:outline-blue-500"
          aria-haspopup="dialog"
          onClick={() => useUI.getState().openSheet(close => (
            <Glp1ReminderSheet protocol={protocol} weekly={weeklyReminder} onSave={saveProtocol} close={close} />
          ))}
        >
          <CardIcon name="bell" tone="blue" size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-black text-(--label)">یادآور تزریق</span>
            <span className="mt-0.5 block text-xs text-(--label-2)">{reminderSummary}</span>
          </span>
          <Icon name="chevronLeft" size={16} className="shrink-0 text-(--label-2)" />
        </button>
      </section>

      <section className={PANEL} aria-label="موضع‌های ترجیحی تزریق">
        <header className="flex items-start gap-2.5">
          <CardIcon name="target" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">موضع‌های ترجیحی چرخش تزریق</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">نواحی مورد نظر برای پیشنهاد خودکار چرخش محل تزریق</p>
          </div>
        </header>
        <CollapsibleChoiceRow
          label="نواحی انتخاب‌شده"
          valueLabel={`${fa(preferredSites.length)} موضع`}
          open={openField === 'preferredSites'}
          onToggle={() => toggleField('preferredSites')}
        >
          <div className="grid grid-cols-2 gap-2">
            {INJECTION_SITES.map(site => {
              const selected = preferredSites.includes(site.id)
              return (
                <button
                  key={site.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => togglePreferredSite(site.id)}
                  className={choice(selected)}
                >
                  {site.labelFa}
                </button>
              )
            })}
          </div>
        </CollapsibleChoiceRow>
      </section>

      {archivedCourses.length > 0 && (
        <section className={PANEL}>
          <details>
            <summary className="cursor-pointer text-xs font-bold text-(--label-2)">
              دوره‌های آرشیوشده ({fa(archivedCourses.length)} دوره)
            </summary>
            <ul className="m-0 mt-2 list-none divide-y divide-(--sep) p-0">
              {archivedCourses.map(item => (
                <li key={item.id} className="py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-(--label)">{item.courseTitle} · {item.drugName}</strong>
                    <span className="text-[11px] text-(--label-2)">{fa(item.totalShots)} تزریق</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-(--label-2)">
                    آرشیو شده در {formatDate(item.archivedAt)}
                    {item.lastDoseMg ? ` · آخرین دوز ${fa(item.lastDoseMg)} میلی‌گرم` : ''}
                  </div>
                </li>
              ))}
            </ul>
          </details>
        </section>
      )}

      <details className="card p-4 sm:p-5">
        <summary className="cursor-pointer rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-blue-500">
          افزودنی‌های مرتبط با تغذیه
        </summary>
        <p className="m-0 mt-1 text-[11px] text-(--label-2)">سایر ابزارهای مرتبط با تغذیه و کنترل وزن در اپلیکیشن</p>
        <ul className="m-0 mt-2 list-none divide-y divide-(--sep) p-0">
          {RELATED_ADDONS.map(addon => (
            <li key={addon.id}>
              <Link
                to={`/addons/${addon.id}`}
                className="flex min-h-11 items-center gap-2 rounded-lg py-2 text-xs font-semibold hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:text-blue-300"
              >
                <Icon name={addon.icon} size={16} className="shrink-0 text-(--label-2)" />
                <span className="flex-1">{addon.name}</span>
                <Icon name="chevronLeft" size={14} className="shrink-0 text-(--label-2)" />
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </>
  )
}
