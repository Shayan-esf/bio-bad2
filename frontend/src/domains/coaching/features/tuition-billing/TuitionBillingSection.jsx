import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { formatJalaliNumeric, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextField } from '@shared/ui/controls.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'

const NOT_LOGGED = 'ثبت نشده'
const EASE = [0.22, 1, 0.36, 1]

const compactBtn =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.98]'
const amberBtn =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--amber)] px-3.5 text-[12px] font-black text-[#20160a] transition-[filter] hover:brightness-105 active:scale-[0.98]'

function money(toman) {
  const n = Number(toman)
  return Number.isFinite(n) && n > 0 ? n.toLocaleString('fa-IR') : '—'
}

export default function TuitionBillingSection({
  selectedTrainee,
  onOpenReminderModal,
  onOpenReceipt,
  subscription,
  onRenewSubscription,
  onIssueInvoice,
}) {
  const reduce = useReducedMotion()
  const [isIssuingInvoice, setIsIssuingInvoice] = useState(false)
  const [invoiceAmount, setInvoiceAmount] = useState('')
  const [invoiceBank, setInvoiceBank] = useState('ملت')
  const [invoiceTracking, setInvoiceTracking] = useState('')

  const billing = selectedTrainee?.billing || {
    subscriptionStatus: 'none',
    monthlyTuitionToman: null,
    cycleEndDate: '',
    daysRemaining: null,
    receipts: [],
  }

  const handleCreateInvoice = () => {
    const amount = Number(invoiceAmount)
    if (!amount || amount <= 0) return
    const tracking = invoiceTracking.trim()
    onIssueInvoice?.({
      receiptId: `RCP-${Math.floor(1000 + Math.random() * 9000)}`,
      date: formatJalaliNumeric(new Date()),
      amountToman: amount,
      method: 'واریز مستقیم',
      bank: invoiceBank,
      trackingCode: tracking || '',
      status: tracking ? 'verified' : 'pending_review',
    })
    setIsIssuingInvoice(false)
    setInvoiceTracking('')
    setInvoiceAmount('')
  }

  return (
    <div className="dossier-section-wrap font-sans text-start">
      <DossierCard
        icon="creditCard"
        title="وضعیت مالی، اشتراک و شهریه دوره"
        subtitle="پایش تاریخ پایان دوره‌ها، سهمیه جلسات و تمدید اشتراک مستقیم در حساب شاگرد"
        delay={0.04}
        actions={
          <>
            <button
              type="button"
              onClick={onOpenReminderModal}
              className={`${compactBtn} w-full border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)] min-[520px]:w-auto`}
            >
              <Icon name="bell" size={14} className="shrink-0 text-[var(--amber)]" />
              <span>ارسال یادآور پیامکی</span>
            </button>
            <button
              type="button"
              onClick={onRenewSubscription}
              className={`${amberBtn} w-full min-[520px]:w-auto`}
            >
              <Icon name="check" size={14} className="shrink-0" />
              <span>تمدید ۳۰ روزه دوره و پکیج</span>
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
          <MetricTile
            icon={
              billing.subscriptionStatus === 'active'
                ? 'checkCircle'
                : !billing.subscriptionStatus || billing.subscriptionStatus === 'none'
                ? 'info'
                : 'warning'
            }
            label="وضعیت اشتراک در سیستم"
            value={
              billing.subscriptionStatus === 'active'
                ? 'معتبر و فعال'
                : !billing.subscriptionStatus || billing.subscriptionStatus === 'none'
                ? NOT_LOGGED
                : 'نیازمند تمدید'
            }
            valueClassName="text-[13px]"
            tone={
              billing.subscriptionStatus === 'active'
                ? 'ok'
                : !billing.subscriptionStatus || billing.subscriptionStatus === 'none'
                ? 'neutral'
                : 'amber'
            }
          />
          <MetricTile
            icon="creditCard"
            label="شهریه مصوب دوره"
            value={money(billing.monthlyTuitionToman)}
            unit={money(billing.monthlyTuitionToman) === '—' ? undefined : 'تومان'}
            valueClassName="text-[14px]"
          />
          <MetricTile
            icon="calendar"
            label="تاریخ پایان دوره جاری"
            value={billing.cycleEndDate || '—'}
            valueClassName="text-[14px]"
          />
          <MetricTile
            icon="timer"
            label="مهلت تا تسویه حساب بعدی"
            value={billing.daysRemaining == null || billing.daysRemaining === '' ? '—' : `${toPersianDigits(billing.daysRemaining)} روز`}
            tone="amber"
          />
        </div>
      </DossierCard>

      <DossierCard
        icon="note"
        title="رسیدهای بانکی و تراکنش‌های واریزی شهریه"
        delay={0.08}
        status={<StatusPill>{toPersianDigits((billing.receipts || []).length)} رسید</StatusPill>}
        actions={
          <button
            type="button"
            onClick={() => setIsIssuingInvoice(v => !v)}
            aria-expanded={isIssuingInvoice}
            className={`${compactBtn} ${
              isIssuingInvoice
                ? 'border-[var(--amber)]/40 bg-[var(--amber)]/12 text-[var(--amber)]'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
            }`}
          >
            <Icon name={isIssuingInvoice ? 'xmark' : 'plus'} size={14} className="shrink-0" />
            <span>{isIssuingInvoice ? 'انصراف' : 'ثبت فاکتور/رسید واریز'}</span>
          </button>
        }
      >
        {isIssuingInvoice && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
            className="flex flex-col gap-2.5 rounded-xl border border-[var(--amber)]/25 bg-[var(--amber)]/8 p-3"
          >
            <span className="text-[12px] font-extrabold text-[var(--label)]">ثبت رسید پرداخت جدید:</span>
            <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-3">
              <TextField
                type="number"
                inputMode="decimal"
                placeholder="مبلغ دریافت‌شده به تومان"
                aria-label="مبلغ دریافت‌شده به تومان"
                value={invoiceAmount}
                onChange={e => setInvoiceAmount(e.target.value)}
                className="font-mono"
              />
              <select
                value={invoiceBank}
                onChange={e => setInvoiceBank(e.target.value)}
                aria-label="بانک مقصد واریز"
                className="min-h-11 w-full cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[16px] font-bold text-[var(--label)] focus:border-[var(--amber)] focus:outline-none sm:text-[13px]"
              >
                <option value="ملت">بانک ملت</option>
                <option value="سامان">بانک سامان</option>
                <option value="ملی">بانک ملی</option>
                <option value="رسالت">بانک قرض‌الحسنه رسالت</option>
                <option value="پوز باشگاه">کارتخوان اختصاصی باشگاه</option>
              </select>
              <TextField
                type="text"
                placeholder="کد پیگیری یا شماره فیش"
                aria-label="کد پیگیری یا شماره فیش"
                value={invoiceTracking}
                onChange={e => setInvoiceTracking(e.target.value)}
                className="font-mono"
              />
            </div>
            <button
              type="button"
              onClick={handleCreateInvoice}
              className={`${amberBtn} w-full min-[520px]:w-auto min-[520px]:self-end`}
            >
              <Icon name="check" size={14} className="shrink-0" />
              ثبت رسید
            </button>
            <p className="m-0 text-[10.5px] font-semibold text-[var(--label-3)]">
              بدون کد پیگیری، رسید «در انتظار بررسی» ثبت می‌شود.
            </p>
          </motion.div>
        )}

        {(billing.receipts || []).length === 0 ? (
          <DossierEmptyState
            icon="note"
            title="رسید واریزی ثبت نشده است."
            hint="با «ثبت فاکتور/رسید واریز» اولین رسید شهریه این شاگرد را ثبت کنید."
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-xl border border-[var(--sep)] md:block">
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-[var(--sep)] bg-[var(--surface-2)] text-[11px] font-bold text-[var(--label-3)]">
                    <th className="p-3 text-start">شناسه فاکتور</th>
                    <th className="p-3 text-start">تاریخ واریز</th>
                    <th className="p-3 text-start">مبلغ</th>
                    <th className="p-3 text-start">شیوه پرداخت</th>
                    <th className="p-3 text-start">کد پیگیری</th>
                    <th className="p-3 text-start">وضعیت</th>
                    <th className="p-3 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sep)]">
                  {(billing.receipts || []).map((rcp, idx) => (
                    <tr key={rcp.receiptId || idx} className="transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                      <td className="p-3 font-mono font-bold text-[var(--label)]">{rcp.receiptId || '—'}</td>
                      <td className="whitespace-nowrap p-3">{rcp.date || NOT_LOGGED}</td>
                      <td className="whitespace-nowrap p-3 font-mono font-bold">
                        {money(rcp.amountToman)} <span className="text-[10.5px] font-normal text-[var(--label-3)]">تومان</span>
                      </td>
                      <td className="p-3">
                        {rcp.method || '—'} {rcp.bank ? `(${rcp.bank})` : ''}
                      </td>
                      <td className="p-3 font-mono text-[11px] text-[var(--label-2)]">{rcp.trackingCode || '—'}</td>
                      <td className="p-3">
                        <StatusPill tone={rcp.status === 'verified' ? 'ok' : 'neutral'} icon={rcp.status === 'verified' ? 'checkCircle' : 'clock'}>
                          {rcp.status === 'verified' ? 'تأیید شده' : 'در انتظار بررسی'}
                        </StatusPill>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => onOpenReceipt?.(rcp)}
                          className={`${compactBtn} border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)]`}
                        >
                          مشاهده
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-2 md:hidden">
              {(billing.receipts || []).map((rcp, idx) => (
                <motion.article
                  key={rcp.receiptId || idx}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.24, delay: reduce ? 0 : Math.min(idx, 6) * 0.035, ease: EASE }}
                  className="flex flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Icon name="note" size={13} className="shrink-0 text-[var(--amber)]" />
                      <span className="truncate font-mono text-[12px] font-black text-[var(--label)]">{rcp.receiptId || '—'}</span>
                    </span>
                    <StatusPill tone={rcp.status === 'verified' ? 'ok' : 'neutral'}>
                      {rcp.status === 'verified' ? 'تأیید شده' : 'در انتظار'}
                    </StatusPill>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="min-w-0 truncate text-[var(--label-2)]">{rcp.method || '—'} {rcp.bank ? `(${rcp.bank})` : ''}</span>
                    <span className="shrink-0 whitespace-nowrap font-mono text-[12px] font-black text-[var(--label)]">
                      {money(rcp.amountToman)} تومان
                    </span>
                  </div>

                  {rcp.trackingCode ? (
                    <div className="truncate font-mono text-[10.5px] text-[var(--label-3)]">کد پیگیری: {rcp.trackingCode}</div>
                  ) : null}

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-2">
                    <span className="min-w-0 truncate text-[10.5px] text-[var(--label-3)]">تاریخ: {rcp.date || NOT_LOGGED}</span>
                    <button
                      type="button"
                      onClick={() => onOpenReceipt?.(rcp)}
                      className={`${compactBtn} shrink-0 border-[var(--sep)] bg-[var(--surface)] text-[var(--label)]`}
                    >
                      رسید
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}
      </DossierCard>
    </div>
  )
}
