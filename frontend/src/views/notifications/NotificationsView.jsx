import { useNavigate } from 'react-router-dom'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import NotificationSettingsSheet, { NOTIFICATION_CATEGORIES } from './components/NotificationSettingsSheet.jsx'
import NotificationChangelogCard from './NotificationChangelogCard.jsx'
import NotificationRow from './NotificationRow.jsx'
import { useNotificationsState } from './useNotificationsState.js'

const CATEGORY_ARTWORK = Object.fromEntries(NOTIFICATION_CATEGORIES.map(({ key, icon }) => [key, icon]))

export default function NotificationsView() {
  const nav = useNavigate()
  const {
    isFa, S, update, toast, openSheet,
    activeTab, setActiveTab, loading, filters, handleFiltersChange,
    changelog, changelogExpanded, setChangelogExpanded, showChangelog,
    urgentSmartEvents, urgentAnnouncements, generalSmartEvents, generalAnnouncements,
    urgentCount, remindersCount, updatesCount, totalCount,
    handleDismissSmartEvent, handleDismissAnnouncement, handleDismissChangelog,
    handleClearAll, handleSmartAction,
  } = useNotificationsState(nav)

  const openNotificationSettings = () => {
    openSheet?.(close => (
      <NotificationSettingsSheet
        initialFilters={filters}
        onFiltersChange={handleFiltersChange}
        onClose={close}
        isFa={isFa}
        nav={nav}
        S={S}
        update={update}
        toast={toast}
      />
    ))
  }

  const formatDate = value => {
    if (!value) return ''
    try {
      return isFa ? toPersianDigits(new Date(value).toLocaleDateString('fa-IR')) : new Date(value).toLocaleDateString()
    } catch { return '' }
  }

  const categoryLabels = {
    workout: t("Workout"),
    remarketing: t("Special Offer"),
    weight: t("Weight Tracking"),
    calorie: t("Nutrition"),
    gym: t("Gym Membership"),
    health: t("Recovery"),
  }
  const num = v => (isFa ? toPersianDigits(v) : String(v))

  const tabs = [
    { id: 'all', label: isFa ? 'همه' : 'All', count: totalCount },
    ...(urgentCount > 0 ? [{ id: 'urgent', label: isFa ? 'فوری' : 'Urgent', count: urgentCount }] : []),
    ...(remindersCount > 0 ? [{ id: 'reminders', label: isFa ? 'یادآورها' : 'Reminders', count: remindersCount }] : []),
    ...(updatesCount > 0 ? [{ id: 'updates', label: isFa ? 'بروزرسانی' : 'Updates', count: updatesCount }] : []),
  ]
  const effectiveTab = tabs.some(tab => tab.id === activeTab) ? activeTab : 'all'
  const showUrgentBlock = urgentCount > 0 && (effectiveTab === 'all' || effectiveTab === 'urgent')
  const showRemindersBlock = remindersCount > 0 && (effectiveTab === 'all' || effectiveTab === 'reminders')
  const showUpdatesBlock = updatesCount > 0 && (effectiveTab === 'all' || effectiveTab === 'updates')

  return (
    <div className="narrow pb-14">
      <PageHeader
        title={t('Notifications')}
        icon="bell"
        iconColor="amber"
        showBack
        backTo="/home"
        actions={
          <button
            type="button"
            onClick={openNotificationSettings}
            className="iconbtn text-[var(--label-2)] hover:text-[var(--label-1)]"
            aria-label={t("Notification filters")}
            title={t("Notification filters")}
          >
            <Icon name="sliders" size={17} />
          </button>
        }
      />

      {!loading && totalCount > 0 && (
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto py-0.5" role="tablist" aria-label={isFa ? 'فیلتر اعلان‌ها' : 'Notification tabs'}>
            {tabs.map(tab => {
              const isActive = effectiveTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[var(--label-1)] bg-[var(--label-1)] text-[var(--surface)]'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label-1)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10.5px] font-bold tabular-nums ${isActive ? 'opacity-75' : 'text-[var(--label-3)]'}`}>{num(tab.count)}</span>
                </button>
              )
            })}
          </div>
          <button type="button" onClick={handleClearAll} className="shrink-0 rounded-xl border-0 bg-transparent px-2 py-1 text-[11.5px] font-bold text-[var(--label-3)] transition-colors hover:text-[var(--label-1)] cursor-pointer">
            {isFa ? 'پاک کردن' : 'Clear'}
          </button>
        </div>
      )}

      {loading && (
        <div className="overflow-hidden rounded-[22px] border border-[var(--sep)] bg-[var(--surface)] divide-y divide-[var(--sep)]" aria-busy="true">
          {[0, 1, 2].map(i => (
            <div key={i} className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-xl bg-[var(--surface-2)]" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-1/3 animate-pulse rounded-md bg-[var(--surface-2)]" />
                  <div className="h-2.5 w-1/4 animate-pulse rounded-md bg-[var(--surface-2)]" />
                </div>
              </div>
              <div className="mt-3 h-3 w-5/6 animate-pulse rounded-md bg-[var(--surface-2)]" />
            </div>
          ))}
        </div>
      )}

      {!loading && totalCount > 0 && (
        <div className="space-y-5">
          {showUrgentBlock && (
            <section>
              {effectiveTab === 'all' && <h2 className="m-0 mb-2 px-1 text-[12px] font-extrabold text-rose-600 dark:text-rose-400">{isFa ? 'فوری' : 'Urgent'}</h2>}
              <div className="overflow-hidden rounded-[22px] border border-rose-500/20 bg-[var(--surface)] divide-y divide-[var(--sep)]">
                {urgentAnnouncements.map(item => (
                  <NotificationRow key={item.id || item.createdAt} tone="red" icon="warning" urgent categoryLabel={t("Urgent")} title={item.title} desc={item.content || item.body || item.text} meta={formatDate(item.createdAt)} onDismiss={e => handleDismissAnnouncement(e, item.id || item.createdAt)} isFa={isFa} />
                ))}
                {urgentSmartEvents.map(event => (
                  <NotificationRow key={event.id} tone={event.tone || 'red'} icon={CATEGORY_ARTWORK[event.category] || event.icon || 'warning'} urgent categoryLabel={categoryLabels[event.category] || t("Urgent Alert")} title={isFa ? (event.titleFa || event.title) : (event.titleEn || event.title)} desc={isFa ? (event.descFa || event.desc || event.message) : (event.descEn || event.desc || event.message)} actionLabel={isFa ? (event.actionLabelFa || event.actionLabel) : (event.actionLabelEn || event.actionLabel)} onAction={() => handleSmartAction(event)} onDismiss={e => handleDismissSmartEvent(e, event.id)} isFa={isFa} />
                ))}
              </div>
            </section>
          )}

          {showRemindersBlock && (
            <section>
              {effectiveTab === 'all' && <h2 className="m-0 mb-2 px-1 text-[12px] font-extrabold text-[var(--label-3)]">{isFa ? 'یادآورها' : 'Reminders'}</h2>}
              <div className="overflow-hidden rounded-[22px] border border-[var(--sep)] bg-[var(--surface)] divide-y divide-[var(--sep)]">
                {generalSmartEvents.map(event => (
                  <NotificationRow key={event.id} tone={event.tone || 'blue'} icon={CATEGORY_ARTWORK[event.category] || event.icon || 'bell'} categoryLabel={categoryLabels[event.category] || t("Smart Event")} title={isFa ? (event.titleFa || event.title) : (event.titleEn || event.title)} desc={isFa ? (event.descFa || event.desc || event.message) : (event.descEn || event.desc || event.message)} actionLabel={isFa ? (event.actionLabelFa || event.actionLabel) : (event.actionLabelEn || event.actionLabel)} onAction={() => handleSmartAction(event)} onDismiss={e => handleDismissSmartEvent(e, event.id)} isFa={isFa} />
                ))}
              </div>
            </section>
          )}

          {showUpdatesBlock && (
            <section>
              {effectiveTab === 'all' && <h2 className="m-0 mb-2 px-1 text-[12px] font-extrabold text-[var(--label-3)]">{isFa ? 'بروزرسانی‌ها و اطلاعیه‌ها' : 'Updates & Notices'}</h2>}
              <div className="overflow-hidden rounded-[22px] border border-[var(--sep)] bg-[var(--surface)] divide-y divide-[var(--sep)]">
                {showChangelog && (
                  <NotificationChangelogCard changelog={changelog} changelogExpanded={changelogExpanded} setChangelogExpanded={setChangelogExpanded} onDismiss={handleDismissChangelog} />
                )}
                {generalAnnouncements.map(item => (
                  <NotificationRow key={item.id || item.createdAt} tone="blue" icon="announcement" categoryLabel={t("Notice")} title={item.title} desc={item.content || item.body || item.text} meta={formatDate(item.createdAt)} onDismiss={e => handleDismissAnnouncement(e, item.id || item.createdAt)} isFa={isFa} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {!loading && totalCount === 0 && (
        <div className="my-6 flex flex-col items-center justify-center rounded-[24px] border border-dashed border-[var(--sep)] bg-[var(--surface)] px-6 py-14 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-2)]">
            <IllustratedIcon name="checkCircle" size={34} />
          </div>
          <h3 className="m-0 mb-1 text-[15px] font-extrabold text-[var(--label-1)]">{isFa ? 'همه‌چیز مرتب است' : t("No notifications")}</h3>
          <p className="m-0 max-w-xs text-[12.5px] leading-relaxed text-[var(--label-3)]">
            {isFa ? 'اعلان، یادآور تمرین یا هشدار جدیدی ندارید.' : 'You have no new alerts, reminders, or updates right now.'}
          </p>
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <button type="button" onClick={openNotificationSettings} className="inline-flex items-center gap-1.5 border-0 bg-transparent px-3 py-1.5 text-[12px] font-semibold text-[var(--label-3)] transition-colors hover:text-[var(--label-1)] cursor-pointer">
          <Icon name="sliders" size={13} />
          <span>{t("Notification settings & filters")}</span>
        </button>
      </div>
    </div>
  )
}
