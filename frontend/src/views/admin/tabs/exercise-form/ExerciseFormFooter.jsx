// Cancel / next-step / submit row pinned under the scrollable body of the exercise form.
export default function ExerciseFormFooter({ activeTab, saving, existing, onClose, onNext }) {
  return (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid var(--sep)',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '9px 20px',
                borderRadius: 10,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                color: 'var(--label-2)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              انصراف
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {activeTab !== 'media' && (
                <button
                  type="button"
                  onClick={onNext}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '9px 18px',
                    borderRadius: 10,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    color: 'var(--label)',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span>گام بعدی</span>
                  <span>←</span>
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '9px 24px',
                  borderRadius: 10,
                  background: 'var(--acc)',
                  border: 'none',
                  color: 'var(--on-acc, #fff)',
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  opacity: saving ? 0.7 : 1,
                  whiteSpace: 'nowrap',
                  boxShadow: '0 2px 10px color-mix(in srgb, var(--acc) 35%, transparent)',
                }}
              >
                {saving ? 'در حال ذخیره...' : existing ? 'ذخیره تغییرات حرکت' : 'افزودن قطعی به کاتالوگ'}
              </button>
            </div>
          </div>
  )
}
