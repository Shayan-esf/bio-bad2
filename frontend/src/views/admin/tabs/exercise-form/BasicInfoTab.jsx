import { ALL_EQUIPMENT } from '@domains/exercises/lib/equipment.js'
import { BODYPARTS, CATEGORIES } from '@domains/exercises/lib/exercises.js'
import { BODYPART_LABELS, CATEGORY_LABELS, DIFFICULTY_MAP } from '@data/admin/admin-labels.js'
import { CustomSelect } from '../AdminExerciseFormBits.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

// Tab 1: names, classification, unique id and the difficulty pills.
export default function BasicInfoTab({
  nameFa,
  setNameFa,
  n,
  setN,
  bp,
  setBp,
  eq,
  setEq,
  cat,
  setCat,
  id,
  setId,
  difficulty,
  setDifficulty,
}) {
  return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Row 1: Persian Name (right) & English Name (left) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">نام فارسی حرکت *</label>
                  <input
                    type="text"
                    placeholder="مثال: پرس بالا سینه دمبل موازی"
                    value={nameFa}
                    onChange={e => setNameFa(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label className="adm-field-label">نام انگلیسی حرکت (Canonical Name) *</label>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="e.g. Incline Neutral Dumbbell Press"
                    value={n}
                    onChange={e => setN(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {/* Row 2: Body Part (right) & Equipment (left) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">بخش اصلی بدن (Body Part) *</label>
                  <CustomSelect
                    value={bp}
                    onChange={e => setBp(e.target.value)}
                    options={BODYPARTS.map(part => ({
                      value: part,
                      label: `${BODYPART_LABELS[part] || t(part)} (${part})`,
                    }))}
                  />
                </div>

                <div>
                  <label className="adm-field-label">تجهیزات ورزشی مورد نیاز (Equipment) *</label>
                  <CustomSelect
                    value={eq}
                    onChange={e => setEq(e.target.value)}
                    options={ALL_EQUIPMENT.map(equip => ({
                      value: equip,
                      label: `${t(equip)} (${equip})`,
                    }))}
                  />
                </div>
              </div>

              {/* Row 3: Category (right) & ID (left) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">دسته‌بندی ورزشی (Category)</label>
                  <CustomSelect
                    value={cat}
                    onChange={e => setCat(e.target.value)}
                    options={CATEGORIES.map(c => ({
                      value: c,
                      label: CATEGORY_LABELS[c] || c,
                    }))}
                  />
                </div>

                <div>
                  <label className="adm-field-label">شناسه یکتا (ID)</label>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="e.g. ex_incline_neutral_db_press"
                    value={id}
                    onChange={e => setId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 4 }}>
                    شناسه منحصر به فرد در سیستم و برنامه تمرینی کاربران
                  </div>
                </div>
              </div>

              {/* Difficulty selector (Clean Pills) */}
              <div>
                <label className="adm-field-label">سطح دشواری (Difficulty)</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {Object.entries(DIFFICULTY_MAP).map(([key, val]) => {
                    const isSelected = difficulty === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDifficulty(key)}
                        style={{
                          padding: '8px 20px',
                          borderRadius: 10,
                          fontSize: 12.5,
                          fontWeight: isSelected ? 800 : 600,
                          background: isSelected ? val.bg : 'var(--surface)',
                          color: isSelected ? val.color : 'var(--label-3)',
                          border: `1.5px solid ${isSelected ? val.color : 'var(--sep)'}`,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {val.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
  )
}
