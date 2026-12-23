import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'
import CustomSelect from '../components/CustomSelect.jsx'
import { CATEGORY_OPTIONS, BADGE_TONES, inputStyle } from './challenge-form-constants.js'
import { ChallengeFormMetaTail } from './ChallengeFormFooterAndMeta.jsx'

export default function ChallengeInfoFields({ form, setForm, set, challenge }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <label className="adm-field-label">عنوان چالش *</label>
        <input
          type="text"
          placeholder="مثال: چالش ۳۰ روزه کات و چربی‌سوزی پیشرفته"
          value={form.title}
          onChange={e => set('title', e.target.value)}
          style={inputStyle}
          required
        />
      </div>

      <div>
        <label className="adm-field-label">زیرعنوان (توضیح کوتاه)</label>
        <input
          type="text"
          placeholder="یک خط درباره هدف و سبک تمرینات این چالش"
          value={form.subtitle}
          onChange={e => set('subtitle', e.target.value)}
          style={inputStyle}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="adm-field-label">دسته چالش</label>
          <CustomSelect
            value={form.category}
            onChange={e => {
              const opt = CATEGORY_OPTIONS.find(c => c.value === e.target.value)
              setForm(prev => ({ ...prev, category: e.target.value, categoryLabel: prev.categoryLabel || opt?.label || '' }))
            }}
            options={CATEGORY_OPTIONS}
          />
        </div>
        <div>
          <label className="adm-field-label">برچسب دسته (نمایشی)</label>
          <input
            type="text"
            placeholder="چربی‌سوزی و کات"
            value={form.categoryLabel}
            onChange={e => set('categoryLabel', e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="adm-field-label">سطح دشواری</label>
          <input
            type="text"
            placeholder="مثال: متوسط تا پیشرفته"
            value={form.level}
            onChange={e => set('level', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label className="adm-field-label">تجهیزات مورد نیاز</label>
          <input
            type="text"
            placeholder="مثال: دمبل و وزن بدن"
            value={form.equipment}
            onChange={e => set('equipment', e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        <div>
          <label className="adm-field-label">مدت چالش (روز)</label>
          <input type="number" dir="ltr" min="7" max="120" value={form.durationDays} onChange={e => set('durationDays', e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label className="adm-field-label">روز تمرین در هفته</label>
          <input type="number" dir="ltr" min="1" max="7" value={form.daysPerWeek} onChange={e => set('daysPerWeek', e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label className="adm-field-label">مدت هر جلسه (دقیقه)</label>
          <input type="number" dir="ltr" min="5" max="180" value={form.sessionMinutes} onChange={e => set('sessionMinutes', e.target.value)} style={inputStyle} />
        </div>
      </div>

      <div>
        <label className="adm-field-label">تعداد شرکت‌کنندگان (نمایشی)</label>
        <input
          type="number"
          dir="ltr"
          min="0"
          step="1"
          placeholder="0 = بدون نمایش آمار شرکت‌کنندگان"
          value={form.participantsCount}
          onChange={e => set('participantsCount', e.target.value)}
          style={inputStyle}
        />
        <div style={{ marginTop: 6, fontSize: 11, color: 'var(--label-3)', lineHeight: 1.7 }}>
          فقط برای نمایش «X نفر تاکنون شرکت کرده‌اند» در صفحه معرفی؛ صفر یعنی این بخش نمایش داده نشود.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="adm-field-label">برچسب روی کارت (مثل «محبوب‌ترین چالش»)</label>
          <input type="text" placeholder="محبوب‌ترین چالش" value={form.badge} onChange={e => set('badge', e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label className="adm-field-label">رنگ برچسب</label>
          <CustomSelect value={form.badgeTone} onChange={e => set('badgeTone', e.target.value)} options={BADGE_TONES} />
        </div>
      </div>

      <div>
        <label className="adm-field-label">آدرس تصویر کاور (اختیاری)</label>
        <input type="url" dir="ltr" placeholder="https://images.unsplash.com/..." value={form.image} onChange={e => set('image', e.target.value)} style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }} />
      </div>

      <div>
        <label className="adm-field-label">آدرس گیف اختصاصی (اختیاری)</label>
        <input type="url" dir="ltr" placeholder="https://.../challenge.gif" value={form.gif} onChange={e => set('gif', e.target.value)} style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }} />
        {form.gif ? (
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={publicMediaUrl(form.gif)} alt="پیش‌نمایش گیف چالش" style={{ width: 96, height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--sep)' }} />
            <button type="button" onClick={() => set('gif', '')} style={{ background: 'transparent', border: 'none', color: 'var(--label-3)', fontSize: 12, cursor: 'pointer' }}>
              حذف گیف
            </button>
          </div>
        ) : null}
      </div>

      <div>
        <label className="adm-field-label">آدرس ویدیو معرفی (اختیاری)</label>
        <input type="url" dir="ltr" placeholder="https://.../challenge-intro.mp4" value={form.videoUrl} onChange={e => set('videoUrl', e.target.value)} style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }} />
        <div style={{ marginTop: 6, fontSize: 11, color: 'var(--label-3)', lineHeight: 1.7 }}>
          در صفحه معرفی چالش، بالای بنر پخش می‌شود؛ اگر خالی باشد همان تصویر کاور نمایش داده می‌شود.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="adm-field-label">قیمت پکیج (تومان)</label>
          <input type="number" dir="ltr" min="0" step="1000" placeholder="0 = رایگان" value={form.price} onChange={e => set('price', e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label className="adm-field-label">مربی سازنده</label>
          <div style={{ ...inputStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: challenge?.coachName ? 'var(--label)' : 'var(--label-3)' }}>
            <span>{challenge?.coachName || 'بدون مربی (کاتالوگ رسمی)'}</span>
            {challenge?.coachName ? <Icon name="person" size={13} /> : null}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 12 }}>
        <div>
          <label className="adm-field-label">رنگ تأکید</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="color"
              value={/^#[0-9a-fA-F]{6}$/.test(form.accentColor) ? form.accentColor : '#f59e0b'}
              onChange={e => set('accentColor', e.target.value)}
              style={{ width: 40, height: 40, padding: 2, cursor: 'pointer', background: 'var(--surface-2)', border: '1px solid var(--sep)', borderRadius: 10 }}
            />
            <input type="text" dir="ltr" value={form.accentColor} onChange={e => set('accentColor', e.target.value)} style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }} />
          </div>
        </div>
        <div>
          <label className="adm-field-label">گرادیان (class تزئینی)</label>
          <input type="text" dir="ltr" placeholder="from-amber-500/30 via-orange-600/20 to-transparent" value={form.gradient} onChange={e => set('gradient', e.target.value)} style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 11.5 }} />
        </div>
      </div>

      <ChallengeFormMetaTail form={form} set={set} inputStyle={inputStyle} />
    </div>
  )
}
