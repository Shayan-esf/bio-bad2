import React from 'react'
import AdminTraineeRow from './AdminTraineeRow.jsx'
import AdminTraineesEmptyState from './AdminTraineesEmptyState.jsx'

// Master table shell: header row, one row per trainee, or the empty-state row.
export default function AdminTraineesTable({ trainees = [], onEdit, onCompare, onOpenDossier, onExtend }) {
  return (
    <div
      style={{
        borderRadius: 16,
        background: 'var(--surface)',
        border: '1px solid var(--sep)',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
      }}
    >
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--sep)', color: 'var(--label-2)', fontWeight: 700, whiteSpace: 'nowrap' }}>
              <th style={{ padding: '12px 16px' }}>ورزشکار / شاگرد</th>
              <th style={{ padding: '12px 14px' }}>مربی مسئول</th>
              <th style={{ padding: '12px 14px' }}>برنامه فعال و پیشرفت دوره</th>
              <th style={{ padding: '12px 14px' }}>نرخ پایبندی و ارزیابی</th>
              <th style={{ padding: '12px 14px' }}>سهمیه جلسات و فعالیت</th>
              <th style={{ padding: '12px 16px', textAlign: 'center' }}>عملیات برنامه</th>
            </tr>
          </thead>
          <tbody>
            {trainees.length > 0 ? (
              trainees.map(t => (
                <AdminTraineeRow
                  key={t.id}
                  trainee={t}
                  onEdit={onEdit}
                  onCompare={onCompare}
                  onOpenDossier={onOpenDossier}
                  onExtend={onExtend}
                />
              ))
            ) : (
              <AdminTraineesEmptyState />
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
