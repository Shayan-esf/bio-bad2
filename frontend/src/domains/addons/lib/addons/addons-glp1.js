import { PRO_PLANS } from './addons-smart-coach.js'

export const GLP1_ADDON = {
  id: 'glp1_companion',
  name: 'همیار بیومتابولیک GLP-1',
  englishName: 'GLP-1 Metabolic Companion',
  tagline: 'پایش هوشمند تزریق، چرخه غلظت دارویی، محافظت از توده عضلانی و راهنمای وعده‌ها',
  group: 'nutrition',
  access: 'pro',
  needs: 'phone',
  icon: 'cross',
  colors: ['#8B5CF6', '#A78BFA'],
  enabled: false,
  badge: 'پریمیوم',
  surface: 'کارت بالای صفحه امروز و داشبورد تخصصی GLP-1',
  route: '/glp1',
  plans: PRO_PLANS,
  recommendedBecause: 'برای حفظ توده عضلانی در حین مصرف دارو و جلوگیری از عوارض گوارشی با تغذیه هوشمند',
  jobs: [
    {
      when: 'در طول دوره مصرف داروهای سماگلوتاید یا تیرزپاتاید',
      want: 'می‌خواهم دوز تزریق، چرخش موضع و زمان تزریق بعدی را بدون فراموشی ثبت کنم.',
    },
    {
      when: 'در مواجهه با بی‌اشتهایی شدید یا افت دریافت غذا',
      want: 'می‌خواهم کف پروتئین روزانه‌ام برای حفظ عضلات اسکلتی پایش شود و بازخورد سریع برای وعده بعد بگیرم.',
    },
  ],
  features: [
    { icon: 'chart', title: 'شبیه‌ساز نیمه‌عمر و فاز غلظت سرمی', detail: 'تفکیک روزهای اوج اثر، پایداری و افت دارو' },
    { icon: 'shield', title: 'سپر محافظت از عضله (Protein Shield)', detail: 'پایش کف پروتئین ۱.۶g/kg و جلوگیری از عضله‌سوزی' },
    { icon: 'sparkles', title: 'ثبت فوق‌سریع وعده و بازخورد هوشمند', detail: 'پاسخ به چی خوردی و راهنمایی برای وعده بعدی' },
    { icon: 'repeat', title: 'پایش چرخش موضع تزریق', detail: 'پیشگیری از لیپودیستروفی و آسیب بافت چربی زیرپوستی' },
  ],
  installs: 4200,
  rating: 4.96,
  retention: 96,
}
