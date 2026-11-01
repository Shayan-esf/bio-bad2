import Icon from '@shared/ui/Icon.jsx'
import { PRODUCT_CATEGORIES } from '../constants/coach-profile-constants.js'
import { formatToman } from '@shared/lib/i18n/format.js'

export default function CoachPackagesTab({
  editingProductId,
  formCategory,
  formDescription,
  formDiscount,
  formDiscountActive,
  formName,
  formPrice,
  formProductActive,
  handleDeleteProduct,
  handleOpenAddProduct,
  handleOpenEditProduct,
  handleSaveProductForm,
  handleToggleProductActive,
  isProductFormOpen,
  packages,
  setFormCategory,
  setFormDescription,
  setFormDiscount,
  setFormDiscountActive,
  setFormName,
  setFormPrice,
  setFormProductActive,
  setIsProductFormOpen,
}) {
  return (
<div className="space-y-4">
  {/* Top Action Bar */}
  <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
    <div>
      <div className="text-xs font-black text-[var(--label)]">
        محصولات و پکیج‌های مربیگری
      </div>
      <div className="text-[11px] text-[var(--label-3)] mt-0.5">
        تعریف تعرفه‌ها، درصد یا مبلغ تخفیف و فعال‌سازی مستقیم در صفحه شاگردان
      </div>
    </div>
    <button
      type="button"
      onClick={handleOpenAddProduct}
      className="py-2 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs flex items-center gap-1.5 transition-all shrink-0"
    >
      <Icon name="plus" size={14} />
      <span>افزودن محصول</span>
    </button>
  </div>

  {/* Product Add / Edit Modal Sheet or Inline Form */}
  {isProductFormOpen && (
    <form
      onSubmit={handleSaveProductForm}
      className="p-4 rounded-2xl bg-[var(--surface-2)] border-2 border-amber-500/50 space-y-3.5 shadow-md"
    >
      <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
        <div className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
          <Icon name={editingProductId ? 'pencil' : 'plus'} size={14} />
          <span>{editingProductId ? 'ویرایش محصول' : 'افزودن محصول جدید'}</span>
        </div>
        <button
          type="button"
          onClick={() => setIsProductFormOpen(false)}
          className="text-[var(--label-3)] hover:text-[var(--label)] text-xs cursor-pointer"
        >
          بستن
        </button>
      </div>

      {/* 1. نام محصول */}
      <div>
        <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
          نام محصول <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formName}
          onChange={e => setFormName(e.target.value)}
          placeholder="نام محصول را وارد کنید"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          required
        />
      </div>

      {/* 2. توضیحات محصول */}
      <div>
        <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
          توضیحات محصول
        </label>
        <textarea
          rows={2}
          value={formDescription}
          onChange={e => setFormDescription(e.target.value)}
          placeholder="توضیحات محصول را وارد کنید"
          className="w-full p-2.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
        />
      </div>

      {/* 3. دسته بندی */}
      <div>
        <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
          دسته‌بندی
        </label>
        <select
          value={formCategory}
          onChange={e => setFormCategory(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
        >
          {PRODUCT_CATEGORIES.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* 4 & 5. قیمت و تخفیف */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            قیمت (تومان)
          </label>
          <input
            type="number"
            step="10000"
            min="0"
            value={formPrice}
            onChange={e => setFormPrice(e.target.value)}
            placeholder="مثال: ۱۲۰۰۰۰۰"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] font-mono border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          />
          {formPrice && (
            <div className="text-[10.5px] text-[var(--label-3)] mt-1">
              معادل: {formatToman(formPrice)} تومان
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            تخفیف (تومان)
          </label>
          <input
            type="number"
            step="10000"
            min="0"
            value={formDiscount}
            onChange={e => setFormDiscount(e.target.value)}
            placeholder="مثال: ۲۰۰۰۰۰"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] font-mono border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          />
          {formDiscount && Number(formDiscount) > 0 && (
            <div className="text-[10.5px] text-emerald-600 dark:text-emerald-400 mt-1">
              تخفیف: {formatToman(formDiscount)} تومان
            </div>
          )}
        </div>
      </div>

      {/* 6. فعال سازی تخفیف */}
      <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)]">
        <div>
          <div className="text-xs font-black text-[var(--label)]">فعال‌سازی تخفیف</div>
          <div className="text-[10px] text-[var(--label-3)]">
            اعمال تخفیف روی قیمت اصلی و نمایش برچسب تخفیف در اپلیکیشن
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFormDiscountActive(!formDiscountActive)}
          className={`w-11 h-6 rounded-full transition-colors p-1 cursor-pointer flex items-center ${
            formDiscountActive ? 'bg-amber-500 justify-end' : 'bg-stone-300 dark:bg-stone-700 justify-start'
          }`}
        >
          <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
        </button>
      </div>

      {/* 7. فعال سازی محصول */}
      <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)]">
        <div>
          <div className="text-xs font-black text-[var(--label)]">فعال‌سازی محصول</div>
          <div className="text-[10px] text-[var(--label-3)]">
            نمایش در لیست پکیج‌های قابل خرید برای شاگردان
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFormProductActive(!formProductActive)}
          className={`w-11 h-6 rounded-full transition-colors p-1 cursor-pointer flex items-center ${
            formProductActive ? 'bg-emerald-500 justify-end' : 'bg-stone-300 dark:bg-stone-700 justify-start'
          }`}
        >
          <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
        </button>
      </div>

      {/* Final Price Preview */}
      {formPrice && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--label-2)]">مبلغ پرداختی نهایی شاگرد:</span>
          <span className="font-black text-amber-600 dark:text-amber-400 font-mono text-sm">
            {formatToman(
              formDiscountActive
                ? Math.max(0, (Number(formPrice) || 0) - (Number(formDiscount) || 0))
                : Number(formPrice) || 0
            )}{' '}
            تومان
          </span>
        </div>
      )}

      {/* Form Buttons */}
      <div className="flex items-center gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs transition-all"
        >
          {editingProductId ? 'بروزرسانی محصول' : 'ثبت و افزودن به لیست'}
        </button>
        <button
          type="button"
          onClick={() => setIsProductFormOpen(false)}
          className="py-2 px-3 rounded-xl bg-[var(--surface-card)] text-[var(--label-2)] font-bold text-xs hover:bg-[var(--surface-3)] cursor-pointer"
        >
          انصراف
        </button>
      </div>
    </form>
  )}

  {/* Products List */}
  <div className="space-y-2.5">
    {packages.length === 0 ? (
      <div className="text-center py-8 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)]">
        هیچ محصولی تعریف نشده است. با استفاده از دکمه «افزودن محصول» پکیج خود را بسازید.
      </div>
    ) : (
      packages.map((pkg, idx) => {
        const catInfo = PRODUCT_CATEGORIES.find(c => c.id === pkg.category) || { label: 'پکیج تمرینی' }
        const hasDiscount = Boolean(pkg.discountActive) && Number(pkg.discount) > 0
        const finalPrice = hasDiscount ? Math.max(0, pkg.price - pkg.discount) : pkg.price

        return (
          <div
            key={pkg.id || idx}
            className={`p-3.5 rounded-2xl border transition-all ${
              pkg.active !== false
                ? 'bg-[var(--surface-2)] border-[var(--sep)]'
                : 'bg-[var(--surface-2)]/50 border-dashed border-[var(--sep)] opacity-70'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black text-[var(--label)]">
                    {pkg.name}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    {catInfo.label}
                  </span>
                  {pkg.active !== false ? (
                    <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      فعال
                    </span>
                  ) : (
                    <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-stone-500/15 text-[var(--label-3)]">
                      غیرفعال
                    </span>
                  )}
                </div>

                {pkg.description && (
                  <div className="text-[11px] text-[var(--label-3)] line-clamp-2">
                    {pkg.description}
                  </div>
                )}

                {/* Pricing Display */}
                <div className="flex items-center gap-2 pt-1 font-mono">
                  {hasDiscount ? (
                    <>
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                        {formatToman(finalPrice)} تومان
                      </span>
                      <span className="text-[10px] text-[var(--label-3)] line-through">
                        {formatToman(pkg.price)}
                      </span>
                      <span className="text-[9.5px] font-bold text-amber-500 bg-amber-500/10 px-1 rounded">
                        تخفیف: {formatToman(pkg.discount)}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs font-black text-[var(--label)]">
                      {formatToman(pkg.price)} تومان
                    </span>
                  )}
                </div>
              </div>

              {/* Product Action Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Toggle Active Button */}
                <button
                  type="button"
                  onClick={() => handleToggleProductActive(pkg.id)}
                  className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                    pkg.active !== false
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600'
                      : 'bg-[var(--surface-3)] border-[var(--sep)] text-[var(--label-3)]'
                  }`}
                  title={pkg.active !== false ? 'غیرفعال کردن محصول' : 'فعال‌سازی محصول'}
                >
                  <Icon name={pkg.active !== false ? 'check' : 'cross'} size={13} />
                </button>

                {/* Edit Button */}
                <button
                  type="button"
                  onClick={() => handleOpenEditProduct(pkg)}
                  className="p-1.5 rounded-lg bg-[var(--surface-3)] hover:bg-amber-500/20 text-[var(--label-2)] hover:text-amber-500 border border-[var(--sep)] text-xs cursor-pointer transition-colors"
                  title="ویرایش محصول"
                >
                  <Icon name="pencil" size={13} />
                </button>

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(pkg.id, pkg.name)}
                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-xs cursor-pointer transition-colors"
                  title="حذف محصول"
                >
                  <Icon name="trash" size={13} />
                </button>
              </div>
            </div>
          </div>
        )
      })
    )}
  </div>
</div>
  )
}
