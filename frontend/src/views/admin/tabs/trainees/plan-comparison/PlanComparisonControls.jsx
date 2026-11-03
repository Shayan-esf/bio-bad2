import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function PlanComparisonControls({
  trainee,
  allTrainees = [],
  routineBank,
  compareMode,
  setCompareMode,
  selectedHistoryIdx,
  setSelectedHistoryIdx,
  selectedTemplateId,
  setSelectedTemplateId,
  selectedTraineeBId,
  setSelectedTraineeBId,
  activeTab,
  setActiveTab,
}) {
  return (
    <>
      {/* Mode Selector & Controls */}
      <div
        style={{
          padding: '12px 20px',
          borderBottom: '1px solid var(--sep)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          background: 'var(--surface)',
        }}
      >
        {/* Compare Mode Tabs */}
        <div style={{ display: 'flex', gap: 6, background: 'var(--surface-2)', padding: 4, borderRadius: 10 }}>
          {[
            { id: 'history', label: 'تاریخچه نسخه‌ها (Changelog)', icon: 'clock' },
            { id: 'template', label: 'الگوی بانک برنامه‌ها', icon: 'clipboard' },
            { id: 'trainee', label: 'شاگرد دیگر', icon: 'users' },
          ].map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCompareMode(m.id)}
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: compareMode === m.id ? 'var(--surface)' : 'transparent',
                color: compareMode === m.id ? 'var(--acc)' : 'var(--label-2)',
                boxShadow: compareMode === m.id ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              }}
            >
              <Icon name={m.icon} size={14} />
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Target Selector Dropdown */}
        <div style={{ minWidth: 220 }}>
          {compareMode === 'history' && (
            <select
              value={selectedHistoryIdx}
              onChange={e => setSelectedHistoryIdx(Number(e.target.value))}
              style={{
                width: '100%',
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--label)',
              }}
            >
              {(trainee?.planHistory || []).length > 0 ? (
                trainee.planHistory.map((h, idx) => (
                  <option key={idx} value={idx}>
                    نسخه {toPersianDigits(h.version || idx + 1)} ({new Date(h.savedAt).toLocaleDateString('fa-IR')})
                  </option>
                ))
              ) : (
                <option value={0}>تاریخچه ثبت‌شده‌ای موجود نیست</option>
              )}
            </select>
          )}

          {compareMode === 'template' && (
            <select
              value={selectedTemplateId}
              onChange={e => setSelectedTemplateId(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--label)',
              }}
            >
              {routineBank.map(r => (
                <option key={r.id} value={r.id}>
                  {r.nameFa || r.name}
                </option>
              ))}
            </select>
          )}

          {compareMode === 'trainee' && (
            <select
              value={selectedTraineeBId}
              onChange={e => setSelectedTraineeBId(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--label)',
              }}
            >
              {allTrainees
                .filter(t => t.id !== trainee?.id)
                .map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.goal})
                  </option>
                ))}
            </select>
          )}
        </div>
      </div>

      {/* Sub-Tabs: Overview vs Workouts vs Nutrition */}
      <div style={{ display: 'flex', gap: 10, padding: '8px 20px', background: 'var(--surface-2)' }}>
        {[
          { id: 'overview', label: 'تحلیل تطبیقی حجم و تعادل' },
          { id: 'workouts', label: 'مقایسه روزها و حرکات' },
          { id: 'nutrition', label: 'مقایسه تغذیه و مکمل‌ها' },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '5px 12px',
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
    </>
  )
}