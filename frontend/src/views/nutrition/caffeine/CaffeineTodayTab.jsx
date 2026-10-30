import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatTime24 } from '@domains/nutrition/lib/caffeine/caffeine.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import CaffeineTraceChart from '@domains/today/features/caffeine/CaffeineTraceChart.jsx'
import CaffeineWindowCard from '@domains/today/features/caffeine/CaffeineWindowCard.jsx'
import CaffeineBlogCard from './CaffeineBlogCard.jsx'

export function CaffeineTodayTab({ dayLog, settings, dayDate, isFa, onSaveEntry, onToggleConfirmDay, onEditEntry, onDeleteEntry }) {
  return (
    <>
      {/* Interactive Elimination Curve */}
      <CaffeineTraceChart
        entries={dayLog.entries}
        settings={settings}
        dayDate={dayDate}
        now={new Date()}
      />

      {/* Decision Window: Can you still drink? */}
      <CaffeineWindowCard
        entries={dayLog.entries}
        settings={settings}
        dayDate={dayDate}
        now={new Date()}
        onLogDrink={drink => {
          onSaveEntry({
            drinkId: drink.id,
            name: drink.name,
            kind: drink.kind,
            serving: drink.serving,
            mgPerServing: drink.mg,
            servings: 1,
            mg: drink.mg,
            at: new Date().toISOString(),
          })
        }}
      />

      {/* Timeline of Logged Drinks */}
      <div
        className="card"
        style={{
          padding: '16px',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CardIcon name="bookmark" tone="coffee" size="sm" />
            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'ثبت‌های این روز' : 'Today Intake Logs'}
            </h4>
          </div>
          <button
            type="button"
            onClick={onToggleConfirmDay}
            style={{
              background: 'transparent',
              border: 'none',
              color: dayLog.confirmed ? '#059669' : 'var(--label-2)',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Icon name={dayLog.confirmed ? 'check' : 'plus'} style={{ fontSize: 12 }} />
            <span>
              {dayLog.confirmed
                ? (isFa ? 'تأیید شده' : 'Confirmed')
                : (isFa ? 'تأیید روز' : 'Confirm Day')}
            </span>
          </button>
        </div>

        {dayLog.entries.length === 0 ? (
          <div
            style={{
              padding: '24px 12px',
              textAlign: 'center',
              color: 'var(--label-2)',
              fontSize: 12,
            }}
          >
            <Icon name="coffee" style={{ fontSize: 28, color: '#A77450', opacity: 0.5, marginBottom: 8 }} />
            <div>
              {dayLog.confirmed
                ? (isFa ? 'روز بدون کافئین تأیید شده است' : 'Confirmed zero caffeine day')
                : (isFa ? 'هنوز فنجانی ثبت نشده است' : 'No drinks logged yet')}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {dayLog.entries.map(entry => {
              const entryTime = new Date(entry.at)
              return (
                <div
                  key={entry.id}
                  style={{
                    padding: '10px 12px',
                    background: 'var(--surface-2)',
                    borderRadius: 12,
                    border: '1px solid var(--sep)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: 'rgba(167, 116, 80, 0.12)',
                        color: '#A77450',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon
                        name={entry.kind === 'pre_workout' ? 'dumbbell' : entry.kind === 'tea' ? 'cup' : 'coffee'}
                        style={{ fontSize: 16 }}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                        {entry.name}
                      </div>
                      <div className="muted small" style={{ fontSize: 10.5, marginTop: 2 }}>
                        {formatTime24(entryTime, isFa)} · {toPersianDigits(entry.servings || 1)} وعده
                        {entry.note ? ` · ${entry.note}` : ''}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: '#A77450' }}>
                      {toPersianDigits(entry.mg)} mg
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditEntry(entry)}
                      className="iconbtn"
                      style={{ width: 28, height: 28 }}
                    >
                      <Icon name="slider" style={{ fontSize: 12 }} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      className="iconbtn"
                      style={{ width: 28, height: 28, color: 'var(--red)' }}
                    >
                      <Icon name="trash" style={{ fontSize: 12 }} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Educational & Blog Carousel */}
      <CaffeineBlogCard />
    </>
  )
}
