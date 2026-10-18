import React from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

/**
 * HealthComingSoonModalSheet
 * Bottom sheet modal presented when clicking cards whose detail view is in development
 */
export default function HealthComingSoonModalSheet({
  feature = {
    label: 'شاخص سلامت',
    icon: 'activity',
    tone: 'emerald',
    metricValue: null,
    metricSub: null,
  },
  close,
  isFa = true,
  onOpenSettings,
}) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={close}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          backgroundColor: 'var(--surface)',
          borderTopLeftRadius: '28px',
          borderTopRightRadius: '28px',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.2)',
          overflowY: 'auto',
          padding: '16px 20px 28px',
          color: 'var(--label)',
          direction: isFa ? 'rtl' : 'ltr',
          animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Grab Handle */}
        <div
          style={{
            width: 40,
            height: 4,
            borderRadius: 999,
            backgroundColor: 'var(--border)',
            margin: '0 auto 16px',
          }}
        />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CardIcon name={feature.icon || 'activity'} tone={feature.tone || 'emerald'} size="md" />
            <div>
              <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: 'var(--label)', letterSpacing: '-0.02em' }}>
                {isFa ? (feature.reason === 'disconnected' ? 'اتصال سرویس سلامت' : `جزئیات ${feature.label}`) : (feature.reason === 'disconnected' ? 'Health Connect Sync' : `${feature.label} Details`)}
              </h2>
              <div style={{ marginTop: 4 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '2px 8px',
                    borderRadius: 999,
                    fontSize: '11px',
                    fontWeight: 800,
                    backgroundColor: feature.reason === 'disconnected' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(139, 92, 246, 0.12)',
                    color: feature.reason === 'disconnected' ? '#EF4444' : '#8B5CF6',
                    border: `1px solid ${feature.reason === 'disconnected' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(139, 92, 246, 0.25)'}`,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: feature.reason === 'disconnected' ? '#EF4444' : '#8B5CF6',
                    }}
                  />
                  {feature.reason === 'disconnected'
                    ? (isFa ? 'سرویس وصل نیست و به زودی وصل می‌شود' : 'Service Disconnected')
                    : (isFa ? 'به زودی تکمیل می‌شود' : 'Coming Soon')}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--label-2)',
            }}
            title={isFa ? 'بستن' : 'Close'}
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="xmark" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Metric Highlight (if available) */}
        {feature.metricValue && (
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 18,
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: 'var(--label-2)', fontWeight: 600 }}>
                {isFa ? 'آخرین مقدار ثبت‌شده' : 'Latest Telemetry'}
              </div>
              <div style={{ fontSize: '20px', fontWeight: 900, color: 'var(--label)', marginTop: 2 }}>
                {feature.metricValue}
              </div>
            </div>
            {feature.metricSub && (
              <div style={{ textAlign: isFa ? 'left' : 'right' }}>
                <span style={{ fontSize: '11px', color: 'var(--label-2)', fontWeight: 600, display: 'block' }}>
                  {isFa ? 'شاخص وضعیت' : 'Status'}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#8B5CF6', marginTop: 2, display: 'block' }}>
                  {feature.metricSub}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Informational Hero Card / Modal Box */}
        <div
          style={{
            padding: '16px',
            borderRadius: 20,
            backgroundColor: 'var(--surface-2)',
            border: '1px solid var(--border)',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Icon
              name={feature.reason === 'disconnected' ? 'sensors' : 'sparkles'}
              style={{ fontSize: 16, color: feature.reason === 'disconnected' ? '#EF4444' : '#8B5CF6' }}
            />
            <span style={{ fontSize: '13.5px', fontWeight: 800, color: 'var(--label)' }}>
              {feature.reason === 'disconnected'
                ? (isFa ? 'سرویس وصل نیست و به زودی وصل می‌شود' : 'Service Disconnected')
                : (isFa ? 'این صفحه به زودی تکمیل می‌شود' : 'Coming Soon in Development')}
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: '12.5px',
              lineHeight: 1.6,
              color: 'var(--label-2)',
              fontWeight: 500,
            }}
          >
            {feature.reason === 'disconnected'
              ? (isFa
                  ? `اتصال به سرویس داده‌های سلامت یا ساعت هوشمند برقرار نیست. برای دریافت خودکار شاخص‌های «${feature.label}»، وارد تنظیمات سلامت شوید تا ارتباط با سنسورها برقرار گردد.`
                  : `Health Connect is not currently connected. Open health settings to enable sensor sync for "${feature.label}".`)
              : isFa
              ? `صفحه اختصاصی و تحلیل جامع «${feature.label}» در حال توسعه است و به زودی با نمودارهای زمانی ۲۴ ساعته، پایش لحظه‌ای و توصیه‌های هوشمند تمرینی تکمیل خواهد شد.`
              : `Dedicated deep analytics for "${feature.label}" is currently in development and will arrive in the upcoming update with 24h charts and guidance.`}
          </p>
        </div>

        {/* Feature Preview Capabilities */}
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              fontSize: '11.5px',
              fontWeight: 800,
              color: 'var(--label-2)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: 10,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Icon name="sparkles" style={{ fontSize: 13, color: 'var(--primary)' }} />
            <span>{isFa ? 'امکانات اختصاصی این صفحه' : 'Planned Features'}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 14,
                backgroundColor: 'var(--surface-card, var(--surface))',
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 10,
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                  color: '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name="activity" style={{ fontSize: 13 }} />
              </div>
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--label)' }}>
                {isFa ? 'نمودارهای زمانی ۲۴ ساعته و روند میانگین هفتگی' : '24h telemetry charts and weekly baseline trends'}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 14,
                backgroundColor: 'var(--surface-card, var(--surface))',
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 10,
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  color: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name="bolt" style={{ fontSize: 13 }} />
              </div>
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--label)' }}>
                {isFa ? 'تحلیل بالینی، سطح خستگی عصبی و ریکاوری بافت‌ها' : 'Autonomic nervous recovery and fatigue indicators'}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 14,
                backgroundColor: 'var(--surface-card, var(--surface))',
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 10,
                  backgroundColor: 'rgba(245, 158, 11, 0.1)',
                  color: '#F59E0B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name="sensors" style={{ fontSize: 13 }} />
              </div>
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--label)' }}>
                {isFa ? 'هشدارهای نوسان غیرعادی و همگام‌سازی لحظه‌ای ساعت' : 'Abnormal spike alerts and live smartwatch telemetry'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10 }}>
          {feature.reason === 'disconnected' && onOpenSettings && (
            <button
              type="button"
              onClick={() => {
                if (onOpenSettings) onOpenSettings()
              }}
              style={{
                flex: 1,
                padding: '13px 18px',
                borderRadius: 14,
                backgroundColor: 'var(--primary-action, #0A090A)',
                color: 'var(--on-primary, #FFFFFF)',
                fontWeight: 800,
                fontSize: '13.5px',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Icon name="gear" style={{ fontSize: 15 }} />
              <span>{isFa ? 'تنظیمات سلامت' : 'Health Settings'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={close}
            style={{
              flex: 1,
              padding: '13px 18px',
              borderRadius: 14,
              backgroundColor: feature.reason === 'disconnected' ? 'var(--surface-2)' : 'var(--primary-action, #0A090A)',
              color: feature.reason === 'disconnected' ? 'var(--label)' : 'var(--on-primary, #FFFFFF)',
              fontWeight: 800,
              fontSize: '13.5px',
              border: feature.reason === 'disconnected' ? '1px solid var(--border)' : 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <span>{isFa ? 'متوجه شدم' : 'Got It'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
