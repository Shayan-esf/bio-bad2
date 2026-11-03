export default function CoachContactSocialFields({
  phone,
  setPhone,
  email,
  setEmail,
  instagram,
  setInstagram,
  telegram,
  setTelegram,
  whatsapp,
  setWhatsapp,
  bale,
  setBale,
  experienceYears,
  setExperienceYears,
  classesCount,
  setClassesCount,
  joinDate,
  setJoinDate,
}) {
  return (
    <>
      {/* Contact Info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>شماره تماس</label>
          <input
            type="text"
            className="input"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="۰۹۱۲..."
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>ایمیل</label>
          <input
            type="email"
            className="input"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="coach@example.com"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
          />
        </div>
      </div>

      {/* Social profiles — shown on the public coach profile */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          شبکه‌های اجتماعی مربی (در پروفایل عمومی نمایش داده می‌شود)
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <input
            type="text"
            className="input"
            value={instagram}
            onChange={e => setInstagram(e.target.value)}
            placeholder="اینستاگرام: coach.name"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
          />
          <input
            type="text"
            className="input"
            value={telegram}
            onChange={e => setTelegram(e.target.value)}
            placeholder="تلگرام: coach_name"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
          />
          <input
            type="text"
            className="input"
            value={whatsapp}
            onChange={e => setWhatsapp(e.target.value)}
            placeholder="واتس‌اپ: 09123456789"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
          />
          <input
            type="text"
            className="input"
            value={bale}
            onChange={e => setBale(e.target.value)}
            placeholder="بله: coach_name"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
          />
        </div>
        <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
          دسته (بدون @) یا لینک کامل. هر فیلد خالی باشد، دکمه‌اش در پروفایل مربی نمایش داده نمی‌شود.
        </div>
      </div>

      {/* Experience, classes & membership date */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            سابقه مربیگری (سال)
          </label>
          <input
            type="number"
            className="input"
            value={experienceYears}
            onChange={e => setExperienceYears(e.target.value)}
            style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            تعداد کلاس‌های فعال
          </label>
          <input
            type="number"
            className="input"
            value={classesCount}
            onChange={e => setClassesCount(e.target.value)}
            style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            تاریخ عضویت در بیوپاد
          </label>
          <input
            type="text"
            className="input"
            value={joinDate}
            onChange={e => setJoinDate(e.target.value)}
            placeholder="۱۴۰۴/۰۶/۱۰"
            style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>
      </div>
    </>
  )
}