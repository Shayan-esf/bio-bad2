import React from 'react'
import { useUI } from '@store/ui/useUI.js'
import AnalyticsRenewalsTab from './AnalyticsRenewalsTab.jsx'
import AnalyticsSubTabs from './analytics/AnalyticsSubTabs.jsx'
import AnalyticsSalesTab from './analytics/AnalyticsSalesTab.jsx'
import AnalyticsChurnTab from './analytics/AnalyticsChurnTab.jsx'
import AnalyticsFeedbacksTab from './analytics/AnalyticsFeedbacksTab.jsx'
import AnalyticsSystemTab from './analytics/AnalyticsSystemTab.jsx'
import { useAnalyticsData } from './analytics/useAnalyticsData.js'

export default function AdminAnalyticsTab({
  users = [],
  liveUsers = [],
  activeCount = 0,
  disabledCount = 0,
  serverInfo = null,
  openUser,
}) {
  const toast = useUI(s => s.toast)

  const {
    subTab, setSubTab, loading, searchQuery, setSearchQuery,
    sales, topRenewed, nonRenewed, feedbacks,
    filteredRenewed, filteredNonRenewed, filteredFeedbacks,
    remindingId, remindedIds, handleSendReminder,
  } = useAnalyticsData({ toast })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Sub-navigation Header */}
      <AnalyticsSubTabs
        subTab={subTab}
        setSubTab={setSubTab}
        setSearchQuery={setSearchQuery}
        topRenewed={topRenewed}
        nonRenewed={nonRenewed}
        feedbacks={feedbacks}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: 50, color: 'var(--label-3)' }}>
          در حال بارگذاری تحلیل‌های آماری...
        </div>
      ) : (
        <>
          {/* 1. SALES & REVENUE TAB */}
          {subTab === 'sales' && <AnalyticsSalesTab sales={sales} />}

          {/* 2. TOP RENEWED TRAINEES TAB */}
          {subTab === 'renewals' && (
            <AnalyticsRenewalsTab
              filteredRenewed={filteredRenewed}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          )}

          {/* 3. CHURN / NON-RENEWED TRAINEES TAB */}
          {subTab === 'churn' && (
            <AnalyticsChurnTab
              filteredNonRenewed={filteredNonRenewed}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              remindingId={remindingId}
              remindedIds={remindedIds}
              handleSendReminder={handleSendReminder}
            />
          )}

          {/* 4. FEEDBACKS & REVIEWS TAB */}
          {subTab === 'feedbacks' && <AnalyticsFeedbacksTab filteredFeedbacks={filteredFeedbacks} />}

          {/* 5. SYSTEM & LIVE TRAINING TAB (Original Preserved) */}
          {subTab === 'system' && (
            <AnalyticsSystemTab
              users={users}
              liveUsers={liveUsers}
              activeCount={activeCount}
              disabledCount={disabledCount}
              serverInfo={serverInfo}
              openUser={openUser}
            />
          )}
        </>
      )}
    </div>
  )
}
