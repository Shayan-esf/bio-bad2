import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CyclePetal3dSvg from '../../components/CyclePetal3dSvg.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function MenstrualCycleCard({
  currentDay = 14,
  cycleLength = 28,
  phase = 'ovulation',
  hasData = currentDay != null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && currentDay != null
  const progressPct = isAvailable ? Math.min(100, Math.round((currentDay / cycleLength) * 100)) : 0
  const remainingDays = isAvailable ? cycleLength - currentDay : null

  const phaseConfig = {
    follicular: {
      name: isFa ? 'فاز فولیکولار' : 'Follicular Phase',
      color: '#EC4899',
      insight: isFa
        ? 'افزایش استروژن؛ حساسیت بالا به انسولین و زمان عالی هایپرتروفی'
        : 'Estrogen rising; high insulin sensitivity and recovery',
      strategy: isFa ? 'تمرین سنگین' : 'Heavy Lift',
    },
    ovulation: {
      name: isFa ? 'پنجره تخمک‌گذاری' : 'Ovulation Window',
      color: '#F43F5E',
      insight: isFa
        ? 'اوج توان انفجاری عصبی-عضلانی؛ پنجره طلایی ثبت رکورد'
        : 'Peak neuromuscular power; prime window for personal records',
      strategy: isFa ? 'ثبت رکورد' : 'Peak Power',
    },
    luteal: {
      name: isFa ? 'فاز لوتئال' : 'Luteal Phase',
      color: '#A855F7',
      insight: isFa
        ? 'برتری پروژسترون؛ تمرکز بر تکرارهای کنترل‌شده و هیدراتاسیون'
        : 'Progesterone dominant; focus on steady tempo and hydration',
      strategy: isFa ? 'حجم متوسط' : 'Moderate Vol',
    },
    menstrual: {
      name: isFa ? 'دوره قاعدگی' : 'Menstrual Phase',
      color: '#FB7185',
      insight: isFa
        ? 'هورمون‌ها در سطح پایه؛ تمرکز بر حرکات کششی، موبیلیتی و ریکاوری'
        : 'Low hormone baseline; prioritize mobility and active recovery',
      strategy: isFa ? 'ریکاوری فعال' : 'Deload & Mob',
    },
  }

  const currentPhase = phaseConfig[phase] || phaseConfig.ovulation

  const insightText = !isAvailable
    ? (isFa ? 'تقویم سیکل فیزیولوژیک جهت تطبیق هوشمند بار تمرین و تغذیه با فاز هورمونی' : 'Periodization & training adaptations sync with cycle calendar')
    : currentPhase.insight

  return (
    <div
      className="card pink"
      data-tone="pink"
      onClick={onClick}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <CardIcon name="flower" tone="pink" size="md" />
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 800,
                color: 'var(--label)',
                letterSpacing: '-0.02em',
              }}
            >
              {isFa ? 'سلامت زنان و چرخه فیزیولوژیک' : "Women's Health & Cycle"}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa ? 'هماهنگی بار تمرینی و تغذیه با فاز هورمونی' : 'Hormone-adaptive training & metabolic periodization')
                : (isFa ? 'هنوز چرخه‌ای ثبت نشده است' : 'No cycle data registered')}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (onClick) onClick()
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات چرخه' : 'View cycle details'}
          aria-label={isFa ? 'مشاهده جزئیات چرخه' : 'View cycle details'}
        >
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Primary Metric & Health Insight Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          margin: '4px 0 14px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: 'var(--label)',
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
              }}
            >
              {isAvailable ? (isFa ? `روز ${toPersianDigits(currentDay)} از ${toPersianDigits(cycleLength)}` : `Day ${currentDay} of ${cycleLength}`) : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              {isFa ? 'چرخه هورمونی' : 'Cycle day'}
            </span>
          </div>

          <div
            style={{
              marginTop: 6,
              fontSize: 12.5,
              fontWeight: 500,
              color: 'var(--label-2)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {insightText}
          </div>
        </div>

        <CyclePetal3dSvg day={isAvailable ? currentDay : null} totalDays={cycleLength} phase={phase} label={isFa ? 'طی چرخه' : 'Progress'} size={86} />
      </div>

      {/* 4. Sub-metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
        }}
      >
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'فاز هورمونی' : 'Phase'}
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 800, color: isAvailable ? currentPhase.color : 'var(--label-2)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
            {isAvailable ? currentPhase.name : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'روز تا دوره بعد' : 'Remaining'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && remainingDays != null ? `${toPersianDigits(remainingDays)} ${isFa ? 'روز' : 'days'}` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'راهبرد تمرین' : 'Strategy'}
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 800, color: isAvailable ? '#10B981' : 'var(--label-2)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
            {isAvailable ? currentPhase.strategy : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
