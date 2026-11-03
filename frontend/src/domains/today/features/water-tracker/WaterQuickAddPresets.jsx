import Icon from '@shared/ui/Icon.jsx'

export default function WaterQuickAddPresets({ isFa, handleQuickAdd }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
      <button
        type="button"
        onClick={e => handleQuickAdd(e, 250, 'glass', isFa ? 'یک لیوان آب' : 'Glass of water')}
        style={{
          padding: '7px 4px',
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          borderRadius: 10,
          fontSize: 11,
          fontWeight: 700,
          color: 'var(--label)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          transition: 'background 0.15s ease',
        }}
      >
        <Icon name="cup" style={{ fontSize: 13, color: '#0284C7' }} />
        <span>{isFa ? 'لیوان' : 'Glass'}</span>
        <span style={{ fontSize: 9.5, opacity: 0.75 }}>+۲۵۰</span>
      </button>

      <button
        type="button"
        onClick={e => handleQuickAdd(e, 500, 'bottle', isFa ? 'بطری آب' : 'Bottle of water')}
        style={{
          padding: '7px 4px',
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          borderRadius: 10,
          fontSize: 11,
          fontWeight: 700,
          color: 'var(--label)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          transition: 'background 0.15s ease',
        }}
      >
        <Icon name="drop" style={{ fontSize: 13, color: '#0284C7' }} />
        <span>{isFa ? 'بطری' : 'Bottle'}</span>
        <span style={{ fontSize: 9.5, opacity: 0.75 }}>+۵۰۰</span>
      </button>

      <button
        type="button"
        onClick={e => handleQuickAdd(e, 750, 'shaker', isFa ? 'شیکر آب' : 'Shaker of water')}
        style={{
          padding: '7px 4px',
          background: 'rgba(2, 132, 199, 0.08)',
          border: '1px solid rgba(2, 132, 199, 0.25)',
          borderRadius: 10,
          fontSize: 11,
          fontWeight: 700,
          color: '#0284C7',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          transition: 'background 0.15s ease',
        }}
      >
        <Icon name="dumbbell" style={{ fontSize: 13 }} />
        <span>{isFa ? 'شیکر' : 'Shaker'}</span>
        <span style={{ fontSize: 9.5, opacity: 0.85 }}>+۷۵۰</span>
      </button>
    </div>
  )
}