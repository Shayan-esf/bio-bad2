import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function InstructionsTab({
  desc,
  setDesc,
  instructions,
  handleAddStep,
  handleStepChange,
  handleRemoveStep,
  cues,
  setCues,
  mistakes,
  setMistakes,
}) {
  return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="adm-field-label">معرفی و خلاصه حرکت (Overview & Biomechanics)</label>
                <textarea
                  rows={3}
                  placeholder="توضیح کوتاه در مورد مزایای حرکت، تمرکز بیومکانیکی و چرایی اجرای آن..."
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1.5px solid var(--sep)',
                    fontSize: 13,
                    color: 'var(--label)',
                    outline: 'none',
                    lineHeight: 1.6,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <label className="adm-field-label" style={{ margin: 0 }}>
                    مراحل اجرای گام‌به‌گام (How-to Instructions)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddStep}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11.5,
                      padding: '5px 10px',
                      borderRadius: 8,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      color: 'var(--acc)',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Icon name="plus" size={13} />
                    <span>افزودن گام</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {instructions.map((step, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          background: 'var(--surface-2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 12,
                          fontWeight: 700,
                          flexShrink: 0,
                          color: 'var(--acc)',
                        }}
                      >
                        {toPersianDigits(idx + 1)}
                      </div>
                      <input
                        type="text"
                        placeholder={`گام ${idx + 1}: نحوه استقرار، فاز منفی یا دامنه حرکت...`}
                        value={step}
                        onChange={e => handleStepChange(idx, e.target.value)}
                        style={{
                          flex: 1,
                          padding: '9px 12px',
                          borderRadius: 9,
                          background: 'var(--surface)',
                          border: '1.5px solid var(--sep)',
                          fontSize: 12.5,
                          color: 'var(--label)',
                          outline: 'none',
                        }}
                      />
                      {instructions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStep(idx)}
                          style={{
                            padding: 6,
                            color: 'var(--red)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">نکات کلیدی اجرا (Form Cues) - هر خط یک نکته</label>
                  <textarea
                    rows={3}
                    placeholder="مثال:&#10;آرنج‌ها را در زاویه ۴۵ درجه نگه دارید&#10;در انتهای فاز مثبت قفل مفصل نکنید"
                    value={cues}
                    onChange={e => setCues(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 12,
                      color: 'var(--label)',
                      outline: 'none',
                      lineHeight: 1.5,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label className="adm-field-label">اشتباهات رایج (Common Mistakes) - هر خط یک خطا</label>
                  <textarea
                    rows={3}
                    placeholder="مثال:&#10;پرتاب کمر به جلو در انتهای حرکت&#10;بالا انداختن سرشانه در شروع لیفت"
                    value={mistakes}
                    onChange={e => setMistakes(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 12,
                      color: 'var(--label)',
                      outline: 'none',
                      lineHeight: 1.5,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
            </div>
  )
}
