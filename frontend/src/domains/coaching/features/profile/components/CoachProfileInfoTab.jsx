import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  SPECIALTY_PRESETS,
  SERVICE_PRESETS,
  cleanSocialHandle,
  cleanPhoneNumber,
} from '@domains/coaching/lib/coach-media.js'
import CoachPortraitPhotoUploader from './CoachPortraitPhotoUploader.jsx'
import CoachGalleryManager from './CoachGalleryManager.jsx'
import CoachCertificatesListManager from './CoachCertificatesListManager.jsx'
import CoachAboutMeSectionManager from './CoachAboutMeSectionManager.jsx'

export default function CoachProfileInfoTab({
  aboutStructured,
  bale,
  bio,
  cardPhotoUrl,
  category,
  certificatesPreview,
  certificatesText,
  classesCount,
  experienceYears,
  galleryPreview,
  galleryText,
  instagram,
  location,
  maxCapacity,
  name,
  onlineTrainees,
  photoUrl,
  servicesText,
  setAboutStructured,
  setBale,
  setBio,
  setCardPhotoUrl,
  setCategory,
  setCertificatesText,
  setClassesCount,
  setExperienceYears,
  setGalleryText,
  setInstagram,
  setLocation,
  setMaxCapacity,
  setName,
  setOnlineTrainees,
  setPhotoUrl,
  setServicesText,
  setShowInDedicatedSheet,
  setSpecialty,
  setTelegram,
  setVirtualUsersCount,
  setWhatsapp,
  showInDedicatedSheet,
  specialty,
  telegram,
  toast,
  virtualUsersCount,
  whatsapp,
}) {
  const cleanIg = cleanSocialHandle(instagram)
  const cleanTg = cleanSocialHandle(telegram)
  const cleanWa = cleanPhoneNumber(whatsapp)
  const cleanBl = cleanSocialHandle(bale)

  const parsedServices = servicesText
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)

  const handleAddSpecialtyPreset = preset => {
    if (!specialty.trim()) {
      setSpecialty(preset)
      return
    }
    if (specialty.includes(preset)) return
    const combined = `${specialty.trim()}، ${preset}`
    if (combined.length <= 120) {
      setSpecialty(combined)
    } else {
      toast?.('سقف ۱۲۰ کاراکتری فیلد تخصص تکمیل است.')
    }
  }

  const handleAddServicePreset = preset => {
    if (parsedServices.includes(preset)) return
    const nextServices = [...parsedServices, preset]
    setServicesText(nextServices.join('\n'))
    toast?.(`خدمت «${preset}» افزوده شد.`)
  }

  const handleFillBioTemplate = () => {
    const template = 'مربی رسمی با سابقه هدایت و همراهی شاگردان در مسیر تناسب اندام، عضله‌سازی و چربی‌سوزی اصولی. هدف من طراحی برنامه‌های علمی متناسب با لایف‌استایل و اصلاح فرم اجرای حرکات است.'
    setBio(template)
    toast?.('متن پیشنهادی بیوگرافی بارگذاری شد.')
  }

  const waTargetPhone = cleanWa
    ? cleanWa.startsWith('0')
      ? '98' + cleanWa.slice(1)
      : cleanWa.startsWith('+')
      ? cleanWa.slice(1)
      : cleanWa
    : ''

  return (
    <div className="space-y-4">
      {/* Basic Coach Identity: Name, Category, Location, Max Capacity */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
        <div className="flex items-center gap-2">
          <Icon name="personCircle" size={16} className="text-amber-500" />
          <h4 className="text-xs font-black text-[var(--label)] m-0">
            مشخصات پایه و شناسنامه مربی
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              نام و نام خانوادگی مربی *
            </label>
            <input
              type="text"
              value={name || ''}
              onChange={e => setName?.(e.target.value)}
              placeholder="مثال: استاد علی امینی"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              دسته‌بندی اصلی ورزشی
            </label>
            <select
              value={category || 'crossfit'}
              onChange={e => setCategory?.(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-bold cursor-pointer"
            >
              <option value="crossfit">کراس‌فیت، پاورلیفتینگ و هایپرتروفی</option>
              <option value="corrective">حرکات اصلاحی، توانبخشی و پیلاتس</option>
              <option value="bodybuilding">فیزیک، بادی‌بیلدینگ و تناسب اندام</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              نام باشگاه اصلی و موقعیت مکانی
            </label>
            <input
              type="text"
              value={location || ''}
              onChange={e => setLocation?.(e.target.value)}
              placeholder="مثال: باشگاه تکنیک برتر - سعادت‌آباد"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              سقف ظرفیت پذیرش شاگرد (نفر)
            </label>
            <input
              type="number"
              min={1}
              max={200}
              value={maxCapacity || 20}
              onChange={e => setMaxCapacity?.(Number(e.target.value) || 20)}
              placeholder="20"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Profile cover photo — used by the coach's public profile page */}
      <CoachPortraitPhotoUploader
        photoUrl={photoUrl}
        setPhotoUrl={setPhotoUrl}
        crop
        toast={toast}
        title="عکس پروفایل مربی (کاور صفحه)"
        hint="این تصویر کاور و تصویر اصلی صفحه عمومی پروفایل شماست."
        uploadName="coach_portrait"
        uploadLabel="آپلود عکس پروفایل از دستگاه"
        changeLabel="تغییر عکس پروفایل"
        successMessage="عکس پروفایل مربی با موفقیت آپلود و ذخیره شد."
        errorMessage="خطا در بارگذاری عکس پروفایل"
        removeMessage="عکس پروفایل حذف شد."
        alt="عکس پروفایل مربی"
        urlLabel="آدرس اینترنتی مستقیم عکس پروفایل:"
      />

      {/* Card photo — the smaller portrait used on roster/suggestion cards */}
      <CoachPortraitPhotoUploader
        photoUrl={cardPhotoUrl}
        setPhotoUrl={setCardPhotoUrl}
        crop
        toast={toast}
        title="عکس کارت مربی"
        hint="این تصویر در کارت‌های فهرست مربیان و پیشنهادها استفاده می‌شود و از عکس پروفایل جداست. اگر خالی بماند، عکس پروفایل نمایش داده می‌شود."
        uploadName="coach_card"
        uploadLabel="آپلود عکس کارت از دستگاه"
        changeLabel="تغییر عکس کارت"
        successMessage="عکس کارت مربی با موفقیت آپلود و ذخیره شد."
        errorMessage="خطا در بارگذاری عکس کارت"
        removeMessage="عکس کارت حذف شد."
        alt="عکس کارت مربی"
        urlLabel="آدرس اینترنتی مستقیم عکس کارت:"
      />

      {/* Structured "About Me" & Professional Bio Manager */}
      <CoachAboutMeSectionManager
        bio={bio}
        setBio={setBio}
        aboutStructured={aboutStructured}
        setAboutStructured={setAboutStructured}
        toast={toast}
      />

      {/* Career history & community numbers shown on the public profile */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
        <div className="flex items-center gap-2">
          <Icon name="chartBar" size={16} className="text-amber-500" />
          <h4 className="text-xs font-black text-[var(--label)] m-0">
            سابقه و آمار حرفه‌ای
          </h4>
        </div>
        <p className="text-[11px] text-[var(--label-3)] m-0 leading-relaxed">
          این اعداد در بخش آمار صفحه پروفایل شما نمایش داده می‌شوند. هر فیلدی را که خالی بگذارید، از پروفایل عمومی حذف می‌شود.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              سابقه مربیگری (سال)
            </label>
            <input
              type="number"
              min={0}
              max={80}
              value={experienceYears ?? ''}
              onChange={e => setExperienceYears?.(e.target.value)}
              placeholder="مثال: ۸"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              تعداد کلاس‌های حضوری
            </label>
            <input
              type="number"
              min={0}
              max={200}
              value={classesCount ?? ''}
              onChange={e => setClassesCount?.(e.target.value)}
              placeholder="مثال: ۳"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              ورزشکاران غیرحضوری و آنلاین
            </label>
            <input
              type="number"
              min={0}
              value={onlineTrainees ?? ''}
              onChange={e => setOnlineTrainees?.(e.target.value)}
              placeholder="مثال: ۶۵"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              کاربران مربی مجازی
            </label>
            <input
              type="number"
              min={0}
              value={virtualUsersCount ?? ''}
              onChange={e => setVirtualUsersCount?.(e.target.value)}
              placeholder="مثال: ۲۱۰"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Gallery Manager with Direct Multi-Upload & Bento Grid */}
      <CoachGalleryManager
        galleryPreview={galleryPreview}
        setGalleryText={setGalleryText}
        toast={toast}
      />

      {/* Certificates & Honors List Manager */}
      <CoachCertificatesListManager
        certificatesPreview={certificatesPreview}
        setCertificatesText={setCertificatesText}
        toast={toast}
      />

      {/* Specialty & Focus Areas */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-[var(--label)]">
            تخصص و سبک‌های مربیگری
          </label>
          <span className="text-[10px] text-[var(--label-3)] font-mono">
            {toPersianDigits(specialty?.length || 0)} / ۱۲۰ کاراکتر
          </span>
        </div>
        <input
          type="text"
          maxLength={120}
          value={specialty}
          onChange={e => setSpecialty(e.target.value)}
          placeholder="کراس‌فیت، هایپرتروفی، اصلاح حرکتی، فیتنس بانوان..."
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500"
        />
        {/* Quick Pick Specialty Pills */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-[var(--label-3)]">
            پیشنهادهای سریع (لمس کنید تا اضافه شود):
          </span>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {SPECIALTY_PRESETS.map(p => {
              const active = specialty.includes(p)
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleAddSpecialtyPreset(p)}
                  className={`text-[10.5px] px-2.5 py-1 rounded-lg border cursor-pointer transition-all active:scale-[0.97] ${
                    active
                      ? 'bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                      : 'bg-[var(--surface-card)] border-[var(--sep)] text-[var(--label-2)] hover:border-amber-500/50'
                  }`}
                >
                  {p}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Services List with Quick-Add Pills */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-[var(--label)]">
              خدمات و مشاوره‌های ارائه‌شده
            </label>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black">
              {toPersianDigits(parsedServices.length)} خدمت فعال
            </span>
          </div>
          <span className="text-[10.5px] text-[var(--label-3)]">هر خط یک خدمت</span>
        </div>
        <textarea
          rows={3}
          value={servicesText}
          onChange={e => setServicesText(e.target.value)}
          placeholder={'طراحی رژیم کتوژنیک و فیتنس\nاصلاح گودی کمر و پای پرانتزی\nآنالیز ویدیویی فرم حرکات'}
          className="w-full p-2.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
        />
        {/* Quick Add Service Chips */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-[var(--label-3)]">
            افزودن سریع خدمات متداول:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {SERVICE_PRESETS.map(preset => {
              const exists = parsedServices.includes(preset)
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={exists}
                  onClick={() => handleAddServicePreset(preset)}
                  className={`text-[10.5px] px-2.5 py-1 rounded-lg border cursor-pointer transition-all active:scale-[0.97] ${
                    exists
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold opacity-60'
                      : 'bg-[var(--surface-card)] border-[var(--sep)] text-[var(--label-2)] hover:border-amber-500/50'
                  }`}
                >
                  {exists ? '✓ ' + preset : '+ ' + preset}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Social Media & Messaging Channels */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="link" size={15} className="text-amber-500" />
            <span className="text-xs font-black text-[var(--label)]">
              راه‌های ارتباطی و شبکه‌های اجتماعی
            </span>
          </div>
          <span className="text-[10px] text-[var(--label-3)]">
            ورود با لینک یا آیدی (پاکسازی خودکار آدرس و @)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {/* Instagram */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-[var(--label-2)] flex items-center gap-1.5">
                <Icon name="instagram" size={13} className="text-pink-500" />
                <span>اینستاگرام:</span>
              </label>
              {cleanIg && (
                <a
                  href={`https://instagram.com/${cleanIg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9.5px] text-pink-500 hover:underline flex items-center gap-0.5"
                >
                  <Icon name="arrowUpRight" size={9} />
                  <span>بررسی پیج</span>
                </a>
              )}
            </div>
            <input
              type="text"
              dir="ltr"
              value={instagram}
              onChange={e => setInstagram(cleanSocialHandle(e.target.value))}
              placeholder="coach_handle"
              className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-pink-500 font-mono"
            />
          </div>

          {/* Telegram */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-[var(--label-2)] flex items-center gap-1.5">
                <Icon name="telegram" size={13} className="text-sky-500" />
                <span>تلگرام:</span>
              </label>
              {cleanTg && (
                <a
                  href={`https://t.me/${cleanTg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9.5px] text-sky-500 hover:underline flex items-center gap-0.5"
                >
                  <Icon name="arrowUpRight" size={9} />
                  <span>بررسی کانال</span>
                </a>
              )}
            </div>
            <input
              type="text"
              dir="ltr"
              value={telegram}
              onChange={e => setTelegram(cleanSocialHandle(e.target.value))}
              placeholder="coach_channel"
              className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-sky-500 font-mono"
            />
          </div>

          {/* WhatsApp */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-[var(--label-2)] flex items-center gap-1.5">
                <Icon name="whatsapp" size={13} className="text-emerald-500" />
                <span>واتس‌اپ (شماره مستقیم):</span>
              </label>
              {waTargetPhone && (
                <a
                  href={`https://wa.me/${waTargetPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9.5px] text-emerald-500 hover:underline flex items-center gap-0.5"
                >
                  <Icon name="arrowUpRight" size={9} />
                  <span>تست چت</span>
                </a>
              )}
            </div>
            <input
              type="text"
              dir="ltr"
              value={whatsapp}
              onChange={e => setWhatsapp(cleanPhoneNumber(e.target.value))}
              placeholder="09123456789"
              className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          {/* Bale Messenger */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-[var(--label-2)] flex items-center gap-1.5">
                <Icon name="bale" size={13} className="text-teal-500" />
                <span>پیام‌رسان بله:</span>
              </label>
              {cleanBl && (
                <a
                  href={`https://ble.ir/${cleanBl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9.5px] text-teal-500 hover:underline flex items-center gap-0.5"
                >
                  <Icon name="arrowUpRight" size={9} />
                  <span>بررسی در بله</span>
                </a>
              )}
            </div>
            <input
              type="text"
              dir="ltr"
              value={bale}
              onChange={e => setBale(cleanSocialHandle(e.target.value))}
              placeholder="coach_bale"
              className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-teal-500 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Dedicated Sheet Visibility Switch */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] flex items-center justify-between gap-3 border border-[var(--sep)]">
        <div>
          <div className="text-xs font-bold text-[var(--label)]">
            نمایش در فهرست مربیان اختصاصی اپلیکیشن
          </div>
          <div className="text-[11px] text-[var(--label-3)] mt-0.5">
            در صورت فعال بودن، پروفایل شما در صفحه انتخاب مربیان اختصاصی برای ورزشکاران نمایش داده خواهد شد.
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowInDedicatedSheet(prev => !prev)}
          className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
            showInDedicatedSheet ? 'bg-amber-500' : 'bg-[var(--surface-3)]'
          }`}
        >
          <div
            className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
              showInDedicatedSheet ? 'start-6' : 'start-1'
            }`}
          />
        </button>
      </div>
    </div>
  )
}
