import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/persian-date.js'
import { formatClock } from '@domains/nutrition/lib/fasting/fasting.js'

const STAGES_FA = [
  { id: 'digest', range: '۰ تا ۴ ساعت', minH: 0, maxH: 4, title: 'هضم و جذب غذا', desc: 'انسولین بالاست و بدن از انرژی وعدهٔ آخر استفاده می‌کند.' },
  { id: 'glycogen', range: '۴ تا ۱۲ ساعت', minH: 4, maxH: 12, title: 'مصرف قند ذخیره', desc: 'قند خون و انسولین کاهش می‌یابد و بدن سراغ گلیکوژن می‌رود.' },
  { id: 'fatburn', range: '۱۲ تا ۱۶ ساعت', minH: 12, maxH: 16, title: 'شروع چربی‌سوزی', desc: 'بدن برای تأمین انرژی به سراغ ذخایر چربی می‌رود.' },
  { id: 'autophagy', range: '۱۶+ ساعت', minH: 16, maxH: 999, title: 'بازسازی سلولی', desc: 'استراحت کامل گوارش و افزایش ترمیم سلولی (اتوفاژی).' },
]

const STAGES_EN = [
  { id: 'digest', range: '0–4h', minH: 0, maxH: 4, title: 'Digestion', desc: 'Insulin is elevated as the body absorbs your last meal.' },
  { id: 'glycogen', range: '4–12h', minH: 4, maxH: 12, title: 'Glycogen burn', desc: 'Insulin drops and stored glucose fuels your energy.' },
  { id: 'fatburn', range: '12–16h', minH: 12, maxH: 16, title: 'Fat burning', desc: 'The body shifts toward burning stored fat for fuel.' },
  { id: 'autophagy', range: '16h+', minH: 16, maxH: 999, title: 'Cellular renewal', desc: 'Digestive rest and deeper cellular cleanup.' },
]

function getDailyTip({ running, phase, elapsedHours, goalReached, isFa }) {
  if (!running) {
    return isFa
      ? {
          title: 'آمادهٔ شروع ناشتایی',
          body: 'آخرین وعدهٔ پیش از شروع فست را با پروتئین و فیبر کافی بخور تا در ساعات اولیه احساس گرسنگی کمتری داشته باشی.',
          tags: ['پروتئین کافی پیش از شروع', 'آب منظم', 'خواب باکیفیت'],
        }
      : {
          title: 'Ready to start',
          body: 'Include enough protein and fiber in your pre-fast meal to stay fuller longer.',
          tags: ['Protein-rich meal', 'Stay hydrated', 'Good sleep'],
        }
  }

  if (phase === 'eat') {
    return isFa
      ? {
          title: 'توصیهٔ بازهٔ سیری (تغذیه)',
          body: 'روزه را با وعده‌ای سبک، پرپروتئین و همراه با سبزیجات بشکن. از پرخوری ناگهانی و قندهای ساده در شروع بازهٔ سیری پرهیز کن.',
          tags: ['شروع با پروتئین و فیبر', 'پرهیز از قند ساده', 'جبران آب و الکترولیت'],
        }
      : {
          title: 'Eating window tip',
          body: 'Break your fast gently with protein and fiber; avoid heavy refined sugars right away.',
          tags: ['Protein first', 'Whole foods', 'Hydrate well'],
        }
  }

  if (goalReached) {
    return isFa
      ? {
          title: 'به هدف ناشتایی رسیدی',
          body: 'بدنت الان در اوج چربی‌سوزی است. هر زمان آماده بودی، ناشتایی را با آب و یک وعدهٔ متعادل و پرپروتئین باز کن.',
          tags: ['وعدهٔ متعادل', 'آب قبل از غذا', 'آرام غذا بخور'],
        }
      : {
          title: 'Goal reached',
          body: 'You hit your fasting target. Break your fast with water and a balanced, protein-rich meal.',
          tags: ['Balanced meal', 'Water first', 'Eat slowly'],
        }
  }

  if (elapsedHours >= 12) {
    return isFa
      ? {
          title: 'وارد فاز چربی‌سوزی شدی',
          body: 'اگر احساس گرسنگی موجی داشتی، یک لیوان آب یا چای/قهوهٔ ساده بدون شکر بنوش؛ موج گرسنگی معمولاً بعد از ۱۵ تا ۲۰ دقیقه فروکش می‌کند.',
          tags: ['آب یا الکترولیت', 'قهوه/چای تلخ مجاز', 'پیاده‌روی سبک'],
        }
      : {
          title: 'Fat-burning zone',
          body: 'If hunger comes in waves, drink water or plain tea/coffee; cravings usually pass within 15–20 minutes.',
          tags: ['Water / electrolytes', 'Plain tea or coffee', 'Light walk'],
        }
  }

  return isFa
    ? {
        title: 'ساعات اولیهٔ ناشتایی',
        body: 'نوشیدن آب، چای یا قهوهٔ بدون کالری در طول ناشتایی کاملاً مجاز است و به حفظ تمرکز و کاهش اشتها کمک می‌کند.',
        tags: ['آب آزاد است', 'چای و قهوه بدون قند', 'بدون کالری'],
      }
    : {
        title: 'Early fasting hours',
        body: 'Water, plain tea, and black coffee are fine and help keep appetite steady.',
        tags: ['Water allowed', 'Unsweetened tea/coffee', 'Zero calories'],
      }
}

export default function FastingTodayInsights({ w, activeProtocol, now, isFa }) {
  const running = Boolean(w?.startMs)
  const eating = running && w.phase === 'eat'
  const elapsedHours = running && w.phase === 'fast' ? (w.elapsedMs || 0) / 3600000 : 0
  const stages = isFa ? STAGES_FA : STAGES_EN

  // Calculate Satiety / Eating Window (بازه سیری) start & end clocks
  const eatStartMs = !running
    ? now + activeProtocol.fastHours * 3600000
    : eating
      ? w.startMs
      : w.endMs
  const eatEndMs = !running
    ? eatStartMs + activeProtocol.eatHours * 3600000
    : eating
      ? w.eatEndMs
      : eatStartMs + activeProtocol.eatHours * 3600000

  const eatStartClock = formatClock(eatStartMs, { isFa, nowMs: now }).text
  const eatEndClock = formatClock(eatEndMs, { isFa, nowMs: now }).text
  const fastPct = Math.round((activeProtocol.fastHours / 24) * 100)
  const eatPct = 100 - fastPct

  const activeStage = running && w.phase === 'fast'
    ? stages.find(s => elapsedHours >= s.minH && elapsedHours < s.maxH) || stages[0]
    : null
  const tip = getDailyTip({ running, phase: w?.phase, elapsedHours, goalReached: w?.goalReached, isFa })

  return (
    <div className="space-y-4">
      {/* 1. Eating / Satiety Window Schedule (بازه سیری) */}
      <section className="card p-4" aria-label={isFa ? 'زمان‌بندی بازه سیری و ناشتایی' : 'Eating & fasting window'}>
        <header className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CardIcon name="utensils" tone="blue" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-[var(--label)]">
                {isFa ? 'بازهٔ سیری و تغذیه امروز' : 'Today’s eating window'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                {eating
                  ? (isFa ? 'هم‌اکنون در بازهٔ سیری و غذاخوردن هستی' : 'You are currently in your eating window')
                  : running
                    ? (isFa ? 'زمان مجاز غذاخوردن پس از پایان ناشتایی' : 'When your eating window opens today')
                    : (isFa ? 'در صورت شروع از الان، بازهٔ سیری در این ساعت است' : 'If you start now, your eating window will be')}
              </p>
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-black ${
            eating
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
          }`}>
            {eating
              ? (isFa ? 'باز است' : 'Open now')
              : (isFa ? `${fa(activeProtocol.eatHours)} ساعت سیری` : `${activeProtocol.eatHours}h window`)}
          </span>
        </header>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-emerald-500/[0.08] px-3 py-2.5">
            <span className="block text-[10.5px] text-[var(--label-2)]">{isFa ? 'شروع بازهٔ سیری' : 'Eating starts'}</span>
            <strong className="mt-1 block text-xs font-black text-emerald-700 dark:text-emerald-300">{eatStartClock}</strong>
          </div>
          <div className="rounded-xl bg-blue-500/[0.07] px-3 py-2.5">
            <span className="block text-[10.5px] text-[var(--label-2)]">{isFa ? 'پایان بازهٔ سیری' : 'Eating ends'}</span>
            <strong className="mt-1 block text-xs font-black text-blue-700 dark:text-blue-300">{eatEndClock}</strong>
          </div>
        </div>

        {/* 24-hour visual split */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[10.5px] font-bold text-[var(--label-2)]">
            <span>{isFa ? `ناشتایی (${fa(activeProtocol.fastHours)} ساعت)` : `Fast (${activeProtocol.fastHours}h)`}</span>
            <span>{isFa ? `سیری / تغذیه (${fa(activeProtocol.eatHours)} ساعت)` : `Eat (${activeProtocol.eatHours}h)`}</span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
            <div className="h-full bg-blue-600 dark:bg-blue-400" style={{ width: `${fastPct}%` }} />
            <div className="h-full bg-emerald-500 dark:bg-emerald-400" style={{ width: `${eatPct}%` }} />
          </div>
        </div>
      </section>

      {/* 2. Metabolic Stages Timeline (فازهای بدنی ناشتایی) */}
      <section className="card p-4" aria-label={isFa ? 'مراحل بدنی ناشتایی' : 'Fasting body stages'}>
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CardIcon name="flame" tone="blue" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-[var(--label)]">
                {isFa ? 'وضعیت متابولیک بدن' : 'Metabolic stage'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                {activeStage
                  ? activeStage.title
                  : eating
                    ? (isFa ? 'در بازهٔ سیری و تأمین انرژی' : 'Fueling & recovery window')
                    : (isFa ? 'مراحل بدن در طول ناشتایی' : 'What happens as you fast')}
              </p>
            </div>
          </div>
          {activeStage && (
            <span className="shrink-0 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10.5px] font-black text-blue-700 dark:text-blue-300">
              {activeStage.range}
            </span>
          )}
        </header>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {stages.map(stage => {
            const isCurrent = activeStage?.id === stage.id
            const passed = running && w.phase === 'fast' && elapsedHours >= stage.maxH
            return (
              <div
                key={stage.id}
                className={`rounded-xl border p-2.5 transition-colors ${
                  isCurrent
                    ? 'border-blue-600 bg-blue-500/12'
                    : passed
                      ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                      : 'border-(--sep) bg-(--surface-2)'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10.5px] font-bold">
                  <span className={isCurrent ? 'text-blue-700 dark:text-blue-300' : 'text-[var(--label-2)]'}>
                    {stage.range}
                  </span>
                  {isCurrent && (
                    <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[9px] font-black text-white">
                      {isFa ? 'الان' : 'Now'}
                    </span>
                  )}
                  {passed && <Icon name="check" size={12} className="text-emerald-600 dark:text-emerald-400" />}
                </div>
                <div className="mt-1 text-xs font-black text-[var(--label)]">{stage.title}</div>
                <p className="m-0 mt-0.5 text-[10.5px] leading-4 text-[var(--label-2)]">{stage.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* 3. Actionable Daily Tip (توصیه امروز) */}
      <section className="card mb-4 p-4" aria-label={isFa ? 'توصیه امروز فستینگ' : 'Today fasting tip'}>
        <header className="flex items-center gap-2.5">
          <CardIcon name="sparkles" tone="blue" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-[var(--label)]">{tip.title}</h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              {isFa ? 'توصیهٔ عملی متناسب با وضعیت فعلی تو' : 'Actionable guidance for your current phase'}
            </p>
          </div>
        </header>

        <p className="mb-0 mt-3 text-xs leading-6 text-[var(--label)]">{tip.body}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {tip.tags.map(tag => (
            <span
              key={tag}
              className="rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}
