import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function GymLocationActions({
  gym,
  mapHref,
  phone,
  copiedAddress,
  onCopyAddress,
  toAsciiDigits,
}) {
  return (
    <div className="p-4 space-y-3">
      {gym.address && (
        <div className="flex items-start justify-between gap-2.5 p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2.5 min-w-0 flex-1 cursor-pointer group"
          >
            <Icon name="mapPin" size={16} className="text-rose-500 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-[var(--label-3)]">نشانی دقیق مجموعه:</div>
              <p className="text-[12.5px] text-[var(--label)] group-hover:text-blue-600 dark:group-hover:text-blue-400 leading-relaxed font-bold m-0 mt-0.5 transition-colors">
                {gym.address}
              </p>
            </div>
          </a>

          <button
            type="button"
            onClick={onCopyAddress}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[10px] font-bold text-[var(--label-2)] border border-[var(--sep)] shrink-0 flex items-center gap-1 cursor-pointer transition-colors"
            title="کپی آدرس"
          >
            <Icon name={copiedAddress ? 'check' : 'bookmark'} size={11} className={copiedAddress ? 'text-emerald-500' : ''} />
            <span>{copiedAddress ? 'کپی شد' : 'کپی'}</span>
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <a
          href={mapHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-w-[140px] py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-[11.5px] font-black text-center flex items-center justify-center gap-2 shadow-md shadow-blue-500/25 transition-all cursor-pointer"
        >
          <Icon name="mapPin" size={14} />
          <span>مسیریابی در گوگل مپ</span>
        </a>
        {gym.latitude && gym.longitude ? (
          <a
            href={`https://neshan.org/maps/@${gym.latitude},${gym.longitude},15z`}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[var(--label)] text-[11px] font-bold text-center flex items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <span>نشان</span>
          </a>
        ) : (
          <a
            href={`https://neshan.org/maps/search/${encodeURIComponent([gym.name, gym.city].filter(Boolean).join(' '))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[var(--label)] text-[11px] font-bold text-center flex items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <span>نشان</span>
          </a>
        )}
        {phone && (
          <a
            href={`tel:${toAsciiDigits(phone)}`}
            className="py-2.5 px-3.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[var(--label)] text-[11px] font-bold text-center flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Icon name="phone" size={13} />
            <span>تماس مستقیم</span>
          </a>
        )}
      </div>
    </div>
  )
}

export function GymPhoneCards({ phone, mobile, toAsciiDigits }) {
  if (!phone && !mobile) return null
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2.5">
      {phone && (
        <a
          href={`tel:${toAsciiDigits(phone)}`}
          className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-blue-500/40 transition-colors"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
            <Icon name="phone" size={14} />
          </span>
          <div className="min-w-0">
            <div className="text-[9.5px] text-[var(--label-3)] font-bold">تلفن باشگاه</div>
            <div className="text-[11.5px] font-black text-[var(--label)] ltr-text text-start truncate">{toPersianDigits(phone)}</div>
          </div>
        </a>
      )}
      {mobile && (
        <a
          href={`tel:${toAsciiDigits(mobile)}`}
          className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-blue-500/40 transition-colors"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
            <Icon name="phoneScreen" size={14} />
          </span>
          <div className="min-w-0">
            <div className="text-[9.5px] text-[var(--label-3)] font-bold">همراه مدیر</div>
            <div className="text-[11.5px] font-black text-[var(--label)] ltr-text text-start truncate">{toPersianDigits(mobile)}</div>
          </div>
        </a>
      )}
    </div>
  )
}
