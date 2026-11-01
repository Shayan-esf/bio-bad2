import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachProfileInfoTab({
  bale,
  bio,
  certificatesPreview,
  certificatesText,
  galleryPreview,
  galleryText,
  instagram,
  photoUrl,
  servicesText,
  setBale,
  setBio,
  setCertificatesText,
  setGalleryText,
  setInstagram,
  setPhotoUrl,
  setServicesText,
  setShowInDedicatedSheet,
  setSpecialty,
  setTelegram,
  setWhatsapp,
  showInDedicatedSheet,
  specialty,
  telegram,
  whatsapp,
}) {
  return (
<div className="space-y-3.5">
  {/* Photo URL & Thumbnail */}
  <div>
    <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
      آدرس تصویر پرتره ورزشی (URL):
    </label>
    <div className="flex items-center gap-3">
      <input
        type="text"
        dir="ltr"
        value={photoUrl}
        onChange={e => setPhotoUrl(e.target.value)}
        placeholder="https://images.unsplash.com/..."
        className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
      />
      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[var(--surface-3)] shrink-0 border border-[var(--sep)] flex items-center justify-center">
        {photoUrl ? (
          <img src={photoUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <Icon name="personCircle" size={24} />
        )}
      </div>
    </div>
  </div>

  {/* Gallery */}
  <div>
    <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
      گالری تصاویر (هر خط: آدرس عکس | عنوان اختیاری):
    </label>
    <textarea
      rows={4}
      dir="ltr"
      value={galleryText}
      onChange={e => setGalleryText(e.target.value)}
      placeholder={'https://images.unsplash.com/photo-... | تمرین اسکوات\nhttps://images.unsplash.com/photo-... | سالن تمرین'}
      className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] text-[11px] text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed font-mono text-left"
    />
    {galleryPreview.length > 0 && (
      <div className="space-y-2 mt-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {galleryPreview.map((item, index) => {
            const isBento = index < 6
            return (
              <div
                key={`${item.url}-${index}`}
                title={item.caption || item.url}
                className={`relative w-12 h-12 rounded-lg overflow-hidden border shrink-0 group ${
                  isBento ? 'border-amber-500/80 shadow-xs' : 'border-dashed border-[var(--sep)] opacity-75'
                }`}
              >
                <img src={item.url} alt={item.caption || ''} className="w-full h-full object-cover" />
                <span
                  className={`absolute top-0.5 start-0.5 px-1 py-0.2 rounded text-[7.5px] font-black ${
                    isBento ? 'bg-amber-500 text-stone-950' : 'bg-black/70 text-white'
                  }`}
                >
                  {isBento ? 'بنتو' : 'صف'}
                </span>
              </div>
            )
          })}
        </div>
        <div className="text-[10px] text-[var(--label-3)] leading-relaxed">
          {galleryPreview.length <= 6
            ? `${toPersianDigits(galleryPreview.length)} تصویر در چیدمان هوشمند بنتو قرار می‌گیرند (بدون خانه خالی یا ناقص).`
            : `۶ تصویر اول در بنتو قرار می‌گیرند و ${toPersianDigits(galleryPreview.length - 6)} تصویر باقی‌مانده در صف تصاویر (Queue Strip) با اسکرول افقی نمایش داده می‌شوند.`}
        </div>
      </div>
    )}
  </div>

  {/* Certificates */}
  <div>
    <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
      مدارک و افتخارات (هر خط: عنوان | صادرکننده | سال):
    </label>
    <textarea
      rows={3}
      value={certificatesText}
      onChange={e => setCertificatesText(e.target.value)}
      placeholder={'مدرک بین‌المللی CrossFit L2 | CrossFit HQ | ۲۰۲۳\nمقام اول مسابقات کشوری | فدراسیون بدنسازی | ۱۴۰۲'}
      className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
    />
    {certificatesPreview.length > 0 && (
      <div className="text-[10.5px] text-[var(--label-3)] mt-1.5">
        {toPersianDigits(certificatesPreview.length)} مدرک شناسایی شد.
      </div>
    )}
  </div>

  {/* Specialty */}
  <div>
    <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
      تخصص و سبک مربیگری:
    </label>
    <input
      type="text"
      value={specialty}
      onChange={e => setSpecialty(e.target.value)}
      placeholder="کراس‌فیت، هایپرتروفی، اصلاح حرکتی..."
      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
    />
  </div>

  {/* Services List */}
  <div>
    <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
      خدمات و مشاوره‌های ارائه‌شده (هر خط یک خدمت):
    </label>
    <textarea
      rows={3}
      value={servicesText}
      onChange={e => setServicesText(e.target.value)}
      placeholder={'طراحی رژیم کتوژنیک و فیتنس\nاصلاح گودی کمر و پای پرانتزی\nآنالیز ویدیویی فرم اسکوات و ددلیفت'}
      className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
    />
  </div>

  {/* Bio */}
  <div>
    <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
      بیوگرافی، مدارک و افتخارات:
    </label>
    <textarea
      rows={3}
      value={bio}
      onChange={e => setBio(e.target.value)}
      placeholder="سوابق مربیگری، مدارک فدراسیون بدنسازی..."
      className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
    />
  </div>

  {/* Social Media & Messaging Channels */}
  <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
    <div className="flex items-center gap-2">
      <Icon name="chat" size={15} className="text-amber-500" />
      <span className="text-xs font-black text-[var(--label)]">
        راه‌های ارتباطی و شبکه‌های اجتماعی مربی
      </span>
    </div>
    <div className="text-[10.5px] text-[var(--label-3)] leading-relaxed">
      این اطلاعات در کارت پروفایل شما برای ارتباط شاگردان و پیگیری تمرینات نمایش داده می‌شود.
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
      {/* Instagram */}
      <div>
        <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1 flex items-center gap-1.5">
          <Icon name="instagram" size={13} className="text-pink-500" />
          <span>آیدی اینستاگرام:</span>
        </label>
        <input
          type="text"
          dir="ltr"
          value={instagram}
          onChange={e => setInstagram(e.target.value)}
          placeholder="coach_name (بدون @)"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
        />
      </div>

      {/* Telegram */}
      <div>
        <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1 flex items-center gap-1.5">
          <Icon name="telegram" size={13} className="text-sky-500" />
          <span>آیدی تلگرام:</span>
        </label>
        <input
          type="text"
          dir="ltr"
          value={telegram}
          onChange={e => setTelegram(e.target.value)}
          placeholder="coach_channel (بدون @)"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
        />
      </div>

      {/* WhatsApp */}
      <div>
        <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1 flex items-center gap-1.5">
          <Icon name="whatsapp" size={13} className="text-emerald-500" />
          <span>شماره یا لینک واتس‌اپ:</span>
        </label>
        <input
          type="text"
          dir="ltr"
          value={whatsapp}
          onChange={e => setWhatsapp(e.target.value)}
          placeholder="۰۹۱۲۳۴۵۶۷۸۹"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
        />
      </div>

      {/* Bale Messenger */}
      <div>
        <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1 flex items-center gap-1.5">
          <Icon name="bale" size={13} className="text-teal-500" />
          <span>آیدی پیام‌رسان بله:</span>
        </label>
        <input
          type="text"
          dir="ltr"
          value={bale}
          onChange={e => setBale(e.target.value)}
          placeholder="coach_bale"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
        />
      </div>
    </div>
  </div>

  {/* Dedicated Sheet Visibility Switch */}
  <div className="p-3 rounded-2xl bg-[var(--surface-2)] flex items-center justify-between gap-3 border border-[var(--sep)]">
    <div>
      <div className="text-xs font-black text-[var(--label)]">
        پذیرش شاگرد جدید (نمایش در اپ)
      </div>
      <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
        فعال بودن کارت شما در بخش مربیان اختصاصی تنظیمات
      </div>
    </div>
    <button
      type="button"
      onClick={() => setShowInDedicatedSheet(!showInDedicatedSheet)}
      className={`w-12 h-6 rounded-full transition-colors p-1 cursor-pointer flex items-center ${
        showInDedicatedSheet ? 'bg-emerald-500 justify-end' : 'bg-stone-300 dark:bg-stone-700 justify-start'
      }`}
    >
      <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
    </button>
  </div>
</div>
  )
}
