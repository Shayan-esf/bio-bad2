import Icon from '@shared/ui/Icon.jsx'

const QUICK_ALLERGEN_CHIPS = [
  { tag: 'en:gluten', labelFa: 'گلوتن' },
  { tag: 'en:milk', labelFa: 'لبنیات/لاکتوز' },
  { tag: 'en:peanuts', labelFa: 'بادام‌زمینی' },
  { tag: 'en:nuts', labelFa: 'آجیل' },
  { tag: 'en:egg', labelFa: 'تخم‌مرغ' },
  { tag: 'en:soybeans', labelFa: 'سویا' },
  { tag: 'en:sesame-seeds', labelFa: 'کنجد' },
]

const TRAFFIC_KEYS = [
  { key: 'sugar', labelFa: 'قند' },
  { key: 'fat', labelFa: 'چربی' },
  { key: 'salt', labelFa: 'نمک' },
  { key: 'transFat', labelFa: 'ترانس' },
]

const NEXT_TL = { '': 'green', green: 'orange', orange: 'red', red: '' }
const TL_STYLE = {
  green: 'bg-emerald-500 text-white border-emerald-500',
  orange: 'bg-amber-500 text-white border-amber-500',
  red: 'bg-rose-600 text-white border-rose-600',
}

export function UnknownBarcodeForm({ barcode, form, onChangeField, onCancel, onSave }) {
  const selectedTags = Array.isArray(form.allergensTags) ? form.allergensTags : []
  const trafficLight = form.iranTrafficLight && typeof form.iranTrafficLight === 'object' ? form.iranTrafficLight : {}

  const toggleAllergen = (tag) => {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag]
    onChangeField('allergensTags', next)
  }

  const cycleTraffic = (key) => {
    const cur = trafficLight[key] || ''
    const nextVal = NEXT_TL[cur] || ''
    const nextObj = { ...trafficLight }
    if (nextVal) nextObj[key] = nextVal
    else delete nextObj[key]
    onChangeField('iranTrafficLight', nextObj)
  }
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

        {/* Optional Allergens & Iran Traffic Light for Conscious Choice */}
        <div className="pt-2 border-t border-black/5 dark:border-white/5 space-y-2.5">
          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1.5">
              آلرژن‌های موجود (اختیاری):
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_ALLERGEN_CHIPS.map(chip => {
                const active = selectedTags.includes(chip.tag)
                return (
                  <button
                    key={chip.tag}
                    type="button"
                    onClick={() => toggleAllergen(chip.tag)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-200'
                        : 'bg-[var(--surface-2)] border-black/5 dark:border-white/10 text-[var(--label-2)]'
                    }`}
                  >
                    {chip.labelFa}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1.5">
              چراغ راهنمای تغذیه‌ای روی بسته (برای تغییر رنگ کلیک کنید):
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {TRAFFIC_KEYS.map(({ key, labelFa }) => {
                const color = trafficLight[key] || ''
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => cycleTraffic(key)}
                    className={`py-1.5 rounded-xl text-[11px] font-black border transition-colors cursor-pointer ${
                      TL_STYLE[color] || 'bg-[var(--surface-2)] border-black/10 dark:border-white/10 text-[var(--label-2)]'
                    }`}
                  >
                    {labelFa}
                  </button>
                )
              })}
            </div>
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
