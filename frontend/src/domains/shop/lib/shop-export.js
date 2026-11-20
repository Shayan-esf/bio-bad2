import { formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { orderStatusMeta, paymentMeta } from './order-status.js'

function escapeCsvField(val) {
  if (val == null) return '""'
  const str = String(val).replace(/"/g, '""')
  return `"${str}"`
}

export function generateOrdersCsv(orders = []) {
  const headers = [
    'شماره سفارش',
    'تاریخ ثبت',
    'نام خریدار',
    'شماره تماس',
    'استان',
    'شهر',
    'نشانی پستی',
    'کد پستی',
    'فروشنده',
    'وضعیت سفارش',
    'وضعیت پرداخت',
    'کد رهگیری پستی',
    'تعداد اقلام',
    'اقلام سفارش',
    'مبلغ تخفیف (تومان)',
    'هزینه ارسال (تومان)',
    'مبلغ کل (تومان)',
    'یادداشت ادمین',
    'علت لغو/مرجوعی'
  ]

  const rows = orders.map(order => {
    const itemsCount = (order.items || []).reduce((sum, item) => sum + (Number(item?.qty) || 1), 0)
    const itemsSummary = (order.items || [])
      .map(item => `${item.title || 'کالا'}${item.variant ? ` (${item.variant})` : ''} × ${item.qty || 1}`)
      .join(' | ')

    return [
      escapeCsvField(order.number ?? order.id),
      escapeCsvField(order.createdAt ? formatJalaliNumeric(order.createdAt) : '-'),
      escapeCsvField(order.buyer?.name || '-'),
      escapeCsvField(order.buyer?.phone || order.shipping?.phone || '-'),
      escapeCsvField(order.shipping?.province || '-'),
      escapeCsvField(order.shipping?.city || '-'),
      escapeCsvField(order.shipping?.address || '-'),
      escapeCsvField(order.shipping?.postalCode || '-'),
      escapeCsvField(order.seller?.name || '-'),
      escapeCsvField(orderStatusMeta(order.status)?.label || order.status || '-'),
      escapeCsvField(paymentMeta(order.payment?.status)?.label || order.payment?.status || '-'),
      escapeCsvField(order.trackingCode || '-'),
      escapeCsvField(itemsCount),
      escapeCsvField(itemsSummary),
      escapeCsvField(order.discountAmount || 0),
      escapeCsvField(order.shippingCost || 0),
      escapeCsvField(order.total || 0),
      escapeCsvField(order.adminNote || '-'),
      escapeCsvField(order.refundDetails?.reason || '-')
    ].join(',')
  })

  // ﻿ is UTF-8 Byte Order Mark for Excel compatibility with Persian fonts
  return '﻿' + [headers.map(escapeCsvField).join(','), ...rows].join('\r\n')
}

export function exportOrdersCsv(orders = [], filename = 'shop-orders.csv') {
  if (typeof window === 'undefined') return
  const csv = generateOrdersCsv(orders)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportShopAnalyticsCsv({ topProducts = [], categories = [], coaches = [] }, filename = 'shop-analytics.csv') {
  if (typeof window === 'undefined') return

  const sections = []

  // Section 1: Top Products
  sections.push(['=== پرفروش‌ترین محصولات ==='].map(escapeCsvField).join(','))
  sections.push(['رتبه', 'نام کالا', 'تعداد فروش', 'درآمد ناخالص (تومان)', 'سهم از کل'].map(escapeCsvField).join(','))
  topProducts.forEach((p, idx) => {
    sections.push([
      escapeCsvField(idx + 1),
      escapeCsvField(p.title),
      escapeCsvField(p.qty),
      escapeCsvField(p.revenue),
      escapeCsvField(`${p.pct}%`)
    ].join(','))
  })
  sections.push('')

  // Section 2: Categories
  sections.push(['=== عملکرد دسته‌بندی‌ها ==='].map(escapeCsvField).join(','))
  sections.push(['دسته‌بندی', 'تعداد فروش', 'درآمد کل (تومان)', 'سهم از فروش'].map(escapeCsvField).join(','))
  categories.forEach(c => {
    sections.push([
      escapeCsvField(c.label),
      escapeCsvField(c.qty),
      escapeCsvField(c.revenue),
      escapeCsvField(`${c.pct}%`)
    ].join(','))
  })
  sections.push('')

  // Section 3: Sellers / Coaches
  sections.push(['=== عملکرد مربیان و تأمین‌کنندگان ==='].map(escapeCsvField).join(','))
  sections.push(['نام فروشنده', 'تعداد سفارش', 'سفارش‌های تحویل‌شده', 'درآمد کل (تومان)', 'کمیسیون پلتفرم (تومان)', 'خالص فروشنده (تومان)'].map(escapeCsvField).join(','))
  coaches.forEach(c => {
    sections.push([
      escapeCsvField(c.name),
      escapeCsvField(c.orders),
      escapeCsvField(c.delivered),
      escapeCsvField(c.revenue),
      escapeCsvField(c.commission),
      escapeCsvField(c.net)
    ].join(','))
  })

  const csv = '﻿' + sections.join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
