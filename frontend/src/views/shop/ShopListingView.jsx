import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { useStore } from '@store/core/useStore.js'
import { isCoachUser } from '@domains/coaching/lib/trainer/trainer.js'
import {
  useShopProducts,
  useCartStore,
  ProductCatalog,
  AdminProductModal,
  CartSheet
} from '@domains/shop/index.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ShopListingView() {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const isAdmin = user?.role === 'admin' || user?.isAdmin
  const coachOnly = isCoachUser(user)
  const cartCount = useCartStore(s => s.count())

  const {
    products,
    categories,
    tags,
    loading,
    error,
    filters,
    setCategory,
    setSearch,
    setSort,
    applyFilters,
    refresh
  } = useShopProducts()

  const [adminModalOpen, setAdminModalOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  const heroTiles = [
    {
      key: 'cart',
      icon: 'shopCart',
      title: 'سبد خرید',
      subtitle: cartCount > 0 ? `${toPersianDigits(cartCount)} کالا آماده تسویه` : 'مشاهده اقلام انتخابی',
      badge: cartCount > 0 ? cartCount : null,
      onClick: () => setCartOpen(true)
    },
    {
      key: 'orders',
      icon: 'shopOrder',
      title: 'سفارش‌های من',
      subtitle: 'پیگیری وضعیت ارسال',
      onClick: () => nav('/shop/orders')
    },
    ...(coachOnly
      ? [{
          key: 'manage',
          icon: 'tag',
          title: 'مدیریت فروش من',
          subtitle: 'کالاها، قیمت و سفارش‌ها',
          onClick: () => nav('/coach/shop')
        }]
      : [])
  ]

  return (
    <div className="narrow pb-24 text-start" dir="rtl">
      {/* Top Header */}
      <PageHeader
        title="فروشگاه"
        subtitle="مکمل و تجهیزات ورزشی"
        icon="shopStore"
        iconColor="emerald"
        backTo="/settings"
      />

      <div className="">
        {/* Shop hero: trust pitch + my-orders tile in one card */}
        <section className="relative mb-4 overflow-hidden rounded-[26px] border border-emerald-500/15 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 shadow-sm dark:from-emerald-950/40 dark:via-slate-900 dark:to-teal-950/40 dark:border-emerald-500/10">
          <span aria-hidden="true" className="pointer-events-none absolute -end-12 -top-12 h-24 w-24 rounded-full bg-emerald-200/40 blur-2xl dark:bg-emerald-500/10" />

          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/90 px-2.5 py-1 text-[9px] font-black text-emerald-700 ring-1 ring-emerald-500/15 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                فروشگاه رسمی مکمل و تجهیزات ورزشی
              </span>
              <h2 className="mt-2.5 text-balance text-[15px] font-black leading-6 text-[var(--label)]">
                خرید مطمئن از بیوپاد و مربیان تأییدشده
              </h2>
              <p className="mt-1 text-[11px] font-medium leading-relaxed text-[var(--label-3)]">
                ارسال کالا توسط فروشنده · پرداخت پس از تأیید سفارش
              </p>
            </div>
          </div>

          <div className={`relative mt-3.5 grid gap-2 ${heroTiles.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {heroTiles.map(tile => (
              <button
                key={tile.key}
                type="button"
                onClick={tile.onClick}
                className="flex min-w-0 items-center gap-2 rounded-2xl border border-[var(--border)] bg-white p-2.5 sm:p-3 text-start shadow-xs transition-colors hover:border-emerald-400 hover:shadow-md active:scale-[0.99] dark:bg-[var(--surface-2)]"
              >
                <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <IllustratedIcon name={tile.icon} size={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11.5px] font-black leading-tight text-[var(--label)]">{tile.title}</span>
                  <span className="mt-0.5 block text-[9.5px] font-medium leading-tight text-[var(--label-3)]">{tile.subtitle}</span>
                </span>
                <Icon name="chevronLeft" size={13} className="hidden sm:block shrink-0 text-[var(--label-3)]" />
              </button>
            ))}
          </div>
        </section>

        {/* Main Catalog View */}
        <ProductCatalog
          products={products}
          categories={categories}
          tags={tags}
          loading={loading}
          error={error}
          filters={filters}
          setCategory={setCategory}
          setSearch={setSearch}
          setSort={setSort}
          applyFilters={applyFilters}
          onRefresh={refresh}
          isAdmin={isAdmin}
          onOpenAdminModal={() => setAdminModalOpen(true)}
        />
      </div>

      {/* Floating Cart Button */}
      {cartCount > 0 && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-6 end-6 z-40 flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-white shadow-xl shadow-emerald-950/25 transition-transform active:scale-95"
        >
          <div className="relative">
            <IllustratedIcon name="shopCart" size={22} />
            <span className="absolute -end-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
              {toPersianDigits(cartCount)}
            </span>
          </div>
          <span className="text-[12px] font-black">سبد خرید</span>
        </button>
      )}

      {/* Cart Sheet Modal */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center bg-black/60 p-0 sm:p-4 backdrop-blur-xs">
          <div className="h-[90vh] sm:h-[600px] w-full sm:max-w-md overflow-hidden rounded-t-[32px] sm:rounded-[32px] bg-[var(--surface)] shadow-2xl">
            <CartSheet onClose={() => setCartOpen(false)} />
          </div>
        </div>
      )}

      {/* Admin Add Product Modal */}
      {adminModalOpen && (
        <AdminProductModal
          onClose={() => setAdminModalOpen(false)}
          onSuccess={() => {
            refresh()
            setAdminModalOpen(false)
          }}
        />
      )}
    </div>
  )
}
