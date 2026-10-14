import { t } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { glyphOf } from '../../../../lib/app/glyphs.js'
import { trRoutineName } from '../../../../lib/i18n/format.js'
import Icon from '../../../../components/ui/Icon.jsx'
import QueueRow from '../../../../components/plan/QueueRow.jsx'

export default function RoutineQueueSection({ S, queue, managedQueue, onQueueStart, nav }) {
  if (!queue || !queue.items?.length) return null

  return (
    <div className="card card-activity" style={{ marginBottom: 12 }}>
      <div className="card-header" style={{ marginBottom: 8 }}>
        <div className="card-title-wrap">
          <span className="card-icon-squircle mint">
            <Icon name="calendar" />
          </span>
          <div>
            <h2 style={{ margin: 0, fontSize: 16 }}>صف نوبت تمرین</h2>
            <div className="muted small" style={{ marginTop: 2 }}>روتین‌های در انتظار چرخه تمرین</div>
          </div>
        </div>
        {managedQueue && (
          <button className="iconbtn sm" onClick={() => nav('/plan')} aria-label={t('Plan')} title={t('Plan')}>
            <Icon name="gear" />
          </button>
        )}
      </div>

      <div className="queue-list">
        {queue.items.map((item, idx) => (
          <QueueRow
            key={item.id}
            item={item}
            idx={idx}
            S={S}
            onStart={onQueueStart}
          />
        ))}
      </div>
    </div>
  )
}
