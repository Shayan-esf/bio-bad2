import Icon from '@shared/ui/Icon.jsx'

export function UnknownBarcodeForm({ barcode, form, onChangeField, onCancel, onSave }) {
  return (
    <div className="py-2">
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">🏷️</span>
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0">
              بارکد جدید شناسایی شد
            </h3>
            <p className="text-[11px] text-[var(--label-2)] mt-0.5">
              کد {barcode} هنوز در بانک وجود ندارد. مشخصات روی بسته را وارد کنید تا ذخیره شود.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3 mb-5">
        <div>
          <label className="text-xs font-bold text-[var(--label-2)] block mb-1">
            نام محصول (فارسی):
          </label>
          <input
            type="text"
            placeholder="مثال: شیر کاکائو پرچرب کاله"
            value={form.nameFa}
            onChange={e => onChangeField('nameFa', e.target.value)}
            className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-xs text-[var(--label)] outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-xs font-bold text-[var(--label-2)] block mb-1">
              برند:
            </label>
            <input
              type="text"
              placeholder="مثال: کاله"
              value={form.brand}
              onChange={e => onChangeField('brand', e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-xs text-[var(--label)] outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[var(--label-2)] block mb-1">
              کالری در ۱۰۰ گرم:
            </label>
            <input
              type="number"
              placeholder="مثال: 85"
              value={form.kcalPer100g}
              onChange={e => onChangeField('kcalPer100g', e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-xs text-[var(--label)] outline-none font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[11px] font-bold text-sky-600 block mb-1">
              پروتئین (گرم):
            </label>
            <input
              type="number"
              placeholder="0"
              value={form.proteinPer100g}
              onChange={e => onChangeField('proteinPer100g', e.target.value)}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-xs text-[var(--label)] outline-none font-mono"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-amber-600 block mb-1">
              کربوهیدرات (گرم):
            </label>
            <input
              type="number"
              placeholder="0"
              value={form.carbsPer100g}
              onChange={e => onChangeField('carbsPer100g', e.target.value)}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-xs text-[var(--label)] outline-none font-mono"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-purple-600 block mb-1">
              چربی (گرم):
            </label>
            <input
              type="number"
              placeholder="0"
              value={form.fatPer100g}
              onChange={e => onChangeField('fatPer100g', e.target.value)}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-xs text-[var(--label)] outline-none font-mono"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-3 rounded-xl bg-[var(--surface-2)] text-[var(--label)] font-bold text-xs cursor-pointer"
        >
          انصراف
        </button>
        <button
          type="button"
          onClick={onSave}
          className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Icon name="check" size={14} />
          <span>ذخیره در بانک و افزودن به سبد</span>
        </button>
      </div>
    </div>
  )
}
