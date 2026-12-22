import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'
import ChallengeFaqSection from './ChallengeFaqSection.jsx'
import { BADGE_TONES, CATEGORIES, fieldClass, FieldError } from './challenge-package-form-helpers.js'

export function ChallengeCategoryAndScheduleFields({
  form,
  set,
  setForm,
  setNumber,
  errors,
}) {
  return (
    <>
      <div>
        <label className="mb-1.5 block text-[11px] font-black text-[var(--label)]">دسته برنامه</label>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map(item => {
            const active = form.category === item.value
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setForm(prev => ({
                  ...prev,
                  category: item.value,
                  categoryLabel: item.label,
                  accentColor: item.color,
                }))}
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-black transition-colors ${
                  active
                    ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                    : 'border-[var(--border)] bg-[var(--surface-sunken)] text-[var(--label-2)]'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">سطح دشواری</label>
          <input
            type="text"
            value={form.level}
            onChange={event => set('level', event.target.value)}
            placeholder="مبتدی تا پیشرفته"
            maxLength={60}
            aria-invalid={Boolean(errors.level)}
            className={`${fieldClass} ${errors.level ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.level} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">تجهیزات</label>
          <input
            type="text"
            value={form.equipment}
            onChange={event => set('equipment', event.target.value)}
            placeholder="دمبل و وزن بدن"
            maxLength={120}
            aria-invalid={Boolean(errors.equipment)}
            className={`${fieldClass} ${errors.equipment ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.equipment} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">مدت چالش (روز)</label>
          <input
            type="text"
            dir="ltr"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={3}
            value={form.durationDays}
            onChange={event => setNumber('durationDays', event.target.value, 3)}
            aria-invalid={Boolean(errors.durationDays)}
            className={`${fieldClass} ${errors.durationDays ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.durationDays} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">تعداد شرکت‌کنندگان (نمایشی)</label>
          <input
            type="text"
            dir="ltr"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={8}
            placeholder="0"
            value={form.participantsCount}
            onChange={event => setNumber('participantsCount', event.target.value, 8)}
            className={fieldClass}
          />
          <p className="m-0 mt-1 text-[10px] leading-relaxed text-[var(--label-3)]">
            برای نمایش «X نفر شرکت کرده‌اند»؛ صفر یعنی نمایش داده نشود.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">روز در هفته</label>
          <input
            type="text"
            dir="ltr"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={form.daysPerWeek}
            onChange={event => setNumber('daysPerWeek', event.target.value, 1)}
            aria-invalid={Boolean(errors.daysPerWeek)}
            className={`${fieldClass} ${errors.daysPerWeek ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.daysPerWeek} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">دقیقه هر جلسه</label>
          <input
            type="text"
            dir="ltr"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={3}
            value={form.sessionMinutes}
            onChange={event => setNumber('sessionMinutes', event.target.value, 3)}
            aria-invalid={Boolean(errors.sessionMinutes)}
            className={`${fieldClass} ${errors.sessionMinutes ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.sessionMinutes} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">قیمت پکیج (تومان)</label>
          <input
            type="text"
            dir="ltr"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={12}
            placeholder="0"
            value={form.price}
            onChange={event => setNumber('price', event.target.value, 12)}
            aria-invalid={Boolean(errors.price)}
            className={`${fieldClass} ${errors.price ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.price} />
        </div>
      </div>
    </>
  )
}

export function ChallengeMediaAndMetaFields({
  form,
  set,
  errors,
  uploading,
  handleUpload,
}) {
  return (
    <>
      <div className="rounded-2xl border border-amber-500/25 bg-amber-500/8 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Icon name="video" size={14} style={{ color: '#d97706' }} />
            <span className="text-[11.5px] font-black text-[var(--label)]">گیف اختصاصی چالش</span>
          </div>
          <span className="text-[10px] font-bold text-[var(--label-3)]">حداکثر ۱۲ مگابایت</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            {form.gif ? (
              <img src={publicMediaUrl(form.gif)} alt="گیف اختصاصی چالش" className="h-full w-full object-cover" />
            ) : (
              <Icon name="image" size={22} className="text-[var(--label-3)]" />
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <label className={`inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--label)] px-3 py-2 text-[11px] font-black text-[var(--surface)] ${uploading ? 'opacity-60' : ''}`}>
              <Icon name="camera" size={14} />
              <span>{uploading === 'gif' ? 'در حال آپلود...' : form.gif ? 'تعویض گیف' : 'آپلود گیف'}</span>
              <input
                type="file"
                accept="image/gif,image/webp"
                className="hidden"
                disabled={Boolean(uploading)}
                onChange={event => {
                  handleUpload(event.target.files?.[0], 'gif')
                  event.target.value = ''
                }}
              />
            </label>
            {form.gif && (
              <button
                type="button"
                onClick={() => set('gif', '')}
                className="w-fit text-[10.5px] font-bold text-rose-600 dark:text-rose-400"
              >
                حذف گیف
              </button>
            )}
            <span className="text-[10px] leading-relaxed text-[var(--label-3)]">
              این گیف در صفحه چالش و کارت پکیج به شاگردان نشان داده می‌شود.
            </span>
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-black text-[var(--label)]">تصویر کاور (اختیاری)</label>
        <div className="flex items-center gap-2">
          <input
            type="url"
            dir="ltr"
            value={form.image}
            onChange={event => set('image', event.target.value)}
            placeholder="https://..."
            maxLength={500}
            aria-invalid={Boolean(errors.image)}
            className={`${fieldClass} font-mono text-[11px] ${errors.image ? 'border-rose-500/60' : ''}`}
          />
          <label className="flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-2.5 text-[10.5px] font-black text-[var(--label-2)]">
            <Icon name="camera" size={13} />
            <span>{uploading === 'image' ? '...' : 'انتخاب'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={Boolean(uploading)}
              onChange={event => {
                handleUpload(event.target.files?.[0], 'image')
                event.target.value = ''
              }}
            />
          </label>
        </div>
        <FieldError message={errors.image || errors.gif} />
        <p className="mt-1 text-[10px] text-[var(--label-3)]">
          اگر کاور نگذاری، همان گیف به‌عنوان کاور کارت استفاده می‌شود.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-black text-[var(--label)]">ویدیو معرفی چالش (اختیاری)</label>
        <input
          type="url"
          dir="ltr"
          value={form.videoUrl}
          onChange={event => set('videoUrl', event.target.value)}
          placeholder="https://.../challenge-intro.mp4"
          maxLength={500}
          aria-invalid={Boolean(errors.videoUrl)}
          className={`${fieldClass} font-mono text-[11px] ${errors.videoUrl ? 'border-rose-500/60' : ''}`}
        />
        <FieldError message={errors.videoUrl} />
        <p className="mt-1 text-[10px] text-[var(--label-3)]">
          بالای صفحه معرفی چالش پخش می‌شود؛ اگر خالی باشد، تصویر کاور به‌عنوان بنر نمایش داده می‌شود.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">برچسب روی کارت</label>
          <input
            type="text"
            value={form.badge}
            onChange={event => set('badge', event.target.value)}
            placeholder="پیشنهاد مربی"
            maxLength={40}
            aria-invalid={Boolean(errors.badge)}
            className={`${fieldClass} ${errors.badge ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.badge} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">رنگ برچسب</label>
          <select
            value={form.badgeTone}
            onChange={event => set('badgeTone', event.target.value)}
            className={fieldClass}
          >
            {BADGE_TONES.map(tone => (
              <option key={tone.value} value={tone.value}>{tone.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-black text-[var(--label)]">سرفصل‌های برنامه (هر خط یک مورد)</label>
        <textarea
          rows={3}
          value={form.highlights}
          onChange={event => set('highlights', event.target.value)}
          placeholder={'۴ جلسه در هفته با تمرکز بر چربی‌سوزی\nپایش هفتگی و اصلاح برنامه توسط مربی'}
          aria-invalid={Boolean(errors.highlights)}
          className={`${fieldClass} resize-y leading-relaxed ${errors.highlights ? 'border-rose-500/60' : ''}`}
        />
        <FieldError message={errors.highlights} />
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-black text-[var(--label)]">برچسب‌ها (با ویرگول جدا کن)</label>
        <input
          type="text"
          value={form.tags}
          onChange={event => set('tags', event.target.value)}
          placeholder="HIIT، شکم و پهلو، کات"
          aria-invalid={Boolean(errors.tags)}
          className={`${fieldClass} ${errors.tags ? 'border-rose-500/60' : ''}`}
        />
        <FieldError message={errors.tags} />
      </div>
    </>
  )
}

export function ChallengePresentationFields({
  form,
  set,
  faqs,
  addFaq,
  removeFaq,
  updateFaq,
}) {
  return (
    <div className="space-y-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-3.5">
      <div>
        <h3 className="m-0 text-xs font-black text-[var(--label)]">محتوای صفحه معرفی و راهنمای شاگرد</h3>
        <p className="m-0 mt-0.5 text-[10.5px] font-medium text-[var(--label-3)]">
          این موارد مستقیماً در صفحه جزئیات چالش نمایش داده می‌شوند و اعتماد شاگرد را برای ثبت‌نام بالا می‌برند.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-black text-[var(--label)]">
          مناسب برای چه کسانی؟ (هر خط یک مورد)
        </label>
        <textarea
          rows={3}
          value={form.targetAudience}
          onChange={event => set('targetAudience', event.target.value)}
          placeholder={'افرادی که به‌دنبال کاهش چربی در ۳۰ روز هستند\nورزشکارانی که روزی ۳۵ دقیقه زمان آزاد دارند'}
          className={`${fieldClass} resize-y leading-relaxed`}
        />
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-black text-[var(--label)]">
          نتیجه کلیدی در پایان چالش (اختیاری)
        </label>
        <textarea
          rows={2}
          maxLength={300}
          value={form.expectedOutcome}
          onChange={event => set('expectedOutcome', event.target.value)}
          placeholder="توضیح بده شاگرد در روز آخر دقیقاً چه تغییری را تجربه خواهد کرد"
          className={`${fieldClass} resize-y leading-relaxed`}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">
            پیام اختصاصی مربی به شرکت‌کنندگان
          </label>
          <textarea
            rows={3}
            maxLength={600}
            value={form.coachNote}
            onChange={event => set('coachNote', event.target.value)}
            placeholder="یک یادداشت انگیزشی یا نکته کلیدی از زبان خودت برای شاگردان بنویس"
            className={`${fieldClass} resize-y leading-relaxed`}
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">
            راهنمای تغذیه و ریکاوری این چالش
          </label>
          <textarea
            rows={3}
            maxLength={500}
            value={form.nutritionNote}
            onChange={event => set('nutritionNote', event.target.value)}
            placeholder="مثال: ۱.۸ گرم پروتئین به‌ازای هر کیلو وزن بدن و حداقل ۷ ساعت خواب شبانه"
            className={`${fieldClass} resize-y leading-relaxed`}
          />
        </div>
      </div>

      <ChallengeFaqSection
        faqs={faqs}
        addFaq={addFaq}
        removeFaq={removeFaq}
        updateFaq={updateFaq}
      />
    </div>
  )
}
