import Icon from '@shared/ui/Icon.jsx'
import { cleanSocialHandle, cleanPhoneNumber } from '@domains/coaching/lib/coach-media.js'

export default function CoachSocialTab({
  bale,
  instagram,
  phone,
  email,
  tiktok,
  setBale,
  setInstagram,
  setPhone,
  setEmail,
  setTiktok,
  setTelegram,
  setWhatsapp,
  telegram,
  whatsapp,
}) {
  const cleanIg = cleanSocialHandle(instagram)
  const cleanTg = cleanSocialHandle(telegram)
  const cleanWa = cleanPhoneNumber(whatsapp)
  const cleanBl = cleanSocialHandle(bale)
  const cleanTt = cleanSocialHandle(tiktok)

  const handleIgChange = e => {
    setInstagram(cleanSocialHandle(e.target.value))
  }

  const handleTgChange = e => {
    setTelegram(cleanSocialHandle(e.target.value))
  }

  const handleWaChange = e => {
    setWhatsapp(cleanPhoneNumber(e.target.value))
  }

  const handleBlChange = e => {
    setBale(cleanSocialHandle(e.target.value))
  }

  const handleTtChange = e => {
    setTiktok?.(cleanSocialHandle(e.target.value))
  }

  const handlePhoneChange = e => {
    setPhone?.(e.target.value)
  }

  const handleEmailChange = e => {
    setEmail?.(e.target.value)
  }

  const waTargetPhone = cleanWa ? (cleanWa.startsWith('0') ? '98' + cleanWa.slice(1) : cleanWa.startsWith('+') ? cleanWa.slice(1) : cleanWa) : ''

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
        <div className="flex items-center gap-2">
          <Icon name="link" size={16} className="text-amber-500" />
          <h3 className="text-xs font-black text-[var(--label)]">
            راه‌های ارتباطی، تماس و شبکه‌های اجتماعی مربی
          </h3>
        </div>
        <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
          اطلاعات تماس مستقیم و شناسه‌های شبکه‌های اجتماعی مربی برای نمایش در بالای پروفایل و کارت عمومی. لینک‌ها و شماره‌ها به صورت خودکار استانداردسازی می‌شوند.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Phone Card */}
        <div className="p-3.5 rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.08] via-[var(--surface-2)] to-transparent space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Icon name="phone" size={16} />
              </span>
              <span className="text-xs font-black text-[var(--label)]">تلفن تماس عمومی</span>
            </div>
            <span className="text-[9.5px] font-bold text-amber-600 dark:text-amber-400">Phone</span>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
              شماره تماس قابل نمایش در هدر پروفایل:
            </label>
            <input
              type="text"
              dir="ltr"
              value={phone || ''}
              onChange={handlePhoneChange}
              placeholder="09123456789"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>
        </div>

        {/* Email Card */}
        <div className="p-3.5 rounded-2xl border border-blue-500/25 bg-gradient-to-br from-blue-500/[0.08] via-[var(--surface-2)] to-transparent space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center">
                <Icon name="envelope" size={16} />
              </span>
              <span className="text-xs font-black text-[var(--label)]">ایمیل کاری</span>
            </div>
            <span className="text-[9.5px] font-bold text-blue-600 dark:text-blue-400">Email</span>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
              آدرس ایمیل مربیگری:
            </label>
            <input
              type="email"
              dir="ltr"
              value={email || ''}
              onChange={handleEmailChange}
              placeholder="coach@example.com"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>
        </div>

        {/* Instagram Card */}
        <div className="p-3.5 rounded-2xl border border-pink-500/25 bg-gradient-to-br from-pink-500/[0.08] via-[var(--surface-2)] to-transparent space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-pink-500/15 text-pink-500 flex items-center justify-center">
                <Icon name="instagram" size={16} />
              </span>
              <span className="text-xs font-black text-[var(--label)]">اینستاگرام</span>
            </div>
            <span className="text-[9.5px] font-bold text-pink-600 dark:text-pink-400">Instagram</span>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
              نام کاربری یا آیدی پیج:
            </label>
            <input
              type="text"
              dir="ltr"
              value={instagram}
              onChange={handleIgChange}
              placeholder="coach_handle"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-pink-500 font-mono"
            />
          </div>
          <div className="flex items-center justify-between text-[9.5px] text-[var(--label-3)]">
            <span>لینک خروجی: instagram.com/{cleanIg || '...'}</span>
            {cleanIg && (
              <a
                href={`https://instagram.com/${cleanIg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-pink-500 hover:underline flex items-center gap-0.5"
              >
                <Icon name="arrowUpRight" size={10} />
                <span>بررسی پیج</span>
              </a>
            )}
          </div>
        </div>

        {/* Telegram Card */}
        <div className="p-3.5 rounded-2xl border border-sky-500/25 bg-gradient-to-br from-sky-500/[0.08] via-[var(--surface-2)] to-transparent space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center">
                <Icon name="telegram" size={16} />
              </span>
              <span className="text-xs font-black text-[var(--label)]">کانال یا آیدی تلگرام</span>
            </div>
            <span className="text-[9.5px] font-bold text-sky-600 dark:text-sky-400">Telegram</span>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
              آیدی تلگرام:
            </label>
            <input
              type="text"
              dir="ltr"
              value={telegram}
              onChange={handleTgChange}
              placeholder="coach_channel"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-sky-500 font-mono"
            />
          </div>
          <div className="flex items-center justify-between text-[9.5px] text-[var(--label-3)]">
            <span>لینک خروجی: t.me/{cleanTg || '...'}</span>
            {cleanTg && (
              <a
                href={`https://t.me/${cleanTg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-500 hover:underline flex items-center gap-0.5"
              >
                <Icon name="arrowUpRight" size={10} />
                <span>بررسی کانال</span>
              </a>
            )}
          </div>
        </div>

        {/* WhatsApp Card */}
        <div className="p-3.5 rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface-2)] to-transparent space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                <Icon name="whatsapp" size={16} />
              </span>
              <span className="text-xs font-black text-[var(--label)]">شماره تماس واتس‌اپ</span>
            </div>
            <span className="text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400">WhatsApp</span>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
              شماره موبایل جهت پیام مستقیم:
            </label>
            <input
              type="text"
              dir="ltr"
              value={whatsapp}
              onChange={handleWaChange}
              placeholder="09123456789"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
          <div className="flex items-center justify-between text-[9.5px] text-[var(--label-3)]">
            <span>چت مستقیم بدون ذخیره شماره</span>
            {waTargetPhone && (
              <a
                href={`https://wa.me/${waTargetPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline flex items-center gap-0.5"
              >
                <Icon name="arrowUpRight" size={10} />
                <span>تست گفتگو</span>
              </a>
            )}
          </div>
        </div>

        {/* Bale Card */}
        <div className="p-3.5 rounded-2xl border border-teal-500/25 bg-gradient-to-br from-teal-500/[0.08] via-[var(--surface-2)] to-transparent space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-teal-500/15 text-teal-500 flex items-center justify-center">
                <Icon name="bale" size={16} />
              </span>
              <span className="text-xs font-black text-[var(--label)]">پیام‌رسان بله</span>
            </div>
            <span className="text-[9.5px] font-bold text-teal-600 dark:text-teal-400">Bale</span>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
              آیدی کانال یا حساب بله:
            </label>
            <input
              type="text"
              dir="ltr"
              value={bale}
              onChange={handleBlChange}
              placeholder="coach_bale"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-teal-500 font-mono"
            />
          </div>
          <div className="flex items-center justify-between text-[9.5px] text-[var(--label-3)]">
            <span>لینک خروجی: ble.ir/{cleanBl || '...'}</span>
            {cleanBl && (
              <a
                href={`https://ble.ir/${cleanBl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-500 hover:underline flex items-center gap-0.5"
              >
                <Icon name="arrowUpRight" size={10} />
                <span>بررسی در بله</span>
              </a>
            )}
          </div>
        </div>

        {/* TikTok Card */}
        <div className="p-3.5 rounded-2xl border border-purple-500/25 bg-gradient-to-br from-purple-500/[0.08] via-[var(--surface-2)] to-transparent space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center">
                <Icon name="tiktok" size={16} />
              </span>
              <span className="text-xs font-black text-[var(--label)]">تیک‌تاک</span>
            </div>
            <span className="text-[9.5px] font-bold text-purple-600 dark:text-purple-400">TikTok</span>
          </div>
          <div>
            <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
              آیدی تیک‌تاک مربی:
            </label>
            <input
              type="text"
              dir="ltr"
              value={tiktok || ''}
              onChange={handleTtChange}
              placeholder="coach.username"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-purple-500 font-mono"
            />
          </div>
          <div className="flex items-center justify-between text-[9.5px] text-[var(--label-3)]">
            <span>لینک خروجی: tiktok.com/@{cleanTt || '...'}</span>
            {cleanTt && (
              <a
                href={`https://tiktok.com/@${cleanTt}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-500 hover:underline flex items-center gap-0.5"
              >
                <Icon name="arrowUpRight" size={10} />
                <span>بررسی پروفایل</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
