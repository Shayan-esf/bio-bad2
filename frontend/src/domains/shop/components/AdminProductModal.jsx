import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { createShopProduct, updateShopProduct } from '../lib/shop-api.js'
import SpecsEditor from './product-form/SpecsEditor.jsx'
import TagPicker from './product-form/TagPicker.jsx'

const CATEGORY_OPTIONS = [
  { id: 'supplements', label: 'مکمل‌های ورزشی' },
  { id: 'care', label: 'مراقبت پوست و ریکاوری' },
  { id: 'equipment', label: 'تجهیزات و لوازم تمرین' },
  { id: 'apparel', label: 'پوشاک ورزشی' },
  { id: 'other', label: 'سایر محصولات' }
]

const splitList = value => String(value || '')
  .split(/[,،]/)
  .map(part => part.trim())
  .filter(Boolean)

export default function AdminProductModal({
  product = null,
  categories = CATEGORY_OPTIONS,
  tags = [],
  defaultShippingCost = 0,
  defaultDeliveryDays = '۱ تا ۳ روز کاری',
  onClose,
  onSuccess
}) {
  const isEdit = !!product?.id

  const [title, setTitle] = useState(product?.title || '')
  const [titleEn, setTitleEn] = useState(product?.titleEn || '')
  const [brand, setBrand] = useState(product?.brand || '')
  const [category, setCategory] = useState(product?.category || categories[0]?.id || 'supplements')
  const [categoryLabel, setCategoryLabel] = useState(product?.categoryLabel || '')
  const [image, setImage] = useState(product?.image || '')
  const [imagesList, setImagesList] = useState(() => {
    if (Array.isArray(product?.images) && product.images.length > 0) {
      return product.images.filter(Boolean)
    }
    return product?.image ? [product.image] : []
  })
  const [newImageUrl, setNewImageUrl] = useState('')
  const [description, setDescription] = useState(product?.description || '')
  const [badge, setBadge] = useState(product?.badge || '')
  const [tagsValue, setTagsValue] = useState(() => (Array.isArray(product?.tags) ? product.tags : []))
  const [specRows, setSpecRows] = useState(() =>
    Array.isArray(product?.specs) && product.specs.length > 0
      ? product.specs
      : [
          { label: 'برند', value: product?.brand || '' },
          { label: 'دسته‌بندی', value: product?.categoryLabel || '' }
        ]
  )
  const [flavorsText, setFlavorsText] = useState((product?.variants?.flavors || product?.supplementDetails?.flavors || []).join('، '))
  const [weightsText, setWeightsText] = useState((product?.variants?.weights || product?.supplementDetails?.weights || []).join('، '))

  // Direct sale by BioPad (platform offer)
  const [directSelling, setDirectSelling] = useState(product?.directSelling !== false)
  const [directPrice, setDirectPrice] = useState(
    product?.directPrice ? String(product.directPrice) : ''
  )
  const [directOriginalPrice, setDirectOriginalPrice] = useState(
    product?.directOriginalPrice ? String(product.directOriginalPrice) : ''
  )
  const [directStock, setDirectStock] = useState(
    product?.directStock != null ? String(product.directStock) : '25'
  )
  const [directAvailable, setDirectAvailable] = useState(product?.directAvailable !== false)
  const [directDeliveryDays, setDirectDeliveryDays] = useState(product?.directDeliveryDays || defaultDeliveryDays)
  const [directShippingCost, setDirectShippingCost] = useState(
    product?.directShippingCost != null ? String(product.directShippingCost) : String(defaultShippingCost)
  )
  const [directShippingNote, setDirectShippingNote] = useState(product?.directShippingNote || '')

  // Supplement details
  const isSupplement = category === 'supplements'
  const [servingSize, setServingSize] = useState(product?.supplementDetails?.servingSize || '۳۰ گرم')
  const [servingsCount, setServingsCount] = useState(product?.supplementDetails?.servingsPerContainer ? String(product.supplementDetails.servingsPerContainer) : '۶۰')
  const [directions, setDirections] = useState(product?.supplementDetails?.directions || '')
  const [timing, setTiming] = useState(product?.supplementDetails?.timing || '')
  const [warnings, setWarnings] = useState(product?.supplementDetails?.warnings || '')

  // Nutrition quick fields
  const [proteinAmount, setProteinAmount] = useState(
    product?.supplementDetails?.nutritionFacts?.find(n => n.label.includes('پروتئین'))?.amount || '۲۴'
  )
  const [caloriesAmount, setCaloriesAmount] = useState(
    product?.supplementDetails?.nutritionFacts?.find(n => n.label.includes('کالری'))?.amount || '۱۲۰'
  )
  const [carbsAmount, setCarbsAmount] = useState(
    product?.supplementDetails?.nutritionFacts?.find(n => n.label.includes('کربوهیدرات'))?.amount || '۳'
  )
  const [bcaaAmount, setBcaaAmount] = useState(
    product?.supplementDetails?.nutritionFacts?.find(n => n.label.includes('BCAA'))?.amount || '۵.۵'
  )

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async e => {
    e.preventDefault()
    if (!title.trim() || !brand.trim()) {
      setError('نام کالا و برند الزامی هستند')
      return
    }

    setBusy(true)
    setError('')

    const finalImages = imagesList.length > 0 ? imagesList : (image.trim() ? [image.trim()] : [])
    const payload = {
      title: title.trim(),
      titleEn: titleEn.trim(),
      brand: brand.trim(),
      category,
      categoryLabel: categoryLabel.trim() || (categories.find(c => c.id === category)?.label || ''),
      image: (finalImages[0] || image).trim(),
      images: finalImages,
      description: description.trim(),
      badge: badge.trim(),
      variants: (() => {
        const flavors = splitList(flavorsText)
        const weights = splitList(weightsText)
        return flavors.length || weights.length ? { flavors, weights } : null
      })(),
      directSelling,
      directPrice: Number(directPrice) || 0,
      directOriginalPrice: Number(directOriginalPrice) || 0,
      directStock: Math.max(0, parseInt(directStock, 10) || 0),
      directAvailable,
      directDeliveryDays: directDeliveryDays.trim(),
      directShippingCost: Math.max(0, Number(directShippingCost) || 0),
      directShippingNote: directShippingNote.trim(),
      specs: specRows
        .map(row => {
          const label = String(row.label || '').trim()
          let value = String(row.value || '').trim()
          if (!value && label === 'برند') value = brand.trim()
          if (!value && label === 'دسته‌بندی') {
            value = categoryLabel.trim() || categories.find(item => item.id === category)?.label || ''
          }
          return { label, value }
        })
        .filter(row => row.label && row.value),
      tags: tagsValue.map(tag => ({ id: tag.id, label: tag.label }))
    }

    if (isSupplement) {
      payload.supplementDetails = {
        servingSize: servingSize.trim(),
        servingsPerContainer: parseInt(servingsCount, 10) || 60,
        directions: directions.trim(),
        timing: timing.trim(),
        warnings: warnings.trim(),
        hasGenuineCode: true,
        flavors: splitList(flavorsText),
        weights: splitList(weightsText),
        nutritionFacts: [
          { label: 'کالری', amount: caloriesAmount.trim(), unit: 'kcal' },
          { label: 'پروتئین خالص', amount: proteinAmount.trim(), unit: 'گرم' },
          { label: 'کربوهیدرات کل', amount: carbsAmount.trim(), unit: 'گرم' },
          { label: 'BCAA طبیعی', amount: bcaaAmount.trim(), unit: 'گرم' }
        ]
      }
    }

    try {
      let saved
      if (isEdit) {
        saved = await updateShopProduct(product.id, payload)
      } else {
        saved = await createShopProduct(payload)
      }
      onSuccess?.(saved)
      onClose?.()
    } catch (err) {
      setError(err?.message || 'خطا در ذخیره کالا')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 text-start shadow-xl sm:rounded-3xl"
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <Icon name="package" size={17} />
            </div>
            <div>
              <h3 className="text-[13px] font-black text-[var(--label)]">
                {isEdit ? 'ویرایش کالا در فروشگاه (مدیریت)' : 'افزودن کالای جدید'}
              </h3>
              <p className="text-[10px] font-medium text-[var(--label-3)]">
                هر کالا یک فروشنده دارد: بیوپاد (فروش مستقیم) یا مربی مالک کالا.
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

        {error && (
          <div className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-2.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* Title */}
          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)]">
              نام کالا (فارسی) *
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="مثال: پروتئین وی ۱۰۰٪ گلد استاندارد ۲۲۷۰ گرم"
              required
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
            />
          </div>

          {/* Title En & Brand */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)]">برند *</label>
              <input
                type="text"
                value={brand}
                onChange={e => setBrand(e.target.value)}
                placeholder="Optimum Nutrition"
                required
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)]">نام لاتین (اختیاری)</label>
              <input
                type="text"
                value={titleEn}
                onChange={e => setTitleEn(e.target.value)}
                placeholder="Gold Standard 100% Whey"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
                dir="ltr"
              />
            </div>
          </div>

          {/* Category & Badge */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)]">دسته‌بندی</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11.5px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)]">برچسب ویژه</label>
              <input
                type="text"
                value={badge}
                onChange={e => setBadge(e.target.value)}
                placeholder="پرفروش‌ترین / تضمین اصالت"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)]">برچسب‌ها</label>
            <p className="mb-1.5 mt-0.5 text-[10px] font-medium text-[var(--label-3)]">
              برچسب‌ها را از تنظیمات فروشگاه مدیریت می‌کنید و در فیلتر فروشگاه به کار می‌روند.
            </p>
            <TagPicker options={tags} value={tagsValue} onChange={setTagsValue} />
          </div>

          {/* Images Gallery */}
          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)]">گالری تصاویر کالا</label>
            <p className="mb-1.5 mt-0.5 text-[10px] font-medium text-[var(--label-3)]">
              تصویر اول به عنوان عکس شاخص کالا در کاتالوگ نمایش داده می‌شود.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={newImageUrl}
                onChange={e => setNewImageUrl(e.target.value)}
                placeholder="https://... آدرس عکس جدید"
                className="h-10 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-mono text-[var(--label)] outline-hidden focus:border-purple-500"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = newImageUrl.trim()
                  if (trimmed && !imagesList.includes(trimmed)) {
                    setImagesList(prev => [...prev, trimmed])
                    if (!image) setImage(trimmed)
                    setNewImageUrl('')
                  }
                }}
                disabled={!newImageUrl.trim()}
                className="rounded-xl bg-purple-600 px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-purple-700 disabled:opacity-40"
              >
                افزودن عکس
              </button>
            </div>

            {/* Thumbnails grid */}
            {imagesList.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {imagesList.map((url, idx) => (
                  <div
                    key={url + idx}
                    className="group relative h-20 w-20 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)] shadow-2xs"
                  >
                    <img src={url} alt={`عکس ${idx + 1}`} className="h-full w-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute bottom-1 start-1 rounded-md bg-purple-600 px-1 py-0.5 text-[8.5px] font-bold text-white shadow-xs">
                        شاخص
                      </span>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/60 opacity-0 transition group-hover:opacity-100">
                      {idx !== 0 && (
                        <button
                          type="button"
                          title="تنظیم به عنوان عکس شاخص"
                          onClick={() => {
                            const reordered = [url, ...imagesList.filter((_, i) => i !== idx)]
                            setImagesList(reordered)
                            setImage(url)
                          }}
                          className="rounded-lg bg-white/20 p-1 text-white hover:bg-white/40"
                        >
                          <Icon name="star" size={13} />
                        </button>
                      )}
                      <button
                        type="button"
                        title="حذف عکس"
                        onClick={() => {
                          const filtered = imagesList.filter((_, i) => i !== idx)
                          setImagesList(filtered)
                          if (idx === 0) setImage(filtered[0] || '')
                        }}
                        className="rounded-lg bg-rose-500/80 p-1 text-white hover:bg-rose-600"
                      >
                        <Icon name="trash" size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)]">توضیحات معرفی</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-[11.5px] font-medium text-[var(--label)] outline-hidden focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)]">مشخصات فنی</label>
            <p className="mb-1.5 mt-0.5 text-[10px] font-medium text-[var(--label-3)]">
              این ردیف‌ها به‌صورت جدول در صفحه کالا نمایش داده می‌شوند.
            </p>
            <SpecsEditor specs={specRows} onChange={setSpecRows} accent="purple" />
          </div>

          {/* Supplement Specific Fields */}
          {isSupplement && (
            <div className="space-y-3 rounded-2xl border border-purple-500/20 bg-purple-500/5 p-3.5">
              <div className="flex items-center gap-1.5 text-[11.5px] font-black text-purple-700 dark:text-purple-300">
                <Icon name="sparkles" size={14} />
                <span>اطلاعات تخصصی مکمل (Nutrition & Directions)</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-[var(--label-2)]">اندازه سروینگ</label>
                  <input
                    type="text"
                    value={servingSize}
                    onChange={e => setServingSize(e.target.value)}
                    placeholder="۳۰ گرم (۱ اسکوپ)"
                    className="mt-0.5 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[var(--label-2)]">تعداد سروینگ</label>
                  <input
                    type="number"
                    value={servingsCount}
                    onChange={e => setServingsCount(e.target.value)}
                    className="mt-0.5 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden"
                  />
                </div>
              </div>

              {/* Quick macros */}
              <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                <div>
                  <span className="text-[var(--label-3)]">پروتئین (g):</span>
                  <input
                    type="text"
                    value={proteinAmount}
                    onChange={e => setProteinAmount(e.target.value)}
                    className="mt-0.5 h-7 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 text-center text-[10.5px] font-bold text-[var(--label)] outline-hidden"
                  />
                </div>
                <div>
                  <span className="text-[var(--label-3)]">کربوهیدرات (g):</span>
                  <input
                    type="text"
                    value={carbsAmount}
                    onChange={e => setCarbsAmount(e.target.value)}
                    className="mt-0.5 h-7 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 text-center text-[10.5px] font-bold text-[var(--label)] outline-hidden"
                  />
                </div>
                <div>
                  <span className="text-[var(--label-3)]">کالری (kcal):</span>
                  <input
                    type="text"
                    value={caloriesAmount}
                    onChange={e => setCaloriesAmount(e.target.value)}
                    className="mt-0.5 h-7 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 text-center text-[10.5px] font-bold text-[var(--label)] outline-hidden"
                  />
                </div>
                <div>
                  <span className="text-[var(--label-3)]">BCAA (g):</span>
                  <input
                    type="text"
                    value={bcaaAmount}
                    onChange={e => setBcaaAmount(e.target.value)}
                    className="mt-0.5 h-7 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 text-center text-[10.5px] font-bold text-[var(--label)] outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[var(--label-2)]">دستور مصرف</label>
                <input
                  type="text"
                  value={directions}
                  onChange={e => setDirections(e.target.value)}
                  placeholder="یک پیمانه در ۲۵۰ میلی‌لیتر آب..."
                  className="mt-0.5 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--label)] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[var(--label-2)]">زمان مصرف طلایی</label>
                <input
                  type="text"
                  value={timing}
                  onChange={e => setTiming(e.target.value)}
                  placeholder="بلافاصله بعد از تمرین و صبح ناشتا"
                  className="mt-0.5 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--label)] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[var(--label-2)]">هشدارها و منع مصرف</label>
                <input
                  type="text"
                  value={warnings}
                  onChange={e => setWarnings(e.target.value)}
                  placeholder="افراد زیر ۱۸ سال و بیماران کلیوی..."
                  className="mt-0.5 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--label)] outline-hidden"
                />
              </div>
            </div>
          )}

          {/* Variants — offered flavors/sizes for this product */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)]">طعم‌ها / رنگ‌ها (با کاما)</label>
              <input
                type="text"
                value={flavorsText}
                onChange={e => setFlavorsText(e.target.value)}
                placeholder="شکلات، وانیل، توت‌فرنگی"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)]">وزن / سایز (با کاما)</label>
              <input
                type="text"
                value={weightsText}
                onChange={e => setWeightsText(e.target.value)}
                placeholder="۹۰۷ گرم، ۲۲۷۰ گرم"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              />
            </div>
          </div>

          {/* Direct sale by BioPad */}
          <div className="space-y-3 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-3.5">
            <label className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11.5px] font-black text-blue-700 dark:text-blue-300">
                <Icon name="shield" size={14} />
                <span>فروش مستقیم بیوپاد</span>
              </span>
              <input
                type="checkbox"
                checked={directSelling}
                onChange={e => setDirectSelling(e.target.checked)}
                className="h-4 w-4 accent-blue-600"
              />
            </label>
            <p className="text-[10px] font-medium leading-relaxed text-[var(--label-3)]">
              وقتی فعال باشد، این کالا با فروش مستقیم بیوپاد عرضه می‌شود؛ در غیر این صورت
              فروشنده کالا، مربی مالک آن است.
            </p>

            {directSelling && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-[var(--label-2)]">قیمت فروش (تومان)</label>
                    <input
                      type="number"
                      value={directPrice}
                      onChange={e => setDirectPrice(e.target.value)}
                      min="0"
                      placeholder="قیمت فروش بیوپاد"
                      className="mt-0.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[var(--label-2)]">قیمت قبل از تخفیف</label>
                    <input
                      type="number"
                      value={directOriginalPrice}
                      onChange={e => setDirectOriginalPrice(e.target.value)}
                      min="0"
                      className="mt-0.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[var(--label-2)]">موجودی انبار</label>
                    <input
                      type="number"
                      value={directStock}
                      onChange={e => setDirectStock(e.target.value)}
                      min="0"
                      className="mt-0.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[var(--label-2)]">هزینه ارسال</label>
                    <input
                      type="number"
                      value={directShippingCost}
                      onChange={e => setDirectShippingCost(e.target.value)}
                      min="0"
                      placeholder="۰ = رایگان"
                      className="mt-0.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[var(--label-2)]">زمان ارسال</label>
                    <input
                      type="text"
                      value={directDeliveryDays}
                      onChange={e => setDirectDeliveryDays(e.target.value)}
                      className="mt-0.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[var(--label-2)]">شیوه ارسال</label>
                    <input
                      type="text"
                      value={directShippingNote}
                      onChange={e => setDirectShippingNote(e.target.value)}
                      placeholder="پست پیشتاز"
                      className="mt-0.5 h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-[10.5px] font-bold text-[var(--label-2)]">
                  <input
                    type="checkbox"
                    checked={directAvailable}
                    onChange={e => setDirectAvailable(e.target.checked)}
                    className="h-3.5 w-3.5 accent-blue-600"
                  />
                  <span>موجود برای فروش</span>
                </label>
              </>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-[11px] font-black text-white shadow-xs transition-opacity disabled:opacity-50"
            >
              {busy ? <span>در حال ذخیره...</span> : <span>{isEdit ? 'ویرایش کالا' : 'ثبت کالا در فروشگاه'}</span>}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
