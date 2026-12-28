import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateBMI } from '@shared/lib/profile/profile-metrics.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import QuickFollowUpModal from '@domains/coaching/features/trainees-directory/components/QuickFollowUpModal.jsx'

const NOT_LOGGED = 'ثبت نشده'
const dash = value => (value == null ? '–' : toPersianDigits(value))
const positiveOrNull = value => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}
const bmiOf = trainee => {
  const recorded = positiveOrNull(trainee?.biometrics?.bmi)
  if (recorded != null) return recorded
  const w = positiveOrNull(trainee?.biometrics?.weightKg)
  const h = positiveOrNull(trainee?.biometrics?.heightCm || trainee?.heightCm)
  return w && h ? positiveOrNull(calculateBMI(h, w).bmi) : null
}

export default function AdminTraineeDossierModal({
  trainee,
  coaches = [],
  onClose,
  onOpenPlanEditor,
  onOpenComparison,
  onExtendPlan,
  onPunchSession,
  onReassignCoach,
}) {
  const openSheet = useUI(s => s.openSheet)
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'history' | 'biometrics'
  const [selectedCoachId, setSelectedCoachId] = useState(trainee?.coachId || '')

  // The follow-up form paints its own full-screen layer; inside a sheet that layer would be
  // trapped by the dialog box, so it opens as its own (unframed) sheet instead.
  const openFollowUp = ctx =>
    openSheet(
      close => (
        <QuickFollowUpModal trainee={trainee} context={ctx} isOpen onClose={close} />
      ),
      { kind: 'viewer' }
    )

  const currentCoach = coaches.find(c => c.id === (trainee?.coachId || selectedCoachId))

  const handleSaveCoachReassign = () => {
    const coachObj = coaches.find(c => c.id === selectedCoachId)
    if (coachObj && onReassignCoach) {
      onReassignCoach(trainee.id, coachObj.id, coachObj.name)
    }
  }

  const quota = trainee?.sessionQuota || {
    totalPackageSessions: 12,
    completedSessions: 0,
    remainingSessions: 12,
    attendedInGymCount: 0,
  }

  return (
    <div
      className="adm-modal"
      style={{
        width: 'min(96vw, 920px)',
        maxHeight: 'min(92vh, calc(100dvh - 24px))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        direction: 'rtl',
      }}
    >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--sep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--surface-2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {(() => {
              const photo = trainee?.photoUrl || trainee?.avatarUrl || trainee?.photo || (typeof trainee?.avatar === 'string' && (trainee.avatar.startsWith('data:') || trainee.avatar.includes('/') || trainee.avatar.startsWith('http')) ? trainee.avatar : null)
              const avatarId = trainee?.avatarId || (!photo && typeof trainee?.avatar === 'string' && !trainee.avatar.includes('/') ? trainee.avatar : null)
              return (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, var(--acc), #0284c7)',
                    color: 'var(--on-acc)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: 16,
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  {photo ? (
                    <img src={photo} alt={trainee?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : avatarId ? (
                    <CharacterAvatar id={avatarId} size={44} ring={false} />
                  ) : (
                    trainee?.initials || (trainee?.name || 'شا').slice(0, 2)
                  )}
                </div>
              )
            })()}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
                  {trainee?.name}
                </h3>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 6,
                    background: trainee?.membershipTier === 'private' ? '#8b5cf620' : '#0284c720',
                    color: trainee?.membershipTier === 'private' ? '#8b5cf6' : '#0284c7',
                  }}
                >
                  {trainee?.membershipTier === 'private' ? 'شاگرد خصوصی VIP' : 'شاگرد نیمه‌خصوصی'}
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 6,
                    background: trainee?.planStatus === 'active' ? '#10b98120' : '#f59e0b20',
                    color: trainee?.planStatus === 'active' ? '#10b981' : '#f59e0b',
                  }}
                >
                  {trainee?.planStatus === 'active' ? 'برنامه فعال' : 'نیازمند تمدید'}
                </span>
              </div>
              <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--label-2)' }}>
                {trainee?.goal} • {trainee?.phone || 'شماره ثبت نشده'} • مربی مسئول:{' '}
                <strong>{trainee?.coachName || currentCoach?.name || 'فاقد مربی اختصاصی'}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: '1px solid var(--sep)',
              background: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--label-2)',
            }}
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Quick Action Ribbon */}
        <div
          style={{
            padding: '10px 20px',
            borderBottom: '1px solid var(--sep)',
            background: 'var(--surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                onClose()
                onOpenPlanEditor(trainee)
              }}
              style={{ fontSize: 11, padding: '5px 12px', display: 'flex', alignItems: 'center', gap: 5 }}
            >
              <Icon name="edit" size={13} />
              <span>ویرایش / به‌روزرسانی برنامه</span>
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => {
                onClose()
                onOpenComparison(trainee)
              }}
              style={{ fontSize: 11, padding: '5px 12px', display: 'flex', alignItems: 'center', gap: 5 }}
            >
              <Icon name="chart" size={13} />
              <span>مقایسه هوشمند نسخه‌ها</span>
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => openFollowUp(trainee?.churnRiskLevel === 'critical' ? 'at_risk' : 'routine_checkin')}
              style={{ fontSize: 11, padding: '5px 12px', display: 'flex', alignItems: 'center', gap: 5 }}
            >
              <Icon name="chat" size={13} />
              <span>پیگیری سریع (SMS / واتساپ)</span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn"
              onClick={() => onExtendPlan(trainee.id)}
              style={{ fontSize: 11, padding: '5px 12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.25)' }}
            >
              + تمدید دوره (۴ هفته / ۱۲ جلسه)
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onPunchSession(trainee.id)}
              style={{ fontSize: 11, padding: '5px 12px' }}
            >
              ثبت ۱ جلسه حضور (-۱ سهمیه)
            </button>
          </div>
        </div>

        {/* Tab Headers */}
        <div style={{ display: 'flex', gap: 10, padding: '8px 20px', background: 'var(--surface-2)' }}>
          {[
            { id: 'overview', label: 'نمای کلی برنامه و وضعیت دوره' },
            { id: 'history', label: `تاریخچه و نسخه‌ها (${toPersianDigits(trainee?.planHistory?.length || 0)})` },
            { id: 'biometrics', label: 'آنالیز بدنی و بیومتریک' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '5px 14px',
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: activeTab === tab.id ? 'var(--acc)' : 'transparent',
                color: activeTab === tab.id ? 'var(--on-acc, #fff)' : 'var(--label-2)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Top Stats Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 4 }}>مانده تا انقضای دوره</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: (trainee?.planExpiryDays || 0) <= 5 ? '#ef4444' : 'var(--label)' }}>
                    {toPersianDigits(trainee?.planExpiryDays || 0)} روز
                  </div>
                </div>

                <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 4 }}>سهمیه جلسات پکیج</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#0284c7' }}>
                    {toPersianDigits(quota.completedSessions)} از {toPersianDigits(quota.totalPackageSessions)}
                  </div>
                </div>

                <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 4 }}>نرخ پایبندی به برنامه</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: trainee?.complianceRate == null ? 'var(--label-3)' : '#10b981' }}>
                    {dash(positiveOrNull(trainee?.complianceRate))}٪
                  </div>
                </div>

                <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 4 }}>ریسک ریزش (Churn Risk)</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: trainee?.churnRiskLevel == null ? 'var(--label-3)' : trainee?.churnRiskLevel === 'critical' ? '#ef4444' : '#10b981' }}>
                    {trainee?.churnRiskLevel === 'critical' ? 'بسیار بالا' : trainee?.churnRiskLevel === 'moderate' ? 'متوسط' : trainee?.churnRiskLevel === 'low' ? 'پایین و پایدار' : NOT_LOGGED}
                  </div>
                </div>
              </div>

              {/* Coach Reassignment */}
              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)', marginBottom: 8 }}>
                  انتساب مربی مسئول شاگرد
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <select
                    value={selectedCoachId}
                    onChange={e => setSelectedCoachId(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '7px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface)',
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--label)',
                    }}
                  >
                    <option value="">بدون مربی اختصاصی (شاگرد عمومی سیستم)</option>
                    {coaches.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.specialty})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn primary"
                    onClick={handleSaveCoachReassign}
                    style={{ fontSize: 12, padding: '7px 14px' }}
                  >
                    ثبت تغییر مربی
                  </button>
                </div>
              </div>

              {/* Current Active Plan Overview */}
              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                    برنامه تمرینی فعال: {trainee?.currentPlanName || 'برنامه اختصاصی'}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--label-2)' }}>
                    اسپلیت: {trainee?.split} ({toPersianDigits(trainee?.daysPerWeek || (trainee?.workoutDays || []).length)} روز)
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(trainee?.workoutDays || []).map((day, idx) => (
                    <div key={idx} style={{ padding: 10, borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--sep)' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 4 }}>
                        {day.title} • {day.targetMuscles}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--label-2)' }}>
                        {(day.exercises || []).map(e => e.name).join(' • ') || 'بدون حرکت'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 4 }}>
                تمام تغییرات و نسخه‌های پیشین ثبت‌شده برای برنامه این شاگرد:
              </div>

              {(trainee?.planHistory || []).length > 0 ? (
                trainee.planHistory.map((h, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                        {h.planName || `نسخه ${toPersianDigits(h.version || idx + 1)}`}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                        {new Date(h.savedAt).toLocaleDateString('fa-IR')} توسط {h.savedBy || 'مدیر'}
                      </span>
                    </div>

                    <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 8 }}>
                      {h.changeNotes || 'به‌روزرسانی روتین'}
                    </div>

                    <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--label-3)' }}>
                      <span>تعداد روزها: {toPersianDigits((h.workoutDays || []).length)}</span>
                      <span>اسپلیت: {h.split || '–'}</span>
                      {h.nutrition && <span>کالری: {toPersianDigits(h.nutrition.targetCalories || 0)}</span>}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: 30, textAlign: 'center', color: 'var(--label-3)', fontSize: 13 }}>
                  تاکنون هیچ نسخه تاریخی برای این شاگرد ذخیره نشده است. با ویرایش برنامه، نسخه فعلی در تاریخچه آرشیو خواهد شد.
                </div>
              )}
            </div>
          )}

          {activeTab === 'biometrics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)', textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: 'var(--label-3)' }}>وزن فعلی</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--label)' }}>
                    {dash(positiveOrNull(trainee?.biometrics?.weightKg))} kg
                  </div>
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)', textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: 'var(--label-3)' }}>درصد چربی</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#f59e0b' }}>
                    {dash(positiveOrNull(trainee?.biometrics?.bodyFatPct))}٪
                  </div>
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)', textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: 'var(--label-3)' }}>توده عضلانی</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#10b981' }}>
                    {dash(positiveOrNull(trainee?.biometrics?.muscleMassKg))} kg
                  </div>
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)', textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: 'var(--label-3)' }}>شاخص BMI</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#0284c7' }}>
                    {dash(bmiOf(trainee))}
                  </div>
                </div>
              </div>

              {trainee?.coachNotes && (
                <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)', marginBottom: 6 }}>
                    یادداشت مربی (Coach Notes):
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6 }}>
                    {trainee.coachNotes}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            type="button"
            className="btn"
            onClick={onClose}
            style={{ fontSize: 12, padding: '7px 16px' }}
          >
            بستن پرونده
          </button>
        </div>
    </div>
  )
}
