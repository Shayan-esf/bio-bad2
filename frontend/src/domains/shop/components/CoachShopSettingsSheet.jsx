import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '../lib/format.js'
import {
  fetchCoachShopSettings,
  updateCoachShopSettings,
  fetchCoachShopCoupons,
  createCoachShopCoupon,
  deleteCoachShopCoupon
} from '../lib/shop-api.js'

export default function CoachShopSettingsSheet({ onClose, coachId = '' }) {
  const [tab, setTab] = useState('shipping') // 'shipping' | 'coupons'
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  // Settings form state
  const [settings, setSettings] = useState({
    defaultShippingCost: 0,
    freeShippingThreshold: 0,
    gymPickupAvailable: false,
    gymPickupNote: '',
    lowStockThreshold: 5,
    senderName: '',
    senderPhone: '',
    senderAddress: '',
    senderPostalCode: '',
    bankInfo: {
      cardNumber: '',
      cardHolder: '',
      iban: '',
      bankName: ''
    }
  })

  // Coupons state
  const [coupons, setCoupons] = useState([])
  const [showAddCoupon, setShowAddCoupon] = useState(false)
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'percent',
    discountValue: '',
    minOrderAmount: '',
    maxDiscount: '',
    usageLimit: '',
    traineeOnly: false
  })

  useEffect(() => {
    let active = true
    async function load() {
      try {
        setLoading(true)
        const [settingsRes, couponsRes] = await Promise.all([
          fetchCoachShopSettings({ coachId }),
          fetchCoachShopCoupons({ coachId })
        ])
        if (active) {
          if (settingsRes?.settings) {
            setSettings(prev => ({
              ...prev,
              ...settingsRes.settings,
              bankInfo: { ...(prev.bankInfo || {}), ...(settingsRes.settings.bankInfo || settingsRes.bankInfo || {}) }
            }))
          }
          setCoupons(Array.isArray(couponsRes) ? couponsRes : [])
        }
      } catch (err) {
        if (active) setToastMsg(err?.message || 'خطا در بارگذاری اطلاعات')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [coachId])

  const handleSaveSettings = async e => {
    e?.preventDefault()
    setBusy(true)
    setToastMsg('')
    try {
      await updateCoachShopSettings(settings)
      setToastMsg('تنظیمات با موفقیت ذخیره شد')
    } catch (err) {
      setToastMsg(err?.message || 'خطا در ذخیره تنظیمات')
    } finally {
      setBusy(false)
    }
  }

  const handleCreateCoupon = async e => {
    e?.preventDefault()
    if (!newCoupon.code.trim()) return
    setBusy(true)
    setToastMsg('')
    try {
      const created = await createCoachShopCoupon({
        ...newCoupon,
        code: newCoupon.code.trim().toUpperCase(),
        discountValue: Number(newCoupon.discountValue) || 0,
        minOrderAmount: Number(newCoupon.minOrderAmount) || 0,
        maxDiscount: Number(newCoupon.maxDiscount) || 0,
        usageLimit: Number(newCoupon.usageLimit) || 0
      })
      setCoupons(prev => [created, ...prev])
      setShowAddCoupon(false)
      setNewCoupon({
        code: '',
        discountType: 'percent',
        discountValue: '',
        minOrderAmount: '',
        maxDiscount: '',
        usageLimit: '',
        traineeOnly: false
      })
      setToastMsg('کد تخفیف ثبت شد')
    } catch (err) {
      setToastMsg(err?.message || 'خطا در ایجاد کد تخفیف')
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteCoupon = async code => {
    setBusy(true)
    try {
      await deleteCoachShopCoupon(code)
      setCoupons(prev => prev.filter(c => c.code !== code))
      setToastMsg('کد تخفیف حذف شد')
    } catch (err) {
      setToastMsg(err?.message || 'خطا در حذف کد تخفیف')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" dir="rtl">
      <button type="button" aria-label="بستن تنظیمات" className="flex-1" onClick={onClose} />
      <div className="h-full w-full max-w-md overflow-y-auto border-s border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Icon name="gear" size={16} />
            </span>
            <div>
              <h2 className="text-[13px] font-black text-[var(--label)]">تنظیمات ارسال و فروشگاه</h2>
              <p className="text-[10px] font-bold text-[var(--label-3)]">هزینه ارسال، انبارداری و کدهای تخفیف</p>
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

        {toastMsg && (
          <div className="mt-3 rounded-xl bg-emerald-500/10 p-2 text-center text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {toastMsg}
          </div>
        )}

        <div className="mt-3 flex rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setTab('shipping')}
            className={`flex-1 rounded-lg py-1.5 transition-all ${
              tab === 'shipping' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'
            }`}
          >
            ارسال و انبار
          </button>
          <button
            type="button"
            onClick={() => setTab('bank')}
            className={`flex-1 rounded-lg py-1.5 transition-all ${
              tab === 'bank' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'
            }`}
          >
            حساب بانکی
          </button>
          <button
            type="button"
            onClick={() => setTab('coupons')}
            className={`flex-1 rounded-lg py-1.5 transition-all ${
              tab === 'coupons' ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'
            }`}
          >
            کدهای تخفیف ({toPersianDigits(coupons.length)})
          </button>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-16 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
            ))}
          </div>
        ) : tab === 'shipping' ? (
          <form onSubmit={handleSaveSettings} className="mt-4 space-y-3.5">
            <div className="rounded-2xl border border-[var(--border)] p-3 space-y-3">
              <span className="text-[11.5px] font-black text-[var(--label)]">هزینه‌ها و شیوه ارسال</span>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)]">هزینه پیش‌فرض ارسال (تومان)</label>
                <input
                  type="number"
                  value={settings.defaultShippingCost || ''}
                  onChange={e => setSettings({ ...settings, defaultShippingCost: Number(e.target.value) || 0 })}
                  placeholder="مثال: ۴۵۰۰۰"
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-[var(--label-2)]">سقف ارسال رایگان (تومان)</label>
                <input
                  type="number"
                  value={settings.freeShippingThreshold || ''}
                  onChange={e => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) || 0 })}
                  placeholder="مثال: ۵۰۰۰۰۰ (۰ یعنی غیرفعال)"
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                />
                <p className="mt-0.5 text-[9.5px] text-[var(--label-3)]">خریدهای بالاتر از این مبلغ به صورت خودکار رایگان ارسال می‌شوند</p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-[11px] font-black text-[var(--label)]">امکان دریافت حضوری در باشگاه</span>
                  <p className="text-[9.5px] text-[var(--label-3)]">خریدار می‌تواند بدون هزینه ارسال کالا را تحویل بگیرد</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.gymPickupAvailable}
                  onChange={e => setSettings({ ...settings, gymPickupAvailable: e.target.checked })}
                  className="h-4 w-4 rounded-sm text-emerald-600 focus:ring-emerald-500"
                />
              </div>

              {settings.gymPickupAvailable && (
                <div>
                  <label className="text-[10.5px] font-bold text-[var(--label-2)]">توضیحات و ساعات تحویل در باشگاه</label>
                  <input
                    value={settings.gymPickupNote}
                    onChange={e => setSettings({ ...settings, gymPickupNote: e.target.value })}
                    placeholder="مثال: روزهای زوج ساعت ۱۶ الی ۲۱ در سالن بدنسازی"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border)] p-3 space-y-3">
              <span className="text-[11.5px] font-black text-[var(--label)]">مشخصات فرستنده (روی برچسب پستی)</span>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[var(--label-2)]">نام فرستنده / فروشگاه</label>
                  <input
                    value={settings.senderName}
                    onChange={e => setSettings({ ...settings, senderName: e.target.value })}
                    placeholder="نام مربی یا باشگاه"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[var(--label-2)]">شماره تماس فرستنده</label>
                  <input
                    value={settings.senderPhone}
                    onChange={e => setSettings({ ...settings, senderPhone: e.target.value })}
                    placeholder="0912..."
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[var(--label-2)]">نشانی پستی مبدا</label>
                <input
                  value={settings.senderAddress}
                  onChange={e => setSettings({ ...settings, senderAddress: e.target.value })}
                  placeholder="استان، شهر، خیابان..."
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[var(--label-2)]">کد پستی ۱۰ رقمی</label>
                  <input
                    value={settings.senderPostalCode}
                    onChange={e => setSettings({ ...settings, senderPostalCode: e.target.value })}
                    placeholder="۱۰ رقم"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[var(--label-2)]">آستانه هشدار کسری موجودی</label>
                  <input
                    type="number"
                    value={settings.lowStockThreshold || ''}
                    onChange={e => setSettings({ ...settings, lowStockThreshold: Number(e.target.value) || 0 })}
                    placeholder="مثال: ۵ عدد"
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-[12px] font-black text-white transition-opacity disabled:opacity-50"
            >
              {busy ? 'در حال ذخیره…' : 'ذخیره تنظیمات'}
            </button>
          </form>
        ) : tab === 'bank' ? (
          <form onSubmit={handleSaveSettings} className="mt-4 space-y-3.5">
            <div className="rounded-2xl border border-[var(--border)] p-3 space-y-3">
              <div>
                <span className="text-[11.5px] font-black text-[var(--label)]">حساب بانکی مربی (کارت‌به‌کارت)</span>
                <p className="mt-0.5 text-[9.5px] text-[var(--label-3)]">
                  پس از تأیید سفارش خریدار، این مشخصات جهت پرداخت وجه و بارگذاری فیش به وی نمایش داده می‌شود.
                </p>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[var(--label-2)]">نام بانک</label>
                <input
                  value={settings.bankInfo?.bankName || ''}
                  onChange={e => setSettings({ ...settings, bankInfo: { ...(settings.bankInfo || {}), bankName: e.target.value } })}
                  placeholder="مثال: بانک ملت / سامان"
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-[var(--label-2)]">نام و نام خانوادگی صاحب حساب *</label>
                <input
                  value={settings.bankInfo?.cardHolder || ''}
                  onChange={e => setSettings({ ...settings, bankInfo: { ...(settings.bankInfo || {}), cardHolder: e.target.value } })}
                  placeholder="مثال: علی احمدی"
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-[var(--label-2)]">شماره کارت ۱۶ رقمی *</label>
                <input
                  dir="ltr"
                  maxLength={19}
                  value={settings.bankInfo?.cardNumber || ''}
                  onChange={e => setSettings({ ...settings, bankInfo: { ...(settings.bankInfo || {}), cardNumber: e.target.value } })}
                  placeholder="۶۰۳۷۹۹..."
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-mono font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-[var(--label-2)]">شماره شبا (اختیاری)</label>
                <input
                  dir="ltr"
                  maxLength={30}
                  value={settings.bankInfo?.iban || ''}
                  onChange={e => setSettings({ ...settings, bankInfo: { ...(settings.bankInfo || {}), iban: e.target.value } })}
                  placeholder="IR..."
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-mono font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-[12px] font-black text-white transition-opacity disabled:opacity-50"
            >
              {busy ? 'در حال ذخیره…' : 'ذخیره مشخصات حساب بانکی'}
            </button>
          </form>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-black text-[var(--label)]">کدهای تخفیف فعال</span>
              <button
                type="button"
                onClick={() => setShowAddCoupon(!showAddCoupon)}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1 text-[10.5px] font-black text-white"
              >
                <Icon name={showAddCoupon ? 'xmark' : 'plus'} size={12} />
                {showAddCoupon ? 'انصراف' : 'افزودن کوپن'}
              </button>
            </div>

            {showAddCoupon && (
              <form onSubmit={handleCreateCoupon} className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-2.5">
                <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-400">کد تخفیف جدید</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9.5px] font-bold text-[var(--label-2)]">کد (انگلیسی)</label>
                    <input
                      required
                      value={newCoupon.code}
                      onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                      placeholder="مثال: NOROOZ"
                      className="mt-1 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[10.5px] font-black uppercase text-[var(--label)] outline-hidden focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[9.5px] font-bold text-[var(--label-2)]">نوع تخفیف</label>
                    <select
                      value={newCoupon.discountType}
                      onChange={e => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                      className="mt-1 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[10px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                    >
                      <option value="percent">درصدی (%)</option>
                      <option value="fixed">مبلغ ثابت (تومان)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9.5px] font-bold text-[var(--label-2)]">
                      {newCoupon.discountType === 'percent' ? 'درصد تخفیف' : 'مبلغ تخفیف (تومان)'}
                    </label>
                    <input
                      required
                      type="number"
                      value={newCoupon.discountValue}
                      onChange={e => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
                      placeholder={newCoupon.discountType === 'percent' ? 'مثال: ۲۰' : 'مثال: ۵۰۰۰۰'}
                      className="mt-1 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[10.5px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[9.5px] font-bold text-[var(--label-2)]">حداقل خرید (تومان)</label>
                    <input
                      type="number"
                      value={newCoupon.minOrderAmount}
                      onChange={e => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })}
                      placeholder="۰ یعنی بدون حداقل"
                      className="mt-1 h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[10.5px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-bold text-[var(--label)]">فقط برای شاگردان اختصاصی من</span>
                  <input
                    type="checkbox"
                    checked={newCoupon.traineeOnly}
                    onChange={e => setNewCoupon({ ...newCoupon, traineeOnly: e.target.checked })}
                    className="h-3.5 w-3.5 rounded-sm text-emerald-600 focus:ring-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-emerald-600 py-1.5 text-[11px] font-black text-white disabled:opacity-50"
                >
                  {busy ? 'در حال ثبت…' : 'ایجاد کد تخفیف'}
                </button>
              </form>
            )}

            {coupons.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center">
                <span className="text-[11px] font-bold text-[var(--label-3)]">هیچ کد تخفیفی ثبت نشده است</span>
              </div>
            ) : (
              <div className="space-y-2">
                {coupons.map(coupon => (
                  <div
                    key={coupon.code}
                    className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/50 p-2.5"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-emerald-600/10 px-2 py-0.5 text-[11px] font-black tracking-wider text-emerald-600 dark:text-emerald-400">
                          {coupon.code}
                        </span>
                        {coupon.traineeOnly && (
                          <span className="rounded-md bg-indigo-500/10 px-1.5 py-0.5 text-[9px] font-black text-indigo-600 dark:text-indigo-400">
                            ویژه شاگردان
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-[10px] font-medium text-[var(--label-2)]">
                        {coupon.discountType === 'percent'
                          ? `${toPersianDigits(coupon.discountValue)}٪ تخفیف`
                          : fmtToman(coupon.discountValue) + ' تخفیف'}
                        {coupon.minOrderAmount > 0 && ` (حداقل خرید: ${fmtToman(coupon.minOrderAmount)})`}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteCoupon(coupon.code)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                      title="حذف کوپن"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
