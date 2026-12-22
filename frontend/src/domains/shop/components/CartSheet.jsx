import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '../lib/format.js'
import { useCartStore } from '../hooks/useCartStore.js'
import CheckoutSheet from './CheckoutSheet.jsx'

export default function CartSheet({ onClose }) {
  const items = useCartStore(s => s.items)
  const count = useCartStore(s => s.count())
  const updateQty = useCartStore(s => s.updateQty)
  const removeItem = useCartStore(s => s.removeItem)
  const clearCart = useCartStore(s => s.clearCart)
  const getSellerGroups = useCartStore(s => s.getSellerGroups)

  const [activeCheckoutGroup, setActiveCheckoutGroup] = useState(null)

  const sellerGroups = getSellerGroups()
  const hasMultipleSellers = sellerGroups.length > 1

  return (
    <div className="flex h-full flex-col bg-[var(--surface)] text-start" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <IllustratedIcon name="shopCart" size={29} />
          </div>
          <div>
            <h2 className="text-[14px] font-black text-[var(--label)]">سبد خرید</h2>
            <div className="text-[10px] font-bold text-[var(--label-3)]">
              {count > 0 ? `${toPersianDigits(count)} قلم کالا` : 'خالی'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          <Icon name="xmark" size={15} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {items.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--surface-2)] text-[var(--label-3)]">
              <IllustratedIcon name="shopCart" size={54} />
            </div>
            <h3 className="text-[13px] font-black text-[var(--label)]">سبد خرید شما خالی است</h3>
            <p className="mt-1 text-[11px] text-[var(--label-3)]">
              می‌توانید مکمل‌ها و تجهیزات ورزشی را از فروشگاه انتخاب و اضافه کنید.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-5 py-2.5 text-[11.5px] font-black text-white shadow-md shadow-emerald-600/20 active:scale-98"
            >
              <Icon name="grid" size={14} />
              <span>مشاهده محصولات فروشگاه</span>
            </button>
          </div>
        ) : (
          <>
            {hasMultipleSellers && (
              <div className="flex items-start gap-2 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-3 text-[10.5px] font-medium leading-relaxed text-blue-800 dark:text-blue-300">
                <Icon name="info" size={15} className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
                <span>
                  سبد خرید شما شامل اقلامی از چند فروشنده است. به دلیل قوانین پلتفرم، ثبت سفارش و ارسال هر فروشنده به صورت مجزا انجام می‌شود.
                </span>
              </div>
            )}

            {sellerGroups.map(group => {
              const isPlatform = group.sellerType === 'platform' || group.sellerId === 'biopad'
              return (
                <div
                  key={group.sellerId}
                  className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xs"
                >
                  {/* Seller Header */}
                  <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-2)]/50 px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${isPlatform ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'}`}>
                        <Icon name={isPlatform ? 'shield' : 'personCircle'} size={13} />
                      </span>
                      <span className="text-[11.5px] font-black text-[var(--label)]">
                        فروشنده: {group.sellerName}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-[var(--label-3)]">
                      {toPersianDigits(group.items.length)} کالا
                    </span>
                  </div>

                  {/* Items List */}
                  <div className="divide-y divide-[var(--border)] p-3">
                    {group.items.map(item => (
                      <div key={item.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
                          {item.image ? (
                            <img src={item.image} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                              <IllustratedIcon name="shopOrder" size={29} />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/shop/${item.productId}`}
                            onClick={onClose}
                            className="line-clamp-1 text-[11.5px] font-black text-[var(--label)] hover:text-emerald-600"
                          >
                            {item.title}
                          </Link>
                          {item.variant && (
                            <div className="mt-0.5 line-clamp-1 text-[9.5px] font-bold text-[var(--label-3)]">
                              {item.variant}
                            </div>
                          )}
                          <div className="mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            {fmtToman(item.price)}
                          </div>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-0.5">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              disabled={item.qty >= item.maxStock}
                              aria-label="افزایش"
                              className="flex h-6 w-6 items-center justify-center rounded-lg text-[var(--label-2)] transition hover:bg-[var(--surface)] disabled:opacity-30"
                            >
                              <Icon name="plus" size={11} />
                            </button>
                            <span className="w-6 text-center text-[11px] font-black text-[var(--label)]">
                              {toPersianDigits(item.qty)}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              aria-label="کاهش"
                              className="flex h-6 w-6 items-center justify-center rounded-lg text-[var(--label-2)] transition hover:bg-[var(--surface)]"
                            >
                              {item.qty === 1 ? (
                                <Icon name="trash" size={11} className="text-rose-500" />
                              ) : (
                                <Icon name="minus" size={11} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Group Footer & Checkout */}
                  <div className="border-t border-[var(--border)] bg-[var(--surface-2)]/30 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
                      <span>جمع اقلام ({group.sellerName}):</span>
                      <span>{fmtToman(group.subtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-3)]">
                      <span>هزینه ارسال:</span>
                      <span>{group.shippingCost > 0 ? fmtToman(group.shippingCost) : 'رایگان'}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[var(--border)]/60 pt-2 text-[12px] font-black text-[var(--label)]">
                      <span>مبلغ قابل پرداخت:</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{fmtToman(group.total)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveCheckoutGroup(group)}
                      className="mt-2 flex h-10 w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-[11.5px] font-black text-white shadow-md shadow-emerald-600/20 active:scale-98"
                    >
                      <Icon name="check" size={15} />
                      <span>تسویه‌حساب با این فروشنده</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </>
        )}
      </div>

      {/* Render CheckoutSheet if a group is checked out */}
      {activeCheckoutGroup && (
        <CheckoutSheet
          items={activeCheckoutGroup.items}
          seller={{
            id: activeCheckoutGroup.sellerId,
            name: activeCheckoutGroup.sellerName,
            type: activeCheckoutGroup.sellerType
          }}
          onClose={() => setActiveCheckoutGroup(null)}
          onSuccess={() => {
            clearCart(activeCheckoutGroup.sellerId)
            setActiveCheckoutGroup(null)
          }}
        />
      )}
    </div>
  )
}
