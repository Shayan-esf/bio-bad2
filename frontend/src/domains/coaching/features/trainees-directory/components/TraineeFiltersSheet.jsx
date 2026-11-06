import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

const GROUPS = [
  {
    key: 'tier',
    label: 'سطح عضویت',
    options: [
      { id: 'all', label: 'همه' },
      { id: 'private', label: 'خصوصی' },
      { id: 'semi_private', label: 'نیمه‌خصوصی' },
    ],
  },
  {
    key: 'churn',
    label: 'ریسک ریزش',
    options: [
      { id: 'all', label: 'همه' },
      { id: 'critical', label: 'بحرانی' },
      { id: 'moderate', label: 'متوسط' },
      { id: 'low', label: 'پایدار' },
    ],
  },
  {
    key: 'status',
    label: 'وضعیت دوره',
    options: [
      { id: 'all', label: 'همه' },
      { id: 'pending_checkin', label: 'ارزیابی معلق' },
      { id: 'needs_renewal', label: 'نیازمند تمدید' },
      { id: 'active', label: 'فعال' },
      { id: 'expired', label: 'منقضی' },
    ],
  },
]

export default function TraineeFiltersSheet({
  tierFilter,
  setTierFilter,
  churnRiskFilter,
  setChurnRiskFilter,
  traineeFilter,
  setTraineeFilter,
  onClear,
  close,
}) {
  const values = {
    tier: [tierFilter, setTierFilter],
    churn: [churnRiskFilter, setChurnRiskFilter],
    status: [traineeFilter, setTraineeFilter],
  }

  return (
    <SheetShell
      title="فیلتر شاگردان"
      subtitle="هر تغییر بلافاصله روی فهرست اعمال می‌شود"
      icon="filter"
      onClose={close}
      footer={
        <>
          <Button variant="plain" onClick={onClear}>
            پاک کردن فیلترها
          </Button>
          <Button variant="primary" onClick={close}>
            نمایش فهرست
          </Button>
        </>
      }
    >
      {GROUPS.map(group => {
        const [value, onChange] = values[group.key]
        return (
          <div key={group.key} className="dossier-sheet-group" style={{ marginTop: 0 }}>
            <p className="dossier-sheet-group-label">{group.label}</p>
            <div className="dossier-sheet-list">
              {group.options.map(option => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange(option.id)}
                  className={`dossier-sheet-row${value === option.id ? ' is-active' : ''}`}
                  aria-pressed={value === option.id}
                >
                  <span className="lrow-t">{option.label}</span>
                  {value === option.id && (
                    <Icon name="check" size={16} className="dossier-sheet-check" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </SheetShell>
  )
}
