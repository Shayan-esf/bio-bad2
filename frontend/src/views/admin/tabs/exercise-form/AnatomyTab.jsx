import { CustomSelect } from '../AdminExerciseFormBits.jsx'
import { MUSCLES, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { t } from '@shared/lib/i18n/i18n.js'

// Tab 2: the target muscle plus the primary/secondary pills that colour the body map.
export default function AnatomyTab({ tg, setTg, primaries, setPrimaries, secondaries, togglePrimary, toggleSecondary }) {
  return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="adm-field-label">عضله هدف اصلی (Primary Target Muscle) *</label>
                <CustomSelect
                  value={tg}
                  onChange={e => {
                    const val = e.target.value
                    setTg(val)
                    if (!primaries.includes(val)) {
                      setPrimaries(prev => [val, ...prev.filter(x => x !== val)])
                    }
                  }}
                  options={MUSCLES.map(m => ({
                    value: m,
                    label: `${t(MUSCLE_NAME[m] || m)} (${MUSCLE_NAME[m] || m})`,
                  }))}
                />
                <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
                  عضله‌ای که بیشترین لود مکانیکی را تحمل می‌کند و در ردیف اول نمایش داده می‌شود.
                </div>
              </div>

              <div>
                <label className="adm-field-label">
                  عضلات اصلی درگیر (Primaries) - با شدت بالا روی نقشه بدن (قرمز)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {MUSCLES.map(m => {
                    const isSelected = primaries.includes(m)
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => togglePrimary(m)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 8,
                          fontSize: 11.5,
                          fontWeight: isSelected ? 800 : 500,
                          background: isSelected ? 'rgba(239, 68, 68, 0.12)' : 'var(--surface-2)',
                          borderColor: isSelected ? 'var(--red)' : 'var(--sep)',
                          border: `1px solid ${isSelected ? 'var(--red)' : 'var(--sep)'}`,
                          color: isSelected ? 'var(--red)' : 'var(--label-2)',
                          cursor: 'pointer',
                        }}
                      >
                        {isSelected && '✓ '}
                        {t(MUSCLE_NAME[m] || m)}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="adm-field-label">
                  عضلات کمکی و ثانویه (Secondaries) - با شدت ملایم روی نقشه بدن (زرد)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {MUSCLES.map(m => {
                    const isSelected = secondaries.includes(m)
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => toggleSecondary(m)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 8,
                          fontSize: 11.5,
                          fontWeight: isSelected ? 800 : 500,
                          background: isSelected ? 'rgba(245, 158, 11, 0.12)' : 'var(--surface-2)',
                          border: `1px solid ${isSelected ? 'var(--yellow)' : 'var(--sep)'}`,
                          color: isSelected ? 'var(--yellow)' : 'var(--label-2)',
                          cursor: 'pointer',
                        }}
                      >
                        {isSelected && '✓ '}
                        {t(MUSCLE_NAME[m] || m)}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
  )
}
