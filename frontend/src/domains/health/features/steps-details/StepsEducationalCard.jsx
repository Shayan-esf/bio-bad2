import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import HealthEducationalCard from '../../components/HealthEducationalCard.jsx'

export default function StepsEducationalCard() {
  const isFa = baseLang(getLang()) === 'fa'

  const items = [
    {
      id: 'brisk-cadence',
      title: isFa ? '۱. آستانه کادنس ۱۰۰ گام در دقیقه' : '1. The 100 SPM Brisk Threshold',
      desc: isFa
        ? 'بر اساس پژوهش‌های فیزیولوژی ورزشی، ریتم بالای ۱۰۰ قدم بر دقیقه سیستم قلبی-عروقی را در زون ۲ هوازی قرار داده و اکسیداسیون اسیدهای چرب را فعال می‌سازد.'
        : 'Exceeding 100 steps per minute recruits type I oxidative fibers and stimulates mitochondrial biogenesis.'
    },
    {
      id: 'glucose-disposal',
      title: isFa ? '۲. مهار جهش قند خون پس از غذا' : '2. Post-prandial Glucose Disposal',
      desc: isFa
        ? '۱۰ تا ۱۵ دقیقه راه رفتن سبک بلافاصله پس از وعده‌های غذایی (به ویژه ناهار و شام) با انقباض غیرانسولینی عضلات چهارسر و دوقلو، گلوکز خون را بدون ترشح انسولین اضافی مصرف می‌کند.'
        : 'Light walking post-meal utilizes GLUT4 translocation independently of insulin, flattening glycemic spikes.'
    },
    {
      id: 'circadian-entrainment',
      title: isFa ? '۳. همگام‌سازی ساعت زیستی با نور صبحگاهی' : '3. Circadian Entrainment',
      desc: isFa
        ? 'پیاده‌روی ۵۰۰ تا ۱۰۰۰ گام در ۳۰ دقیقه اول بیداری زیر نور آفتاب، ترشح کورتیزول طبیعی را تحریک و زمان‌سنج ترشح ملاتونین شبانه را کالیبره می‌کند.'
        : 'Early morning strides reset the suprachiasmatic nucleus, elevating nocturnal melatonin onset.'
    }
  ]

  return (
    <HealthEducationalCard
      title={isFa ? 'چرا پیاده‌روی تند از پیاده‌روی طولانی مؤثرتر است؟' : 'Why Brisk Walking Beats Long Slow Distance?'}
      subtitle={isFa ? 'راهنمای علمی شدت گام، تنظیم گلوکز و سلامت متابولیک' : 'Metabolic adaptation, glucose disposal & cadence'}
      icon="steps"
      tone="mint"
      items={items}
      initialExpandedIndex={0}
    />
  )
}
