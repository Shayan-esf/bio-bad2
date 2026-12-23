import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/index.js'

export function ProductGallery({ allImages, activeImage, activeImageIndex, setActiveImageIndex, title, badge, discount }) {
  return (
    <div className="space-y-2.5">
      <div className="relative aspect-[4/3] max-h-[360px] w-full overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-2)] shadow-xs">
        {activeImage ? (
          <img
            src={activeImage}
            alt={title}
            className="h-full w-full object-cover transition-all duration-300"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
            <IllustratedIcon name="shopOrder" size={84} />
          </div>
        )}

        {(badge || discount > 0) && (
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            {badge ? (
              <span className="rounded-xl bg-emerald-600/95 px-2.5 py-1 text-[11px] font-black text-white shadow-xs backdrop-blur-xs">
                {badge}
              </span>
            ) : <span />}

            {discount > 0 && (
              <span className="rounded-xl bg-rose-600/95 px-2.5 py-1 text-[11px] font-black text-white shadow-xs backdrop-blur-xs">
                {toPersianDigits(discount)}٪ تخفیف
              </span>
            )}
          </div>
        )}
      </div>

      {allImages.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {allImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveImageIndex(idx)}
              className={`h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                activeImageIndex === idx
                  ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                  : 'border-[var(--border)] opacity-60 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function ProductOfferCard({ selectedOffer, alertSubscribed, handleStockAlert }) {
  if (!selectedOffer) {
    return (
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-xs">
        <IllustratedIcon name="shopOrder" size={46} className="mx-auto mb-2 text-[var(--label-3)]" />
        <span className="text-[12.5px] font-bold text-[var(--label-2)]">
          این کالا فعلاً موجود نیست
        </span>
        <p className="mt-1 text-[11px] text-[var(--label-3)]">
          می‌توانید به محض موجود شدن با یک کلیک از طریق اعلان باخبر شوید.
        </p>
        <button
          type="button"
          onClick={handleStockAlert}
          disabled={alertSubscribed}
          className={`mt-3 inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-[11.5px] font-black transition-all ${
            alertSubscribed
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 cursor-default'
              : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 active:scale-98'
          }`}
        >
          <Icon name={alertSubscribed ? 'check' : 'bell'} size={14} />
          <span>{alertSubscribed ? 'درخواست اطلاع‌رسانی ثبت شد' : 'موجود شد خبرم کن'}</span>
        </button>
      </div>
    )
  }

  const isPlatform = selectedOffer.sellerType === 'platform' || selectedOffer.coachId === 'biopad'
  const sellerName = isPlatform ? 'فروش مستقیم بیوپاد' : selectedOffer.coachName
  const lowStock = Number(selectedOffer.stock) > 0 && Number(selectedOffer.stock) <= 5

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[var(--surface-2)] ${
            isPlatform ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'
          }`}>
            {!isPlatform && selectedOffer.coachAvatar ? (
              <img src={selectedOffer.coachAvatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <Icon name={isPlatform ? 'shield' : 'personCircle'} size={22} />
            )}
          </div>

          <div className="min-w-0">
            <div className="truncate text-[15px] font-extrabold text-[var(--label)]">{sellerName}</div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] font-medium text-[var(--label-2)]">
              <span className="inline-flex items-center gap-1">
                <Icon name="bolt" size={13} className="text-amber-500" />
                <span>{selectedOffer.deliveryDays || '۱ تا ۳ روز کاری'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Icon name="package" size={13} className="text-sky-500" />
                <span>
                  {Number(selectedOffer.shippingCost) > 0
                    ? `ارسال ${fmtToman(selectedOffer.shippingCost)}`
                    : 'ارسال رایگان'}
                </span>
              </span>
            </div>
          </div>
        </div>

        {lowStock && (
          <span className="shrink-0 rounded-full bg-amber-500/12 px-2.5 py-1 text-[11.5px] font-bold text-amber-700 dark:text-amber-300">
            فقط {toPersianDigits(selectedOffer.stock)} عدد
          </span>
        )}
      </div>
    </div>
  )
}
