import React, { useState } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate } from '@shared/lib/i18n/format.js'

export default function AdminInvitesTab({
  invites = [],
  inviteOnly = false,
  reload,
}) {
  const toast = useUI(s => s.toast)
  const [generating, setGenerating] = useState(false)
  const [filter, setFilter] = useState('open') // open | used | all

  const gen = async () => {
    setGenerating(true)
    try {
      const { invite } = await api('/api/admin/invites/new', { method: 'POST', body: '{}' })
      if (invite?.code) {
        navigator.clipboard?.writeText(invite.code).catch(() => {})
        toast(`کد دعوت ${invite.code} ایجاد و کپی شد`)
        reload?.()
      }
    } catch (e) {
      toast(e.message || 'خطا در ایجاد کد دعوت')
    } finally {
      setGenerating(false)
    }
  }

  const revoke = code => confirmSheet({
    title: `ابطال کد دعوت ${code}؟`,
    message: 'این کد دیگر توسط هیچ کاربری قابل استفاده نخواهد بود. کاربرانی که قبلاً با این کد ثبت‌نام کرده‌اند تحت تاثیر قرار نمی‌گیرند.',
    confirmText: 'ابطال کد',
    danger: true,
    onConfirm: () => api('/api/admin/invites/revoke', { method: 'POST', body: JSON.stringify({ code }) })
      .then(() => {
        toast('کد دعوت با موفقیت باطل شد')
        reload?.()
      })
      .catch(e => toast(e.message || 'خطا در ابطال کد')),
  })

  const copy = code => {
    navigator.clipboard?.writeText(code).catch(() => {})
    toast(`کد ${code} کپی شد`)
  }

  const openList = (invites || []).filter(i => !i.usedBy)
  const usedList = (invites || []).filter(i => i.usedBy)

  const displayList = filter === 'open' ? openList : filter === 'used' ? usedList : (invites || [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Policy Card */}
      <div className="card" style={{ margin: 0, padding: 20 }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 17 }}>سیاست ثبت‌نام و کدهای دعوت</h2>
              <span className={`adm-pill ${inviteOnly ? 'warn' : 'ok'}`}>
                {inviteOnly ? 'عضویت فقط با کد دعوت' : 'عضویت عمومی آزاد'}
              </span>
            </div>
            <div className="adm-lead" style={{ margin: '6px 0 0' }}>
              {inviteOnly
                ? 'ثبت‌نام در این سرور خصوصی است؛ هر کاربر جدید برای ایجاد حساب به یک کد یک‌بارمصرف معتبر نیاز دارد.'
                : 'ثبت‌نام در سرور آزاد است. کدهای ایجادشده برای پیگیری معرف‌ها یا رزرو ثبت‌نام استفاده می‌شوند.'}
            </div>
          </div>

          <Button
            variant="primary"
            onClick={gen}
            disabled={generating}
            icon="plus"
          >
            {generating ? 'درحال ایجاد...' : 'ایجاد کد دعوت جدید'}
          </Button>
        </div>
      </div>

      {/* Code List Management Card */}
      <div className="card" style={{ margin: 0, padding: 20 }}>
        {/* Header Tabs */}
        <div className="row between" style={{ marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div className="chips" style={{ margin: 0 }}>
            <button
              type="button"
              className={`chip ${filter === 'open' ? 'on' : ''}`}
              onClick={() => setFilter('open')}
            >
              کدهای معتبر و مصرف‌نشده ({toPersianDigits(openList.length)})
            </button>
            <button
              type="button"
              className={`chip ${filter === 'used' ? 'on' : ''}`}
              onClick={() => setFilter('used')}
            >
              کدهای مصرف‌شده ({toPersianDigits(usedList.length)})
            </button>
            <button
              type="button"
              className={`chip ${filter === 'all' ? 'on' : ''}`}
              onClick={() => setFilter('all')}
            >
              همه ({toPersianDigits((invites || []).length)})
            </button>
          </div>

          <span style={{ fontSize: 12, color: 'var(--label-3)' }}>
            روی هر کد کلیک کنید تا در کلیپ‌بورد کپی شود
          </span>
        </div>

        {/* List of Codes */}
        {displayList.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {displayList.map(item => {
              const isUsed = !!item.usedBy
              return (
                <div
                  key={item.code}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: isUsed ? 'var(--surface-2)' : 'var(--surface)',
                    border: '1px solid var(--sep)',
                    opacity: isUsed ? 0.75 : 1,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', minWidth: 0 }}>
                    <button
                      type="button"
                      className="adm-code"
                      onClick={() => copy(item.code)}
                      title="کلیک برای کپی"
                      style={{ cursor: 'pointer', fontSize: 15 }}
                    >
                      {item.code}
                    </button>

                    <div>
                      {isUsed ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--label)' }}>
                          <span style={{ color: 'var(--green)', fontWeight: 700 }}>مصرف‌شده توسط:</span>
                          <span style={{ fontWeight: 800 }}>{item.usedByName || item.usedBy}</span>
                          {item.usedAt && (
                            <span style={{ color: 'var(--label-3)', fontSize: 11 }}>
                              ({fmtDate(item.usedAt.slice(0, 10))})
                            </span>
                          )}
                        </div>
                      ) : (
                        <div style={{ fontSize: 12.5, color: 'var(--green)', fontWeight: 600 }}>
                          آماده استفاده برای یک ثبت‌نام جدید
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="iconbtn adm-iconbtn"
                      onClick={() => copy(item.code)}
                      title="کپی در کلیپ‌بورد"
                    >
                      <Icon name="copy" size={15} />
                    </button>

                    {!isUsed && (
                      <button
                        type="button"
                        className="iconbtn adm-iconbtn"
                        style={{ color: 'var(--red)' }}
                        onClick={() => revoke(item.code)}
                        title="ابطال این کد دعوت"
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="adm-empty" style={{ textAlign: 'center', padding: '36px 10px' }}>
            <Icon name="key" size={30} style={{ opacity: 0.4, color: 'var(--label-3)', marginBottom: 8 }} />
            <div style={{ fontWeight: 700, color: 'var(--label-2)' }}>
              {filter === 'open' ? 'کد دعوت مصرف‌نشده‌ای وجود ندارد.' : 'هیچ کد دعوتی یافت نشد.'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 4 }}>
              برای اعطای دسترسی به عضو جدید، روی دکمه «ایجاد کد دعوت جدید» کلیک کنید.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
