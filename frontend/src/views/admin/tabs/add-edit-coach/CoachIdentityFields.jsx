export default function CoachIdentityFields({
  photoUrl,
  setPhotoUrl,
  name,
  setName,
  specialty,
  setSpecialty,
  category,
  setCategory,
  bio,
  setBio,
}) {
  return (
    <>
      {/* Photo URL & Live Preview */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          آدرس عکس پرتره مربی (Photo / Avatar URL)
        </label>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            type="url"
            className="input"
            value={photoUrl}
            onChange={e => setPhotoUrl(e.target.value)}
            placeholder="https://images.unsplash.com/photo-..."
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              direction: 'ltr',
            }}
          />
          {photoUrl && (
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                overflow: 'hidden',
                border: '1px solid var(--sep)',
                flexShrink: 0,
              }}
            >
              <img
                src={photoUrl}
                alt="preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => { e.target.style.display = 'none' }}
              />
            </div>
          )}
        </div>
        <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
          عکس باکیفیت و ترجیحاً عمودی ورزشی برای نمایش بزرگ و جذاب روی کارت مربی.
        </div>
      </div>

      {/* Name */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          نام و نام خانوادگی مربی
        </label>
        <input
          type="text"
          className="input"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="مثال: استاد علی امینی"
          style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          required
        />
      </div>

      {/* Specialty & Category */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 10 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            تخصص و حوزه‌های تمرینی
          </label>
          <input
            type="text"
            className="input"
            value={specialty}
            onChange={e => setSpecialty(e.target.value)}
            placeholder="مثال: هایپرتروفی، فانکشنال، کراس‌فیت"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            دسته‌بندی
          </label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          >
            <option value="crossfit">کراس‌فیت و هایپرتروفی</option>
            <option value="corrective">اصلاحی و پیلاتس</option>
            <option value="bodybuilding">فیزیک و بادی‌بیلدینگ</option>
          </select>
        </div>
      </div>

      {/* Bio */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          بیوگرافی و افتخارات رسمی فدراسیون
        </label>
        <textarea
          rows={2}
          className="input"
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="سوابق قهرمانی، مدارک فدراسیون بین‌المللی و تجربیات هدایت ورزشکاران..."
          style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical' }}
        />
      </div>
    </>
  )
}