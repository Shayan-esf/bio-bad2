export default function CoachContentFields({
  services,
  setServices,
  galleryText,
  setGalleryText,
  galleryPreview,
  certificatesText,
  setCertificatesText,
  certificatesPreview,
}) {
  return (
    <>
      {/* Services — one per line, shown on the public profile */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          خدمات مربی (هر خط یک خدمت)
        </label>
        <textarea
          rows={4}
          className="input"
          value={services}
          onChange={e => setServices(e.target.value)}
          placeholder={'برنامه تمرینی اختصاصی\nرژیم غذایی هدفمند\nآنالیز فرم حرکات\nپشتیبانی هفتگی'}
          style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical' }}
        />
      </div>

      {/* Gallery — bento grid on the public profile */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          گالری تصاویر مربی (هر خط: آدرس عکس | عنوان اختیاری)
        </label>
        <textarea
          rows={4}
          className="input"
          value={galleryText}
          onChange={e => setGalleryText(e.target.value)}
          placeholder={'https://images.unsplash.com/photo-... | تمرین اسکوات\nhttps://images.unsplash.com/photo-... | سالن تمرین'}
          style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical', direction: 'ltr', textAlign: 'left' }}
        />
        {galleryPreview.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            {galleryPreview.map((item, index) => (
              <div
                key={`${item.url}-${index}`}
                title={item.caption || item.url}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-3)',
                  flexShrink: 0,
                }}
              >
                <img
                  src={item.url}
                  alt={item.caption || ''}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => { e.target.style.display = 'none' }}
                />
              </div>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
          تا ۸ عکس؛ در پروفایل حداکثر ۶ کاشی بنتو نمایش داده می‌شود. اگر خالی باشد، گالری در پروفایل مخفی می‌شود.
        </div>
      </div>

      {/* Certificates — shown on the public profile */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          مدارک و افتخارات (هر خط: عنوان | صادرکننده | سال)
        </label>
        <textarea
          rows={3}
          className="input"
          value={certificatesText}
          onChange={e => setCertificatesText(e.target.value)}
          placeholder={'مدرک بین‌المللی CrossFit L2 | CrossFit HQ | ۲۰۲۳\nمقام اول مسابقات کشوری | فدراسیون بدنسازی | ۱۴۰۲'}
          style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical' }}
        />
        {certificatesPreview.length > 0 && (
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
            {certificatesPreview.length} مدرک معتبر شناسایی شد.
          </div>
        )}
      </div>
    </>
  )
}