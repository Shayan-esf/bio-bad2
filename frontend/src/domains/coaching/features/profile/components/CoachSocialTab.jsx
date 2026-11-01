import Icon from '@shared/ui/Icon.jsx'

export default function CoachSocialTab({
  bale,
  instagram,
  setBale,
  setInstagram,
  setTelegram,
  setWhatsapp,
  telegram,
  whatsapp,
}) {
  return (
<div className="space-y-4">
  <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
    <div className="flex items-center gap-2">
      <Icon name="link" size={16} className="text-amber-500" />
      <h3 className="text-xs font-black text-[var(--label)]">
        کانال‌های اختصاصی و شبکه‌های اجتماعی مربی
      </h3>
    </div>
    <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
      این اطلاعات در ویترین شبکه‌های اجتماعی پروفایل عمومی شما قرار می‌گیرد و شاگردان می‌توانند با لمس هر کدام مستقیماً به پیج اینستاگرام، کانال تلگرام، چت واتس‌اپ یا پیام‌رسان بله شما متصل شوند.
    </p>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          نام کاربری / هندل:
        </label>
        <input
          type="text"
          dir="ltr"
          value={instagram}
          onChange={e => setInstagram(e.target.value)}
          placeholder="coach_handle (بدون @)"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-pink-500 font-mono"
        />
      </div>
      <div className="text-[9.5px] text-[var(--label-3)]">
        لینک عمومی: instagram.com/{instagram.replace(/^@/, '') || 'username'}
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
          onChange={e => setTelegram(e.target.value)}
          placeholder="coach_channel (بدون @)"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-sky-500 font-mono"
        />
      </div>
      <div className="text-[9.5px] text-[var(--label-3)]">
        لینک مستقیم: t.me/{telegram.replace(/^@/, '') || 'channel'}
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
          شماره موبایل جهت چت مستقیم:
        </label>
        <input
          type="text"
          dir="ltr"
          value={whatsapp}
          onChange={e => setWhatsapp(e.target.value)}
          placeholder="۰۹۱۲۳۴۵۶۷۸۹"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-emerald-500 font-mono"
        />
      </div>
      <div className="text-[9.5px] text-[var(--label-3)]">
        ایجاد لینک گفتگوی آنی wa.me بدون نیاز به ذخیره شماره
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
          آیدی کانال یا حساب کاربری در بله:
        </label>
        <input
          type="text"
          dir="ltr"
          value={bale}
          onChange={e => setBale(e.target.value)}
          placeholder="coach_bale"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-teal-500 font-mono"
        />
      </div>
      <div className="text-[9.5px] text-[var(--label-3)]">
        پیام‌رسان رسمی داخلی با ترافیک نیم‌بها برای شاگردان
      </div>
    </div>
  </div>
</div>
  )
}
