import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CoachSessionQuotaBanner from '@domains/coaching/components/CoachSessionQuotaBanner.jsx'
import { sessionsRemaining } from '@domains/coaching/lib/trainer/coach-overview.js'
import { useUI } from '@store/ui/useUI.js'
import DossierAllSectionsSheet from './DossierAllSectionsSheet.jsx'

const fa = value => toPersianDigits(value)

const SHORTCUTS = [
  { id: 'workout_builder', label: 'برنامه تمرینی', icon: 'dumbbell' },
  { id: 'weekly_checkins', label: 'چک‌این هفتگی', icon: 'clipboard' },
  { id: 'nutrition_rx', label: 'رژیم و مکمل', icon: 'apple' },
]

function lastValue(log, keys) {
  if (!log) return null
  for (const key of keys) {
    const value = log[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return null
}

function SummaryRow({ label, children }) {
  return (
    <div className="dossier-summary__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export default function DossierSummaryPane({
  selectedTrainee,
  bodyweightLogs = [],
  measurementsLogs = [],
  setDossierSubTab,
}) {
  const openSheet = useUI(s => s.openSheet)
  if (!selectedTrainee) return null

  const trainee = selectedTrainee
  const lastWeighIn = bodyweightLogs[0]
  const lastMeasurement = measurementsLogs[0]
  const weight = lastValue(lastWeighIn, ['w', 'weight', 'weightKg'])
  const chest = lastValue(lastMeasurement, ['chest'])
  const waist = lastValue(lastMeasurement, ['waist'])
  const gapDays = Number(trainee.daysSinceLastSession) || 0
  const billing = trainee.billing || {}
  const notes = trainee.notes || {}
  const medical = [notes.injuries, notes.prohibitedExercises].filter(Boolean).join(' — ')

  const openAllSections = () =>
    openSheet(
      close => (
        <DossierAllSectionsSheet
          activeSub="summary"
          onSelect={setDossierSubTab}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  return (
    <div className="dossier-summary">
      {medical && (
        <div className="dossier-alert" role="note">
          <Icon name="warning" size={15} className="mt-0.5 shrink-0 text-[var(--amber)]" />
          <div>
            <span className="dossier-alert__label">هشدار پزشکی</span>
            <div className="dossier-alert__body">{medical}</div>
          </div>
        </div>
      )}

      <CoachSessionQuotaBanner selectedTrainee={trainee} />

      <section className="dossier-group">
        <h3 className="dossier-group__title">بدن</h3>
        <dl className="dossier-summary__list">
          <SummaryRow label="آخرین توزین">
            {weight !== null ? `${fa(weight)} کیلوگرم` : 'ثبتی ندارد'}
            {lastWeighIn?.d && (
              <span className="block text-[10.5px] font-semibold text-[var(--label-3)]">
                {lastWeighIn.d}
              </span>
            )}
          </SummaryRow>

          <SummaryRow label="آخرین اندازه‌ها">
            {chest !== null || waist !== null
              ? `سینه ${chest !== null ? fa(chest) : '—'} · کمر ${waist !== null ? fa(waist) : '—'} سانتی‌متر`
              : 'ثبتی ندارد'}
          </SummaryRow>
        </dl>
      </section>

      <section className="dossier-group">
        <h3 className="dossier-group__title">تمرین</h3>
        <dl className="dossier-summary__list">
          <SummaryRow label="فاصله از آخرین تمرین">{fa(gapDays)} روز</SummaryRow>

          <SummaryRow label="جلسات باقی‌مانده">{fa(sessionsRemaining(trainee))} جلسه</SummaryRow>

          <SummaryRow label="هدف و اسپلیت">
            {trainee.goal || 'هدفی ثبت نشده'}
            {trainee.split && (
              <span className="block text-[10.5px] font-semibold text-[var(--label-3)]">
                {trainee.split}
              </span>
            )}
          </SummaryRow>
        </dl>
      </section>

      <section className="dossier-group">
        <h3 className="dossier-group__title">دوره و مالی</h3>
        <dl className="dossier-summary__list">
          <SummaryRow label="وضعیت دوره">
            {billing.subscriptionStatus === 'active'
              ? `${fa(billing.daysRemaining || 0)} روز تا ${billing.cycleEndDate || '—'}`
              : 'نیازمند تمدید'}
            <button
              type="button"
              onClick={() => setDossierSubTab('billing_hub')}
              className="dossier-link block mt-1"
            >
              شهریه و مالی
            </button>
          </SummaryRow>
        </dl>
      </section>

      <div className="dossier-rail" aria-label="میان‌برهای پرونده">
        {SHORTCUTS.map(shortcut => (
          <button
            key={shortcut.id}
            type="button"
            onClick={() => setDossierSubTab(shortcut.id)}
            className="dossier-chip"
          >
            <Icon name={shortcut.icon} size={14} />
            <span>{shortcut.label}</span>
          </button>
        ))}

        <button type="button" onClick={openAllSections} aria-haspopup="dialog" className="dossier-chip">
          <Icon name="list" size={14} />
          <span>همه بخش‌ها</span>
        </button>
      </div>
    </div>
  )
}
