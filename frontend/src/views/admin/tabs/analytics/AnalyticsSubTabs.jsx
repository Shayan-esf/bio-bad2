import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AnalyticsSubTabs({
  subTab,
  setSubTab,
  setSearchQuery,
  topRenewed,
  nonRenewed,
  feedbacks,
}) {
  return (
    <div className="card" style={{ margin: 0, padding: '16px 20px' }}>
      <div className="row between" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 17 }}>گزارشات آماری، فروش و وفاداری شاگردان</h2>
          <div className="adm-lead" style={{ margin: '4px 0 0' }}>
            تحلیل عملکرد مالی، پایش تمدید دوره‌ها، مدیریت ریزش شاگردان و ارزیابی بازخوردها.
          </div>
        </div>

        <div className="chips" style={{ margin: 0 }}>
          <button
            type="button"
            className={`chip ${subTab === 'sales' ? 'on' : ''}`}
            onClick={() => { setSubTab('sales'); setSearchQuery('') }}
          >
            <Icon name="chart" size={14} />
            <span>آمار فروش و درآمد</span>
          </button>

          <button
            type="button"
            className={`chip ${subTab === 'renewals' ? 'on' : ''}`}
            onClick={() => { setSubTab('renewals'); setSearchQuery('') }}
          >
            <Icon name="medal" size={14} />
            <span>بیشترین تمدید ({toPersianDigits(topRenewed.length)})</span>
          </button>

          <button
            type="button"
            className={`chip ${subTab === 'churn' ? 'on' : ''}`}
            onClick={() => { setSubTab('churn'); setSearchQuery('') }}
          >
            <Icon name="alertCircle" size={14} />
            <span>تمدید نکرده ({toPersianDigits(nonRenewed.length)})</span>
          </button>

          <button
            type="button"
            className={`chip ${subTab === 'feedbacks' ? 'on' : ''}`}
            onClick={() => { setSubTab('feedbacks'); setSearchQuery('') }}
          >
            <Icon name="star" size={14} />
            <span>بازخوردها ({toPersianDigits(feedbacks.length)})</span>
          </button>

          <button
            type="button"
            className={`chip ${subTab === 'system' ? 'on' : ''}`}
            onClick={() => setSubTab('system')}
          >
            <Icon name="activity" size={14} />
            <span>تمرینات زنده و سیستم</span>
          </button>
        </div>
      </div>
    </div>
  )
}
