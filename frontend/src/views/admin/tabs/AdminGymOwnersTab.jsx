import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export default function AdminGymOwnersTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const loadGyms = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/gyms')
      if (res?.gyms) setGyms(res.gyms)
    } catch (err) {
      toast(err.message || 'خطا در دریافت لیست باشگاه‌ها')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGyms()
  }, [])

  const toggleGymStatus = async (id) => {
    const gym = gyms.find(g => g.id === id)
    if (!gym) return
    const nextStatus = gym.status === 'active' ? 'suspended' : 'active'
    try {
      await api('/api/admin/gyms/status', {
        method: 'POST',
        body: JSON.stringify({ id, status: nextStatus })
      })
      toast(nextStatus === 'active' ? `باشگاه «${gym.name}» فعال شد.` : `همکاری با باشگاه «${gym.name}» به حالت تعلیق درآمد.`)
      await loadGyms()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت باشگاه')
    }
  }

  const deleteGym = async (id, name) => {
    if (!confirm(`آیا از حذف باشگاه «${name}» اطمینان دارید؟`)) return
    try {
      await api('/api/admin/gyms/delete', {
        method: 'POST',
        body: JSON.stringify({ id })
      })
      toast(`باشگاه «${name}» حذف شد.`)
      await loadGyms()
    } catch (err) {
      toast(err.message || 'خطا در حذف باشگاه')
    }
  }

  const openAddGymModal = () => {
    openSheet(close => <AddGymSheet close={close} onSaved={loadGyms} />)
  }

  const filteredGyms = gyms.filter(g => {
    if (search.trim()) {
      const q = search.toLowerCase()
      const match = g.name?.toLowerCase().includes(q) || g.managerName?.toLowerCase().includes(q) || g.city?.toLowerCase().includes(q)
      if (!match) return false
    }
    if (filter !== 'all' && g.status !== filter) return false
    return true
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Quick Gym Overview Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 12,
        }}
      >
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>باشگاه‌های طرف قرارداد</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
            {toPersianDigits(gyms.length)} مجموعه ورزشی
          </div>
        </div>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>کل ظرفیت اسمی سالن‌ها</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
            {toPersianDigits(gyms.reduce((acc, g) => acc + (g.hallCapacity || 0), 0))} ورزشکار همزمان
          </div>
        </div>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>ورزشکاران حاضر در سالن‌ها</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--green)', marginTop: 4 }}>
            {toPersianDigits(gyms.reduce((acc, g) => acc + (g.currentAttendance || 0), 0))} نفر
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
            placeholder="جستجوی مجموعه (نام باشگاه، مدیر، منطقه)..."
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
            { id: 'all', label: 'همه باشگاه‌ها' },
            { id: 'active', label: 'فعال' },
            { id: 'pending_contract', label: 'درحال تمدید' },
            { id: 'suspended', label: 'معلق' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              style={{
                padding: '5px 12px',
                borderRadius: 9,
                fontSize: 12,
                fontWeight: 600,
                border: 0,
                cursor: 'pointer',
                background: filter === f.id ? 'var(--surface-3)' : 'transparent',
                color: filter === f.id ? 'var(--label)' : 'var(--label-3)',
                transition: 'all 0.15s ease',
              }}
            >
              {f.label}
            </button>
          ))}

          <button
            onClick={openAddGymModal}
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
            <span>ثبت باشگاه جدید</span>
          </button>
        </div>
      </div>

      {/* Gyms List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>درحال بارگذاری باشگاه‌ها...</div>
        ) : filteredGyms.length === 0 ? (
          <div className="adm-empty">هیچ باشگاه ورزشی مطابق با جستجو پیدا نشد.</div>
        ) : (
          filteredGyms.map(g => {
            const isActive = g.status === 'active'
            const isPending = g.status === 'pending_contract'
            return (
              <div
                key={g.id}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                  borderRadius: 14,
                  padding: '16px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: 'var(--surface-2)',
                        border: '1px solid var(--sep)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        color: 'var(--label)',
                        fontSize: 15,
                      }}
                    >
                      <Icon name="tag" size={20} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--label)' }}>{g.name}</span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: isActive
                              ? 'color-mix(in srgb, var(--green) 14%, transparent)'
                              : isPending
                              ? 'color-mix(in srgb, var(--yellow) 16%, transparent)'
                              : 'color-mix(in srgb, var(--red) 14%, transparent)',
                            color: isActive ? 'var(--green)' : isPending ? 'var(--yellow)' : 'var(--red)',
                          }}
                        >
                          {isActive ? 'فعال و متصل' : isPending ? 'قرارداد درحال بررسی' : 'معلق'}
                        </span>
                        {g.licensed && (
                          <span style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>✓ دارای مجوز رسمی</span>
                        )}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 2 }}>
                        مدیر: {g.managerName} · {g.city}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      onClick={() => toggleGymStatus(g.id)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: '1px solid var(--sep)',
                        background: isActive ? 'var(--surface-2)' : 'var(--acc)',
                        color: isActive ? 'var(--label-2)' : 'var(--on-acc)',
                      }}
                    >
                      {isActive ? 'تعلیق فعالیت' : 'فعال‌سازی همکاری'}
                    </button>
                    <button
                      onClick={() => deleteGym(g.id, g.name)}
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
                      title="حذف باشگاه"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>

                {/* Facility Telemetry */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: 'var(--surface-2)',
                    fontSize: 12,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--label-3)' }}>ظرفیت همزمان: </span>
                    <strong style={{ color: 'var(--label)' }}>
                      {toPersianDigits(g.hallCapacity || 50)} نفر
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--label-3)' }}>ورزشکاران حاضر: </span>
                    <strong style={{ color: 'var(--green)' }}>
                      {toPersianDigits(g.currentAttendance || 0)} نفر
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--label-3)' }}>مربیان مستقر: </span>
                    <strong style={{ color: 'var(--label)' }}>{toPersianDigits(g.coachCount || 1)} مربی</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--label-3)' }}>پایان قرارداد: </span>
                    <span style={{ color: 'var(--label)' }}>{g.contractUntil || '–'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--label-3)' }}>تلفن ثابت / همراه: </span>
                    <span style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>{g.phone || g.mobile}</span>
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

function AddGymSheet({ close, onSaved }) {
  const toast = useUI(s => s.toast)
  const [name, setName] = useState('')
  const [managerName, setManagerName] = useState('')
  const [city, setCity] = useState('')
  const [phone, setPhone] = useState('')
  const [mobile, setMobile] = useState('')
  const [hallCapacity, setHallCapacity] = useState('60')
  const [contractUntil, setContractUntil] = useState('۱۴۰۵/۱۲/۲۹')
  const [licensed, setLicensed] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return toast('نام مجموعه ورزشی الزامی است.')
    try {
      setSubmitting(true)
      await api('/api/admin/gyms/save', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          managerName: managerName.trim(),
          city: city.trim() || 'تهران',
          phone: phone.trim(),
          mobile: mobile.trim(),
          hallCapacity: Number(hallCapacity) || 50,
          contractUntil: contractUntil.trim(),
          licensed,
          status: 'active',
        })
      })
      toast('مجموعه ورزشی با موفقیت ثبت شد.')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت مجموعه ورزشی')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: '8px 4px', direction: 'rtl' }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>ثبت مجموعه ورزشی جدید</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>نام باشگاه / سالن ورزشی</label>
          <input
            type="text"
            className="input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="مثال: مجموعه ورزشی آریو"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>نام مدیر / مسئول</label>
            <input
              type="text"
              className="input"
              value={managerName}
              onChange={e => setManagerName(e.target.value)}
              placeholder="مثال: آقای محمدی"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>شهر / منطقه</label>
            <input
              type="text"
              className="input"
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="مثال: تهران - ونک"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>تلفن ثابت</label>
            <input
              type="text"
              className="input"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="۰۲۱..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>موبایل مدیر</label>
            <input
              type="text"
              className="input"
              value={mobile}
              onChange={e => setMobile(e.target.value)}
              placeholder="۰۹۱۲..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>ظرفیت سالن (ورزشکار همزمان)</label>
            <input
              type="number"
              className="input"
              value={hallCapacity}
              onChange={e => setHallCapacity(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>تاریخ پایان قرارداد</label>
            <input
              type="text"
              className="input"
              value={contractUntil}
              onChange={e => setContractUntil(e.target.value)}
              placeholder="۱۴۰۵/۱۲/۲۹"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
          <input
            type="checkbox"
            id="licensedCheck"
            checked={licensed}
            onChange={e => setLicensed(e.target.checked)}
          />
          <label htmlFor="licensedCheck" style={{ fontSize: 13, fontWeight: 600, color: 'var(--label)', cursor: 'pointer' }}>
            دارای مجوز رسمی وزارت ورزش و فدراسیون
          </label>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button
            type="submit"
            className="btn primary"
            disabled={submitting}
            style={{ flex: 1, padding: 12, borderRadius: 10, fontWeight: 700 }}
          >
            {submitting ? 'درحال ثبت...' : 'ذخیره مجموعه ورزشی'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={close}
            style={{ padding: 12, borderRadius: 10 }}
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  )
}
