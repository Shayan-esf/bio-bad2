import React, { useState } from 'react'
import AdminSubscription from '../AdminSubscription.jsx'
import AdminSubscriptionCodes from './AdminSubscriptionCodes.jsx'
import AdminSubscriptionReceiptsPanel from './AdminSubscriptionReceiptsPanel.jsx'
import AdminSubscriptionHistoryPanel from './AdminSubscriptionHistoryPanel.jsx'
import AdminAddonMatrixPanel from './AdminAddonMatrixPanel.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { BIOPOD_ADDONS } from '@domains/addons/lib/addons-data.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { useAdminAddonMatrix } from './useAdminAddonMatrix.js'

import { useReceiptPage } from './useReceiptPage.js'

export default function AdminSubscriptionsTab({ onReviewed }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [subTab, setSubTab] = useState('plans') // plans | receipts | codes | addons | history
  const page = useReceiptPage(subTab === 'receipts')
  function refreshReceipts() {
    page.onRefresh()
    onReviewed?.()
  }

  const handleApproveReceipt = async (receipt, confirmAmountMismatch = false) => {
    try {
      await api('/api/admin/subscription-receipts/review', {
        method: 'POST',
        body: JSON.stringify({ receiptId: receipt.id, action: 'approve', confirmAmountMismatch }),
      })
      toast('رسید تایید شد و اشتراک کاربر فعال شد.')
      refreshReceipts()
    } catch (err) {
      toast('خطا در تایید رسید: ' + (err.message || 'ناموفق'))
    }
  }

  const handleRejectReceipt = async (receipt, rejectReason) => {
    try {
      await api('/api/admin/subscription-receipts/review', {
        method: 'POST',
        body: JSON.stringify({ receiptId: receipt.id, action: 'reject', rejectReason }),
      })
      toast('رسید واریزی رد شد.')
      refreshReceipts()
    } catch (err) {
      toast('خطا در رد رسید: ' + (err.message || 'ناموفق'))
    }
  }

  const handleSaveBankInfo = newBankInfo => {
    update(draft => { draft.subscriptionBankInfo = newBankInfo })
    toast('مشخصات حساب بانکی ادمین ذخیره شد.')
  }

  const pendingReceiptsCount = page.counts.pending || 0
  const addonMatrix = useAdminAddonMatrix({ S, update, toast })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card" style={{ margin: 0, padding: '16px 20px' }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>پلن‌های اشتراک، کدهای هدیه، تاریخچه و ماژول‌ها</h2>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              پیکربندی تعرفه‌های تومانی، گزارش تاریخچه اشتراک‌ها و کدهای اشتراک مدت‌دار بیوپاد.
            </div>
          </div>

          <div className="chips" style={{ margin: 0 }}>
            <button type="button" className={`chip ${subTab === 'plans' ? 'on' : ''}`} onClick={() => setSubTab('plans')}>
              <Icon name="star" size={14} />
              <span>پلن‌ها و تعرفه‌ها</span>
            </button>
            <button type="button" className={`chip ${subTab === 'receipts' ? 'on' : ''}`} onClick={() => setSubTab('receipts')} style={{ position: 'relative' }}>
              <Icon name="camera" size={14} />
              <span>فیش‌های واریزی</span>
              {pendingReceiptsCount > 0 && (
                <span style={{ background: '#f59e0b', color: '#000', fontSize: 10, fontWeight: 900, padding: '1px 6px', borderRadius: 99, marginInlineStart: 4 }}>
                  {toPersianDigits(pendingReceiptsCount)}
                </span>
              )}
            </button>
            <button type="button" className={`chip ${subTab === 'history' ? 'on' : ''}`} onClick={() => setSubTab('history')}>
              <Icon name="clock" size={14} />
              <span>تاریخچه اشتراک‌ها</span>
            </button>
            <button type="button" className={`chip ${subTab === 'codes' ? 'on' : ''}`} onClick={() => setSubTab('codes')}>
              <Icon name="key" size={14} />
              <span>کدهای اشتراک و کارت هدیه</span>
            </button>
            <button type="button" className={`chip ${subTab === 'addons' ? 'on' : ''}`} onClick={() => setSubTab('addons')}>
              <Icon name="grid" size={14} />
              <span>ماژول‌های مارکت‌پلیس ({toPersianDigits(BIOPOD_ADDONS.length)})</span>
            </button>
          </div>
        </div>
      </div>

      {subTab === 'plans' ? (
        <AdminSubscription />
      ) : subTab === 'receipts' ? (
        <AdminSubscriptionReceiptsPanel
          {...page}
          onApprove={handleApproveReceipt}
          onReject={handleRejectReceipt}
          bankInfo={S?.subscriptionBankInfo}
          onSaveBankInfo={handleSaveBankInfo}
        />
      ) : subTab === 'codes' ? (
        <AdminSubscriptionCodes />
      ) : subTab === 'history' ? (
        <AdminSubscriptionHistoryPanel />
      ) : (
        <AdminAddonMatrixPanel {...addonMatrix} />
      )}
    </div>
  )
}
