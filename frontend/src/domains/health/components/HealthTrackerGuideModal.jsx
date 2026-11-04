import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { MOBILE } from '@app/lib/mobile.js'
import { openHealthConnect } from '../platform/health-sync.js'

export const BRAND_GUIDES = [
  {
    id: 'apple',
    brand: 'اپل واچ (Apple Watch & HealthKit)',
    models: 'Apple Watch Series 4 تا 10، Ultra 1/2 و Apple Watch SE',
    icon: 'heart',
    tone: 'pink',
    steps: [
      'برنامه سلامت «Apple Health» را در آیفون خود باز کنید.',
      'روی عکس پروفایل در گوشه بالا بزنید و وارد بخش «برنامه‌ها» (Apps) شوید.',
      'برنامه «BioPad» را انتخاب کنید.',
      'کلید «روشن کردن همه» (Turn On All) را فعال کنید تا مجوز خواندن ضربان قلب، خواب، گام‌ها، اکسیژن و ثبت تمرینات صادر شود.',
      'داده‌های ثبت‌شده توسط اپل واچ مستقیماً در کارت‌های سلامت BioPad نمایش داده می‌شوند.'
    ],
    tip: 'در صورت استفاده از اپل واچ، سیستم عامل watchOS دقیق‌ترین داده‌های مراحل خواب (REM/Deep/Core)، نوسان ضربان HRV و اکسیژن خون را ثبت می‌کند.',
    supported: ['نوسان ضربان HRV', 'ضربان قلب و نبض', 'مراحل خواب عمیق/REM', 'گام‌شمار و کالری فعال', 'اکسیژن خون SpO2']
  },
  {
    id: 'samsung',
    brand: 'سامسونگ (Samsung Galaxy Watch)',
    models: 'Galaxy Watch 4, 5, 6, 7, Ultra و مچ‌بندهای سری Fit',
    icon: 'device',
    tone: 'blue',
    steps: [
      'برنامه «Samsung Health» را روی گوشی خود باز کنید.',
      'از منوی گوشه (سه نقطه یا پروفایل) وارد بخش «تنظیمات» (Settings) شوید.',
      'گزینه «Health Connect» یا «خدمات متصل» (Connected Services) را پیدا کرده و لمس کنید.',
      'دسترسی اشتراک‌گذاری داده‌ها را تایید کرده و کلید «اجازه به همه» (Allow all) را روشن کنید.',
      'حالا داده‌های ضربان قلب، خواب، اکسیژن خون و ترکیب بدنی مستقیماً به Health Connect ارسال می‌شوند.'
    ],
    tip: 'در ساعت‌های سامسونگ، پایش پیوسته ضربان قلب و اکسیژن خواب را در تنظیمات ساعت فعال بگذارید تا کامل‌ترین تله‌متری ثبت شود.',
    supported: ['ضربان قلب ۲۴ ساعته', 'کیفیت و مراحل خواب', 'سطح اکسیژن SpO2', 'گام‌شمار و کالری', 'ترکیب بدنی']
  },
  {
    id: 'xiaomi',
    brand: 'شیائومی و امیزفیت (Xiaomi & Amazfit)',
    models: 'Xiaomi Smart Band, Watch S سری‌ها، و ساعت‌های Amazfit',
    icon: 'bolt',
    tone: 'orange',
    steps: [
      'برنامه «Mi Fitness» (برای شیائومی) یا «Zepp» (برای امیزفیت) را باز کنید.',
      'به تب «پروفایل» (Profile) در پایین صفحه بروید.',
      'گزینه «برنامه‌های شخص ثالث» (Third-party data) یا «برنامه‌های متصل» (Connected Apps) را انتخاب کنید.',
      'سرویس «Health Connect» را انتخاب کرده و دکمه اتصال (Connect) را بزنید.',
      'تمامی مجوزهای خواندن و نوشتن شاخص‌های زیستی را مجاز کنید.'
    ],
    tip: 'اگر گزینه Health Connect را در Mi Fitness مشاهده نکردید، مطمئن شوید منطقه (Region) برنامه روی حالت عمومی یا کشوری به جز مناطق با محدودیت باشد و برنامه به آخرین نسخه آپدیت باشد.',
    supported: ['گام‌شمار روزانه', 'ضربان قلب استراحت', 'پایش خواب', 'کالری مصرفی', 'مسافت طی‌شده']
  },
  {
    id: 'garmin',
    brand: 'گارمین (Garmin)',
    models: 'تمامی مدل‌های Forerunner, Fenix, Venu, Instinct و غیره',
    icon: 'shield',
    tone: 'cyan',
    steps: [
      'برنامه «Garmin Connect» را باز کنید.',
      'منوی کناری (سه خط) را باز کرده و به بخش «Settings» (تنظیمات) بروید.',
      'وارد بخش «Connected Apps» (برنامه‌های متصل) شوید.',
      'گزینه «Health Connect» را لمس کرده و وضعیت را فعال کنید.',
      'تمام گزینه‌های دسترسی زیستی و ورزشی را روشن کنید.'
    ],
    tip: 'گارمین شاخص ریکاوری فیزیولوژیک (HRV) و ضربان را با بیشترین دقت به مرکز هلث کانکت ارسال می‌کند.',
    supported: ['نوسان ضربان HRV', 'ضربان قلب لحظه‌ای', 'خواب و استراحت', 'کالری تمرین', 'گام و مسافت']
  },
  {
    id: 'pixel',
    brand: 'گوگل پیکسل و ویر او اس (Pixel Watch & Wear OS)',
    models: 'Google Pixel Watch 1/2/3 و سایر ساعت‌های مبتنی بر Wear OS / Fitbit',
    icon: 'sensors',
    tone: 'emerald',
    steps: [
      'برنامه «Fitbit» یا «Google Pixel Watch» را باز کنید.',
      'روی آیکون پروفایل یا چرخ‌دنده تنظیمات بزنید.',
      'بخش «Health Connect» را پیدا کنید.',
      'سوییچ «همگام‌سازی با Health Connect» (Sync with Health Connect) را فعال کنید.',
      'تمامی دسترسی‌های تله‌متری زیستی را روی حالت مجاز قرار دهید.'
    ],
    tip: 'در گوشی‌های دارای اندروید ۱۴ و بالاتر، مدیریت Health Connect به عنوان بخشی از سیستم‌عامل در تنظیمات گوشی بخش حریم خصوصی تعبیه شده است.',
    supported: ['ضربان قلب و نبض', 'مراحل خواب عمیق/REM', 'اکسیژن خون', 'سطح استرس و ریکاوری', 'کالری فعال']
  },
  {
    id: 'huawei',
    brand: 'هواوی و سایر برندها (Huawei & Health Sync)',
    models: 'Huawei Watch GT / Fit / Band، ساعت‌های Polar، Suunto، Coros و برندهای بدون اتصال مستقیم',
    icon: 'link',
    tone: 'purple',
    steps: [
      'برنامه رسمی واسط «Health Sync» را از گوگل پلی (Google Play) نصب کنید.',
      'در مرحله اول Health Sync، منبع داده (Source) را روی برنامه ساعت خود (مثلاً Huawei Health یا Polar Flow) تنظیم کنید.',
      'مقصد داده (Destination) را روی «Health Connect» قرار دهید.',
      'مجوزهای دسترسی دوطرفه را در هر دو برنامه تایید کنید.',
      'هماهنگ‌سازی خودکار در پس‌زمینه انجام می‌شود و داده‌ها وارد بیوپد خواهند شد.'
    ],
    tip: 'برنامه Health Sync پل ارتباطی استاندارد جهانی برای پایشگرهایی است که مستقیماً به هلث کانکت وصل نمی‌شوند و داده‌ها را در پس‌زمینه خودکار منتقل می‌کند.',
    supported: ['ضربان قلب', 'خواب شبانه', 'گام‌شمار', 'کالری و فعالیت', 'فشار خون و وزن']
  },
  {
    id: 'scale',
    brand: 'ترازوی دیجیتال و فشارسنج هوشمند',
    models: 'انواع ترازوهای بیوامپدانس هوشمند (Xiaomi, Eufy, Withings, Beurer) و فشارسنج‌ها',
    icon: 'scale',
    tone: 'mint',
    steps: [
      'برنامه ترازوی هوشمند خود را باز کنید (مانند EufyLife, Withings Health Mate, Zepp Life).',
      'در بخش تنظیمات اشتراک‌گذاری یا Connected Apps، اتصال به Google Fit یا Health Connect را فعال کنید.',
      'اگر برنامه ترازوی شما مستقیماً از Health Connect پشتیبانی نمی‌کند، آن را به Google Fit متصل کنید و سپس Google Fit را به Health Connect لینک نمایید.',
      'با وزن‌کشی روزانه، وزن و درصد چربی بدن به صورت خودکار در بخش ترکیب بدنی بیوپد ثبت خواهد شد.'
    ],
    tip: 'ترازوی هوشمند صبح ناشتا پس از تخلیه، دقیق‌ترین داده‌های تغییرات درصد چربی و آب بدن را ثبت می‌کند.',
    supported: ['وزن بدن', 'درصد چربی (BFP)', 'شاخص BMI', 'فشار خون سیستولیک/دیاستولیک']
  }
]

export default function HealthTrackerGuideModal({ isOpen, onClose, onOpenSettings, isFa = true }) {
  const [activeTab, setActiveTab] = useState('brands') // 'brands' | 'architecture' | 'appSetup' | 'troubleshoot'
  const [selectedBrand, setSelectedBrand] = useState('samsung')

  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  const currentBrandData = BRAND_GUIDES.find(b => b.id === selectedBrand) || BRAND_GUIDES[0]

  const handleOpenSystem = async () => {
    try {
      await openHealthConnect()
    } catch {
      // fallback
    }
  }

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: isFa ? 'rtl' : 'ltr' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 280 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-lg bg-[var(--surface)] rounded-t-[32px] border-t border-black/10 dark:border-white/10 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 pb-3 flex items-center justify-between border-b border-black/5 dark:border-white/5 bg-[var(--surface-2)]">
            <div className="flex items-center gap-2.5">
              <CardIcon name="sensors" tone="emerald" size="sm" />
              <div>
                <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
                  {isFa ? 'راهنمای اتصال پایشگر به Health Connect' : 'Tracker & Health Connect Guide'}
                </h3>
                <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
                  {isFa ? 'آموزش گام‌به‌گام اتصال ساعت‌های هوشمند، مچ‌بند و سنسورها' : 'Step-by-step connection for smartwatches & sensors'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[var(--surface-3)] hover:bg-[var(--surface)] text-[var(--label-2)] flex items-center justify-center transition-colors cursor-pointer"
              title={isFa ? 'بستن' : 'Close'}
            >
              <Icon name="xmark" size={15} />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="px-3 pt-2.5 pb-2 flex items-center gap-1.5 border-b border-black/5 dark:border-white/5 bg-[var(--surface-2)] overflow-x-auto no-scrollbar">
            {[
              { id: 'brands', label: isFa ? 'راهنمای برندها' : 'Brand Guides', icon: 'device' },
              { id: 'architecture', label: isFa ? 'چگونه کار می‌کند؟' : 'How it Works', icon: 'layers' },
              { id: 'appSetup', label: isFa ? 'تنظیمات برنامه' : 'App Setup', icon: 'gear' },
              { id: 'troubleshoot', label: isFa ? 'عیب‌یابی و سوالات' : 'Troubleshooting', icon: 'info' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-black/5 dark:bg-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <Icon name={tab.icon} size={13} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Body Content */}
          <div className="p-4 space-y-4 overflow-y-auto no-scrollbar flex-1 text-start">
            {!MOBILE && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5">
                <Icon name="device" size={17} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-[12px] leading-relaxed text-amber-800 dark:text-amber-200">
                  <span className="font-bold block mb-0.5">
                    {isFa ? 'توجه: فعال منحصراً در نسخه اپلیکیشن' : 'Notice: Mobile App Exclusive'}
                  </span>
                  <span>
                    {isFa
                      ? 'همگام‌سازی حسگرهای سلامت و ساعت‌های هوشمند فقط در نسخه اپلیکیشن موبایل (اندروید و iOS) فعال است و در نسخه وب‌اپ پشتیبانی نمی‌شود.'
                      : 'Wearable sensor sync is only active in the mobile app and is not supported in the web app version.'}
                  </span>
                </div>
              </div>
            )}

            {/* TAB 1: BRANDS */}
            {activeTab === 'brands' && (
              <div className="space-y-3.5">
                {/* Brand Selector Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {BRAND_GUIDES.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBrand(b.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedBrand === b.id
                          ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                          : 'bg-black/5 dark:bg-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      <Icon name={b.icon} size={12} />
                      <span>{b.brand.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>

                {/* Selected Brand Detail Card */}
                <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-black/5 dark:border-white/5 pb-3">
                    <div className="flex items-center gap-2.5">
                      <CardIcon name={currentBrandData.icon} tone={currentBrandData.tone} size="sm" />
                      <div>
                        <h4 className="text-[13.5px] font-black text-[var(--label)] m-0">
                          {currentBrandData.brand}
                        </h4>
                        <span className="text-[11px] text-[var(--label-2)] block mt-0.5">
                          {currentBrandData.models}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Steps */}
                  <div className="space-y-2.5">
                    <div className="text-[11.5px] font-extrabold text-[var(--label)] flex items-center gap-1.5">
                      <Icon name="list" size={13} className="text-emerald-500" />
                      <span>{isFa ? 'مراحل فعال‌سازی:' : 'Setup Steps:'}</span>
                    </div>

                    <div className="space-y-2">
                      {currentBrandData.steps.map((step, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5"
                        >
                          <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="text-[11.5px] text-[var(--label)] leading-relaxed font-medium">
                            {step}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pro Tip */}
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300 font-medium flex items-start gap-2">
                    <Icon name="sparkles" size={14} className="shrink-0 mt-0.5 text-amber-500" />
                    <span>{currentBrandData.tip}</span>
                  </div>

                  {/* Supported Metrics Tags */}
                  <div>
                    <span className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1.5">
                      {isFa ? 'داده‌های قابل دریافت:' : 'Supported telemetry:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {currentBrandData.supported.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-[10px] font-bold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ARCHITECTURE */}
            {activeTab === 'architecture' && (
              <div className="space-y-3.5">
                <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2.5">
                  <h4 className="text-[13px] font-black text-[var(--label)] m-0 flex items-center gap-2">
                    <Icon name="layers" size={15} className="text-emerald-500" />
                    <span>{isFa ? 'جریان انتقال داده‌های زیستی چگونه است؟' : 'Data Pipeline Architecture'}</span>
                  </h4>
                  <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">
                    {isFa
                      ? 'سیستم Google Health Connect یک هاب امن درون اندروید است که به برنامه‌های مختلف اجازه می‌دهد بدون ارسال داده‌ها به اینترنت متفرقه، با بالاترین استاندارد حریم خصوصی با هم در تعامل باشند.'
                      : 'Google Health Connect acts as an on-device encrypted privacy hub enabling health data sharing across apps.'}
                  </p>
                </div>

                {/* 4-Step Visual Flow */}
                <div className="space-y-2">
                  {[
                    {
                      step: '۱',
                      title: isFa ? 'ساعت یا پایشگر هوشمند' : 'Smartwatch / Tracker',
                      desc: isFa ? 'ثبت لحظه‌ای نبض، خواب، گام، اکسیژن و دمای پوست روی دست شما.' : 'Records vitals, sleep, heart rate & steps.',
                      icon: 'device',
                      tone: 'blue'
                    },
                    {
                      step: '۲',
                      title: isFa ? 'برنامه کارخانه ساعت' : 'Device Companion App',
                      desc: isFa ? 'برنامه ساعت (مانند Samsung Health یا Mi Fitness) داده را از طریق بلوتوث می‌خواند.' : 'Syncs via Bluetooth to phone.',
                      icon: 'link',
                      tone: 'purple'
                    },
                    {
                      step: '۳',
                      title: isFa ? 'هاب مرکزی Google Health Connect' : 'Google Health Connect',
                      desc: isFa ? 'داده‌ها به مخزن استاندارد و امن اندروید تحویل داده می‌شوند.' : 'Android encrypted central storage.',
                      icon: 'shield',
                      tone: 'emerald'
                    },
                    {
                      step: '۴',
                      title: isFa ? 'اپلیکیشن بیوپد (BioPad)' : 'BioPad Sport Engine',
                      desc: isFa ? 'خواندن خودکار شاخص‌ها، تحلیل ریکاوری فیزیولوژیک (HRV)، محاسبه آمادگی تمرین و کیفیت خواب.' : 'Analyzes recovery, strain & vitals.',
                      icon: 'sparkles',
                      tone: 'amber'
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center gap-3"
                    >
                      <CardIcon name={item.icon} tone={item.tone} size="sm" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-black flex items-center justify-center">
                            {item.step}
                          </span>
                          <span className="text-[12px] font-bold text-[var(--label)]">
                            {item.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--label-2)] mt-0.5 m-0 leading-normal">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: APP SETUP */}
            {activeTab === 'appSetup' && (
              <div className="space-y-3.5">
                <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2">
                  <h4 className="text-[13px] font-black text-[var(--label)] m-0 flex items-center gap-2">
                    <Icon name="gear" size={15} className="text-emerald-500" />
                    <span>{isFa ? 'فعال‌سازی نهایی در اپلیکیشن بیوپد' : 'Final Activation in BioPad'}</span>
                  </h4>
                  <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">
                    {isFa
                      ? 'تنها با ۳ مرحله ساده، دریافت خودکار داده‌های ساعت خود را فعال کنید:'
                      : 'Follow these 3 quick steps to activate auto-sync:'}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[11px] font-black flex items-center justify-center">
                        ۱
                      </span>
                      <span className="text-[12.5px] font-bold text-[var(--label)]">
                        {isFa ? 'باز کردن تنظیمات سلامت' : 'Open Health Settings'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[var(--label-2)] m-0 mr-7 leading-relaxed">
                      {isFa
                        ? 'روی آیکون چرخ‌دنده در بالای صفحه سلامت کلیک کنید یا دکمه «تنظیمات سلامت» در پایین همین کادر را لمس کنید.'
                        : 'Tap the gear icon in the page header or the button below.'}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[11px] font-black flex items-center justify-center">
                        ۲
                      </span>
                      <span className="text-[12.5px] font-bold text-[var(--label)]">
                        {isFa ? 'روشن کردن کلید ارتباط خودکار' : 'Toggle Auto-Sync Switch'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[var(--label-2)] m-0 mr-7 leading-relaxed">
                      {isFa
                        ? 'سوییچ «ارتباط خودکار با ساعت و سنسورها» را روشن کنید.'
                        : 'Turn on "Auto-Sync Wearable Biometrics" switch.'}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[11px] font-black flex items-center justify-center">
                        ۳
                      </span>
                      <span className="text-[12.5px] font-bold text-[var(--label)]">
                        {isFa ? 'تایید مجوزهای سیستم اندروید' : 'Grant Android Permissions'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[var(--label-2)] m-0 mr-7 leading-relaxed">
                      {isFa
                        ? 'در پنجره پاپ‌آپ Health Connect که توسط سیستم باز می‌شود، گزینه «Allow all» (اجازه به همه) را لمس نمایید.'
                        : 'Tap "Allow all" in the native Health Connect permission prompt.'}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      if (onOpenSettings) onOpenSettings()
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                  >
                    <Icon name="gear" size={14} />
                    <span>{isFa ? 'ورود به تنظیمات سلامت بیوپد' : 'Open BioPad Health Settings'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenSystem}
                    className="py-2.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-black/10 dark:border-white/10 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Icon name="device" size={14} />
                    <span>{isFa ? 'برنامه Health Connect سیستم' : 'Manage Health Connect App'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: TROUBLESHOOT */}
            {activeTab === 'troubleshoot' && (
              <div className="space-y-3">
                {[
                  {
                    q: isFa ? 'آیا پایش سلامت در نسخه وب‌اپ کار می‌کند؟' : 'Does health tracking work on the web app?',
                    a: isFa
                      ? 'خیر؛ پروتکل‌های اتصال به ساعت هوشمند و حسگرها (Health Connect در اندروید و Apple HealthKit در iOS) نیازمند دسترسی به سخت‌افزار سیستم‌عامل هستند. بنابراین نسخه سلامت تنها در نسخه اپلیکیشن موبایل فعال است و در نسخه وب‌اپ فعال نمی‌باشد.'
                      : 'No; wearable and sensor protocols (Google Health Connect & Apple HealthKit) require native mobile OS hardware access. Health features are exclusively available in the mobile app and inactive in the web app.'
                  },
                  {
                    q: isFa ? 'آیا گوشی من Health Connect را پشتیبانی می‌کند؟' : 'Is Health Connect supported on my phone?',
                    a: isFa
                      ? 'اگر اندروید شما ۱۴ به بالا است، Health Connect در هسته سیستم تعبیه شده است (تنظیمات > امنیت و حریم خصوصی > Health Connect). در اندروید ۹ تا ۱۳، کافی است اپلیکیشن رایگان «Health Connect by Google» را از Google Play نصب کنید.'
                      : 'Built into Android 14+. For Android 9-13, download "Health Connect by Google" from Google Play.'
                  },
                  {
                    q: isFa ? 'داده‌ها پس از چند دقیقه به روز می‌شوند؟' : 'How often does telemetry update?',
                    a: isFa
                      ? 'ساعت‌های هوشمند هر چند دقیقه یک‌بار با برنامه خود هماهنگ می‌شوند و برنامه ساعت اطلاعات را به هلث کانکت می‌دهد. هر زمان مایل باشید می‌توانید دکمه «همگام‌سازی فوری» را در صفحه سلامت لمس کنید.'
                      : 'Data syncs periodically in the background. You can tap "Sync Now" anytime for immediate telemetry refresh.'
                  },
                  {
                    q: isFa ? 'چرا ضربان قلب یا خواب در بیوپد صفر است؟' : 'Why are my vitals not showing up?',
                    a: isFa
                      ? 'مطمئن شوید در برنامه اختصاصی ساعت (Samsung Health یا Mi Fitness)، دسترسی اتصال به Health Connect داده شده باشد. همچنین چک کنید که ساعت در دست شما بوده و مجوزهای سنسور در برنامه ساعت روشن باشد.'
                      : 'Ensure your smartwatch app has granted write permissions to Health Connect.'
                  },
                  {
                    q: isFa ? 'آیا باتری گوشی یا ساعت سریع تمام می‌شود؟' : 'Does it drain battery?',
                    a: isFa
                      ? 'خیر؛ Health Connect از فناوری کارآمد دیتابیس محلی با بهینه‌سازی مصرف انرژی استفاده می‌کند و هیچ سرویس سنگینی در بک‌گراند اجرا نمی‌شود.'
                      : 'No, Health Connect utilizes optimized on-device batches with negligible power impact.'
                  }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-1.5"
                  >
                    <div className="text-[12px] font-extrabold text-[var(--label)] flex items-center gap-1.5">
                      <Icon name="info" size={13} className="text-emerald-500 shrink-0" />
                      <span>{item.q}</span>
                    </div>
                    <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0 mr-4">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose()
                if (onOpenSettings) onOpenSettings()
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-xs font-bold cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Icon name="gear" size={13} />
              <span>{isFa ? 'تنظیمات سلامت' : 'Health Settings'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-sm"
            >
              {isFa ? 'متوجه شدم' : 'Got it'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
