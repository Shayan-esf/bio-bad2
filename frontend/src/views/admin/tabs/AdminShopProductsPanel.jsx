import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/index.js'
import AdminShopProductQuickEdit from './AdminShopProductQuickEdit.jsx'

export default function AdminShopProductsPanel({
  products,
  visibleProducts,
  openOrdersByProduct,
  productSearch,
  setProductSearch,
  productCategory,
  setProductCategory,
  productStatusFilter,
  setProductStatusFilter,
  productSort,
  setProductSort,
  categoryOptions,
  PRODUCT_STATUS_FILTERS,
  PRODUCT_SORTS,
  SelectPill,
  productStatusChip,
  quickEditId,
  quickStock,
  setQuickStock,
  quickPrice,
  setQuickPrice,
  quickSaving,
  startQuickEdit,
  cancelQuickEdit,
  saveQuickEdit,
  toggleProduct,
  setModal,
  deleteProduct,
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative min-w-40 flex-1">
          <span className="pointer-events-none absolute inset-y-0 start-2.5 flex items-center text-[var(--label-3)]">
            <Icon name="search" size={13} />
          </span>
          <input
            type="text"
            value={productSearch}
            onChange={e => setProductSearch(e.target.value)}
            placeholder="جستجوی نام، برند یا دسته…"
            className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] ps-8 pe-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
          />
        </div>
        <SelectPill value={productCategory} onChange={setProductCategory} options={categoryOptions} ariaLabel="فیلتر دسته‌بندی" />
        <SelectPill value={productStatusFilter} onChange={setProductStatusFilter} options={PRODUCT_STATUS_FILTERS} ariaLabel="فیلتر وضعیت کالا" />
        <SelectPill value={productSort} onChange={setProductSort} options={PRODUCT_SORTS} ariaLabel="مرتب‌سازی کالاها" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        {visibleProducts.length === 0 ? (
          <div className="py-12 text-center text-[11.5px] font-bold text-[var(--label-3)]">
            {products.length === 0 ? 'کالایی ثبت نشده است' : 'کالایی با این فیلترها پیدا نشد'}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {visibleProducts.map(product => {
              const status = productStatusChip(product)
              const stock = Number(product.seller?.stock ?? product.stock ?? 0)
              const openCount = openOrdersByProduct.get(product.id) || 0
              const isActive = product.active !== false
              return (
                <div key={product.id}>
                  <div className="flex items-center gap-2.5 p-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                      {product.image ? (
                        <img src={product.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                          <Icon name="package" size={16} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="line-clamp-1 text-[12px] font-black text-[var(--label)]">{product.title}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
                        <span className={`rounded-md px-1.5 py-0.5 ${status.chip}`}>{status.label}</span>
                        <span>{product.categoryLabel}</span>
                        {product.seller ? (
                          <span className={product.seller.type === 'platform' ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'}>
                            فروشنده: {product.seller.type === 'platform' ? 'بیوپاد' : product.seller.name}
                          </span>
                        ) : (
                          <span>بدون فروشنده</span>
                        )}
                        {product.seller && (
                          <span className={stock <= 0 ? 'text-rose-600 dark:text-rose-400' : ''}>
                            موجودی: {toPersianDigits(stock)}
                          </span>
                        )}
                        {openCount > 0 && (
                          <span className="rounded-md bg-sky-500/10 px-1.5 py-0.5 text-sky-700 dark:text-sky-300">
                            {toPersianDigits(openCount)} سفارش باز
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-[11.5px] font-black text-emerald-600 dark:text-emerald-400">
                        {product.minPrice ? fmtToman(product.minPrice) : '—'}
                      </div>
                      <div className="mt-1 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => (quickEditId === product.id ? cancelQuickEdit() : startQuickEdit(product))}
                          className={`rounded-lg border p-1.5 transition ${
                            quickEditId === product.id
                              ? 'border-purple-500 bg-purple-500/15 text-purple-600 dark:text-purple-400'
                              : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]'
                          }`}
                          aria-label="ویرایش سریع قیمت و موجودی"
                          title="ویرایش سریع قیمت و موجودی"
                        >
                          <Icon name="bolt" size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleProduct(product)}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1.5 text-[var(--label-2)]"
                          aria-label={isActive ? 'پنهان کردن کالا' : 'فعال‌سازی کالا'}
                          title={isActive ? 'پنهان کردن از فروشگاه' : 'نمایش در فروشگاه'}
                        >
                          <Icon name={isActive ? 'xmark' : 'checkCircle'} size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setModal({ product })}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1.5 text-[var(--label-2)]"
                          aria-label="ویرایش کالا"
                        >
                          <Icon name="pencil" size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(product)}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-1.5 text-[var(--label-3)]"
                          aria-label="حذف کالا"
                        >
                          <Icon name="trash" size={12} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {quickEditId === product.id && (
                    <AdminShopProductQuickEdit
                      product={product}
                      quickStock={quickStock}
                      setQuickStock={setQuickStock}
                      quickPrice={quickPrice}
                      setQuickPrice={setQuickPrice}
                      quickSaving={quickSaving}
                      onSave={saveQuickEdit}
                      onCancel={cancelQuickEdit}
                    />
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div className="text-[10px] font-bold text-[var(--label-3)]">
        {toPersianDigits(visibleProducts.length)} کالا از {toPersianDigits(products.length)}
      </div>
    </div>
  )
}
