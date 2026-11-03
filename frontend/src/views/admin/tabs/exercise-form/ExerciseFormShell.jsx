import Icon from '@shared/ui/Icon.jsx'

// The modal chrome: backdrop, panel, title header and the segmented tab switcher. The body (the
// form, its tabs and the footer) is passed in as children so the orchestrator keeps the form.
export default function ExerciseFormShell({ existing, activeTab, onSelectTab, onClose, children }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px 8px',
        direction: 'rtl',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 780,
          maxHeight: '94dvh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderRadius: 20,
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--sep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--surface)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                background: 'linear-gradient(135deg, var(--acc), #0284c7)',
                color: 'var(--on-acc, #fff)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name="barbell" size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--label)' }}>
                {existing ? (
                  <span>
                    ویرایش حرکت: <span dir="ltr" style={{ display: 'inline-block' }}>{existing.nameFa || existing.n}</span>
                  </span>
                ) : (
                  'افزودن حرکت جدید به بانک و کاتالوگ'
                )}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                تکمیل تمامی فیلدهای تخصصی، آناتومی و محتوای صفحه جزئیات حرکت
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              color: 'var(--label-2)',
              cursor: 'pointer',
            }}
          >
            <Icon name="x" size={17} />
          </button>
        </div>

        {/* Tab Navigation (Segmented Control) */}
        <div
          style={{
            display: 'flex',
            background: 'var(--surface-2)',
            padding: '6px 8px',
            margin: '12px 14px 0',
            borderRadius: 12,
            border: '1px solid var(--sep)',
            gap: 6,
            overflowX: 'auto',
            scrollbarWidth: 'none',
          }}
        >
          {[
            { id: 'basic', label: '۱. اطلاعات پایه', icon: 'note' },
            { id: 'anatomy', label: '۲. عضلات و آناتومی', icon: 'figureStrength' },
            { id: 'instructions', label: '۳. مراحل و راهنما', icon: 'list' },
            { id: 'media', label: '۴. رسانه و پارامترها', icon: 'play' },
          ].map(tab => {
            const on = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '9px 12px',
                  fontSize: 12.5,
                  fontWeight: on ? 800 : 600,
                  color: on ? 'var(--acc)' : 'var(--label-3)',
                  background: on ? 'var(--surface)' : 'transparent',
                  borderRadius: 9,
                  border: on ? '1px solid var(--sep)' : '1px solid transparent',
                  boxShadow: on ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon name={tab.icon} size={15} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {children}
      </div>
    </div>
  )
}
