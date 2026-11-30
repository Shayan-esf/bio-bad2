import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtTomanFa as formatToman } from '@shared/lib/i18n/format.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { useUI } from '@store/ui/useUI.js'
import { clearGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'
import { coachCompletion } from './coach-editor/coach-profile-completion.js'
import { getCoachSubscriptionMeta } from './coaches/coach-subscription-helper.js'

export default function CoachesListPanel({
  activeGhost,
  setActiveGhost,
  coaches,
  filteredCoaches,
  loading,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  handleToggleGhostMode,
  toggleDedicatedSheet,
  toggleSolar,
  onOpenSubscriptionModal,
  toggleVerifyCoach,
  deleteCoach,
  openCoachModal,
  setActiveSubTab,
}) {
  const toast = useUI(s => s.toast)
  const nav = useNavigate()
  return (
    <>
          {/* Active Ghost Mode Notification Banner */}
          {activeGhost && (
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.14) 0%, rgba(99, 102, 241, 0.1) 100%)',
                border: '1.5px solid rgba(139, 92, 246, 0.35)',
                borderRadius: 16,
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                boxShadow: '0 4px 14px rgba(139, 92, 246, 0.08)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #7C3AED, #6366F1)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    boxShadow: '0 2px 8px rgba(124, 58, 237, 0.3)',
                    flexShrink: 0,
                  }}
                >
                  👁
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 14, fontWeight: 900, color: 'var(--label)' }}>
                      حالت گوست فعال است: استاد «{activeGhost.name}»
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 900,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: '#8B5CF625',
                        color: '#7C3AED',
                        border: '1px solid #8B5CF640',
                      }}
                    >
                      Ghost Mode Active
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-2)', marginTop: 2 }}>
                    تخصص: {activeGhost.specialty || 'مربی رسمی'} · {toPersianDigits(activeGhost.activeTrainees || 0)} شاگرد فعال · شناسه: {activeGhost.id}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => nav('/coach/trainees')}
                  style={{
                    padding: '7px 16px',
                    borderRadius: 10,
                    background: 'linear-gradient(135deg, #7C3AED, #6366F1)',
                    color: '#fff',
                    fontSize: 12.5,
                    fontWeight: 800,
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(124, 58, 237, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Icon name="personCircle" size={14} />
                  <span>ورود به پنل شاگردان مربی</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearGhostCoach()
                    setActiveGhost(null)
                    toast('حالت گوست غیرفعال شد.')
                  }}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 10,
                    background: 'var(--surface-2)',
                    color: 'var(--label-2)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    border: '1px solid var(--sep)',
                    cursor: 'pointer',
                  }}
                >
                  خروج از گوست
                </button>
              </div>
            </div>
          )}

          {/* Quick Stats Ribbon */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
            }}
          >
            <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--label-3)' }}>کل مربیان ثبت‌شده</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
                {toPersianDigits(coaches.length)} مربی
              </div>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--label-3)' }}>نمایش در صفحه اختصاصی اپ</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--green)', marginTop: 4 }}>
                {toPersianDigits(coaches.filter(c => c.showInDedicatedSheet !== false).length)} فعال
              </div>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--label-3)' }}>شاگردان تحت پوشش</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
                {toPersianDigits(coaches.reduce((acc, c) => acc + (c.activeTrainees || 0), 0))} شاگرد
              </div>
            </div>
          </div>

          {/* Filter and Search Bar */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              borderRadius: 14,
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 220 }}>
              <Icon name="magnifier" size={16} style={{ color: 'var(--label-3)' }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="جستجوی مربی (نام، شماره، تخصص)..."
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 0,
                  outline: 'none',
                  fontSize: 13,
                  color: 'var(--label)',
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: 'همه مربیان' },
                { id: 'verified', label: 'تاییدشده' },
                { id: 'suspended', label: 'معلق' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 9,
                    fontSize: 12,
                    fontWeight: 600,
                    border: 0,
                    cursor: 'pointer',
                    background: statusFilter === f.id ? 'var(--surface-3)' : 'transparent',
                    color: statusFilter === f.id ? 'var(--label)' : 'var(--label-3)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {f.label}
                </button>
              ))}

              <button
                onClick={() => openCoachModal(null)}
                className="btn"
                style={{
                  background: 'var(--acc)',
                  color: 'var(--on-acc)',
                  padding: '6px 14px',
                  borderRadius: 10,
                  fontSize: 12.5,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  border: 'none',
                }}
              >
                <Icon name="plus" size={14} />
                <span>ثبت مربی جدید</span>
              </button>
            </div>
          </div>

          {/* Coaches List Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>درحال بارگذاری مربیان...</div>
            ) : filteredCoaches.length === 0 ? (
              <div className="adm-empty">هیچ مربی با این مشخصات یافت نشد.</div>
            ) : (
              filteredCoaches.map(c => {
                const isVerified = c.status === 'verified'
                const isShownInSheet = c.showInDedicatedSheet !== false
                const isSolarEnabled = c.solarEnabled === true
                const subMeta = getCoachSubscriptionMeta(c)
                const completion = coachCompletion(c)

                return (
                  <div
                    key={c.id}
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--sep)',
                      borderRadius: 16,
                      padding: '16px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      boxShadow: 'var(--shadow-xs, 0 1px 2px rgba(0,0,0,0.05))',
                    }}
                  >
                    {/* Top Row: Avatar, Info & Action Buttons */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 260 }}>
                        {/* Large Avatar / Photo Thumbnail */}
                        <div
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: 14,
                            overflow: 'hidden',
                            background: 'var(--surface-2)',
                            border: '1px solid var(--sep)',
                            flexShrink: 0,
                          }}
                        >
                          {c.photoUrl ? (
                            <img
                              src={publicMediaUrl(c.photoUrl)}
                              alt={c.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--label-3)' }}>
                              <Icon name="personCircle" size={32} />
                            </div>
                          )}
                        </div>

                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>{c.name}</span>

                            {/* Show in Sheet Badge */}
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 999,
                                background: isShownInSheet
                                  ? 'color-mix(in srgb, var(--green) 16%, transparent)'
                                  : 'color-mix(in srgb, var(--label-3) 14%, transparent)',
                                color: isShownInSheet ? 'var(--green)' : 'var(--label-3)',
                              }}
                            >
                              {isShownInSheet ? '✓ نمایش در اپلیکیشن' : 'مخفی در اپلیکیشن'}
                            </span>

                            {/* Profile completion shortcut */}
                            <button
                              type="button"
                              onClick={() => openCoachModal(c)}
                              title="میزان تکمیل پروفایل — برای تکمیل کلیک کنید"
                              style={{
                                fontSize: 11,
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: 999,
                                border: 0,
                                cursor: 'pointer',
                                background: completion.percent >= 100
                                  ? 'color-mix(in srgb, var(--green) 16%, transparent)'
                                  : completion.percent >= 70
                                    ? 'color-mix(in srgb, var(--acc) 14%, transparent)'
                                    : 'color-mix(in srgb, var(--amber) 15%, transparent)',
                                color: completion.percent >= 100
                                  ? 'var(--green)'
                                  : completion.percent >= 70
                                    ? 'var(--acc)'
                                    : 'var(--amber)',
                              }}
                            >
                              پروفایل {toPersianDigits(completion.percent)}٪
                            </button>

                            {/* Pending Profile Update Request Badge */}
                            {c.hasPendingUpdate && (
                              <button
                                type="button"
                                onClick={() => setActiveSubTab('profile-updates')}
                                style={{
                                  fontSize: 11,
                                  fontWeight: 800,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: 'color-mix(in srgb, var(--amber) 16%, transparent)',
                                  color: 'var(--amber)',
                                  border: '1px solid color-mix(in srgb, var(--amber) 40%, transparent)',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                }}
                              >
                                <Icon name="hourglass" size={11} />
                                <span>درخواست ویرایش در انتظار تایید</span>
                              </button>
                            )}
                          </div>

                          <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 3 }}>
                            {c.specialty}
                          </div>

                          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                            {c.bio?.slice(0, 90)}...
                          </div>
                        </div>
                      </div>

                      {/* Controls Row */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {/* Ghost Mode Impersonate Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleGhostMode(c)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                            border: '1px solid rgba(139, 92, 246, 0.4)',
                            background: activeGhost?.id === c.id
                              ? 'linear-gradient(135deg, #7C3AED, #6366F1)'
                              : 'rgba(139, 92, 246, 0.12)',
                            color: activeGhost?.id === c.id ? '#ffffff' : '#7C3AED',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            boxShadow: activeGhost?.id === c.id ? '0 2px 6px rgba(124, 58, 237, 0.3)' : 'none',
                            transition: 'all 0.15s ease',
                          }}
                          title={`مشاهده پنل مربیگری ${c.name} در حالت گوست`}
                        >
                          <span>👁</span>
                          <span>{activeGhost?.id === c.id ? 'خروج از گوست' : 'مشاهده پنل (گوست)'}</span>
                        </button>

                        {/* Dedicated Sheet Switch Button */}
                        <button
                          onClick={() => toggleDedicatedSheet(c)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid var(--sep)',
                            background: isShownInSheet ? 'color-mix(in srgb, var(--green) 12%, transparent)' : 'var(--surface-2)',
                            color: isShownInSheet ? 'var(--green)' : 'var(--label-3)',
                          }}
                          title="تنظیم نمایش مربی در صفحه مربیان اختصاصی اپ"
                        >
                          {isShownInSheet ? 'عدم نمایش در شیت' : 'نمایش در شیت اختصاصی'}
                        </button>

                        {/* Coach Subscription Status Badge Button */}
                        <button
                          type="button"
                          onClick={() => (onOpenSubscriptionModal ? onOpenSubscriptionModal(c) : null)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                            border: subMeta.isPro
                              ? '1px solid rgba(16, 185, 129, 0.35)'
                              : subMeta.isExpired
                              ? '1px solid rgba(239, 68, 68, 0.35)'
                              : '1px solid var(--sep)',
                            background: subMeta.isPro
                              ? 'color-mix(in srgb, #10B981 12%, transparent)'
                              : subMeta.isExpired
                              ? 'color-mix(in srgb, #EF4444 12%, transparent)'
                              : 'var(--surface-2)',
                            color: subMeta.isPro
                              ? '#10B981'
                              : subMeta.isExpired
                              ? '#EF4444'
                              : 'var(--label-2)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            transition: 'all 0.15s ease',
                          }}
                          title="مشاهده وضعیت، سابقه اشتراک و خریدهای مربی"
                        >
                          <Icon name={subMeta.isPro ? 'sparkles' : 'creditCard'} size={13} />
                          <span>{subMeta.badgeText}</span>
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => openCoachModal(c)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid var(--sep)',
                            background: 'var(--surface-2)',
                            color: 'var(--label)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Icon name="pencil" size={13} />
                          <span>ویرایش پروفایل</span>
                        </button>

                        {/* Suspend / Verify Button */}
                        <button
                          onClick={() => toggleVerifyCoach(c.id)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid var(--sep)',
                            background: isVerified ? 'var(--surface-2)' : 'var(--acc)',
                            color: isVerified ? 'var(--label-2)' : 'var(--on-acc)',
                          }}
                        >
                          {isVerified ? 'تعلیق' : 'تایید مربی'}
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => deleteCoach(c.id, c.name)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid color-mix(in srgb, var(--red) 30%, transparent)',
                            background: 'color-mix(in srgb, var(--red) 10%, transparent)',
                            color: 'var(--red)',
                          }}
                          title="حذف مربی"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Middle Telemetry & Pricing Row */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                        gap: 10,
                        padding: '10px 14px',
                        borderRadius: 12,
                        background: 'var(--surface-2)',
                        fontSize: 12,
                      }}
                    >
                      <div>
                        <span style={{ color: 'var(--label-3)' }}>نرخ هر جلسه: </span>
                        <strong style={{ color: 'var(--label)' }}>
                          {formatToman(c.sessionPrice || 350000)} تومان
                        </strong>
                      </div>

                      <div>
                        <span style={{ color: 'var(--label-3)' }}>پکیج ماهانه تمرین+تغذیه: </span>
                        <strong style={{ color: 'var(--label)' }}>
                          {formatToman(c.monthlyPackagePrice || 1200000)} تومان
                        </strong>
                      </div>

                      <div>
                        <span style={{ color: 'var(--label-3)' }}>شاگردان: </span>
                        <strong style={{ color: 'var(--label)' }}>
                          {toPersianDigits(c.activeTrainees || 0)} / {toPersianDigits(c.maxCapacity || 25)}
                        </strong>
                      </div>

                      <div>
                        <span style={{ color: 'var(--label-3)' }}>شماره تماس: </span>
                        <span style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>
                          {c.phone || '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
    </>
  )
}
