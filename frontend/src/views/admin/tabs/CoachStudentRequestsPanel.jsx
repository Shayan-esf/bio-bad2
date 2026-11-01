import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtTomanFa as formatToman } from '@shared/lib/i18n/format.js'

export default function CoachStudentRequestsPanel({
  requests,
  filteredRequests,
  loadingRequests,
  requestFilter,
  setRequestFilter,
  processingRequestId,
  handleRequestAction,
}) {
  return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Requests Status Filter */}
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
              فیلتر وضعیت درخواست‌ها:
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {[
                { id: 'pending', label: `در انتظار بررسی (${requests.filter(r => r.status === 'pending').length})` },
                { id: 'approved', label: 'تاییدشده' },
                { id: 'rejected', label: 'ردشده' },
                { id: 'all', label: 'همه درخواست‌ها' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setRequestFilter(f.id)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 9,
                    fontSize: 12,
                    fontWeight: 700,
                    border: 0,
                    cursor: 'pointer',
                    background: requestFilter === f.id ? 'var(--acc)' : 'var(--surface-2)',
                    color: requestFilter === f.id ? 'var(--on-acc)' : 'var(--label-2)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Requests List */}
          {loadingRequests ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>در حال بارگذاری درخواست‌ها...</div>
          ) : filteredRequests.length === 0 ? (
            <div className="adm-empty">هیچ درخواستی در این بخش یافت نشد.</div>
          ) : (
            filteredRequests.map(req => {
              const isPending = req.status === 'pending'
              const isApproved = req.status === 'approved'
              const isRejected = req.status === 'rejected'
              const isProcessing = processingRequestId === req.id

              return (
                <div
                  key={req.id}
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
                  {/* Header Row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                          {req.userName || 'کاربر بیو پاد'}
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: isPending
                              ? 'color-mix(in srgb, var(--yellow) 16%, transparent)'
                              : isApproved
                              ? 'color-mix(in srgb, var(--green) 16%, transparent)'
                              : 'color-mix(in srgb, var(--red) 16%, transparent)',
                            color: isPending ? 'var(--yellow)' : isApproved ? 'var(--green)' : 'var(--red)',
                          }}
                        >
                          {isPending ? '⏳ در انتظار بررسی' : isApproved ? '✓ تایید شده و فعال' : '✕ رد شده'}
                        </span>
                      </div>

                      <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4 }}>
                        درخواست مربیگری از: <strong style={{ color: 'var(--label)' }}>{req.coachName}</strong>
                      </div>
                    </div>

                    {/* Action buttons if pending */}
                    {isPending ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          disabled={isProcessing}
                          onClick={() => handleRequestAction(req.id, 'approve')}
                          style={{
                            padding: '7px 16px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                            border: 'none',
                            background: 'var(--green)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            opacity: isProcessing ? 0.5 : 1,
                          }}
                        >
                          <Icon name="check" size={14} />
                          <span>تایید و افزودن به شاگردان</span>
                        </button>

                        <button
                          disabled={isProcessing}
                          onClick={() => {
                            setRejectModalReq(req)
                            setRejectReason('تکمیل ظرفیت فعلی مربی')
                          }}
                          style={{
                            padding: '7px 14px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid color-mix(in srgb, var(--red) 30%, transparent)',
                            background: 'color-mix(in srgb, var(--red) 10%, transparent)',
                            color: 'var(--red)',
                            opacity: isProcessing ? 0.5 : 1,
                          }}
                        >
                          رد درخواست
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>
                        {req.reviewedAt ? `بررسی شده در: ${req.reviewedAt.slice(0, 10)}` : ''}
                      </div>
                    )}
                  </div>

                  {/* Details Card */}
                  <div
                    style={{
                      background: 'var(--surface-2)',
                      borderRadius: 12,
                      padding: '10px 14px',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: 8,
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <span style={{ color: 'var(--label-3)' }}>پکیج انتخابی: </span>
                      <strong style={{ color: 'var(--label)' }}>{req.packageTitle || 'پکیج ماهانه'}</strong>
                    </div>

                    <div>
                      <span style={{ color: 'var(--label-3)' }}>مبلغ دوره: </span>
                      <strong style={{ color: 'var(--label)' }}>{formatToman(req.price)} تومان</strong>
                    </div>

                    <div>
                      <span style={{ color: 'var(--label-3)' }}>شماره تماس: </span>
                      <span style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>
                        {req.userPhone || '—'}
                      </span>
                    </div>

                    <div>
                      <span style={{ color: 'var(--label-3)' }}>تاریخ ثبت: </span>
                      <span style={{ color: 'var(--label)' }}>
                        {req.createdAt ? toPersianDigits(req.createdAt.slice(0, 10)) : '—'}
                      </span>
                    </div>
                  </div>

                  {/* Goals & Notes */}
                  {req.goal && (
                    <div style={{ fontSize: 12, color: 'var(--label-2)' }}>
                      <strong style={{ color: 'var(--label)' }}>هدف ورزشی کاربر: </strong>
                      <span>{req.goal}</span>
                    </div>
                  )}

                  {req.note && (
                    <div style={{ fontSize: 11.5, color: 'var(--label-3)', background: 'var(--surface-2)', padding: '6px 10px', borderRadius: 8 }}>
                      توضیحات و آسیب‌دیدگی: {req.note}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
  )
}
