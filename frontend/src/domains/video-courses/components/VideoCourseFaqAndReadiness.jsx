import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { inputClass, areaClass } from './video-course-form-helpers.js'
import { SectionHeader } from './VideoCourseFormWidgets.jsx'

export function VideoCourseFaqSection({ faqs, setFaqs }) {
  return (
    <section id="vcf-faq" className="space-y-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <SectionHeader
          icon="chat"
          iconBg="#ffedd5"
          iconColor="#f97316"
          title="سوالات متداول"
          subtitle="پاسخ به تردیدهای رایج پیش از ثبت‌نام"
        />
        <button
          type="button"
          onClick={() => setFaqs(list => [...list, { q: '', a: '' }])}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-[var(--surface-3)] px-3 text-[11px] font-black text-[var(--label)]"
        >
          <Icon name="plus" size={13} />
          <span>افزودن</span>
        </button>
      </div>

      {faqs.length === 0 && <p className="m-0 text-[11.5px] font-bold text-[var(--label-3)]">سوالی ثبت نشده است.</p>}

      {faqs.map((faq, index) => (
        <div key={index} className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
          <div className="flex items-center gap-2">
            <input
              value={faq.q}
              onChange={event => setFaqs(list => list.map((item, i) => (i === index ? { ...item, q: event.target.value } : item)))}
              className={inputClass}
              maxLength={200}
              placeholder="سوال"
            />
            <button
              type="button"
              onClick={() => setFaqs(list => list.filter((_, i) => i !== index))}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
              aria-label="حذف سوال"
            >
              <Icon name="xmark" size={14} />
            </button>
          </div>
          <textarea
            value={faq.a}
            onChange={event => setFaqs(list => list.map((item, i) => (i === index ? { ...item, a: event.target.value } : item)))}
            rows={2}
            className={areaClass}
            maxLength={1000}
            placeholder="پاسخ"
          />
        </div>
      ))}
    </section>
  )
}

export function VideoCourseReadinessChecklist({ readiness }) {
  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="sparkles" size={16} className="text-[var(--brand-blue)]" />
          <span className="text-[13px] font-black text-[var(--label)]">آمادگی انتشار دوره</span>
        </div>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-black"
          style={
            readiness.percent >= 80
              ? { backgroundColor: '#eaf9f1', color: '#15803d' }
              : { backgroundColor: '#fef3c7', color: '#b45309' }
          }
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: readiness.percent >= 80 ? '#22c55e' : '#f59e0b' }}
          />
          <span>{toPersianDigits(readiness.done)} از {toPersianDigits(readiness.total)}</span>
        </span>
      </div>

      <ul className="m-0 mt-3 grid list-none gap-1.5 p-0 sm:grid-cols-2">
        {readiness.checks.map(item => (
          <li
            key={item.id}
            className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-[11px] font-bold ${
              item.ok ? 'bg-[#eaf9f1]/60 text-[#15803d] dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
            }`}
          >
            <Icon name={item.ok ? 'checkCircle' : 'info'} size={13} className="shrink-0" />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
