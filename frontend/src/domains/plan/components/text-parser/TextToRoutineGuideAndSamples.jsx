import Icon from '@shared/ui/Icon.jsx'

export const SAMPLES = [
  {
    id: 'chest-arms',
    title: 'سینه و جلو بازو',
    category: 'بدنسازی تفکیکی',
    badge: '۵ حرکت',
    icon: 'dumbbell',
    text: `روز اول: سینه و جلو بازو
پرس سینه با هالتر ۴ ست ۱۰ تایی با ۵۰ کیلو
پرس بالاسینه دمبل ۳*۱۲ با ۲۰ کیلو
قفسه سینه با دمبل (فلای) ۳ تا ۱۵
جلو بازو هالتر ۴ ست ۱۰ تایی
جلو بازو دمبل ۳*۱۲ با ۱۲ کیلو`,
  },
  {
    id: 'legs',
    title: 'عضلات پا و اسکوات',
    category: 'پایین‌تنه و ساق',
    badge: '۵ حرکت',
    icon: 'legs',
    text: `روز دوم: عضلات پا
اسکوات هالتر ۴ ست ۱۰ تایی با ۶۰ کیلو
پرس پا با دستگاه ۳*۱۲ با ۱۰۰ کیلو
لانگز با دمبل ۳ ست ۱۲ تایی
پشت پا دستگاه ۳ تا ۱۵ با ۳۵ کیلو
ساق پا ایستاده ۴ ست ۱۵ تایی`,
  },
  {
    id: 'back-pull',
    title: 'زیربغل و پشت',
    category: 'عضلات پشتی و فیله',
    badge: '۵ حرکت',
    icon: 'pullup',
    text: `روز سوم: زیربغل و پشت
بارفیکس ۴ ست ۸ تایی
زیربغل هالتر خم ۴ ست ۱۰ تایی با ۴۰ کیلو
زیربغل سیمکش دست باز ۳*۱۲ با ۵۰ کیلو
قایقی سیمکش ۳ تا ۱۲ با ۴۵ کیلو
فیله کمر ۳ ست ۱۵ تایی`,
  },
  {
    id: 'home-bodyweight',
    title: 'فول‌بادی در منزل',
    category: 'بدون وسیله / وزن بدن',
    badge: '۵ حرکت',
    icon: 'house',
    text: `برنامه تمرین در منزل
شنا سوئدی ۴ ست ۱۵ تایی
اسکوات با وزن بدن ۴ تا ۲۰
پلانک ۳ ست ۶۰ ثانیه
دیپ روی صندلی ۳*۱۲
کرانچ شکم ۳ تا ۲۵`,
  },
]

export const SAMPLE_TEXT = SAMPLES[0].text

export function TextToRoutineSyntaxGuide() {
  return (
    <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 flex flex-col gap-2 text-[11px] text-[var(--label-2)]">
      <div className="font-bold text-[var(--label)] flex items-center justify-between">
        <span>فرمت‌های قابل تشخیص خودکار:</span>
        <span className="text-[10px] font-normal text-[var(--label-3)]">فارسی و انگلیسی</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px]">
        <div className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-3)]">
          <span className="font-bold text-[var(--label)]">ست و تکرار: </span>
          <span>۴ ست ۱۰ تایی · 3x12 · 3x10-12 · ۳ تا ۱۵</span>
        </div>
        <div className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-3)]">
          <span className="font-bold text-[var(--label)]">وزنه و استراحت: </span>
          <span>با ۵۰ کیلو · 20kg · استراحت ۶۰ ثانیه</span>
        </div>
        <div className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-3)]">
          <span className="font-bold text-[var(--label)]">سوپرست و هرمی: </span>
          <span>حرکت ۱ + حرکت ۲ (4*)12+10 · 20-15-12-10</span>
        </div>
        <div className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-3)]">
          <span className="font-bold text-[var(--label)]">تفکیک روزها: </span>
          <span>روز اول: سینه · شنبه · جلسه ۲</span>
        </div>
      </div>
    </div>
  )
}

export function TextToRoutineSamplesRow({ text, onSelectSample }) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-[11px] font-bold text-[var(--label-3)] shrink-0">نمونه آماده:</span>
      {SAMPLES.map(sample => {
        const isSelected = text.trim() === sample.text.trim()
        return (
          <button
            key={sample.id}
            type="button"
            onClick={() => onSelectSample(sample)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
              isSelected
                ? 'bg-blue-500/12 border-blue-500/40 text-blue-600 dark:text-blue-400'
                : 'bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border-black/8 dark:border-white/8 text-[var(--label-2)]'
            }`}
          >
            <Icon name={sample.icon} style={{ fontSize: 12 }} />
            <span>{sample.title}</span>
          </button>
        )
      })}
    </div>
  )
}
