import { t } from '@shared/lib/i18n/i18n.js'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function GymMembershipEmptyCard({ isFa, nav }) {
  return (
    <section className="mb-4">
      <div
        className="card purple"
        onClick={() => nav('/membership')}
        style={{
          padding: '16px 16px',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CardIcon name="gymMembership" tone="purple" size="md" />
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--label)' }}>
                {t("Gym Membership & Pass")}
              </h3>
              <div className="muted small" style={{ fontSize: 12, marginTop: 2 }}>
                {t("No active pass · Self-declare or coach activation")}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{
              fontSize: 12,
              fontWeight: 700,
              padding: '6px 12px',
              borderRadius: 'var(--r-sm)',
              background: 'var(--purple)',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
            }}
            onClick={e => {
              e.stopPropagation()
              nav('/membership')
            }}
          >
            {t("Add Pass")}
          </button>
        </div>
      </div>
    </section>
  )
}