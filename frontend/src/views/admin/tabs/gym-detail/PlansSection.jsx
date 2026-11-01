import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Block } from '../GymDetailsPrimitives.jsx'

export default function PlansSection({ plans, patchPlan, removePlan, addPlan }) {
  return (
      <Block
        icon="creditCard"
        title="مدیریت پلن‌ها و تعرفه‌های شهریه باشگاه"
        hint="تعریف انواع پکیج‌های عضویت (ماهانه، فصلی، VIP، جلسه‌ای) همراه با قیمت و خدمات"
        tone="emerald"
      >
        <div className="space-y-3">
          {plans.map((plan, index) => (
            <div
              key={plan.id || index}
              className={`p-3.5 rounded-2xl border space-y-3 bg-[var(--surface)] shadow-xs ${
                plan.isVip ? 'border-amber-500/40 bg-amber-500/[0.04]' : 'border-[var(--sep)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black ${
                    plan.isVip ? 'bg-amber-500 text-stone-950' : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                  }`}>
                    {toPersianDigits(index + 1)}
                  </span>
                  <span className="text-xs font-black text-[var(--label)]">
                    {plan.title || 'طرح بدون عنوان'}
                  </span>
                  {plan.isVip && (
                    <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      VIP
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 ms-auto">
                  <button
                    type="button"
                    onClick={() => patchPlan(index, { isVip: !plan.isVip })}
                    aria-pressed={Boolean(plan.isVip)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-black cursor-pointer transition-colors ${
                      plan.isVip
                        ? 'bg-amber-500 text-stone-950 border-amber-500'
                        : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label)]'
                    }`}
                  >
                    <Icon name="crown" size={11} />
                    <span>پکیج VIP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removePlan(index)}
                    aria-label="حذف طرح شهریه"
                    className="p-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] hover:text-rose-600 hover:border-rose-500/40 cursor-pointer"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">عنوان طرح</label>
                  <input
                    type="text"
                    value={plan.title || ''}
                    onChange={e => patchPlan(index, { title: e.target.value })}
                    placeholder="مثال: شهریه ماهانه آزاد"
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">مبلغ شهریه (تومان)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={plan.price ?? ''}
                    onChange={e => patchPlan(index, { price: e.target.value })}
                    placeholder="۲,۲۰۰,۰۰۰"
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-1">مدت اعتبار (روز)</label>
                  <input
                    type="number"
                    min="1"
                    value={plan.durationDays || ''}
                    onChange={e => patchPlan(index, { durationDays: e.target.value })}
                    placeholder="۳۰"
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-1">تعداد جلسات مجاز</label>
                  <input
                    type="text"
                    value={plan.sessionsCount || ''}
                    onChange={e => patchPlan(index, { sessionsCount: e.target.value })}
                    placeholder="۲۴ جلسه یا نامحدود"
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-1">برچسب / تخفیف</label>
                  <input
                    type="text"
                    value={plan.badge || plan.discountPct || ''}
                    onChange={e => patchPlan(index, { badge: e.target.value })}
                    placeholder="۱۵٪ تخفیف یا پرمخاطب"
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">خدمات و ویژگی‌های پکیج (با ویرگول جدا کنید)</label>
                <input
                  type="text"
                  value={plan.features || ''}
                  onChange={e => patchPlan(index, { features: e.target.value })}
                  placeholder="ورود با گیت هوشمند، کمد الکترونیکی در سانس، آنالیز رایگان"
                  className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addPlan}
            disabled={plans.length >= 10}
            className="w-full py-2.5 rounded-xl text-xs font-black border border-dashed border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
          >
            <Icon name="plus" size={14} />
            <span>افزودن طرح شهریه جدید به کاتالوگ باشگاه</span>
          </button>
        </div>
      </Block>
  )
}
