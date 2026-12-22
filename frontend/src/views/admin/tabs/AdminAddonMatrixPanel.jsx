import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { BIOPOD_ADDONS, ADDON_GROUPS } from '@domains/addons/lib/addons-data.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AdminAddonMatrixPanel({
  addonSearch, setAddonSearch,
  addonTierFilter, setAddonTierFilter,
  basicCount, plusOnlyCount, premiumOnlyCount,
  filteredAddons, getTierStatusMeta,
  dirtyAddons, savingAddons, getEffectiveTiers,
  handleResetModuleTiers, handleSetAllAddons, handleSaveModuleTiers,
  handleSetAddonPreset, handleToggleAddonTier,
}) {
  return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 1. Summary KPIs for Addon Matrix */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div className="card" style={{ margin: 0, padding: '14px 18px', background: 'var(--surface)' }}>
              <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>کل ماژول‌های فعال کلاینت</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--label)', marginTop: 4 }}>
                {toPersianDigits(BIOPOD_ADDONS.length)} ماژول
              </div>
            </div>

            <div className="card" style={{ margin: 0, padding: '14px 18px', background: 'var(--surface)' }}>
              <div style={{ fontSize: 11.5, color: '#10b981', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
                <span>رایگان برای همه (پلن پایه)</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#10b981', marginTop: 4 }}>
                {toPersianDigits(basicCount)} ماژول
              </div>
            </div>

            <div className="card" style={{ margin: 0, padding: '14px 18px', background: 'var(--surface)' }}>
              <div style={{ fontSize: 11.5, color: '#0284c7', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0284c7' }} />
                <span>اشتراک پلاس به بالا</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#0284c7', marginTop: 4 }}>
                {toPersianDigits(plusOnlyCount)} ماژول
              </div>
            </div>

            <div className="card" style={{ margin: 0, padding: '14px 18px', background: 'var(--surface)' }}>
              <div style={{ fontSize: 11.5, color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#8b5cf6' }} />
                <span>انحصاری پلن پریمیوم (VIP)</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#8b5cf6', marginTop: 4 }}>
                {toPersianDigits(premiumOnlyCount)} ماژول
              </div>
            </div>
          </div>

          {/* 2. Control Toolbar & Filters */}
          <div className="card" style={{ margin: 0, padding: '16px 20px', borderColor: dirtyAddons ? '#0284c7' : undefined }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>ماتریس تخصیص ماژول‌ها به پلن‌ها (تیک سه‌تایی)</span>
                  {dirtyAddons && (
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 999, background: 'rgba(2, 132, 199, 0.15)', color: '#0284c7', fontWeight: 800 }}>
                      تغییرات ذخیره‌نشده
                    </span>
                  )}
                </h3>
                <div className="adm-lead" style={{ margin: '4px 0 0' }}>
                  برای هر ماژول مشخص کنید کدام پلن‌ها (پایه، پلاس، پریمیوم) مجاز به استفاده هستند.
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleResetModuleTiers}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                    color: 'var(--label-2)',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Icon name="arrowRotateLeft" size={13} />
                  <span>پیش‌فرض کارخانه</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSetAllAddons('all_free')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: '#10b981',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Icon name="check" size={13} />
                  <span>آزادسازی همه برای پایه</span>
                </button>

                <button
                  type="button"
                  disabled={savingAddons}
                  onClick={handleSaveModuleTiers}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 10,
                    border: 'none',
                    background: dirtyAddons ? '#0284c7' : 'var(--surface-3)',
                    color: dirtyAddons ? '#ffffff' : 'var(--label-3)',
                    fontSize: 13,
                    fontWeight: 800,
                    cursor: savingAddons ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: dirtyAddons ? '0 4px 14px rgba(2, 132, 199, 0.35)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon name="check" size={14} />
                  <span>{savingAddons ? 'در حال ثبت...' : 'ذخیره ماتریس دسترسی'}</span>
                </button>
              </div>
            </div>

            {/* Filters Row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, borderTop: '1px solid var(--sep)', paddingTop: 14 }}>
              {/* Plan filter chips */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 700 }}>فیلتر پلن:</span>
                {[
                  { id: 'all', label: `همه (${toPersianDigits(BIOPOD_ADDONS.length)})` },
                  { id: 'basic', label: `رایگان پایه (${toPersianDigits(basicCount)})` },
                  { id: 'plus', label: `پلاس (${toPersianDigits(plusOnlyCount)})` },
                  { id: 'premium', label: `پریمیوم (${toPersianDigits(premiumOnlyCount)})` },
                ].map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAddonTierFilter(f.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--sep)',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: addonTierFilter === f.id ? 'var(--acc)' : 'var(--surface-2)',
                      color: addonTierFilter === f.id ? 'var(--on-acc)' : 'var(--label-2)',
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Search box */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 240, flex: '1 1 240px' }}>
                <Icon name="magnifier" size={14} style={{ color: 'var(--label-3)' }} />
                <input
                  type="text"
                  value={addonSearch}
                  onChange={e => setAddonSearch(e.target.value)}
                  placeholder="جستجوی نام یا شناسه ماژول..."
                  style={{
                    width: '100%',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    borderRadius: 10,
                    padding: '7px 12px',
                    fontSize: 12,
                    color: 'var(--label)',
                    outline: 'none',
                  }}
                />
              </div>
            </div>
          </div>

          {/* 3. Addon Cards Matrix Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
            {filteredAddons.map(addon => {
              const currentTiers = getEffectiveTiers(addon.id)
              const statusMeta = getTierStatusMeta(currentTiers)

              return (
                <div
                  key={addon.id}
                  style={{
                    padding: 16,
                    borderRadius: 16,
                    background: 'var(--surface)',
                    border: '1px solid var(--sep)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {/* Header Row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: statusMeta.bg,
                            color: statusMeta.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Icon name={addon.icon || 'star'} size={18} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                            {addon.name}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                            {addon.englishName}
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          padding: '3px 9px',
                          borderRadius: 999,
                          background: statusMeta.bg,
                          color: statusMeta.color,
                          border: `1px solid ${statusMeta.border}`,
                          flexShrink: 0,
                        }}
                      >
                        {statusMeta.badge}
                      </span>
                    </div>

                    {/* Tagline */}
                    <div style={{ fontSize: 12.5, color: 'var(--label-2)', lineHeight: 1.45 }}>
                      {addon.tagline}
                    </div>
                  </div>

                  {/* 3-Tier Checkbox Selector Panel ("تیک سه‌تایی") */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      padding: 12,
                      borderRadius: 12,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--label)' }}>
                        پلن‌های مجاز (تیک سه‌تایی):
                      </span>

                      {/* Quick 1-click Preset Pills */}
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          onClick={() => handleSetAddonPreset(addon.id, 'all')}
                          style={{
                            padding: '2px 6px',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 700,
                            background: 'rgba(16, 185, 129, 0.1)',
                            color: '#10b981',
                            border: '1px solid rgba(16, 185, 129, 0.25)',
                            cursor: 'pointer',
                          }}
                          title="فعال برای همه پلن‌ها"
                        >
                          همه
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetAddonPreset(addon.id, 'plus')}
                          style={{
                            padding: '2px 6px',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 700,
                            background: 'rgba(2, 132, 199, 0.1)',
                            color: '#0284c7',
                            border: '1px solid rgba(2, 132, 199, 0.25)',
                            cursor: 'pointer',
                          }}
                          title="پلاس و پریمیوم"
                        >
                          پلاس+
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetAddonPreset(addon.id, 'premium')}
                          style={{
                            padding: '2px 6px',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 700,
                            background: 'rgba(139, 92, 246, 0.1)',
                            color: '#8b5cf6',
                            border: '1px solid rgba(139, 92, 246, 0.25)',
                            cursor: 'pointer',
                          }}
                          title="فقط پریمیوم"
                        >
                          پریمیوم
                        </button>
                      </div>
                    </div>

                    {/* 3 Interactive Tier Checkboxes */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                      {[
                        { id: 'basic', label: 'پایه', color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)' },
                        { id: 'plus', label: 'پلاس', color: '#0284C7', bg: 'rgba(2, 132, 199, 0.12)' },
                        { id: 'premium', label: 'پریمیوم', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.12)' },
                      ].map(tierOption => {
                        const isChecked = currentTiers.includes(tierOption.id)
                        return (
                          <button
                            key={tierOption.id}
                            type="button"
                            onClick={() => handleToggleAddonTier(addon.id, tierOption.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 6,
                              padding: '7px 8px',
                              borderRadius: 8,
                              border: `1.5px solid ${isChecked ? tierOption.color : 'var(--sep)'}`,
                              background: isChecked ? tierOption.bg : 'var(--surface)',
                              color: isChecked ? tierOption.color : 'var(--label-3)',
                              fontWeight: 800,
                              fontSize: 12,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <span
                              style={{
                                width: 15,
                                height: 15,
                                borderRadius: 4,
                                border: `1.5px solid ${isChecked ? tierOption.color : 'var(--label-3)'}`,
                                background: isChecked ? tierOption.color : 'transparent',
                                color: '#ffffff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 10,
                                flexShrink: 0,
                              }}
                            >
                              {isChecked && '✓'}
                            </span>
                            <span>{tierOption.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--sep)', paddingTop: 10, fontSize: 11.5, color: 'var(--label-3)' }}>
                    <span>نصب‌ها: {toPersianDigits(addon.installs || 0)} کاربر</span>
                    <span style={{ fontFamily: 'monospace', fontSize: 11 }}>{addon.id}</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Floating Sticky Save Bar (appears when changes are unsaved) */}
          {dirtyAddons && (
            <div
              style={{
                position: 'fixed',
                bottom: 24,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--surface)',
                border: '1px solid #0284c7',
                borderRadius: 16,
                padding: '10px 20px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
                zIndex: 90,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                تغییرات ماتریس پلن‌های ماژول ذخیره نشده است.
              </div>
              <button
                type="button"
                disabled={savingAddons}
                onClick={handleSaveModuleTiers}
                style={{
                  padding: '8px 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#0284c7',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: savingAddons ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)',
                }}
              >
                <Icon name="check" size={14} />
                <span>{savingAddons ? 'در حال ثبت...' : 'ذخیره تغییرات'}</span>
              </button>
            </div>
          )}
        </div>
  )
}
