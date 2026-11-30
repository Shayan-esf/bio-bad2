import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtToman, calcDiscount } from '../lib/format.js'

export default function ProductCard({ product }) {
  if (!product) return null

  const { id, title, image, minPrice, seller } = product

  const hasOffers = !!seller
  const discount = seller ? calcDiscount(seller.originalPrice, seller.price) : 0
  const hasDiscount = discount > 0
  const stock = Number(seller?.stock)
  const lowStock = hasOffers && Number.isFinite(stock) && stock > 0 && stock < 5

  return (
    <Link
      to={`/shop/${id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xs transition-all duration-200 active:scale-[0.99] hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-900/10"
    >
      {/* Cover image with price and scarcity overlaid */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-2)]">
        {image ? (
          <img
            src={publicMediaUrl(image)}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
            <Icon name="package" size={34} />
          </div>
        )}

        <div className="absolute end-2.5 top-2.5 flex max-w-[72%] flex-col items-end gap-1.5">
          <div className="inline-flex items-baseline gap-1.5 rounded-full bg-white/95 px-3 py-1.5 shadow-md backdrop-blur-sm dark:bg-slate-900/90">
            {hasDiscount && (
              <span className="truncate text-[9px] font-bold text-[var(--label-3)] line-through">
                {fmtToman(seller.originalPrice)}
              </span>
            )}
            <span
              className={`whitespace-nowrap text-[12.5px] font-black ${
                hasOffers ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--label-3)]'
              }`}
            >
              {hasOffers ? fmtToman(minPrice) : 'ناموجود'}
            </span>
          </div>
          {hasDiscount && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-1 text-[9px] font-black text-white shadow-sm">
              <Icon name="tag" size={9} className="shrink-0" />
              <span className="whitespace-nowrap">{toPersianDigits(discount)}٪ تخفیف</span>
            </span>
          )}
        </div>

        {lowStock && (
          <div className="absolute start-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-1 text-[9px] font-black text-stone-950 shadow-sm">
            <Icon name="flame" size={9} className="shrink-0" />
            <span className="whitespace-nowrap">تنها {toPersianDigits(stock)} عدد</span>
          </div>
        )}

        {/* Soft fade so the photo melts into the white panel instead of a hard cut */}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[var(--surface)] to-transparent" />
      </div>

      {/* Title and call to action: rounded sheet tucked over the photo */}
      <div className="relative -mt-5 flex min-w-0 flex-1 flex-col gap-2 rounded-t-[22px] bg-[var(--surface)] px-3.5 pb-3.5 pt-3 text-start">
        <h3 className="line-clamp-2 text-[13px] font-black leading-5 text-[var(--label)] transition-colors group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
          {title}
        </h3>

        <span
          className={`mt-auto flex h-10 items-center justify-center rounded-full text-[12px] font-black ${
            hasOffers
              ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-900/20 transition-colors group-hover:bg-emerald-500'
              : 'bg-[var(--surface-2)] text-[var(--label-3)]'
          }`}
        >
          {hasOffers ? 'مشاهده و خرید' : 'ناموجود'}
        </span>
      </div>
    </Link>
  )
}
