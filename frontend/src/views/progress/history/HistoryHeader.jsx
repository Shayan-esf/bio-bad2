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
            ? (isFa ? 'پیشرفت تمرینی' : t('Exercise progress'))
            : activeTab === 'calculator'
            ? (isFa ? 'محاسبه‌گر ۱RM' : '1RM Calculator')
            : (isFa ? 'تاریخچهٔ جلسات' : t('Workout history'))
        }
        subtitle={
          activeTab === 'records'
            ? (isFa ? `${toPersianDigits(exerciseRecords.length)} حرکت پایش‌شده` : `${exerciseRecords.length} tracked exercises`)
            : activeTab === 'calculator'
            ? (isFa ? 'تخمین وزنهٔ بیشینه برای یک تکرار' : 'Estimate your one-rep max')
            : (isFa ? `${toPersianDigits(count)} جلسه ثبت‌شده` : tn('{0} workout', '{0} workouts', count))
        }
        icon={activeTab === 'records' ? 'trophy' : activeTab === 'calculator' ? 'calculator' : 'calendar'}
        iconColor={activeTab === 'records' ? 'amber' : 'blue'}
        heroImage={activeTab === 'records' ? 'hero-challenges.webp' : 'hero-history.webp'}
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری کارنامه رکوردها' : 'Share workout records'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی رکوردها و حجم تمرین' : 'Workout progression & 1RM guide'}
      />

      <nav aria-label={isFa ? 'بخش‌های تاریخچهٔ تمرین' : 'Workout history sections'}>
        <Segmented
          className="rec-tabs"
          value={activeTab}
          onChange={switchTab}
          options={[
            { value: 'sessions', label: isFa ? 'جلسات' : t('Workouts log'), icon: 'calendar' },
            { value: 'records', label: isFa ? 'رکوردها' : t('PRs'), icon: 'trophy' },
            { value: 'calculator', label: isFa ? '۱RM' : '1RM', icon: 'calculator', 'aria-label': isFa ? 'محاسبه‌گر ۱RM' : '1RM Calculator' },
          ]}
        />
      </nav>
    </>
  )
}
