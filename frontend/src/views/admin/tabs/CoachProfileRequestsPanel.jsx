import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtTomanFa as formatToman } from '@shared/lib/i18n/format.js'

const DEFAULT_REJECT_NOTE = 'نیاز به اصلاح مدارک، تصاویر یا اطلاعات ارسالی'

export default function CoachProfileRequestsPanel({
  profileRequests,
  filteredProfileRequests,
  loadingProfileRequests,
  profileRequestFilter,
  setProfileRequestFilter,
  processingProfileReqId,
  handleProfileRequestAction,
  openRejectModal,
}) {
  return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Status Filter */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              borderRadius: 14,
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
              فیلتر وضعیت درخواست‌های ویرایش پروفایل:
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {[
                { id: 'pending', label: `در انتظار بررسی (${profileRequests.filter(r => r.status === 'pending').length})` },
                { id: 'approved', label: 'تاییدشده' },
                { id: 'rejected', label: 'ردشده' },
                { id: 'all', label: 'همه درخواست‌ها' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setProfileRequestFilter(f.id)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 9,
                    fontSize: 12,
                    fontWeight: 700,
                    border: 0,
                    cursor: 'pointer',
                    background: profileRequestFilter === f.id ? 'var(--acc)' : 'var(--surface-2)',
                    color: profileRequestFilter === f.id ? 'var(--on-acc)' : 'var(--label-2)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* List of Profile Update Requests */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {loadingProfileRequests ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>
                درحال بارگذاری درخواست‌های ویرایش...
              </div>
            ) : filteredProfileRequests.length === 0 ? (
              <div className="adm-empty">هیچ درخواست ویرایشی با فیلتر انتخابی یافت نشد.</div>
            ) : (
              filteredProfileRequests.map(req => {
                const isPending = req.status === 'pending'
                const isApproved = req.status === 'approved'
                const isRejected = req.status === 'rejected'
                const isProcessing = processingProfileReqId === req.id
                const ch = req.changes || {}

                return (
                  <div
                    key={req.id}
                    style={{
                      background: 'var(--surface)',
                      border: isPending
                        ? '1px solid color-mix(in srgb, var(--amber) 40%, var(--sep))'
                        : '1px solid var(--sep)',
                      borderRadius: 16,
                      padding: '16px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      boxShadow: 'var(--shadow-xs, 0 1px 2px rgba(0,0,0,0.05))',
                    }}
                  >
                    {/* Header: Coach Info & Status & Action Buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 52,
                            height: 52,
                            borderRadius: 14,
                            overflow: 'hidden',
                            background: 'var(--surface-2)',
                            border: '1px solid var(--sep)',
                            flexShrink: 0,
                          }}
                        >
                          {ch.photoUrl || req.coachPhotoUrl ? (
                            <img
                              src={publicMediaUrl(ch.photoUrl || req.coachPhotoUrl)}
                              alt=""
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Icon name="personCircle" size={26} />
                            </div>
                          )}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                              {req.coachName}
                            </span>
                            {req.isApplication && (
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: 'rgba(139, 92, 246, 0.15)',
                                  color: '#8B5CF6',
                                  border: '1px solid rgba(139, 92, 246, 0.3)',
                                }}
                              >
                                🥋 درخواست همکاری مربیگری
                              </span>
                            )}
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 800,
                                padding: '2px 9px',
                                borderRadius: 999,
                                background: isPending
                                  ? 'color-mix(in srgb, var(--amber) 16%, transparent)'
                                  : isApproved
                                  ? 'color-mix(in srgb, var(--green) 16%, transparent)'
                                  : 'color-mix(in srgb, var(--red) 16%, transparent)',
                                color: isPending ? 'var(--amber)' : isApproved ? 'var(--green)' : 'var(--red)',
                              }}
                            >
                              {isPending ? '⏳ در انتظار بررسی ادمین' : isApproved ? '✓ تایید و منتشر شده' : '✕ رد شده'}
                            </span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 2 }}>
                            {ch.specialty || req.coachSpecialty}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                            تاریخ ارسال درخواست: {req.submittedAt ? toPersianDigits(new Date(req.submittedAt).toLocaleString('fa-IR')) : '–'}
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      {isPending ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => handleProfileRequestAction(req.id, 'approve')}
                            style={{
                              padding: '8px 14px',
                              borderRadius: 10,
                              fontSize: 12.5,
                              fontWeight: 800,
                              cursor: 'pointer',
                              border: 0,
                              background: '#10B981',
                              color: '#fff',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              opacity: isProcessing ? 0.6 : 1,
                            }}
                          >
                            <Icon name="checkCircle" size={14} />
                            <span>تایید نهایی و انتشار در پروفایل</span>
                          </button>

                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => openRejectModal(req, DEFAULT_REJECT_NOTE)}
                            style={{
                              padding: '8px 14px',
                              borderRadius: 10,
                              fontSize: 12.5,
                              fontWeight: 700,
                              cursor: 'pointer',
                              border: '1px solid color-mix(in srgb, var(--red) 30%, transparent)',
                              background: 'color-mix(in srgb, var(--red) 10%, transparent)',
                              color: 'var(--red)',
                              opacity: isProcessing ? 0.6 : 1,
                            }}
                          >
                            رد درخواست
                          </button>
                        </div>
                      ) : (
                        <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>
                          {req.reviewedAt ? `بررسی شده در: ${toPersianDigits(new Date(req.reviewedAt).toLocaleDateString('fa-IR'))}` : ''}
                          {req.reviewNote && (
                            <div style={{ color: 'var(--label-2)', marginTop: 2 }}>یادداشت: {req.reviewNote}</div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Diff Details Card */}
                    <div
                      style={{
                        background: 'var(--surface-2)',
                        borderRadius: 14,
                        padding: '12px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        fontSize: 12,
                      }}
                    >
                      {/* Contact & Experience */}
                      {(ch.phone || ch.experienceYears) && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                          {ch.phone && (
                            <div>
                              <strong style={{ color: 'var(--label)' }}>شماره تماس: </strong>
                              <span style={{ color: 'var(--label-2)', direction: 'ltr' }}>{ch.phone}</span>
                            </div>
                          )}
                          {ch.experienceYears && (
                            <div>
                              <strong style={{ color: 'var(--label)' }}>سابقه مربیگری: </strong>
                              <span style={{ color: 'var(--label-2)' }}>{toPersianDigits(ch.experienceYears)} سال</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Bio */}
                      {ch.bio && (
                        <div>
                          <strong style={{ color: 'var(--label)' }}>بیوگرافی جدید: </strong>
                          <span style={{ color: 'var(--label-2)', lineHeight: 1.6 }}>{ch.bio}</span>
                        </div>
                      )}

                      {/* Socials Showcase Diff */}
                      {(ch.instagram || ch.telegram || ch.whatsapp || ch.bale) && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <strong style={{ color: 'var(--label)' }}>شبکه‌های اجتماعی جدید: </strong>
                          {ch.instagram && (
                            <span style={{ background: 'var(--surface)', padding: '3px 8px', borderRadius: 8, color: '#ec4899', direction: 'ltr', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <Icon name="instagram" size={12} /> {ch.instagram}
                            </span>
                          )}
                          {ch.telegram && (
                            <span style={{ background: 'var(--surface)', padding: '3px 8px', borderRadius: 8, color: '#0284c7', direction: 'ltr', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <Icon name="telegram" size={12} /> {ch.telegram}
                            </span>
                          )}
                          {ch.whatsapp && (
                            <span style={{ background: 'var(--surface)', padding: '3px 8px', borderRadius: 8, color: '#10b981', direction: 'ltr', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <Icon name="whatsapp" size={12} /> {ch.whatsapp}
                            </span>
                          )}
                          {ch.bale && (
                            <span style={{ background: 'var(--surface)', padding: '3px 8px', borderRadius: 8, color: '#0d9488', direction: 'ltr', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <Icon name="bale" size={12} /> {ch.bale}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Tuition & Pricing Matrix Diff */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8, borderTop: '1px solid var(--sep)', paddingTop: 8 }}>
                        <div>
                          <span style={{ color: 'var(--label-3)' }}>نرخ تک‌جلسه: </span>
                          <strong style={{ color: 'var(--amber)' }}>{formatToman(ch.sessionPrice)} تومان</strong>
                        </div>
                        <div>
                          <span style={{ color: 'var(--label-3)' }}>پکیج ماهانه تمرین+تغذیه: </span>
                          <strong style={{ color: 'var(--amber)' }}>{formatToman(ch.monthlyPackagePrice)} تومان</strong>
                        </div>
                        <div>
                          <span style={{ color: 'var(--label-3)' }}>کوچینگ VIP: </span>
                          <strong style={{ color: 'var(--amber)' }}>{formatToman(ch.vipPackagePrice)} تومان</strong>
                        </div>
                        <div>
                          <span style={{ color: 'var(--label-3)' }}>تعداد پکیج‌های تعریف‌شده: </span>
                          <strong style={{ color: 'var(--label)' }}>{toPersianDigits(Array.isArray(ch.packages) ? ch.packages.length : 0)} پکیج</strong>
                        </div>
                      </div>

                      {/* Honors Diff */}
                      {Array.isArray(ch.honors) && ch.honors.length > 0 && (
                        <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 8 }}>
                          <div style={{ fontWeight: 800, color: 'var(--label)', marginBottom: 6 }}>
                            ویترین افتخارات و دستاوردها ({toPersianDigits(ch.honors.length)} مورد):
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {ch.honors.map((h, i) => (
                              <div
                                key={h.id || i}
                                style={{
                                  background: 'var(--surface)',
                                  border: '1px solid var(--sep)',
                                  padding: '4px 10px',
                                  borderRadius: 8,
                                  fontSize: 11,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 6,
                                }}
                              >
                                <Icon name="trophy" size={13} style={{ color: 'var(--amber)' }} />
                                <span style={{ fontWeight: 700, color: 'var(--label)' }}>{h.title}</span>
                                {h.rank && <span style={{ color: 'var(--label-3)' }}>({h.rank})</span>}
                                {h.year && <span style={{ color: 'var(--label-3)' }}>— {toPersianDigits(h.year)}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Services Diff */}
                      {Array.isArray(ch.services) && ch.services.length > 0 && (
                        <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 8 }}>
                          <div style={{ fontWeight: 800, color: 'var(--label)', marginBottom: 6 }}>
                            خدمات و تخصص‌های جدید:
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {ch.services.map((s, i) => (
                              <span
                                key={i}
                                style={{
                                  background: 'var(--surface)',
                                  padding: '3px 8px',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  color: 'var(--label-2)',
                                }}
                              >
                                ✓ {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Case Studies & Transformations Diff */}
                      {Array.isArray(ch.caseStudies) && ch.caseStudies.length > 0 && (
                        <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 8 }}>
                          <div style={{ fontWeight: 800, color: 'var(--label)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Icon name="sparkles" size={13} style={{ color: 'var(--amber)' }} />
                            <span>کیس‌استادی‌ها و تحول شاگردان ({toPersianDigits(ch.caseStudies.length)} مورد):</span>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8 }}>
                            {ch.caseStudies.map((cs, i) => (
                              <div
                                key={cs.id || i}
                                style={{
                                  background: 'var(--surface)',
                                  border: '1px solid var(--sep)',
                                  borderRadius: 10,
                                  padding: '8px 10px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 6,
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                  <strong style={{ color: 'var(--label)', fontSize: 11.5 }}>{cs.traineeName}</strong>
                                  <span style={{ fontSize: 10, color: 'var(--amber)', background: 'color-mix(in srgb, var(--amber) 15%, transparent)', padding: '2px 6px', borderRadius: 6 }}>
                                    {cs.durationText || (cs.durationWeeks ? `${toPersianDigits(cs.durationWeeks)} هفته` : '–')}
                                  </span>
                                </div>
                                {cs.beforePhoto && cs.afterPhoto && (
                                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, height: 60, borderRadius: 6, overflow: 'hidden' }}>
                                    <img src={cs.beforePhoto} alt="قبل" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <img src={cs.afterPhoto} alt="بعد" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                  </div>
                                )}
                                <div style={{ fontSize: 10.5, color: 'var(--label-2)', lineHeight: 1.4 }}>
                                  {cs.story}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
  )
}
