import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'

export default function RoutineProgramExerciseSearch({ exSearch, setExSearch, filteredExercises, handleAddExerciseToDay }) {
  return (
    <>
      {/* Add Exercise Search */}
      <div style={{ position: 'relative' }}>
        <input
          type="text"
          placeholder="جستجوی حرکت از کاتالوگ و افزودن به این روز..."
          value={exSearch}
          onChange={e => setExSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: 8,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            fontSize: 12.5,
            color: 'var(--label)',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        {filteredExercises.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 10,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            borderRadius: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            marginTop: 4,
            maxHeight: 180,
            overflowY: 'auto',
          }}>
            {filteredExercises.map(ex => (
              <div
                key={ex.id}
                onClick={() => handleAddExerciseToDay(ex)}
                style={{
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  borderBottom: '1px solid var(--sep)',
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                  {exerciseNameFor(ex, false)}
                </span>
                <span style={{ fontSize: 11, color: 'var(--label-3)', direction: 'ltr' }}>
                  {ex.n}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}