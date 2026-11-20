import React, { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '../lib/format.js'
import {
  fetchCoachShopProducts,
  fetchShopProducts,
  createProductPrescription
} from '../lib/shop-api.js'

export default function TraineeProductPrescribeSheet({
  traineeId = '',
  traineeName = '',
  coachId = '',
  onClose,
  onSuccess
}) {
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [catalogFilter, setCatalogFilter] = useState('all') // 'all' | 'coach' | 'platform'
  const [search, setSearch] = useState('')

  const [coachProducts, setCoachProducts] = useState([])
  const [platformProducts, setPlatformProducts] = useState([])

  // Prescribed items map: { [productId]: { product, offer, qty, dosage, instructions } }
  const [selectedItems, setSelectedItems] = useState({})
  const [note, setNote] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        setLoading(true)
        const [cRes, pRes] = await Promise.all([
          fetchCoachShopProducts({ coachId }).catch(() => ({ products: [] })),
          fetchShopProducts().catch(() => [])
        ])
        if (active) {
          setCoachProducts(Array.isArray(cRes?.products) ? cRes.products : [])
          setPlatformProducts(Array.isArray(pRes) ? pRes : [])
        }
      } catch (err) {
        if (active) setError(err?.message || 'خطا در بارگذاری محصولات')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [coachId])

  const allProducts = useMemo(() => {
    const list = []
    const seen = new Set()
    for (const p of coachProducts) {
      if (!p || seen.has(p.id)) continue
      seen.add(p.id)
      list.push({ ...p, source: 'coach' })
    }
    for (const p of platformProducts) {
      if (!p || seen.has(p.id)) continue
      seen.add(p.id)
      list.push({ ...p, source: 'platform' })
    }
    return list
  }, [coachProducts, platformProducts])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allProducts.filter(p => {
      if (catalogFilter === 'coach' && p.source !== 'coach') return false
      if (catalogFilter === 'platform' && p.source !== 'platform') return false
      if (!q) return true
      return [p.title, p.brand].filter(Boolean).join(' ').toLowerCase().includes(q)
    })
  }, [allProducts, catalogFilter, search])

  const toggleSelect = product => {
    setSelectedItems(prev => {
      const next = { ...prev }
      if (next[product.id]) {
        delete next[product.id]
      } else {
        const bestOffer = product.bestOffer || product.offers?.[0] || { id: 'off_default', price: product.price }
        next[product.id] = {
          product,
          offerId: bestOffer?.id || '',
          qty: 1,
          dosage: '',
          instructions: ''
        }
      }
      return next
    })
  }

  const updateItem = (productId, field, value) => {
    setSelectedItems(prev => {
      if (!prev[productId]) return prev
      return {
        ...prev,
        [productId]: { ...prev[productId], [field]: value }
      }
    })
  }

  const handleSubmit = async e => {
    e?.preventDefault()
    const itemsList = Object.entries(selectedItems).map(([productId, item]) => ({
      productId,
      offerId: item.offerId || item.product.bestOffer?.id || item.product.offers?.[0]?.id,
      qty: item.qty || 1,
      dosage: item.dosage || '',
      instructions: item.instructions || ''
    }))

    if (itemsList.length === 0) {
      setError('حداقل یک محصول را برای تجویز انتخاب کنید')
      return
    }

    setBusy(true)
    setError('')
    try {
      await createProductPrescription({
        traineeId,
        items: itemsList,
        note: note.trim()
      })
      onSuccess?.()
      onClose?.()
    } catch (err) {
      setError(err?.message || 'خطا در ثبت تجویز محصول')
    } finally {
      setBusy(false)
    }
  }

  const selectedCount = Object.keys(selectedItems).length

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs" dir="rtl">
      <button type="button" aria-label="بستن" className="flex-1" onClick={onClose} />
      <div className="flex h-full w-full max-w-md flex-col border-s border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Icon name="shoppingBag" size={16} />
            </span>
            <div>
              <h3 className="text-[13px] font-black text-[var(--label)]">تجویز مکمل و کالا</h3>
              <p className="text-[10px] font-bold text-[var(--label-3)]">
                پیشنهاد مستقیم برای: <span className="text-[var(--label)]">{traineeName || 'شاگرد'}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--label-3)] hover:bg-[var(--surface-2)]"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {error && (
          <div className="mt-2.5 rounded-xl bg-rose-500/10 p-2 text-center text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          {/* Search & Tabs */}
          <div className="mt-3 space-y-2">
            <div className="relative">
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="جستجوی مکمل یا محصول…"
                className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pe-8 ps-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-indigo-500"
              />
              <div className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
                <Icon name="magnifier" size={14} />
              </div>
            </div>

            <div className="flex rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-[10.5px] font-bold">
              <button
                type="button"
                onClick={() => setCatalogFilter('all')}
                className={`flex-1 rounded-lg py-1 transition-all ${
                  catalogFilter === 'all' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'
                }`}
              >
                همه ({toPersianDigits(allProducts.length)})
              </button>
              <button
                type="button"
                onClick={() => setCatalogFilter('coach')}
                className={`flex-1 rounded-lg py-1 transition-all ${
                  catalogFilter === 'coach' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'
                }`}
              >
                کالاهای من ({toPersianDigits(coachProducts.length)})
              </button>
              <button
                type="button"
                onClick={() => setCatalogFilter('platform')}
                className={`flex-1 rounded-lg py-1 transition-all ${
                  catalogFilter === 'platform' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'
                }`}
              >
                کاتالوگ بیوپاد
              </button>
            </div>
          </div>

          {/* Product selector list */}
          <div className="mt-3 flex-1 overflow-y-auto space-y-2 pe-1">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(n => (
                  <div key={n} className="h-14 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center text-[11px] font-bold text-[var(--label-3)]">
                محصولی یافت نشد
              </div>
            ) : (
              filteredProducts.map(p => {
                const isSelected = !!selectedItems[p.id]
                const item = selectedItems[p.id]
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border transition-all p-2.5 ${
                      isSelected
                        ? 'border-indigo-500/50 bg-indigo-500/5 shadow-2xs'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => toggleSelect(p)}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(p)}
                        className="h-4 w-4 rounded-sm text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                        {p.image ? (
                          <img src={p.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-[var(--label-3)]">
                            <Icon name="package" size={16} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <h4 className="line-clamp-1 text-[11.5px] font-black text-[var(--label)]">{p.title}</h4>
                          <span
                            className={`rounded-md px-1.5 py-0.2 text-[8.5px] font-black ${
                              p.source === 'coach'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                            }`}
                          >
                            {p.source === 'coach' ? 'کالای من' : 'بیوپاد'}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          {fmtToman(p.price)}
                        </span>
                      </div>
                    </div>

                    {/* Dosage and Instruction form for selected items */}
                    {isSelected && (
                      <div className="mt-2.5 pt-2 border-t border-indigo-500/20 space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1">
                            <label className="text-[9.5px] font-bold text-[var(--label-2)]">دستور مصرف و زمان‌بندی</label>
                            <input
                              value={item?.dosage || ''}
                              onChange={e => updateItem(p.id, 'dosage', e.target.value)}
                              placeholder="مثال: ۱ پیمانه صبح ناشتا و بعد از تمرین"
                              className="mt-0.5 h-7 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[10px] font-bold text-[var(--label)] outline-hidden focus:border-indigo-500"
                            />
                          </div>
                          <div className="w-16">
                            <label className="text-[9.5px] font-bold text-[var(--label-2)]">تعداد</label>
                            <input
                              type="number"
                              min="1"
                              value={item?.qty || 1}
                              onChange={e => updateItem(p.id, 'qty', Math.max(1, Number(e.target.value) || 1))}
                              className="mt-0.5 h-7 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 text-center text-[10px] font-black text-[var(--label)] outline-hidden"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>

          {/* Coach Note & Submit */}
          <div className="mt-3 border-t border-[var(--border)] pt-3 space-y-2.5">
            <div>
              <label className="text-[10.5px] font-bold text-[var(--label-2)]">یادداشت کلی مربی برای شاگرد</label>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={2}
                placeholder="مثال: این مکمل‌ها برای دوره ۴ هفته‌ای تنظیم شده؛ همراه با آب کافی مصرف شود."
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[10.5px] font-medium text-[var(--label)] outline-hidden focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={busy || selectedCount === 0}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 text-[12px] font-black text-white shadow-md shadow-indigo-600/25 transition-transform active:scale-98 disabled:opacity-50"
            >
              <Icon name="check" size={14} />
              {busy ? 'در حال ثبت تجویز…' : `ثبت و ارسال تجویز (${toPersianDigits(selectedCount)} کالا)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
