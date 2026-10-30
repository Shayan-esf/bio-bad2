import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatTime24, SLEEP_THRESHOLD_MG } from '@domains/nutrition/lib/caffeine/caffeine.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export function CaffeineImpactTab({ daySummary, isFa, onSaveEntry }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Bedtime Sleep Architecture Card */}
      <div className="card" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <CardIcon name="moon" tone="purple" size="md" />
          <div>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'آستانهٔ بالینی خواب (۵۰ میلی‌گرم)' : 'Clinical Sleep Threshold (50mg)'}
            </h4>
            <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
              {isFa ? 'استاندارد CDC و فیزیولوژی خواب عمیق' : 'CDC deep sleep clearance rule'}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '12px 14px',
            borderRadius: 14,
            background: daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG ? 'rgba(16, 185, 129, 0.08)' : 'rgba(217, 119, 6, 0.08)',
            border: `1px solid ${daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG ? '#059669' : '#d97706'}33`,
            marginBottom: 12,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 800, color: daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG ? '#059669' : '#d97706' }}>
            {daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG
              ? (isFa ? '✓ وضعیت خواب امشب ایمن است' : 'Deep Sleep Safe Tonight')
              : (isFa ? '⚠️ خطر تأخیر در شروع خواب عمیق' : 'Risk of Delayed Sleep Onset')}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--label)', marginTop: 4, lineHeight: 1.6 }}>
            {isFa
              ? `غلظت کافئین در خون هنگام خواب حدود ${toPersianDigits(daySummary.remainingAtBed)} میلی‌گرم تخمین زده می‌شود. مقادیر بالای ۵۰ میلی‌گرم، زمان ورود به مرحله خواب با امواج آهسته (Slow-Wave Sleep) را به تأخیر می‌اندازد.`
              : `Blood caffeine concentration at bedtime is estimated at ~${daySummary.remainingAtBed}mg. Levels above 50mg delay Slow-Wave Deep Sleep.`}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--sep)' }}>
            <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'ساعت خواب هدف' : 'Bedtime'}</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
              {formatTime24(daySummary.bedtime, isFa)}
            </div>
          </div>
          <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--sep)' }}>
            <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'ورود به محدودهٔ خطر' : 'Late Log Count'}</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: daySummary.hasLateCaffeine ? '#d97706' : '#059669', marginTop: 2 }}>
              {toPersianDigits(daySummary.lateEntriesCount)} {isFa ? 'ثبت دیرهنگام' : 'late doses'}
            </div>
          </div>
        </div>
      </div>

      {/* Pre-Workout Ergogenic Optimizer Card */}
      <div className="card" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <CardIcon name="dumbbell" tone="amber" size="md" />
          <div>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'پمپ و مکمل‌های قبل تمرین (Ergogenic)' : 'Athletic Pre-Workout Booster'}
            </h4>
            <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
              {isFa ? 'زمان‌بندی اوج اثر کافئین برای حداکثر توان عضلانی' : 'Peak plasma concentration timing'}
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--label)', marginBottom: 12 }}>
          {isFa
            ? 'کافئین بین ۴۵ تا ۶۰ دقیقه پس از مصرف به اوج غلظت پلاسمایی (Peak Plasma Concentration) می‌رسد. برای جلسات سنگین با وزنه، مصرف ۱۵۰ تا ۲۰۰ میلی‌گرم کافئین حدود ۴۵ دقیقه پیش از شروع جلسه، بیشترین بازدهی عصبی-عضلانی را دارد.'
            : 'Caffeine reaches peak concentration 45-60 minutes post ingestion. Taking 150-200mg 45 min before resistance training maximizes neuromuscular drive.'}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={() => {
              onSaveEntry({
                drinkId: 'pre_workout',
                name: 'پمپ قبل تمرین (Pre-Workout)',
                kind: 'pre_workout',
                serving: 'یک اسکوپ',
                mgPerServing: 200,
                servings: 1,
                mg: 200,
                at: new Date().toISOString(),
                note: 'قبل از شروع تمرین',
              })
            }}
            style={{
              flex: 1,
              padding: '10px 14px',
              background: 'rgba(217, 119, 6, 0.1)',
              border: '1.5px solid rgba(217, 119, 6, 0.35)',
              color: '#d97706',
              borderRadius: 12,
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Icon name="plus" style={{ fontSize: 15 }} />
            <span>{isFa ? 'ثبت پمپ تمرین (+۲۰۰ mg)' : 'Log Pre-Workout (+200mg)'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
