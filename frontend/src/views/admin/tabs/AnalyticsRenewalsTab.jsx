import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'

export default function AnalyticsRenewalsTab({ filteredRenewed, searchQuery, setSearchQuery }) {
  return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Header Info & Search */}
              <div className="card" style={{ margin: 0, padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                    شاگردان وفادار با بیشترین تعداد تمدید دوره
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                    شاگردانی که دوره‌های تمرینی و تغذیه خود را به طور متوالی تمدید کرده‌اند.
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 240 }}>
                  <Icon name="magnifier" size={14} style={{ color: 'var(--label-3)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="جستجوی شاگرد یا مربی..."
                    style={{
                      width: '100%',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      borderRadius: 10,
                      padding: '6px 12px',
                      fontSize: 12,
                      color: 'var(--label)',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Trainees Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredRenewed.length === 0 ? (
                  <div className="adm-empty">هیچ شاگردی با این مشخصات یافت نشد.</div>
                ) : (
                  filteredRenewed.map((tr, idx) => {
                    const isGold = tr.loyaltyTier === 'gold'
                    const isSilver = tr.loyaltyTier === 'silver'

                    return (
                      <div
                        key={tr.id || idx}
                        style={{
                          background: 'var(--surface)',
                          border: '1px solid var(--sep)',
                          borderRadius: 16,
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 12,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {/* Rank & Medal Badge */}
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 12,
                              background: isGold
                                ? 'rgba(245, 158, 11, 0.15)'
                                : isSilver
                                ? 'rgba(148, 163, 184, 0.15)'
                                : 'rgba(205, 127, 50, 0.15)',
                              color: isGold ? '#f59e0b' : isSilver ? '#94a3b8' : '#cd7f32',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 900,
                              fontSize: 13,
                              border: `1px solid ${isGold ? '#f59e0b' : isSilver ? '#94a3b8' : '#cd7f32'}`,
                            }}
                          >
                            #{toPersianDigits(idx + 1)}
                          </div>

                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                                {tr.name}
                              </span>
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: isGold
                                    ? 'rgba(245, 158, 11, 0.15)'
                                    : 'rgba(148, 163, 184, 0.15)',
                                  color: isGold ? '#f59e0b' : '#94a3b8',
                                }}
                              >
                                {isGold ? '🏆 وفادار طلایی' : isSilver ? '🥈 وفادار نقره‌ای' : '🥉 وفادار برنزی'}
                              </span>
                            </div>

                            <div style={{ fontSize: 11.5, color: 'var(--label-2)', marginTop: 3 }}>
                              مربی اختصاصی: <strong style={{ color: 'var(--label)' }}>{tr.coachName}</strong> • شماره تماس: <span dir="ltr" style={{ display: 'inline-block' }}>{tr.phone}</span>
                            </div>

                            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                              آخرین پکیج: {tr.lastPackage} (آخرین تمدید: {toPersianDigits(tr.lastRenewalDate)})
                            </div>
                          </div>
                        </div>

                        {/* Renewals Counter & Total Paid */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <div style={{ textAlign: 'center', padding: '6px 14px', borderRadius: 10, background: 'var(--surface-2)' }}>
                            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>تعداد تمدید متوالی</div>
                            <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--green)', marginTop: 2 }}>
                              {toPersianDigits(tr.renewalsCount)} دوره
                            </div>
                          </div>

                          <div style={{ textAlign: 'left', minWidth: 120 }}>
                            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>مجموع پرداختی (LTV)</div>
                            <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--label)', marginTop: 2 }}>
                              {formatToman(tr.totalSpent)} تومان
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
  )
}
