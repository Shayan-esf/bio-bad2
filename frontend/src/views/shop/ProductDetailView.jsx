import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  useShopProduct,
  fmtToman,
  calcDiscount,
  SupplementFactsTable,
  SupplementDirections,
  AdminProductModal,
  ProductCard,
  useCartStore,
  CartSheet
} from '@domains/shop/index.js'
import CheckoutSheet from '@domains/shop/components/CheckoutSheet.jsx'
import ProductDetailTabs from './ProductDetailTabs.jsx'

export default function ProductDetailView() {
  const { id } = useParams()
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)
  const isAdmin = user?.role === 'admin' || user?.isAdmin
  const cartCount = useCartStore(s => s.count())

  const {
    product,
    related,
    loading,
    error,
    selectedOffer,
    setSelectedOfferId,
    refresh
  } = useShopProduct(id)

  const [activeTab, setActiveTab] = useState('info')
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [selectedFlavor, setSelectedFlavor] = useState('')
  const [selectedWeight, setSelectedWeight] = useState('')
  const [adminModalOpen, setAdminModalOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [alertSubscribed, setAlertSubscribed] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    try {
      const alerts = JSON.parse(localStorage.getItem('biopad_stock_alerts') || '[]')
      if (Array.isArray(alerts) && alerts.includes(id)) {
        setAlertSubscribed(true)
      }
    } catch {}
  }, [id])

  const handleStockAlert = () => {
    try {
      const alerts = JSON.parse(localStorage.getItem('biopad_stock_alerts') || '[]')
      const updated = Array.from(new Set([...alerts, id]))
      localStorage.setItem('biopad_stock_alerts', JSON.stringify(updated))
      setAlertSubscribed(true)
      toast('درخواست شما ثبت شد؛ به محض موجود شدن کالا مطلع می‌شوید.', 'success')
    } catch {
      toast('خطا در ثبت درخواست', 'error')
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY || document.documentElement.scrollTop || 0
      setIsScrolled(offset > 12)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const flavors = product?.variants?.flavors?.length
    ? product.variants.flavors
    : (product?.supplementDetails?.flavors || [])
  const weights = product?.variants?.weights?.length
    ? product.variants.weights
    : (product?.supplementDetails?.weights || [])

  useEffect(() => {
    if (flavors.length > 0) setSelectedFlavor(prev => prev || flavors[0])
    if (weights.length > 0) setSelectedWeight(prev => prev || weights[0])
  }, [product?.id, flavors.length, weights.length])

  const handleContactCoach = offer => {
    if (offer?.id) setSelectedOfferId(offer.id)
    setCheckoutOpen(true)
  }

  const handleAddToCart = () => {
    if (!selectedOffer) return
    const isPlatform = selectedOffer.sellerType === 'platform' || selectedOffer.coachId === 'biopad'
    useCartStore.getState().addItem({
      productId: product.id,
      offerId: selectedOffer.id,
      title: product.title,
      image: product.image || (product.images || [])[0] || '',
      sellerId: isPlatform ? 'biopad' : (selectedOffer.coachId || selectedOffer.sellerId),
      sellerName: isPlatform ? 'بیوپاد' : (selectedOffer.coachName || selectedOffer.sellerName || 'مربی'),
      sellerType: isPlatform ? 'platform' : 'coach',
      price: selectedOffer.price,
      originalPrice: selectedOffer.originalPrice,
      variant: variantLabel,
      maxStock: selectedOffer.stock,
      shippingCost: selectedOffer.shippingCost
    }, 1)
    toast('به سبد خرید اضافه شد', 'success')
  }

  const handleShare = () => {
    if (navigator?.share) {
      navigator.share({
        title: product?.title || 'فروشگاه مکمل بیوپاد',
        url: window.location.href
      }).catch(() => {})
    } else {
      navigator.clipboard?.writeText(window.location.href)
      toast?.('لینک کالا کپی شد')
    }
  }

  if (loading) {
    return (
      <div className="narrow pb-20 text-start animate-pulse" dir="rtl">
        <div className="h-14 bg-[var(--surface-2)]" />
        <div className="space-y-4 p-4">
          <div className="aspect-square w-full rounded-3xl bg-[var(--surface-2)]" />
          <div className="h-6 w-3/4 rounded-xl bg-[var(--surface-2)]" />
          <div className="h-4 w-1/2 rounded-xl bg-[var(--surface-2)]" />
          <div className="h-28 rounded-3xl bg-[var(--surface-2)]" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="narrow py-20 text-center" dir="rtl">
        <IllustratedIcon name="shopOrder" size={64} className="mx-auto mb-3 text-[var(--label-3)]" />
        <h3 className="text-[14px] font-black text-[var(--label)]">
          {error || 'کالای مورد نظر یافت نشد یا غیرفعال شده است'}
        </h3>
        <Link
          to="/shop"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-[12px] font-black text-white shadow-xs"
        >
          <Icon name="chevronRight" size={14} />
          <span>بازگشت به فروشگاه</span>
        </Link>
      </div>
    )
  }

  const {
    title,
    titleEn,
    brand,
    categoryLabel,
    image,
    images = [],
    description,
    badge,
    tags = [],
    supplementDetails,
    specs = []
  } = product

  const allImages = images.length > 0 ? images : image ? [image] : []
  const activeImage = allImages[activeImageIndex] || image
  const discount = selectedOffer ? calcDiscount(selectedOffer.originalPrice, selectedOffer.price) : 0
  const variantLabel = [
    selectedFlavor ? `طعم: ${selectedFlavor}` : '',
    selectedWeight ? `وزن: ${selectedWeight}` : ''
  ].filter(Boolean).join(' · ')

  return (
    <div className="narrow pb-32 text-start" dir="rtl">
      {/* Sticky Top Header — title fades in only after scrolling past hero */}
      <header
        className={`sticky top-0 z-30 -mx-4 -mt-[calc(var(--sat,0px)+var(--conn,0px)+var(--ghost,0px)+10px)] flex items-center justify-between gap-2 px-4 pb-2.5 pt-[calc(var(--sat,0px)+10px)] transition-all duration-200 ${
          isScrolled
            ? 'border-b border-[var(--border)] bg-[var(--surface)]/85 shadow-xs backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        {/* Back button */}
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? nav(-1) : nav('/shop'))}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--sep)] bg-[#F7F7F7] text-[var(--label-2)] transition-colors hover:text-[var(--label)] dark:bg-[var(--surface-2)] cursor-pointer"
          title="بازگشت به فروشگاه"
          aria-label="بازگشت به فروشگاه"
        >
          <Icon name="chevronRight" size={18} />
        </button>

        {/* Center Title (visible only on scroll to avoid duplicating hero title) */}
        <div
          className={`min-w-0 flex-1 px-1 text-center transition-opacity duration-200 ${
            isScrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <span className="block truncate text-[15px] font-black leading-tight text-[var(--label)]">
            {title || 'جزئیات کالا'}
          </span>
        </div>

        {/* Clean Action Capsule */}
        <div className="inline-flex shrink-0 items-center rounded-2xl border border-[var(--sep)] bg-[#F7F7F7] p-0.5 dark:bg-[var(--surface-2)]">
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => setAdminModalOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label)] cursor-pointer"
                title="ویرایش کالا"
                aria-label="ویرایش کالا"
              >
                <Icon name="pencil" size={15} />
              </button>
              <span className="h-4 w-px bg-[var(--sep)]" aria-hidden="true" />
            </>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label)] cursor-pointer"
            title="سبد خرید"
            aria-label="سبد خرید"
          >
            <IllustratedIcon name="shopCart" size={21} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                {toPersianDigits(cartCount)}
              </span>
            )}
          </button>

          <span className="h-4 w-px bg-[var(--sep)]" aria-hidden="true" />

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label)] cursor-pointer"
            title="اشتراک‌گذاری کالا"
            aria-label="اشتراک‌گذاری کالا"
          >
            <Icon name="share" size={16} />
          </button>
        </div>
      </header>

      <div className="space-y-4 pt-2">
        {/* Main Product Hero Image & Gallery */}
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

            {/* Minimal image badges (no duplicate category pill) */}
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

          {/* Gallery Thumbnails Strip */}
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

        {/* Product Category, Brand & Title (single clear hierarchy) */}
        <div className="space-y-2 px-0.5">
          {(brand || categoryLabel) && (
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold text-[var(--label-3)]">
              {categoryLabel && <span>{categoryLabel}</span>}
              {brand && categoryLabel && <span aria-hidden="true">·</span>}
              {brand && <span className="tracking-wider uppercase text-[var(--label-2)]">{brand}</span>}
            </div>
          )}

          <h1 className="m-0 text-[22px] font-black leading-[1.4] text-[var(--label)]">
            {title}
          </h1>

          {titleEn && (
            <p className="m-0 text-[13px] font-medium text-[var(--label-3)]" dir="ltr">
              {titleEn}
            </p>
          )}

          {Array.isArray(tags) && tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.slice(0, 4).map(tag => (
                <span
                  key={tag?.id || tag?.label}
                  className="inline-flex items-center rounded-full bg-[var(--surface-2)] px-3 py-1 text-[12px] font-semibold text-[var(--label-2)]"
                >
                  {tag?.label || tag?.id}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Flavors & Weights Selector */}
        {(flavors.length > 0 || weights.length > 0) && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xs space-y-3.5">
            {flavors.length > 0 && (
              <div>
                <div className="flex items-center justify-between text-[13px] font-bold">
                  <span className="text-[var(--label-2)]">انتخاب طعم / رنگ:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {selectedFlavor || flavors[0]}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {flavors.map((flv, idx) => {
                    const isSelected = (selectedFlavor || flavors[0]) === flv
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedFlavor(flv)}
                        className={`rounded-xl border px-3.5 py-2 text-[13px] font-bold transition-all ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                            : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-[var(--label-3)]'
                        }`}
                      >
                        {flv}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {weights.length > 0 && (
              <div>
                <div className="flex items-center justify-between text-[13px] font-bold">
                  <span className="text-[var(--label-2)]">وزن / سایز / تعداد سروینگ:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {selectedWeight || weights[0]}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {weights.map((w, idx) => {
                    const isSelected = (selectedWeight || weights[0]) === w
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedWeight(w)}
                        className={`rounded-xl border px-3.5 py-2 text-[13px] font-bold transition-all ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                            : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-[var(--label-3)]'
                        }`}
                      >
                        {w}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Seller & Shipping Card (CTAs live cleanly in the sticky bottom bar) */}
        {selectedOffer ? (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
            {(() => {
              const isPlatform = selectedOffer.sellerType === 'platform' || selectedOffer.coachId === 'biopad'
              const sellerName = isPlatform ? 'فروش مستقیم بیوپاد' : selectedOffer.coachName
              const lowStock = Number(selectedOffer.stock) > 0 && Number(selectedOffer.stock) <= 5

              return (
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
              )
            })()}
          </div>
        ) : (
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
        )}

        {/* Quiet 2x2 Trust Badges Grid */}
        <div className="grid grid-cols-2 gap-2">
          {[
            ['checkCircle', 'اصالت تضمینی'],
            ['bolt', 'ارسال سریع فروشنده'],
            ['creditCard', 'پرداخت پس از تأیید'],
            ['undo', 'ضمانت بازگشت کالا']
          ].map(([icon, label]) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface-2)]/80 px-3 py-2.5 text-[12.5px] font-semibold text-[var(--label-2)]"
            >
              <Icon name={icon} size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="truncate">{label}</span>
            </span>
          ))}
        </div>

        <ProductDetailTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          description={description}
          specs={specs}
          supplementDetails={supplementDetails}
          SupplementFactsTable={SupplementFactsTable}
          SupplementDirections={SupplementDirections}
        />

        {/* Related products from the same category */}
        {related.length > 0 && (
          <div className="pt-2">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-[16px] font-black text-[var(--label)]">کالاهای مشابه</h3>
              <Link
                to="/shop"
                className="inline-flex items-center gap-0.5 text-[12.5px] font-bold text-emerald-600 dark:text-emerald-400"
              >
                <span>همه کالاها</span>
                <Icon name="chevronLeft" size={13} />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {related.map(item => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Single Authoritative Sticky Bottom Action Bar */}
      {selectedOffer && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur-xl shadow-[0_-8px_24px_rgba(15,23,42,0.08)]">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <div className="min-w-0">
              {discount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] font-semibold text-[var(--label-3)] line-through">
                    {fmtToman(selectedOffer.originalPrice)}
                  </span>
                  <span className="rounded-md bg-rose-500/12 px-1.5 py-0.5 text-[11px] font-black text-rose-600 dark:text-rose-400">
                    {toPersianDigits(discount)}٪
                  </span>
                </div>
              )}
              <div className="text-[19px] font-black tabular-nums text-[var(--label)]">
                {fmtToman(selectedOffer.price)}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 transition-transform active:scale-95 cursor-pointer"
                title="افزودن به سبد خرید"
                aria-label="افزودن به سبد خرید"
              >
                <Icon name="plus" size={20} />
              </button>
              <button
                type="button"
                onClick={() => handleContactCoach(selectedOffer)}
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-emerald-600 px-5 text-[14px] font-black text-white shadow-md shadow-emerald-600/25 transition-transform active:scale-95 cursor-pointer"
              >
                <Icon name="shoppingBag" size={17} />
                <span>خرید مستقیم</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Sheet Modal */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center bg-black/60 p-0 sm:p-4 backdrop-blur-xs">
          <div className="h-[90vh] sm:h-[600px] w-full sm:max-w-md overflow-hidden rounded-t-[32px] sm:rounded-[32px] bg-[var(--surface)] shadow-2xl">
            <CartSheet onClose={() => setCartOpen(false)} />
          </div>
        </div>
      )}

      {/* Real checkout: collects shipping address, registers the order offline */}
      {checkoutOpen && selectedOffer && (
        <CheckoutSheet
          product={product}
          offer={selectedOffer}
          variant={variantLabel}
          onClose={() => setCheckoutOpen(false)}
          onSuccess={() => refresh()}
        />
      )}

      {/* Admin Edit Modal */}
      {adminModalOpen && (
        <AdminProductModal
          product={product}
          onClose={() => setAdminModalOpen(false)}
          onSuccess={updated => {
            refresh()
            toast?.('تغییرات کالا با موفقیت ذخیره شد')
          }}
        />
      )}
    </div>
  )
}
