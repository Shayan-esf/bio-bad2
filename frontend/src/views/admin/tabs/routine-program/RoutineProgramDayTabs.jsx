import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function RoutineProgramDayTabs({ routines, activeDayIdx, setActiveDayIdx, handleAddDay }) {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          روزها و جلسات تمرینی ({toPersianDigits(routines.length)} روز)
        </div>
        <button
          type="button"
          onClick={handleAddDay}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '6px 12px',
            borderRadius: 8,
            background: 'var(--surface)',
            border: '1px solid var(--sep)',
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--acc)',
            cursor: 'pointer',
          }}
        >
          <Icon name="plus" size={13} />
          <span>افزودن روز تمرینی</span>
        </button>
      </div>

      {/* Day Tabs */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {routines.map((r, idx) => (
          <button
            key={r.id || idx}
            type="button"
            onClick={() => setActiveDayIdx(idx)}
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              background: activeDayIdx === idx ? 'var(--acc)' : 'var(--surface)',
              color: activeDayIdx === idx ? 'var(--on-acc)' : 'var(--label-2)',
              border: '1px solid var(--sep)',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {r.name || `جلسه ${idx + 1}`}
          </button>
        ))}
      </div>
    </>
  )
}