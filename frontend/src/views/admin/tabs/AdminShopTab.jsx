import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { categoryOptionsFor } from '@domains/shop/lib/shop-settings.js'
import AdminProductModal from '@domains/shop/components/AdminProductModal.jsx'
import AdminShopSettingsPanel from '@domains/shop/components/AdminShopSettingsPanel.jsx'
import { AdminShopCouponsPanel, AdminShopTaxonomyPanel } from '@domains/shop/index.js'
import AdminShipSheet from './AdminShipSheet.jsx'
import AdminOrderDrawer from './AdminOrderDrawer.jsx'
import AdminShopOversight from './AdminShopOversight.jsx'
import AdminShopAnalyticsPanel from './AdminShopAnalyticsPanel.jsx'
import AdminOrderInvoiceModal from './AdminOrderInvoiceModal.jsx'
import AdminCancelRefundSheet from './AdminCancelRefundSheet.jsx'
import AdminShopOrdersPanel from './AdminShopOrdersPanel.jsx'
import AdminShopProductsPanel from './AdminShopProductsPanel.jsx'
import {
  PRODUCT_STATUS_FILTERS,
  PRODUCT_SORTS,
  computeOpenOrdersByProduct,
  computeShopOversight,
  buildCategoryOptions,
  filterAndSortShopProducts,
  productStatusChipFor,
} from './admin-shop-oversight.js'
import { useAdminShopActions } from './useAdminShopActions.js'

function SelectPill({ value, onChange, options, ariaLabel }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-label={ariaLabel}
      className="h-9 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 text-[10.5px] font-bold text-[var(--label-2)] outline-hidden focus:border-purple-500"
    >
      {options.map(option => (
        <option key={option.id} value={option.id}>{option.label}</option>
      ))}
    </select>
  )
}

export default function AdminShopTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const [tab, setTab] = useState('oversight')
  const [productSearch, setProductSearch] = useState('')
  const [productCategory, setProductCategory] = useState('all')
  const [productStatusFilter, setProductStatusFilter] = useState('all')
  const [productSort, setProductSort] = useState('newest')
  const [orderStatus, setOrderStatus] = useState('all')
  const [unpaidOnly, setUnpaidOnly] = useState(false)
  const [modal, setModal] = useState(null)

  const openCancelRefundSheet = order => {
    openSheet(
      close => <AdminCancelRefundSheet order={order} close={close} onDone={() => actions.load(true)} />,
      { kind: 'center' }
    )
  }

  const actions = useAdminShopActions({ toast, openCancelRefundSheet })
  const {
    products, orders, loading, error, busy, load,
    settings, settingsSaving, saveSettings,
    quickEditId, quickStock, setQuickStock, quickPrice, setQuickPrice, quickSaving,
    startQuickEdit, cancelQuickEdit, saveQuickEdit,
    confirmOrder, verifyReceipt, rejectReceipt, deliverOrder, setPayment, saveNote,
    toggleProduct, deleteProduct,
  } = actions

  const openShipSheet = order => {
    openSheet(
      close => <AdminShipSheet order={order} close={close} onDone={() => load(true)} />,
      { kind: 'center' }
    )
  }

  const openOrderDrawer = order => {
    openSheet(
      close => (
        <AdminOrderDrawer
          order={order}
          busy={busy}
          onClose={close}
          onConfirm={() => confirmOrder(order)}
          onVerifyReceipt={() => verifyReceipt(order)}
          onRejectReceipt={reason => rejectReceipt(order, reason)}
          onShip={() => openShipSheet(order)}
          onDeliver={() => deliverOrder(order)}
          onCancel={() => openCancelRefundSheet(order)}
          onPayment={(_o, status) => setPayment(order, status)}
          onSaveNote={(_o, note) => saveNote(order, note)}
          onInvoice={o => openSheet(c => <AdminOrderInvoiceModal order={o} onClose={c} />, { kind: 'center' })}
        />
      ),
      { kind: 'center', locked: true }
    )
  }

  const openOrdersByProduct = useMemo(() => computeOpenOrdersByProduct(orders), [orders])
  const oversight = useMemo(() => computeShopOversight(orders, products, settings), [orders, products, settings])
  const categoryOptions = useMemo(() => buildCategoryOptions(products), [products])
  const visibleProducts = useMemo(
    () => filterAndSortShopProducts(products, { productSearch, productCategory, productStatusFilter, productSort }),
    [products, productSearch, productCategory, productStatusFilter, productSort]
  )

  const focusOrder = () => {
    setOrderStatus('all')
    setUnpaidOnly(false)
    setTab('orders')
  }

  const productStatusChip = product => productStatusChipFor(product, settings.lowStockThreshold)
  const attentionCount = oversight.aging.length + oversight.outOfStock.length + oversight.noSeller.length
  const totalOrders = orders.length || 1

  return (
    <div dir="rtl" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-black text-[var(--label)]">مدیریت فروشگاه و سفارش‌ها</h2>
          <p className="mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
            نظارت بر فروش، مدیریت کالاها و پیگیری کامل سفارش‌های خریداران
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => load()} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px] font-bold text-[var(--label-2)]">
            <Icon name="undo" size={13} />
            <span>بروزرسانی</span>
          </button>
          <button type="button" onClick={() => setModal({})} className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3 py-2 text-[11.5px] font-black text-white shadow-xs">
            <Icon name="plus" size={14} />
            <span>افزودن کالا</span>
          </button>
        </div>
      </div>

      <div className="flex rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1 text-[11.5px] font-bold">
        {[
          { id: 'oversight', label: 'نظارت' },
          { id: 'analytics', label: 'گزارش و آمار' },
          { id: 'products', label: `محصولات (${toPersianDigits(products.length)})` },
          { id: 'orders', label: `سفارش‌ها (${toPersianDigits(orders.length)})` },
          { id: 'categories', label: 'دسته‌ها و تگ‌ها' },
          { id: 'coupons', label: 'کدهای تخفیف' },
          { id: 'settings', label: 'تنظیمات' },
        ].map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex-1 rounded-xl py-2 ${tab === item.id ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
          <span>{error}</span>
          <button type="button" onClick={() => load()} className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-black text-white">تلاش مجدد</button>
        </div>
      )}

      {loading && (
        <div className="space-y-2">
          <div className="h-24 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
          <div className="h-40 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
        </div>
      )}

      {!loading && tab === 'oversight' && (
        <AdminShopOversight
          oversight={oversight}
          orders={orders}
          products={products}
          attentionCount={attentionCount}
          totalOrders={totalOrders}
          onOpenStatusFilter={statusId => { setOrderStatus(statusId); setUnpaidOnly(false); setTab('orders') }}
          onFocusOrder={focusOrder}
          onShowProducts={filter => { setProductStatusFilter(filter); setProductSearch(''); setProductCategory('all'); setTab('products') }}
        />
      )}

      {!loading && tab === 'analytics' && (
        <AdminShopAnalyticsPanel orders={orders} products={products} settings={settings} onFocusOrder={focusOrder} />
      )}

      {!loading && tab === 'products' && (
        <AdminShopProductsPanel
          products={products}
          visibleProducts={visibleProducts}
          openOrdersByProduct={openOrdersByProduct}
          productSearch={productSearch}
          setProductSearch={setProductSearch}
          productCategory={productCategory}
          setProductCategory={setProductCategory}
          productStatusFilter={productStatusFilter}
          setProductStatusFilter={setProductStatusFilter}
          productSort={productSort}
          setProductSort={setProductSort}
          categoryOptions={categoryOptions}
          PRODUCT_STATUS_FILTERS={PRODUCT_STATUS_FILTERS}
          PRODUCT_SORTS={PRODUCT_SORTS}
          SelectPill={SelectPill}
          productStatusChip={productStatusChip}
          quickEditId={quickEditId}
          quickStock={quickStock}
          setQuickStock={setQuickStock}
          quickPrice={quickPrice}
          setQuickPrice={setQuickPrice}
          quickSaving={quickSaving}
          startQuickEdit={startQuickEdit}
          cancelQuickEdit={cancelQuickEdit}
          saveQuickEdit={saveQuickEdit}
          toggleProduct={toggleProduct}
          setModal={setModal}
          deleteProduct={deleteProduct}
        />
      )}

      {!loading && tab === 'orders' && (
        <AdminShopOrdersPanel
          orders={orders}
          orderStatus={orderStatus}
          setOrderStatus={setOrderStatus}
          unpaidOnly={unpaidOnly}
          setUnpaidOnly={setUnpaidOnly}
          busy={busy}
          onConfirmOrder={confirmOrder}
          onOpenShipSheet={openShipSheet}
          onDeliverOrder={deliverOrder}
          onCancelOrder={openCancelRefundSheet}
          onOpenOrderDrawer={openOrderDrawer}
        />
      )}

      {!loading && tab === 'categories' && (
        <AdminShopTaxonomyPanel settings={settings} saving={settingsSaving} onSave={saveSettings} />
      )}

      {!loading && tab === 'coupons' && <AdminShopCouponsPanel />}

      {!loading && tab === 'settings' && (
        <AdminShopSettingsPanel settings={settings} saving={settingsSaving} onSave={saveSettings} />
      )}

      {modal && (
        <AdminProductModal
          product={modal.product || null}
          categories={categoryOptionsFor(settings)}
          tags={settings.tags || []}
          defaultShippingCost={settings.defaultShippingCost}
          defaultDeliveryDays={settings.defaultDeliveryDays}
          onClose={() => setModal(null)}
          onSuccess={() => {
            toast(modal.product ? 'تغییرات کالا ذخیره شد' : 'کالای جدید ثبت شد')
            load(true)
          }}
        />
      )}
    </div>
  )
}
