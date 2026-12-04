import { PRO_PLANS } from './addons-smart-coach.js'

export const GLP1_ADDON = {
  id: 'glp1_companion',
  name: 'همیار بیومتابولیک GLP-1',
  englishName: 'GLP-1 Metabolic Companion',
  tagline: 'تزریق‌ها و علائم روزانه در کنار آب، وعده‌ها، پروتئین و روند وزن ثبت‌شده در بیوپاد',
  group: 'nutrition',
  access: 'pro',
  needs: 'phone',
  icon: 'cross',
  colors: ['#8B5CF6', '#A78BFA'],
  enabled: false,
  badge: 'پریمیوم',
  surface: 'صفحه امروز و دفتر همیار GLP-1',
  route: '/glp1',
  plans: PRO_PLANS,
  jobs: [
    {
      when: 'در طول دوره مصرف داروهای سماگلوتاید یا تیرزپاتاید',
      want: 'می‌خواهم دوز تزریق، چرخش موضع و زمان تزریق بعدی را بدون فراموشی ثبت کنم.',
    },
    {
      when: 'در مواجهه با بی‌اشتهایی شدید یا افت دریافت غذا',
      want: 'می‌خواهم وعده‌ها، پروتئین ثبت‌شده و علائم روزانه‌ام را کنار هم مرور کنم.',
    },
  ],
  features: [
    { icon: 'calendar', title: 'تاریخچه تزریق‌ها', detail: 'ثبت تاریخ، دارو، دوز، محل تزریق و یادداشت' },
    { icon: 'utensils', title: 'ثبت سریع وعده و پروتئین', detail: 'مرور وعده‌ها و مجموع پروتئین ثبت‌شده امروز' },
    { icon: 'drop', title: 'آب و الکترولیت', detail: 'مشاهده هدف آب‌رسانی روز و ثبت آب در دفتر مشترک بیوپاد' },
    { icon: 'heart', title: 'ثبت علائم روزانه', detail: 'ثبت شدت علائم گوارشی و هوس غذایی' },
    { icon: 'repeat', title: 'برآورد نوبت بعدی', detail: 'نمایش فاصله زمانی بر اساس آخرین تزریق ثبت‌شده' },
  ],
  installs: 4200,
  rating: 4.96,
  retention: 96,
}
