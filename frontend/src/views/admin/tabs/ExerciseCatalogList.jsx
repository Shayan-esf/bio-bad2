import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isCustomEx } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n-core.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { BODYPART_LABELS, CATEGORY_LABELS, DIFFICULTY_MAP } from '@data/admin/admin-labels.js'
import { PAGE_CHUNK } from './exercises/useAdminExercises.js'

export default function ExerciseCatalogList({
  filteredList,
  visibleList,
  adminIds,
  handleOpenCreate,
  handleOpenEdit,
  handleDelete,
  handleCopyCoachExercise,
  visibleCount,
  setVisibleCount,
}) {
  return filteredList.length === 0 ? (
        <div
          style={{
            padding: 50,
            textAlign: 'center',
            borderRadius: 16,
            background: 'var(--surface)',
            border: '1px solid var(--sep)',
          }}
        >
          <div style={{ color: 'var(--label-3)', marginBottom: 14 }}>حرکتی مطابق با فیلترهای جستجو یافت نشد.</div>
          <button
            type="button"
            onClick={handleOpenCreate}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              borderRadius: 10,
              background: 'var(--acc)',
              color: 'var(--on-acc, #fff)',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            افزودن اولین حرکت جدید
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 14 }}>
            {visibleList.map(ex => {
              const isCoachEx = ex.source === 'coach'
              const isAdminEx = !isCoachEx && (adminIds.has(ex.id) || isCustomEx(ex))
              const faName = ex.nameFa || ex.fa || exerciseNameFor(ex, false)
              const diffInfo = DIFFICULTY_MAP[ex.difficulty] || DIFFICULTY_MAP.intermediate

              return (
                <div
                  key={`${isCoachEx ? 'coach_' : ''}${ex.id}`}
                  style={{
                    padding: 16,
                    borderRadius: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    border: '1px solid',
                    borderColor: isCoachEx ? '#f59e0b' : isAdminEx ? '#10b981' : 'var(--sep)',
                    background: 'var(--surface)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                  }}
                >
                  {/* Top Row: Thumbnail + Names */}
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 12,
                        background: 'var(--surface-2)',
                        border: '1px solid var(--sep)',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {ex.img ? (
                        <img
                          src={ex.img.startsWith('http') || ex.img.startsWith('/') ? ex.img : `exercise-media/still/${ex.img}`}
                          alt={ex.n}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={e => {
                            e.target.style.display = 'none'
                          }}
                        />
                      ) : (
                        <Icon name="barbell" size={24} style={{ color: 'var(--label-3)' }} />
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--label)', wordBreak: 'break-word' }}>
                          {faName}
                        </div>
                        {isAdminEx && (
                          <span
                            style={{
                              fontSize: 10,
                              padding: '2px 6px',
                              borderRadius: 6,
                              background: 'rgba(16, 185, 129, 0.12)',
                              color: '#10b981',
                              fontWeight: 800,
                            }}
                          >
                            اختصاصی ادمین
                          </span>
                        )}
                        {isCoachEx && (
                          <span
                            style={{
                              fontSize: 10,
                              padding: '2px 6px',
                              borderRadius: 6,
                              background: 'rgba(245, 158, 11, 0.14)',
                              color: '#b45309',
                              fontWeight: 800,
                            }}
                          >
                            اختصاصی مربی
                          </span>
                        )}
                      </div>

                      <div
                        dir="ltr"
                        style={{
                          fontSize: 12,
                          color: 'var(--label-3)',
                          textAlign: 'right',
                          marginTop: 3,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {ex.n}
                      </div>

                      <div style={{ fontSize: 11, color: 'var(--label-2)', marginTop: 4, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span>{BODYPART_LABELS[ex.bp] || t(ex.bp)}</span>
                        <span>•</span>
                        <span>{t(ex.eq)}</span>
                        {ex.tg && (
                          <>
                            <span>•</span>
                            <span style={{ color: 'var(--acc)' }}>هدف: {t(MUSCLE_NAME[ex.tg] || ex.tg)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tags Row */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    {isCoachEx && ex.coachName && (
                      <span
                        style={{
                          fontSize: 11,
                          padding: '3px 8px',
                          borderRadius: 6,
                          background: 'rgba(245, 158, 11, 0.1)',
                          color: '#b45309',
                          border: '1px solid rgba(245, 158, 11, 0.3)',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Icon name="person" size={11} />
                        {ex.coachName}
                      </span>
                    )}

                    <span
                      style={{
                        fontSize: 11,
                        padding: '3px 8px',
                        borderRadius: 6,
                        background: diffInfo.bg,
                        color: diffInfo.color,
                        border: `1px solid ${diffInfo.border}`,
                        fontWeight: 700,
                      }}
                    >
                      {diffInfo.label}
                    </span>

                    {ex.cat && (
                      <span
                        style={{
                          fontSize: 11,
                          padding: '3px 8px',
                          borderRadius: 6,
                          background: 'var(--surface-2)',
                          color: 'var(--label-2)',
                          border: '1px solid var(--sep)',
                        }}
                      >
                        {CATEGORY_LABELS[ex.cat] || ex.cat}
                      </span>
                    )}

                    {ex.instructions?.length > 0 && (
                      <span style={{ fontSize: 10.5, color: 'var(--label-3)', marginRight: 'auto' }}>
                        {toPersianDigits(ex.instructions.length)} گام اجرا
                      </span>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginTop: 4,
                      paddingTop: 10,
                      borderTop: '1px solid var(--sep)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => exerciseDetailSheet(ex)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 5,
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'var(--surface-2)',
                        border: '1px solid var(--sep)',
                        color: 'var(--label)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Icon name="eye" size={14} />
                      <span>پیش‌نمایش جزئیات</span>
                    </button>

                    {isCoachEx ? (
                      <button
                        type="button"
                        onClick={() => handleCopyCoachExercise?.(ex)}
                        title="افزودن یک کپی از این حرکت به کاتالوگ مرکزی"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 5,
                          flex: 1,
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'var(--surface-2)',
                          border: '1px solid rgba(245, 158, 11, 0.45)',
                          color: '#b45309',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Icon name="plus" size={14} />
                        <span>کپی به کتابخانه</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(ex)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 5,
                          flex: 1,
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'var(--surface-2)',
                          border: '1px solid var(--sep)',
                          color: 'var(--label)',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Icon name="pencil" size={14} />
                        <span>{isAdminEx ? 'ویرایش' : 'شبیه‌سازی'}</span>
                      </button>
                    )}

                    {isAdminEx && (
                      <button
                        type="button"
                        onClick={() => handleDelete(ex)}
                        title="حذف حرکت از سرور"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.25)',
                          color: 'var(--red)',
                          cursor: 'pointer',
                        }}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Load More Button */}
          {visibleCount < filteredList.length && (
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <button
                type="button"
                onClick={() => setVisibleCount(c => c + PAGE_CHUNK)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 28px',
                  borderRadius: 12,
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                  color: 'var(--label)',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                }}
              >
                <span>نمایش حرکات بیشتر</span>
                <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                  ({toPersianDigits(filteredList.length - visibleCount)} حرکت باقی‌مانده)
                </span>
              </button>
            </div>
          )}
        </>
  )
}
