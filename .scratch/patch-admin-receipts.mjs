import fs from 'node:fs'

const patch = (file, pairs) => {
  const raw = fs.readFileSync(file, 'utf8')
  const crlf = raw.includes('\r\n')
  let text = raw.replace(/\r\n/g, '\n')

  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`${file}: missing\n${from.slice(0, 120)}`)
    text = text.split(from).join(to)
  }

  fs.writeFileSync(file, crlf ? text.replace(/\n/g, '\r\n') : text)
  console.log('patched', file)
}

const panel = 'frontend/src/views/admin/tabs/AdminSubscriptionReceiptsPanel.jsx'

patch(panel, [
  [
    `  bankInfo = DEFAULT_ADMIN_BANK_INFO,\n  onSaveBankInfo,\n}) {`,
    `  bankInfo = DEFAULT_ADMIN_BANK_INFO,\n  onSaveBankInfo,\n  onRefresh,\n}) {`,
  ],
  [
    `          <button\n            type="button"\n            className="chip"\n            onClick={() => setShowBankSettings(v => !v)}\n            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}\n          >\n            <Icon name="creditCard" size={14} />\n            <span>تنظیم مشخصات کارت بانکی ادمین</span>\n          </button>`,
    `          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>\n            <button\n              type="button"\n              className="chip"\n              onClick={() => onRefresh?.()}\n              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}\n            >\n              <Icon name="repeat" size={14} />\n              <span>به‌روزرسانی صف</span>\n            </button>\n            <button\n              type="button"\n              className="chip"\n              onClick={() => setShowBankSettings(v => !v)}\n              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}\n            >\n              <Icon name="creditCard" size={14} />\n              <span>تنظیم مشخصات کارت بانکی ادمین</span>\n            </button>\n          </div>`,
  ],
  ['              💳 اطلاعات حساب جهت نمایش به کاربران در فرم واریز:', '              اطلاعات حساب جهت نمایش به کاربران در فرم واریز:'],
  ['            در انتظار بررسی ادمین ⏳', '            در انتظار بررسی ادمین'],
  [`<div style={{ fontSize: 11.5, color: '#059669' }}>تایید و فعال‌شده ✅</div>`, `<div style={{ fontSize: 11.5, color: '#059669' }}>تاییدشده</div>`],
  [`<div style={{ fontSize: 11.5, color: '#dc2626' }}>رد شده ❌</div>`, `<div style={{ fontSize: 11.5, color: '#dc2626' }}>رد شده</div>`],
  [`{isPending && '⏳ در انتظار بررسی ادمین'}`, `{isPending && 'در انتظار بررسی ادمین'}`],
  [`{isApproved && '✅ تایید و فعال‌شده'}`, `{isApproved && 'تاییدشده'}`],
  [`{isRejected && '❌ رد شده'}`, `{isRejected && 'رد شده'}`],
  [`<Icon name="search" size={14} />`, `<Icon name="magnifier" size={14} />`],
])

const tab = 'frontend/src/views/admin/tabs/AdminSubscriptionsTab.jsx'

patch(tab, [
  [
    `        <AdminSubscriptionReceiptsPanel\n          receipts={receiptsList}\n          loading={loadingReceipts}\n          onApprove={handleApproveReceipt}\n          onReject={handleRejectReceipt}`,
    `        <AdminSubscriptionReceiptsPanel\n          receipts={receiptsList}\n          loading={loadingReceipts}\n          onRefresh={loadReceipts}\n          onApprove={handleApproveReceipt}\n          onReject={handleRejectReceipt}`,
  ],
  [`toast('رسید با موفقیت تایید و اشتراک کاربر فعال شد ✅')`, `toast('رسید تایید شد و اشتراک کاربر فعال شد.')`],
  [`toast('رسید واریزی رد شد ❌')`, `toast('رسید واریزی رد شد.')`],
  [`toast('مشخصات حساب بانکی ادمین ذخیره شد 💳')`, `toast('مشخصات حساب بانکی ادمین ذخیره شد.')`],
])
