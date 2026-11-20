const fs = require('fs')

const path = 'frontend/src/domains/subscription/components/SubscriptionPlansView.jsx'
let src = fs.readFileSync(path, 'utf8')

function replaceOnce(needle, repl, label) {
  const i = src.indexOf(needle)
  if (i < 0) throw new Error('missing: ' + label)
  if (src.indexOf(needle, i + 1) >= 0) throw new Error('ambiguous: ' + label)
  src = src.slice(0, i) + repl + src.slice(i + needle.length)
}

// 1. the confirmation modal is no longer reachable from this page
replaceOnce("import SubscriptionConfirmModal from './SubscriptionConfirmModal.jsx'\n", '', 'confirm-modal import')
replaceOnce(
  '  const [isProcessing, setIsProcessing] = useState(false)\n  const [showConfirmModal, setShowConfirmModal] = useState(false)\n',
  '',
  'confirm state'
)
replaceOnce(
  '  const isCurrentPlanSelected = selectedTier === currentSub.tier && selectedCycle === currentSub.cycle\n',
  '',
  'isCurrentPlanSelected'
)

// 2. the purchase handler that only the removed button opened
const hStart = src.indexOf('  const handleConfirmPurchase = async () => {')
if (hStart < 0) throw new Error('missing: handleConfirmPurchase')
const hEnd = src.indexOf('\n  return (\n    <div\n      className="subscription-plans-view narrow"', hStart)
if (hEnd < 0) throw new Error('missing: handleConfirmPurchase end')
src = src.slice(0, hStart) + src.slice(hEnd + 1)

// 3. bottom bar: price summary + the one payment path that is open
const barStart = src.indexOf('      {/* 5. Sticky Floating Bottom Action Bar */}\n')
if (barStart < 0) throw new Error('missing: bar start')
const barEnd = src.indexOf('      {/* 6. Purchase Confirmation Modal */}\n', barStart)
if (barEnd < 0) throw new Error('missing: bar end')

const bar = `      {/* 5. Sticky bottom action: the amount and the one payment path that is open */}
      <div className="fixed inset-x-0 bottom-0 z-[100] border-t border-[var(--sep)] bg-[var(--surface)]/95 backdrop-blur-xl">
        <div
          className="mx-auto flex w-full max-w-[480px] flex-col gap-2 px-4 pt-2.5"
          style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom, 0px))' }}
        >
          {/* Notification: payment info */}
          <div
            className={
              'flex items-start gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold leading-[1.6] ' +
              (isReferralDiscount
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400')
            }
          >
            <Icon
              name={isReferralDiscount ? 'gift' : 'info'}
              className={'mt-[3px] flex-none text-[13px] ' + (isReferralDiscount ? 'text-emerald-500' : 'text-amber-500')}
            />
            <span className="min-w-0">
              {isReferralDiscount
                ? (isFa ? 'تخفیف معرف: ۲۰٪ تخفیف ویژه شما بر روی صورت‌حساب اعمال شده است.' : 'Referral discount: 20% discount applied to your order.')
                : (isFa ? 'پرداخت آنلاین غیرفعال است؛ با فیش واریزی کارت‌به‌کارت یا کد گیفت کارت فعال کنید.' : 'Online payment is off. Pay by bank receipt or a gift card code.')}
            </span>
          </div>

          {/* Amount: a struck-through original behind the bold payable figure */}
          <div className="flex items-baseline justify-between gap-3">
            <span className="shrink-0 text-[10.5px] font-bold text-[var(--label-2)]">
              {isFa ? 'مبلغ قابل پرداخت' : 'Total payable'}
            </span>

            <span className="flex min-w-0 flex-wrap items-baseline justify-end gap-x-2 gap-y-0.5">
              {discountAmount > 0 && (
                <span className="text-[10.5px] font-medium text-[var(--label-3)] line-through">
                  {formatToman(pricing.total, isFa)}
                </span>
              )}
              <span
                className={
                  'text-[18px] font-black leading-tight ' +
                  (discountAmount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--label)]')
                }
              >
                {formatToman(effectiveTotal, isFa)}
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setReceiptOpen(true)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--acc)] text-[13px] font-extrabold text-[var(--on-acc)] shadow-[0_10px_24px_-14px_var(--acc)] transition-transform active:scale-[0.98]"
          >
            <Icon name="camera" className="text-[16px]" />
            <span>{isFa ? 'پرداخت با فیش واریزی کارت‌به‌کارت' : 'Pay by bank transfer receipt'}</span>
          </button>
        </div>
      </div>

`

src = src.slice(0, barStart) + bar + src.slice(barEnd)

// 4. drop the modal element itself
const modalStart = src.indexOf('      {/* 6. Purchase Confirmation Modal */}\n')
if (modalStart < 0) throw new Error('missing: confirm modal block')
const modalEnd = src.indexOf('      <SubscriptionReceiptModal\n', modalStart)
if (modalEnd < 0) throw new Error('missing: receipt modal element')
src = src.slice(0, modalStart) + src.slice(modalEnd)

// 5. the page keeps just enough scroll room for the shorter bar
replaceOnce(
  '        paddingBottom: 215,\n',
  "        paddingBottom: 'calc(186px + env(safe-area-inset-bottom, 0px))',\n",
  'page paddingBottom'
)

if (/\bSubscriptionConfirmModal\b/.test(src)) throw new Error('leftover confirm modal reference')
if (/\bhandleConfirmPurchase\b/.test(src)) throw new Error('leftover confirm handler')
if (/\bshowConfirmModal\b/.test(src)) throw new Error('leftover confirm state')
if (/\bisProcessing\b/.test(src)) throw new Error('leftover isProcessing')
if (/\bisCurrentPlanSelected\b/.test(src)) throw new Error('leftover isCurrentPlanSelected')

fs.writeFileSync(path, src)
console.log('written', Buffer.byteLength(src), 'bytes')
