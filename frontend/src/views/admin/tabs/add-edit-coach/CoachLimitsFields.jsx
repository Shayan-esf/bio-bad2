export default function CoachLimitsFields({
  maxCapacity,
  setMaxCapacity,
  commissionPct,
  setCommissionPct,
  showInDedicatedSheet,
  setShowInDedicatedSheet,
}) {
  return (
    <>
      {/* Capacity & Platform Commission */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>حداکثر ظرفیت شاگردان</label>
          <input
            type="number"
            className="input"
            value={maxCapacity}
            onChange={e => setMaxCapacity(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>درصد کارمزد پلتفرم</label>
          <select
            value={commissionPct}
            onChange={e => setCommissionPct(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          >
            <option value="10">۱۰ درصد</option>
            <option value="15">۱۵ درصد</option>
            <option value="20">۲۰ درصد</option>
            <option value="25">۲۵ درصد</option>
          </select>
        </div>
      </div>

      {/* Show in Dedicated Sheet Switch */}
      <div
        style={{
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          borderRadius: 12,
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
            نمایش در صفحه «مربیان اختصاصی بیوپاد»
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
            اگر فعال باشد، کارت مربی در شیت تنظیمات و صفحه انتخاب مربی برای تمام کاربران به نمایش درمی‌آید.
          </div>
        </div>
        <input
          type="checkbox"
          checked={showInDedicatedSheet}
          onChange={e => setShowInDedicatedSheet(e.target.checked)}
          style={{ width: 20, height: 20, cursor: 'pointer', accentColor: 'var(--acc)' }}
        />
      </div>
    </>
  )
}