import { t } from '../../../../lib/i18n/i18n.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import QueueRow from '../../../../components/plan/QueueRow.jsx'

// A coach week / rotation pass waiting in the queue. QueueRow renders the whole
// progress row itself (it reads queueView internally), so it is mounted once —
// not mapped per item — with the real `today` and its managed flag.
export default function RoutineQueueSection({ S, queue, managedQueue, onQueueStart, nav }) {
  if (!queue || !queue.items?.length) return null

  return (
    <section className="card card-activity mb-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CardIcon name="calendar" tone="mint" size="md" />
          <div className="min-w-0">
            <h2 className="text-[16px] font-extrabold tracking-tight text-[var(--label)]">صف نوبت تمرین</h2>
            <p className="mt-0.5 text-[13px] text-[var(--label-2)]">روتین‌های در انتظار چرخه تمرین</p>
          </div>
        </div>
        {managedQueue && (
          <button className="iconbtn sm flex-none" onClick={() => nav('/plan')} aria-label={t('Plan')} title={t('Plan')}>
            <Icon name="gear" />
          </button>
        )}
      </div>

      <QueueRow S={S} today={todayISO()} onStart={onQueueStart} managed={managedQueue} />
    </section>
  )
}
