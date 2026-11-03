import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function PlanComparisonFooter({
  planB,
  trainee,
  onClose,
  onApplyPlanToTrainee,
}) {
  return (
    <div
      style={{
        padding: '12px 20px',
        borderTop: '1px solid var(--sep)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--surface-2)',
      }}
    >
      <button
        type="button"
        className="btn"
        onClick={onClose}
        style={{ fontSize: 12, padding: '7px 16px' }}
      >
        بستن پنجره مقایسه
      </button>

      {planB && onApplyPlanToTrainee && (
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (confirm(`آیا از اعمال و جایگزینی این نسخه به عنوان برنامه فعال «${trainee?.name}» اطمینان دارید؟`)) {
              onApplyPlanToTrainee(trainee.id, planB)
              onClose()
            }
          }}
          style={{ fontSize: 12, padding: '7px 16px', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Icon name="check" size={14} />
          <span>اعمال این نسخه به عنوان برنامه فعال شاگرد</span>
        </button>
      )}
    </div>
  )
}