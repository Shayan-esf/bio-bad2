import React from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

/**
 * Upgrade gate shown on dedicated /articles routes for Basic (free) users.
 */
export default function ArticlesPaywallCard({ showBack = true }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div
      className="narrow"
      style={{
        direction: isFa ? 'rtl' : 'ltr',
        paddingBottom: 90,
      }}
    >
      {showBack && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 4px 16px',
          }}
        >
          <button
            type="button"
            onClick={() => nav(-1)}
            className="iconbtn"
            style={{ width: 36, height: 36 }}
            aria-label={isFa ? 'بازگشت' : 'Back'}
          >
            <Icon name={isFa ? 'chevron-right' : 'chevron-left'} />
          </button>

          <h1
            style={{
              margin: 0,
              fontSize: 17,
              fontWeight: 800,
              color: 'var(--label)',
            }}
          >
            {isFa ? 'مرکز دانش، مقالات و پادکست‌ها' : 'Knowledge & Podcast Hub'}
          </h1>

          <div style={{ width: 36 }} />
        </div>
      )}

      <div
        className="card"
        style={{
          marginTop: 12,
          padding: '28px 20px',
          borderRadius: 24,
          background: 'linear-gradient(135deg, rgba(2,132,199,0.12), rgba(139,92,246,0.10))',
          border: '1px solid rgba(2,132,199,0.28)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            background: 'rgba(2,132,199,0.16)',
            color: '#0284c7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px',
          }}
        >
          <Icon name="crown" size={26} />
        </div>

        <h2 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 900, color: 'var(--label)' }}>
          {isFa ? 'ویژه مشترکین پلاس و پرو' : 'Exclusive to Plus & Pro'}
        </h2>

        <p style={{ margin: '0 0 20px', fontSize: 13, lineHeight: 1.7, color: 'var(--label-2)' }}>
          {isFa
            ? 'دسترسی به مقالات علمی، وبلاگ‌های تخصصی و پادکست‌های آموزشی بیوپاد فقط برای کاربران اشتراک پلاس و پرو (پریمیوم) فعال است.'
            : 'Access to scientific articles, educational blogs, and audio podcasts is available exclusively for Plus and Pro subscribers.'}
        </p>

        <button
          type="button"
          onClick={() => nav('/settings/subscription')}
          style={{
            width: '100%',
            padding: '13px 18px',
            borderRadius: 14,
            border: 'none',
            background: 'linear-gradient(135deg, #0284c7, #6366f1)',
            color: '#fff',
            fontSize: 13.5,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Icon name="crown" size={16} />
          <span>{isFa ? 'مشاهده پلن‌های پلاس و پرو' : 'View Plus & Pro Plans'}</span>
        </button>
      </div>
    </div>
  )
}
