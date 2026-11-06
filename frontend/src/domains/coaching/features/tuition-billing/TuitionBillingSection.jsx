import { useState } from 'react'
import { formatJalaliNumeric, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const NOT_LOGGED = 'ثبت نشده'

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
      {/* 1. Financial Status Summary Card */}
      <div className="coach-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--amber)]/15 text-[var(--amber)] flex items-center justify-center">
              <Icon name="package" size={17} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
                وضعیت مالی، اشتراک و شهریه دوره
              </h2>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                پایش تاریخ پایان دوره‌ها، سهمیه جلسات و تمدید اشتراک مستقیم در حساب شاگرد
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <button
              type="button"
              onClick={onOpenReminderModal}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
            >
              <Icon name="bell" size={14} className="text-[var(--amber)]" />
              <span>ارسال یادآور پیامکی</span>
            </button>

            <button
              type="button"
              onClick={onRenewSubscription}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-black bg-[var(--amber)] hover:brightness-105 text-[#20160a] shadow-xs cursor-pointer transition-[filter]"
            >
              <Icon name="check" size={14} />
              <span>تمدید ۳۰ روزه دوره و پکیج</span>
            </button>
          </div>
        </div>

        {/* 4 Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] text-[var(--label-3)]">وضعیت اشتراک در سیستم</div>
            <div className="mt-1.5">
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold border ${
                  billing.subscriptionStatus === 'active'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                    : !billing.subscriptionStatus || billing.subscriptionStatus === 'none'
                    ? 'bg-[var(--surface-3)] text-[var(--label-3)] border-[var(--sep)]'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
                }`}
              >
                {billing.subscriptionStatus === 'active'
                  ? 'معتبر و فعال'
                  : !billing.subscriptionStatus || billing.subscriptionStatus === 'none'
                  ? NOT_LOGGED
                  : 'نیازمند تمدید'}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] text-[var(--label-3)]">شهریه مصوب دوره</div>
            <div className="text-base sm:text-lg font-black font-mono text-[var(--label)] mt-1">
              {money(billing.monthlyTuitionToman)}{' '}
              <span className="text-[10.5px] text-[var(--label-3)] font-normal">تومان</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] text-[var(--label-3)]">تاریخ پایان دوره جاری</div>
            <div className="text-sm sm:text-base font-bold font-mono text-[var(--label)] mt-1.5">
              {billing.cycleEndDate || '—'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] text-[var(--label-3)]">مهلت تا تسویه حساب بعدی</div>
            <div className="text-lg font-black font-mono text-amber-600 dark:text-amber-400 mt-1">
              {billing.daysRemaining == null || billing.daysRemaining === '' ? '—' : `${toPersianDigits(billing.daysRemaining)} روز`}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Receipts & Financial Invoices Card */}
      <div className="coach-card space-y-3.5">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Icon name="note" size={16} className="text-[var(--amber)]" />
            <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
              رسیدهای بانکی و تراکنش‌های واریزی شهریه
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setIsIssuingInvoice(v => !v)}
            className="inline-flex items-center justify-center gap-1 min-h-11 px-3 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
          >
            <Icon name={isIssuingInvoice ? 'xmark' : 'plus'} size={14} />
            <span>{isIssuingInvoice ? 'انصراف' : 'ثبت فاکتور/رسید واریز'}</span>
          </button>
        </div>

        {/* Issue Invoice Form */}
        {isIssuingInvoice && (
          <div className="p-3.5 rounded-xl bg-[var(--amber)]/[0.08] border border-[var(--amber)]/20 space-y-3 text-xs">
            <div className="font-bold text-[var(--label)]">ثبت رسید پرداخت جدید:</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="number"
                inputMode="decimal"
                placeholder="مبلغ دریافت‌شده به تومان"
                value={invoiceAmount}
                onChange={e => setInvoiceAmount(e.target.value)}
                className="px-3 min-h-11 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-mono text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
              />
              <select
                value={invoiceBank}
                onChange={e => setInvoiceBank(e.target.value)}
                className="px-3 min-h-11 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-bold text-[var(--label)] focus:outline-none focus:border-[var(--amber)] cursor-pointer"
              >
                <option value="ملت">بانک ملت</option>
                <option value="سامان">بانک سامان</option>
                <option value="ملی">بانک ملی</option>
                <option value="رسالت">بانک قرض‌الحسنه رسالت</option>
                <option value="پوز باشگاه">کارتخوان اختصاصی باشگاه</option>
              </select>
              <input
                type="text"
                placeholder="کد پیگیری یا شماره فیش"
                value={invoiceTracking}
                onChange={e => setInvoiceTracking(e.target.value)}
                className="px-3 min-h-11 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base font-mono text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCreateInvoice}
                className="min-h-11 px-5 rounded-xl bg-[var(--amber)] hover:brightness-105 text-[#20160a] text-sm font-black cursor-pointer transition-[filter]"
              >
                ثبت رسید
              </button>
            </div>
            <p className="text-[11px] text-[var(--label-3)] m-0">
              بدون کد پیگیری، رسید «در انتظار بررسی» ثبت می‌شود.
            </p>
          </div>
        )}

        {/* Invoices: Desktop Table + Mobile Responsive Cards */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--sep)]">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--surface-2)] border-b border-[var(--sep)] text-[var(--label-3)] text-[11px] font-bold">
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
                <tr key={rcp.receiptId || idx} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="p-3 font-mono font-bold text-[var(--label)]">{rcp.receiptId || '—'}</td>
                  <td className="p-3">{rcp.date || NOT_LOGGED}</td>
                  <td className="p-3 font-mono font-bold">
                    {money(rcp.amountToman)} <span className="text-[10.5px] text-[var(--label-3)]">تومان</span>
                  </td>
                  <td className="p-3">
                    {rcp.method || '—'} {rcp.bank ? `(${rcp.bank})` : ''}
                  </td>
                  <td className="p-3 font-mono text-[11px] text-[var(--label-2)]">{rcp.trackingCode || '—'}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold border ${
                        rcp.status === 'verified'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                          : 'bg-[var(--surface-3)] text-[var(--label-3)] border-[var(--sep)]'
                      }`}
                    >
                      {rcp.status === 'verified' ? 'تأیید شده' : 'در انتظار بررسی'}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => onOpenReceipt?.(rcp)}
                      className="min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold cursor-pointer transition-colors"
                    >
                      مشاهده
                    </button>
                  </td>
                </tr>
              ))}

              {(!billing.receipts || billing.receipts.length === 0) && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-xs text-[var(--label-3)]">
                    رسید واریزی ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Receipts Cards */}
        <div className="block md:hidden space-y-2.5">
          {(billing.receipts || []).map((rcp, idx) => (
            <div
              key={rcp.receiptId || idx}
              className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] text-xs space-y-2 text-start"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-mono font-bold text-[var(--label)]">
                  <Icon name="note" size={13} className="text-[var(--amber)]" />
                  <span>{rcp.receiptId || '—'}</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-black border ${
                    rcp.status === 'verified'
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                      : 'bg-[var(--surface-3)] text-[var(--label-3)] border-[var(--sep)]'
                  }`}
                >
                  {rcp.status === 'verified' ? 'تأیید شده' : 'در انتظار'}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[var(--label-2)]">
                <span>{rcp.method || '—'} {rcp.bank ? `(${rcp.bank})` : ''}</span>
                <span className="font-mono font-bold text-[var(--label)] text-xs">
                  {money(rcp.amountToman)} تومان
                </span>
              </div>

              <div className="flex items-center justify-between pt-1.5 border-t border-[var(--sep)] text-[11px] text-[var(--label-3)]">
                <span>تاریخ: {rcp.date || NOT_LOGGED}</span>
                <button
                  type="button"
                  onClick={() => onOpenReceipt?.(rcp)}
                  className="min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs font-bold cursor-pointer"
                >
                  رسید
                </button>
              </div>
            </div>
          ))}

          {(!billing.receipts || billing.receipts.length === 0) && (
            <div className="p-6 text-center text-xs text-[var(--label-3)] rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/40">
              رسید واریزی ثبت نشده است.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
