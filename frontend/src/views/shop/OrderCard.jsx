import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import { orderStatusMeta, paymentMeta, canCancelOrder } from '@domains/shop/lib/order-status.js'
import OrderPaymentSection from './OrderPaymentSection.jsx'

const ORDER_STATUS_ARTWORK = {
  awaiting_payment: 'billingCard',
  receipt_submitted: 'billingReceipt',
  processing: 'shopOrder',
  confirmed: 'shieldCheck',
  shipped: 'shopDelivery',
}

function StatusChip({ status }) {
  const meta = orderStatusMeta(status)
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-black ${meta.chip}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      <span>{meta.label}</span>
    </span>
  )
}

export default function OrderCard({ order, onCancel, onUploadReceipt, onZoomImage, onViewInvoice, toast }) {
  const meta = orderStatusMeta(order.status)
  const payment = paymentMeta(order.payment?.status)
  const items = Array.isArray(order.items) ? order.items : []
  const sellerName = order.seller?.name || (order.seller?.type === 'platform' ? 'بیوپاد' : 'فروشنده')

  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--label-2)]">
            <IllustratedIcon name={ORDER_STATUS_ARTWORK[order.status] || meta.icon} size={18} />
          </span>
          <div>
            <div className="text-[11.5px] font-black text-[var(--label)]" dir="ltr">#{order.number}</div>
            <div className="text-[9.5px] font-bold text-[var(--label-3)]">
              {formatJalaliNumeric(order.createdAt)}
            </div>
          </div>
        </div>
        <StatusChip status={order.status} />
      </div>

      <div className="space-y-2 px-3.5 py-3">
        <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--label-2)]">
          <Icon name={order.seller?.type === 'platform' ? 'shield' : 'personCircle'} size={12} className="text-[var(--label-3)]" />
          <span>فروشنده: {sellerName}</span>
        </div>

        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={`${item.productId}-${idx}`} className="flex items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[var(--surface-2)]">
                {item.image ? (
                  <img src={item.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[var(--label-3)]">
                    <IllustratedIcon name="shopOrder" size={24} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  to={`/shop/${item.productId}`}
                  className="line-clamp-1 text-[11.5px] font-black text-[var(--label)] hover:text-emerald-600"
                >
                  {item.title}
                </Link>
                <div className="flex items-center gap-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
                  {item.variant && <span className="line-clamp-1">{item.variant}</span>}
                  <span>×{toPersianDigits(item.qty)}</span>
                </div>
              </div>
              <div className="text-[11.5px] font-black text-[var(--label)]">{fmtToman(item.lineTotal)}</div>
            </div>
          ))}
        </div>

        <div className="space-y-1 border-t border-[var(--border)] pt-2 text-[10.5px] font-bold">
          <div className="flex justify-between text-[var(--label-3)]">
            <span>هزینه ارسال</span>
            <span>{Number(order.shippingCost) > 0 ? fmtToman(order.shippingCost) : 'رایگان'}</span>
          </div>
          <div className="flex justify-between text-[12px] font-black text-[var(--label)]">
            <span>مبلغ کل سفارش</span>
            <span className="text-emerald-600 dark:text-emerald-400">{fmtToman(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-md px-2 py-0.5 text-[9.5px] font-black ${payment.chip}`}>
            {payment.label}
          </span>
          {order.trackingCode && (
            <div className="flex items-center gap-1.5 rounded-md bg-[var(--surface-2)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)]">
              <span>کد رهگیری:</span>
              <a
                href={`https://tracking.post.ir/?id=${order.trackingCode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-blue-600 dark:text-blue-400 hover:underline"
                dir="ltr"
                title="مشاهده وضعیت در سامانه پست"
              >
                {order.trackingCode}
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(order.trackingCode)
                  toast?.('کد رهگیری پستی کپی شد')
                }}
                className="text-[var(--label-3)] hover:text-[var(--label)] p-0.5"
                title="کپی کد رهگیری"
              >
                <Icon name="copy" size={11} />
              </button>
            </div>
          )}
        </div>

        <OrderPaymentSection
          order={order}
          onUploadReceipt={onUploadReceipt}
          onZoomImage={onZoomImage}
          toast={toast}
        />

        {order.shipping?.address && (
          <div className="rounded-xl bg-[var(--surface-2)] p-2.5 text-[10px] font-medium leading-relaxed text-[var(--label-2)]">
            <div className="mb-0.5 flex items-center gap-1 font-black text-[var(--label)]">
              <Icon name="mapPin" size={11} />
              <span>{order.shipping.fullName}</span>
              <span className="font-bold text-[var(--label-3)]">{order.shipping.phone}</span>
            </div>
            <p>
              {order.shipping.province}، {order.shipping.city}، {order.shipping.address}
              {order.shipping.postalCode ? ` — کد پستی ${order.shipping.postalCode}` : ''}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => onViewInvoice?.(order)}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[10.5px] font-black text-[var(--label-2)] hover:text-[var(--label)] transition-colors"
          >
            <Icon name="document" size={12} />
            <span>مشاهده فاکتور</span>
          </button>

          {canCancelOrder(order.status) && (
            <button
              type="button"
              onClick={() => onCancel(order)}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 py-1.5 text-[10.5px] font-black text-rose-600 dark:text-rose-400"
            >
              <Icon name="xmark" size={12} />
              <span>لغو سفارش</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
