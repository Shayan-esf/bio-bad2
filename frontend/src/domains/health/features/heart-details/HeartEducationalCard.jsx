import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import HealthEducationalCard from '../../components/HealthEducationalCard.jsx'

export default function HeartEducationalCard() {
  const isFa = baseLang(getLang()) === 'fa'

  const items = [
    {
      id: 'hrv-interval',
      title: isFa ? '۱. فاصله بین ضربان‌ها یکنواخت نیست' : '1. Heartbeat intervals are not identical',
      desc: isFa
        ? 'قلب سالم مانند مترونوم مکانیکی ضربان نمی‌زند؛ فاصله میلی‌ثانیه‌ای بین هر دو ضربه متوالی پیوسته در حال تغییر است. این نوسان طبیعی را تغییرپذیری ضربان قلب (HRV) می‌نامند.'
        : 'A healthy heart does not beat like a metronome. Millisecond variations between successive R-R intervals represent natural adaptability.'
    },
    {
      id: 'cns-balance',
      title: isFa ? '۲. شاخص توازن سیستم عصبی مرکزی (CNS)' : '2. Autonomic Nervous System Window',
      desc: isFa
        ? 'سیستم سمپاتیک (پدال گاز / استرس) ضربان را تندتر و یکنواخت‌تر می‌کند؛ سیستم پاراسمپاتیک (ترمز / ریکاوری واگال) فاصله بین ضربان‌ها را متغیر می‌سازد. HRV بالا یعنی شاخه ریکاوری قوی و آماده دریافت بار تمرینی سنگین.'
        : 'Sympathetic tone accelerates heart rate and decreases variability. Parasympathetic tone enhances RMSSD variability, indicating neural readiness.'
    },
    {
      id: 'autoregulation',
      title: isFa ? '۳. خودتنظیمی هوشمند تمرین (Autoregulation)' : '3. Training Autoregulation',
      desc: isFa
        ? 'اگر HRV صبحگاهی شما به زیر محدوده معمول افت کند، نشانه بار اضافه، کم‌خوابی یا کم‌آبی است. در این روزها برنامه BioPad هوشمندانه پیشنهاد سبک کردن حجم یا جابجایی تمرین پرفشار را می‌دهد.'
        : 'Morning HRV below personal baseline signals incomplete recovery or systemic stress, recommending workout volume deloading.'
    }
  ]

  return (
    <HealthEducationalCard
      title={isFa ? 'HRV چیست و چرا برای ریکاوری ورزشکار حیاتی است؟' : 'What is HRV and why does it matter?'}
      subtitle={isFa ? 'راهنمای علمی شاخص RMSSD و توازن سیستم عصبی خودکار' : 'Science guide on autonomic balance & RMSSD'}
      icon="heart"
      tone="purple"
      items={items}
      initialExpandedIndex={0}
    />
  )
}
