export const ORDER_STATUSES = [
  { id: 'all', label: 'همه' },
  { id: 'pending', label: 'در انتظار بررسی اولیه' },
  { id: 'awaiting_payment', label: 'در انتظار پرداخت و ارسال رسید' },
  { id: 'receipt_submitted', label: 'رسید ارسال شد' },
  { id: 'processing', label: 'در حال پردازش' },
  { id: 'confirmed', label: 'تأیید شده' },
  { id: 'shipped', label: 'ارسال شده' },
  { id: 'delivered', label: 'تحویل شده' },
  { id: 'cancelled', label: 'لغو شده' }
]

const META = {
  pending: {
    label: 'در انتظار بررسی اولیه',
    chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-500',
    icon: 'clock'
  },
  awaiting_payment: {
    label: 'در انتظار واریز و ارسال رسید',
    chip: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
    dot: 'bg-purple-500',
    icon: 'creditCard'
  },
  receipt_submitted: {
    label: 'رسید پرداخت ارسال شد',
    chip: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
    dot: 'bg-cyan-500',
    icon: 'documentText'
  },
  processing: {
    label: 'در حال پردازش و آماده‌سازی',
    chip: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
    dot: 'bg-blue-500',
    icon: 'package'
  },
  confirmed: {
    label: 'تأیید شده',
    chip: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    dot: 'bg-sky-500',
    icon: 'checkCircle'
  },
  shipped: {
    label: 'ارسال شده',
    chip: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
    dot: 'bg-indigo-500',
    icon: 'bolt'
  },
  delivered: {
    label: 'تحویل شده',
    chip: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    icon: 'checkCircle'
  },
  cancelled: {
    label: 'لغو شده',
    chip: 'bg-[var(--surface-2)] text-[var(--label-3)]',
    dot: 'bg-[var(--label-3)]',
    icon: 'xmark'
  }
}

export function orderStatusMeta(status) {
  return META[status] || META.pending
}

export const PAYMENT_META = {
  unpaid: { label: 'پرداخت نشده — در انتظار تأیید سفارش', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' },
  pending_payment: { label: 'در انتظار واریز و ارسال رسید', chip: 'bg-purple-500/10 text-purple-700 dark:text-purple-300' },
  pending_verification: { label: 'رسید ارسال شد — در انتظار تأیید', chip: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300' },
  paid: { label: 'پرداخت شده و تأیید شد', chip: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
  refunded: { label: 'بازپرداخت شده', chip: 'bg-[var(--surface-2)] text-[var(--label-2)]' }
}

export function paymentMeta(status) {
  return PAYMENT_META[status] || PAYMENT_META.unpaid
}

export function canCancelOrder(status) {
  return status === 'pending' || status === 'awaiting_payment' || status === 'confirmed'
}
