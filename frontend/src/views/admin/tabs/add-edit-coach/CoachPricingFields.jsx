export default function CoachPricingFields({
  sessionPrice,
  setSessionPrice,
  monthlyPackagePrice,
  setMonthlyPackagePrice,
  vipPackagePrice,
  setVipPackagePrice,
  pkgRows,
  updatePkg,
}) {
  return (
    <>
      {/* Pricing Fields */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            نرخ هر جلسه خصوصی (تومان)
          </label>
          <input
            type="number"
            className="input"
            value={sessionPrice}
            onChange={e => setSessionPrice(e.target.value)}
            placeholder="350000"
            style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            پکیج ماهانه تمرین+تغذیه (تومان)
          </label>
          <input
            type="number"
            className="input"
            value={monthlyPackagePrice}
            onChange={e => setMonthlyPackagePrice(e.target.value)}
            placeholder="1200000"
            style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            پکیج VIP تمام‌عیار (تومان)
          </label>
          <input
            type="number"
            className="input"
            value={vipPackagePrice}
            onChange={e => setVipPackagePrice(e.target.value)}
            placeholder="2400000"
            style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>
      </div>

      {/* Package titles & descriptions — shown on the public coach profile */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          عنوان و توضیح پکیج‌های مربیگری (در پروفایل عمومی نمایش داده می‌شود)
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {pkgRows.map((pkg, index) => (
            <div
              key={pkg.id}
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                borderRadius: 12,
                padding: 10,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <input
                type="text"
                className="input"
                value={pkg.title}
                onChange={e => updatePkg(index, 'title', e.target.value)}
                placeholder="عنوان پکیج"
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label)', fontSize: 12.5, fontWeight: 700 }}
              />
              <textarea
                rows={2}
                className="input"
                value={pkg.desc}
                onChange={e => updatePkg(index, 'desc', e.target.value)}
                placeholder="توضیح کوتاه این پکیج"
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label)', resize: 'vertical', fontSize: 12 }}
              />
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
          قیمت هر پکیج از فیلدهای نرخ بالای همین فرم خوانده می‌شود.
        </div>
      </div>
    </>
  )
}