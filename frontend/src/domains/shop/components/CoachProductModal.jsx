import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { createCoachProduct, updateCoachProduct } from '../lib/shop-api.js'
import { categoryOptionsForProduct } from '../lib/shop-settings.js'
import CoachProductBasicsSection from './product-form/CoachProductBasicsSection.jsx'
import CoachProductContentSection from './product-form/CoachProductContentSection.jsx'
import CoachProductSaleSection from './product-form/CoachProductSaleSection.jsx'
import FormSection from './product-form/FormSection.jsx'
import SpecsEditor from './product-form/SpecsEditor.jsx'
import SupplementFields from './product-form/SupplementFields.jsx'

const splitList = value => String(value || '')
  .split(/[,،]/)
  .map(part => part.trim())
  .filter(Boolean)

const splitLines = value => String(value || '')
  .split('\n')
  .map(part => part.trim())
  .filter(Boolean)

export default function CoachProductModal({ product = null, taxonomy = null, onClose, onSuccess }) {
  const isEdit = !!product?.id
  const offer = product?.offer || product?.seller || product?.offers?.[0] || null

  const categories = useMemo(
    () => categoryOptionsForProduct({ categories: taxonomy?.categories }, product),
    [taxonomy, product]
  )
  const tags = Array.isArray(taxonomy?.tags) ? taxonomy.tags : []

  const [form, setForm] = useState(() => ({
    title: product?.title || '',
    titleEn: product?.titleEn || '',
    brand: product?.brand || '',
    category: product?.category || categories[0]?.id || 'other',
    tags: Array.isArray(product?.tags) ? product.tags : [],
    mainImage: product?.image || (Array.isArray(product?.images) ? product.images[0] : '') || '',
    gallery: (Array.isArray(product?.images) ? product.images.slice(1) : []).join('\n'),
    description: product?.description || '',
    badge: product?.badge || '',
    specs: Array.isArray(product?.specs) ? product.specs : [],
    flavors: (product?.variants?.flavors || product?.supplementDetails?.flavors || []).join('، '),
    weights: (product?.variants?.weights || product?.supplementDetails?.weights || []).join('، '),
    supplement: product?.supplementDetails || {
      servingSize: '',
      servingsPerContainer: '',
      directions: '',
      timing: '',
      warnings: '',
      nutritionFacts: [
        { label: 'کالری', amount: '', unit: 'kcal' },
        { label: 'پروتئین', amount: '', unit: 'گرم' },
        { label: 'کربوهیدرات', amount: '', unit: 'گرم' }
      ]
    },
    price: offer?.price ? String(offer.price) : product?.price ? String(product.price) : '',
    originalPrice: offer?.originalPrice ? String(offer.originalPrice) : product?.originalPrice ? String(product.originalPrice) : '',
    stock: offer ? String(offer.stock ?? 0) : product?.stock != null ? String(product.stock) : '5',
    shippingCost: offer ? String(offer.shippingCost ?? 0) : product?.shippingCost != null ? String(product.shippingCost) : '0',
    deliveryDays: offer?.deliveryDays || product?.deliveryDays || '۱ تا ۳ روز کاری',
    shippingNote: offer?.shippingNote || '',
    warranty: offer?.warranty || 'ضمانت اصالت و سلامت کالا',
    isAvailable: offer ? offer.isAvailable !== false : product?.isAvailable !== false,
    active: product?.active !== false
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const patch = (key, value) => setForm(prev => ({ ...prev, [key]: value }))
  const isSupplement = form.category === 'supplements'

  const submit = async e => {
    e.preventDefault()
    if (!form.title.trim()) return setError('نام محصول را وارد کنید')
    if (!form.category) return setError('دسته‌بندی محصول را انتخاب کنید')
    const numPrice = Number(form.price)
    if (!numPrice || numPrice <= 0) return setError('قیمت فروش را وارد کنید')
    const numOriginal = Number(form.originalPrice) || 0
    if (numOriginal > 0 && numOriginal <= numPrice) {
      return setError('قیمت قبل از تخفیف باید بیشتر از قیمت فروش باشد')
    }

    const categoryLabel = categories.find(item => item.id === form.category)?.label || form.category
    const flavors = splitList(form.flavors)
    const weights = splitList(form.weights)
    const images = [form.mainImage, ...splitLines(form.gallery)]
      .map(url => url.trim())
      .filter((url, index, list) => url && list.indexOf(url) === index)
    const specs = form.specs
      .map(row => ({ label: String(row.label || '').trim(), value: String(row.value || '').trim() }))
      .filter(row => row.label && row.value)

    const payload = {
      title: form.title.trim(),
      titleEn: form.titleEn.trim(),
      brand: form.brand.trim(),
      category: form.category,
      categoryLabel,
      tags: form.tags.map(tag => ({ id: tag.id, label: tag.label })),
      image: images[0] || '',
      images,
      description: form.description.trim(),
      badge: form.badge.trim(),
      specs,
      variants: flavors.length || weights.length ? { flavors, weights } : null,
      price: numPrice,
      originalPrice: numOriginal,
      stock: parseInt(form.stock, 10) || 0,
      shippingCost: Math.max(0, Number(form.shippingCost) || 0),
      deliveryDays: form.deliveryDays.trim() || '۱ تا ۳ روز کاری',
      shippingNote: form.shippingNote.trim(),
      warranty: form.warranty.trim(),
      isAvailable: form.isAvailable,
      active: form.active
    }

    if (isSupplement) {
      payload.supplementDetails = {
        ...form.supplement,
        servingsPerContainer: parseInt(form.supplement.servingsPerContainer, 10) || 0,
        flavors,
        weights,
        nutritionFacts: (Array.isArray(form.supplement.nutritionFacts) ? form.supplement.nutritionFacts : [])
          .map(fact => ({
            label: String(fact.label || '').trim(),
            amount: String(fact.amount || '').trim(),
            unit: String(fact.unit || '').trim()
          }))
          .filter(fact => fact.label && fact.amount)
      }
    } else {
      payload.supplementDetails = null
    }

    setBusy(true)
    setError('')
    try {
      const saved = isEdit
        ? await updateCoachProduct({ id: product.id, ...payload })
        : await createCoachProduct(payload)
      onSuccess?.(saved)
      onClose?.()
    } catch (err) {
      setError(err?.message || (isEdit ? 'ویرایش محصول ناموفق بود' : 'ثبت محصول ناموفق بود'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] text-start shadow-xl sm:rounded-3xl"
        dir="rtl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Icon name={isEdit ? 'pencil' : 'plus'} size={16} />
            </div>
            <div>
              <h3 className="text-[13px] font-black text-[var(--label)]">
                {isEdit ? 'ویرایش محصول' : 'افزودن محصول جدید'}
              </h3>
              <p className="text-[9.5px] font-medium text-[var(--label-3)]">
                هر چه کامل‌تر پر کنید، صفحه کالا برای شاگرد قابل‌اعتمادتر است.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[var(--label-3)] hover:bg-[var(--surface-2)]"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            {error && (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-2.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}

            <CoachProductBasicsSection form={form} patch={patch} categories={categories} tags={tags} />

            <CoachProductContentSection form={form} patch={patch} />

            <FormSection icon="list" title="مشخصات فنی" hint="به‌صورت جدول دوستونه در صفحه کالا نمایش داده می‌شود.">
              <SpecsEditor specs={form.specs} onChange={value => patch('specs', value)} />
            </FormSection>

            {isSupplement && (
              <SupplementFields value={form.supplement} onChange={value => patch('supplement', value)} />
            )}

            <FormSection icon="sparkles" title="تنوع کالا" hint="طعم‌ها و وزن/سایزها را با کاما جدا کنید؛ در خرید به شاگرد نشان داده می‌شود.">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="block text-[10.5px] font-bold text-[var(--label-2)]">
                  طعم‌ها / رنگ‌ها
                  <input
                    value={form.flavors}
                    onChange={e => patch('flavors', e.target.value)}
                    placeholder="شکلات، وانیل"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </label>
                <label className="block text-[10.5px] font-bold text-[var(--label-2)]">
                  وزن‌ها / سایزها
                  <input
                    value={form.weights}
                    onChange={e => patch('weights', e.target.value)}
                    placeholder="۹۰۷ گرم، ۲۲۷۰ گرم"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </label>
              </div>
            </FormSection>

            <CoachProductSaleSection form={form} patch={patch} isEdit={isEdit} />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[11px] font-bold text-[var(--label-2)]"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-[11px] font-black text-white shadow-xs disabled:opacity-50"
            >
              {busy ? 'در حال ذخیره…' : isEdit ? 'ذخیره تغییرات' : 'ثبت محصول'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
