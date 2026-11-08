import { t, tn } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Segmented } from '@shared/ui/controls.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'

export default function HistoryHeader({
  activeTab,
  switchTab,
  isFa,
  exerciseRecords,
  count,
  setShowShareDialog,
  setShowInfoDialog,
  nav,
}) {
  return (
    <>
      {/* Top Header */}
      <PageHeader
        title={
          activeTab === 'records'
            ? (isFa ? 'پیشرفت و رکوردهای تمرینی' : t('Exercise progression & PRs'))
            : activeTab === 'calculator'
            ? (isFa ? 'محاسبه‌گر یک تکرار بیشینه (1RM)' : '1RM Calculator')
            : (isFa ? 'تاریخچه جلسات' : t('Workout history'))
        }
        subtitle={
          activeTab === 'records'
            ? (isFa ? `${toPersianDigits(exerciseRecords.length)} حرکت پایش‌شده · تفکیک اضافه‌بار وزنه و حجم` : `${exerciseRecords.length} tracked exercises`)
            : activeTab === 'calculator'
            ? (isFa ? 'تخمین علمی توان حداکثر، زون‌های بار تمرینی و جدول درصدها' : 'Estimate max strength and training zones')
            : (isFa ? `${toPersianDigits(count)} جلسه تمرینی ثبت‌شده` : tn('{0} workout', '{0} workouts', count))
        }
        icon={activeTab === 'records' ? 'trophy' : activeTab === 'calculator' ? 'calculator' : 'calendar'}
        iconColor={activeTab === 'records' ? 'mint' : 'blue'}
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری کارنامه رکوردها' : 'Share workout records'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی رکوردها و حجم تمرین' : 'Workout progression & 1RM guide'}
      />

      {/* Segmented Top Tabs with clean spacing */}
      <div className="mb-4">
        <Segmented
          className="rec-tabs"
          value={activeTab}
          onChange={switchTab}
          options={[
            { value: 'records', label: isFa ? 'پیشرفت و رکوردها' : t('Progress & PRs'), icon: 'dumbbell' },
            { value: 'sessions', label: isFa ? 'سابقه جلسات' : t('Workouts log'), icon: 'calendar' },
            { value: 'calculator', label: isFa ? 'محاسبه‌گر ۱RM' : '1RM Calculator', icon: 'calculator' },
          ]}
        />
      </div>
    </>
  )
}