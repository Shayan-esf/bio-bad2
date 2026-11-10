import CustomSelect from '../../components/CustomSelect.jsx'

export default function RoutineProgramMetaFields({
  name,
  setName,
  nameFa,
  setNameFa,
  description,
  setDescription,
  difficulty,
  setDifficulty,
  daysPerWeek,
  setDaysPerWeek,
  published,
  setPublished,
}) {
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="adm-field-label">نام فارسی برنامه (Persian Name) *</label>
          <input
            type="text"
            placeholder="مثال: برنامه تفکیکی پوش پول لگز (PPL)"
            value={nameFa}
            onChange={e => setNameFa(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 10,
              background: 'var(--surface-2)',
              border: '1.5px solid var(--sep)',
              fontSize: 13,
              color: 'var(--label)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
            required
          />
        </div>

        <div>
          <label className="adm-field-label">نام انگلیسی برنامه (English Name) *</label>
          <input
            type="text"
            dir="ltr"
            placeholder="e.g. Push Pull Legs Hypertrophy"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 10,
              background: 'var(--surface-2)',
              border: '1.5px solid var(--sep)',
              fontSize: 13,
              color: 'var(--label)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
            required
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="adm-field-label">سطح دشواری (Difficulty)</label>
          <CustomSelect
            value={difficulty}
            onChange={e => setDifficulty(e.target.value)}
            options={[
              { value: 'beginner', label: 'مبتدی (Beginner)' },
              { value: 'intermediate', label: 'متوسط (Intermediate)' },
              { value: 'advanced', label: 'پیشرفته (Advanced)' },
            ]}
          />
        </div>

        <div>
          <label className="adm-field-label">تعداد روزهای تمرین در هفته</label>
          <CustomSelect
            value={daysPerWeek}
            onChange={e => setDaysPerWeek(Number(e.target.value))}
            options={[
              { value: 2, label: '۲ روز در هفته' },
              { value: 3, label: '۳ روز در هفته' },
              { value: 4, label: '۴ روز در هفته' },
              { value: 5, label: '۵ روز در هفته' },
              { value: 6, label: '۶ روز در هفته' },
            ]}
          />
        </div>
      </div>

      <div>
        <label className="adm-field-label">معرفی و هدف برنامه (Description & Goals)</label>
        <textarea
          rows={2}
          placeholder="مثال: مناسب افزایش حجم عضلانی و هایپرتروفی برای ورزشکاران با سابقه تمرینی متوسط..."
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: 10,
            background: 'var(--surface-2)',
            border: '1.5px solid var(--sep)',
            fontSize: 13,
            color: 'var(--label)',
            outline: 'none',
            boxSizing: 'border-box',
            resize: 'vertical',
          }}
        />
      </div>

      <div>
        <label className="adm-field-label">وضعیت انتشار (Visibility)</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            onClick={() => setPublished(true)}
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              border: `1.5px solid ${published ? 'var(--acc)' : 'var(--sep)'}`,
              background: published ? 'color-mix(in srgb, var(--acc) 12%, transparent)' : 'var(--surface-2)',
              color: published ? 'var(--acc)' : 'var(--label-2)',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            عمومی (در دسترس مربیان)
          </button>
          <button
            type="button"
            onClick={() => setPublished(false)}
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              border: `1.5px solid ${!published ? 'var(--label-2)' : 'var(--sep)'}`,
              background: !published ? 'var(--surface-3)' : 'var(--surface-2)',
              color: published ? 'var(--label-3)' : 'var(--label)',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            خصوصی (پیش‌نویس ادمین)
          </button>
        </div>
        <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 6, lineHeight: 1.6 }}>
          پیش‌نویس‌های خصوصی فقط در همین پنل دیده می‌شوند و در بخش انتخاب برنامه ورزشکار نمایش داده نمی‌شوند.
        </div>
      </div>
    </>
  )
}