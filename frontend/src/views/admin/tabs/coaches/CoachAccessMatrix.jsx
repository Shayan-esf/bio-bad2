import Icon from '@shared/ui/Icon.jsx'
import { CharacterAvatar } from '@domains/companion/index.js'
import { coachHasFeature } from '@domains/coaching/lib/coach-access.js'
import { COACH_MODULES } from './coach-feature-modules.js'
import { Toggle } from './CoachAccessControls.jsx'

const GREEN = '#059669'
const INDIGO = '#6366F1'

export default function CoachAccessMatrix({
  coaches,
  loading,
  groupCounts,
  selectedIds,
  selectedCount,
  columnBusy,
  busyCell,
  onToggleSelect,
  onColumnApply,
  onCellToggle,
}) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, overflow: 'hidden' }}>
      {loading ? (
        <div style={{ height: 160, background: 'var(--surface-2)', opacity: 0.6, animation: 'pulse 1.4s ease-in-out infinite' }} />
      ) : coaches.length === 0 ? (
        <div style={{ padding: 44, textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--label-3)' }}>
          مربیای ثبت نشده است
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 1640 }}>
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--surface-2)', borderBottom: '1px solid var(--sep)', minWidth: 190 }} />
                {Object.entries(groupCounts).map(([group, count]) => (
                  <th key={group} colSpan={count} style={{ padding: '7px 10px', textAlign: 'center', fontSize: 10, fontWeight: 900, color: 'var(--label-3)', background: 'var(--surface-2)', borderBottom: '1px solid var(--sep)', borderInlineStart: '1px solid var(--sep)' }}>
                    {group}
                  </th>
                ))}
              </tr>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--surface-2)', padding: '10px 14px', textAlign: 'right', fontSize: 11, fontWeight: 900, color: 'var(--label-2)', borderBottom: '1px solid var(--sep)', minWidth: 190 }}>
                  مربی
                </th>
                {COACH_MODULES.map(m => (
                  <th
                    key={m.id}
                    title={`${m.label}${m.core ? ' — همیشه فعال' : ''}`}
                    style={{ padding: '8px 8px', textAlign: 'center', fontSize: 10.5, fontWeight: 800, color: m.core ? 'var(--label-3)' : 'var(--label-2)', borderBottom: '1px solid var(--sep)', background: 'var(--surface-2)', minWidth: 96, verticalAlign: 'top' }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <Icon name={m.core ? 'lock' : m.icon} size={15} />
                      <span>{m.label}</span>
                      {m.core ? (
                        <span style={{ fontSize: 8.5, fontWeight: 900, color: 'var(--label-3)', background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 999, padding: '1px 6px' }}>هسته</span>
                      ) : (
                        <div style={{ display: 'flex', gap: 3 }}>
                          <button
                            type="button"
                            disabled={!selectedCount || columnBusy !== null}
                            onClick={() => onColumnApply(m.id, true)}
                            aria-label={`فعالکردن ${m.label} برای انتخابشدهها`}
                            title="فعال برای انتخابشدهها"
                            style={{ width: 20, height: 18, borderRadius: 6, border: '1px solid var(--sep)', background: 'var(--surface)', color: GREEN, cursor: selectedCount ? 'pointer' : 'default', opacity: selectedCount && !columnBusy ? 1 : 0.4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Icon name="checkCircle" size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={!selectedCount || columnBusy !== null}
                            onClick={() => onColumnApply(m.id, false)}
                            aria-label={`غیرفعالکردن ${m.label} برای انتخابشدهها`}
                            title="غیرفعال برای انتخابشدهها"
                            style={{ width: 20, height: 18, borderRadius: 6, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label-3)', cursor: selectedCount ? 'pointer' : 'default', opacity: selectedCount && !columnBusy ? 1 : 0.4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Icon name="xmark" size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {coaches.map(coach => (
                <tr key={coach.id} style={{ background: selectedIds.has(coach.id) ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                  <td style={{ position: 'sticky', left: 0, background: 'var(--surface)', padding: '10px 14px', borderBottom: '1px solid var(--sep)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(coach.id)}
                        onChange={() => onToggleSelect(coach.id)}
                        aria-label={`انتخاب ${coach.name}`}
                        style={{ accentColor: INDIGO, width: 15, height: 15, cursor: 'pointer' }}
                      />
                      <div style={{
                        width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                        background: coach.photoUrl ? undefined : 'var(--surface-2)', border: '1px solid var(--sep)',
                        overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 11, fontWeight: 900, color: 'var(--label-2)',
                      }}>
                        {coach.photoUrl ? (
                          <img src={coach.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : coach.avatarId ? (
                          <CharacterAvatar id={coach.avatarId} size={30} ring={false} />
                        ) : (
                          (coach.name || 'م').trim().charAt(0)
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 130 }}>
                          {coach.name}
                        </div>
                        <div style={{ fontSize: 9.5, fontWeight: 600, color: 'var(--label-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 130 }}>
                          {coach.specialty || '–'}
                        </div>
                      </div>
                    </div>
                  </td>
                  {COACH_MODULES.map(m => (
                    <td key={m.id} style={{ padding: '10px 8px', borderBottom: '1px solid var(--sep)', textAlign: 'center' }}>
                      {m.core ? (
                        <Icon name="lock" size={13} style={{ color: 'var(--label-3)', opacity: 0.55 }} />
                      ) : (
                        <Toggle
                          on={coachHasFeature(coach, m.id)}
                          disabled={busyCell === `${coach.id}:${m.id}`}
                          label={`${m.label} برای ${coach.name}`}
                          onToggle={() => onCellToggle(coach, m.id)}
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
