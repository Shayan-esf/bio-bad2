import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { BODYPARTS, CATEGORIES } from '@domains/exercises/lib/exercises.js'
import { ALL_EQUIPMENT } from '@domains/exercises/lib/equipment.js'
import { BODYPART_LABELS, CATEGORY_LABELS } from '@data/admin/admin-labels.js'
import { CustomSelect } from '../AdminExerciseFormBits.jsx'

export function AdminExercisesFilters({ search, setSearch, sourceFilter, setSourceFilter, coachFilter, setCoachFilter, bodyPartFilter, setBodyPartFilter, equipmentFilter, setEquipmentFilter, categoryFilter, setCategoryFilter, combinedList, adminExercises, coachExercises, coachCatalog, visibleList, filteredList }) {
  return <>
      {/* 2. Filters & Search Bar */}
      <div
        style={{
          padding: '18px 20px',
          marginBottom: 20,
          borderRadius: 16,
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Search Row */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 0 }}>
              <input
                type="text"
                placeholder="جستجو بر اساس نام فارسی، نام انگلیسی (Squat, Press)، عضله هدف یا تجهیزات..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 40px 11px 14px',
                  borderRadius: 12,
                  fontSize: 13,
                  background: 'var(--surface-2)',
                  border: '1.5px solid var(--sep)',
                  outline: 'none',
                  color: 'var(--label)',
                  boxSizing: 'border-box',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--label-3)',
                }}
              >
                <Icon name="magnifier" size={17} />
              </div>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--label-3)',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  <Icon name="x" size={15} />
                </button>
              )}
            </div>

            {/* Source Segmented Switcher */}
            <div
              style={{
                display: 'inline-flex',
                background: 'var(--surface-2)',
                padding: 4,
                borderRadius: 12,
                border: '1px solid var(--sep)',
                gap: 4,
              }}
            >
              {[
                { id: 'all', label: `همه (${toPersianDigits(combinedList.length)})` },
                { id: 'custom', label: `اختصاصی ادمین (${toPersianDigits(adminExercises.length)})` },
                ...(coachExercises.length ? [{ id: 'coach', label: `اختصاصی مربی‌ها (${toPersianDigits(coachExercises.length)})` }] : []),
                { id: 'builtin', label: 'پیش‌فرض' },
              ].map(s => {
                const on = sourceFilter === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSourceFilter(s.id)}
                    style={{
                      padding: '7px 14px',
                      fontSize: 12,
                      fontWeight: on ? 800 : 600,
                      borderRadius: 9,
                      border: 'none',
                      background: on ? 'var(--surface)' : 'transparent',
                      color: on ? 'var(--acc)' : 'var(--label-3)',
                      boxShadow: on ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Filter Dropdowns Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ minWidth: 160 }}>
              <CustomSelect
                value={bodyPartFilter}
                onChange={e => setBodyPartFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'همه بخش‌های بدن' },
                  ...BODYPARTS.map(bp => ({ value: bp, label: BODYPART_LABELS[bp] || t(bp) }))
                ]}
              />
            </div>

            <div style={{ minWidth: 160 }}>
              <CustomSelect
                value={equipmentFilter}
                onChange={e => setEquipmentFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'همه تجهیزات' },
                  ...ALL_EQUIPMENT.slice(0, 30).map(eq => ({ value: eq, label: t(eq) }))
                ]}
              />
            </div>

            <div style={{ minWidth: 160 }}>
              <CustomSelect
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'همه دسته‌بندی‌ها' },
                  ...CATEGORIES.map(cat => ({ value: cat, label: CATEGORY_LABELS[cat] || cat }))
                ]}
              />
            </div>

            {coachCatalog.length > 0 && (
              <div style={{ minWidth: 170 }}>
                <CustomSelect
                  value={coachFilter}
                  onChange={e => setCoachFilter(e.target.value)}
                  options={[
                    { value: 'all', label: `همه مربی‌ها (${toPersianDigits(coachCatalog.length)})` },
                    ...coachCatalog.map(c => ({ value: c.uid, label: `${c.name} (${toPersianDigits(c.count)})` })),
                  ]}
                />
              </div>
            )}

            {(bodyPartFilter !== 'all' || equipmentFilter !== 'all' || categoryFilter !== 'all' || coachFilter !== 'all' || search) && (
              <button
                type="button"
                onClick={() => {
                  setBodyPartFilter('all')
                  setEquipmentFilter('all')
                  setCategoryFilter('all')
                  setCoachFilter('all')
                  setSearch('')
                }}
                style={{
                  padding: '7px 12px',
                  fontSize: 11.5,
                  borderRadius: 8,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  color: 'var(--label-2)',
                  cursor: 'pointer',
                }}
              >
                پاکسازی فیلترها
              </button>
            )}

            <div style={{ marginRight: 'auto', fontSize: 12, color: 'var(--label-3)' }}>
              نمایش {toPersianDigits(visibleList.length)} از {toPersianDigits(filteredList.length)} حرکت
            </div>
          </div>
        </div>
      </div>
  </>
}