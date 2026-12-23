import { useCallback, useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import {
  fetchAdminShopProducts,
  fetchAdminShopOrders,
  fetchAdminShopSettings,
  saveAdminShopSettings,
  updateAdminOrderStatus,
  updateShopProduct,
} from '@domains/shop/lib/shop-api.js'
import { mergeShopSettings } from '@domains/shop/lib/shop-settings.js'

export function useAdminShopActions({ toast, openCancelRefundSheet }) {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [quickEditId, setQuickEditId] = useState(null)
  const [quickStock, setQuickStock] = useState('')
  const [quickPrice, setQuickPrice] = useState('')
  const [quickSaving, setQuickSaving] = useState(false)

  const [settings, setSettings] = useState(() => mergeShopSettings(null))
  const [settingsSaving, setSettingsSaving] = useState(false)

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const [productData, orderData, settingsData] = await Promise.all([
        fetchAdminShopProducts(),
        fetchAdminShopOrders(),
        fetchAdminShopSettings().catch(() => null),
      ])
      setProducts(productData.products || [])
      setOrders(orderData.orders || [])
      if (settingsData) setSettings(settingsData)
    } catch (err) {
      if (!silent) setError(err?.message || 'بارگذاری اطلاعات فروشگاه ناموفق بود')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const saveSettings = async payload => {
    setSettingsSaving(true)
    try {
      const saved = await saveAdminShopSettings(payload)
      setSettings(saved)
      toast('تنظیمات فروشگاه ذخیره شد')
    } catch (err) {
      toast(err?.message || 'ذخیره تنظیمات فروشگاه ناموفق بود')
    } finally {
      setSettingsSaving(false)
    }
  }

  const replaceOrder = updated => {
    if (!updated?.id) return
    setOrders(prev => prev.map(order => (order.id === updated.id ? { ...order, ...updated } : order)))
  }

  const changeStatus = async (order, status, extra = {}, message = 'وضعیت سفارش به‌روزرسانی شد') => {
    setBusy(true)
    try {
      const res = await updateAdminOrderStatus({ orderId: order.id, status, ...extra })
      if (res?.order) replaceOrder(res.order)
      toast(message)
      load(true)
    } catch (err) {
      toast(err?.message || 'تغییر وضعیت ناموفق بود')
    } finally {
      setBusy(false)
    }
  }

  const confirmOrder = order => {
    confirmSheet({
      title: `تأیید سفارش #${order.number}`,
      message: 'سفارش تأیید شود و اطلاعات حساب بانکی جهت واریز وجه و ارسال فیش به خریدار ابلاغ گردد؟',
      confirmText: 'تأیید سفارش و ابلاغ پرداخت',
      onConfirm: () => changeStatus(order, 'awaiting_payment', {}, 'سفارش تأیید و جهت پرداخت به خریدار ابلاغ شد'),
    })
  }

  const verifyReceipt = order => {
    confirmSheet({
      title: `تأیید رسید پرداخت #${order.number}`,
      message: 'رسید پرداخت بررسی شد و مورد تأیید است؟ وضعیت سفارش به «در حال پردازش» تغییر می‌کند.',
      confirmText: 'تأیید رسید و شروع پردازش',
      onConfirm: () => changeStatus(order, 'processing', {}, 'رسید پرداخت تأیید شد و سفارش به مرحله پردازش رفت'),
    })
  }

  const rejectReceipt = (order, reason) => {
    changeStatus(order, 'awaiting_payment', { note: reason }, 'رسید پرداخت رد شد و وضعیت سفارش به در انتظار پرداخت برگشت')
  }

  const deliverOrder = order => changeStatus(order, 'delivered', {}, 'سفارش تحویل‌شده ثبت شد')

  const setPayment = (order, paymentStatus) => {
    if (paymentStatus === 'refunded') {
      openCancelRefundSheet(order)
      return
    }
    changeStatus(order, order.status, { paymentStatus }, 'پرداخت خریدار ثبت شد')
  }

  const saveNote = async (order, note) => {
    setBusy(true)
    try {
      const res = await updateAdminOrderStatus({ orderId: order.id, status: order.status, note })
      if (res?.order) replaceOrder(res.order)
      toast('یادداشت مدیریت ذخیره شد')
      load(true)
    } catch (err) {
      toast(err?.message || 'ذخیره یادداشت ناموفق بود')
    } finally {
      setBusy(false)
    }
  }

  const toggleProduct = async product => {
    const isActive = product.active !== false
    try {
      await updateShopProduct(product.id, { active: !isActive })
      toast(isActive ? 'کالا از فروشگاه پنهان شد' : 'کالا در فروشگاه فعال شد')
      load(true)
    } catch (err) {
      toast(err?.message || 'تغییر وضعیت کالا ناموفق بود')
    }
  }

  const deleteProduct = product => {
    confirmSheet({
      title: `حذف ${product.title}`,
      message: 'این کالا از فروشگاه حذف شود؟ اگر سفارش باز داشته باشد حذف انجام نمی‌شود.',
      confirmText: 'حذف کالا',
      danger: true,
      onConfirm: async () => {
        try {
          const res = await api(`/api/shop/products/${product.id}`, { method: 'DELETE' })
          if (!res?.ok) throw new Error(res?.error || 'حذف کالا ناموفق بود')
          toast('کالا حذف شد')
          load(true)
        } catch (err) {
          toast(err?.message || 'حذف کالا ناموفق بود')
        }
      },
    })
  }

  const startQuickEdit = product => {
    setQuickEditId(product.id)
    setQuickStock(String(product.directStock ?? product.seller?.stock ?? product.stock ?? '0'))
    setQuickPrice(String(product.directPrice ?? product.minPrice ?? '0'))
  }

  const cancelQuickEdit = () => {
    setQuickEditId(null)
    setQuickStock('')
    setQuickPrice('')
  }

  const saveQuickEdit = async product => {
    setQuickSaving(true)
    try {
      await updateShopProduct(product.id, {
        directStock: Math.max(0, parseInt(quickStock, 10) || 0),
        directPrice: Math.max(0, parseInt(quickPrice, 10) || 0),
      })
      toast('موجودی و قیمت ذخیره شد')
      setQuickEditId(null)
      load(true)
    } catch (err) {
      toast(err?.message || 'خطا در ذخیره سریع موجودی و قیمت')
    } finally {
      setQuickSaving(false)
    }
  }

  return {
    products, orders, loading, error, busy, load,
    settings, settingsSaving, saveSettings,
    quickEditId, quickStock, setQuickStock, quickPrice, setQuickPrice, quickSaving,
    startQuickEdit, cancelQuickEdit, saveQuickEdit,
    confirmOrder, verifyReceipt, rejectReceipt, deliverOrder, setPayment, saveNote,
    toggleProduct, deleteProduct,
  }
}
