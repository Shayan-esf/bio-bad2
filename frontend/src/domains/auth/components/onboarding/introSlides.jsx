// The tabs of the first-run tour. Three present what the app does, and the fourth is the one
// that takes the referral code — one list, because the full page after registration
// (IntroOnboardingView) and the replay sheet (AppIntroOnboardingModal) show the same tour.
// Icon names must exist in shared/ui/Icon.jsx: an unknown one draws nothing.
//
// Copy rules for this file: four tabs, four feature rows each, so the card does not change
// height while the user swipes; every claim here is something the app already does. `tone`
// picks the accent (see introTones.js); `chips` are the short capability pills under the card.
import Cute3dMascotSvg from '@shared/ui/Cute3dMascotSvg.jsx'
import AddonCube3dSvg from '@shared/ui/AddonCube3dSvg.jsx'
import CoachWhistle3dSvg from '@shared/ui/CoachWhistle3dSvg.jsx'
import ReferralGift3dSvg from '@shared/ui/ReferralGift3dSvg.jsx'

export const INTRO_SLIDES = [
  {
    // Tab 1 — the program bank: ready-made plans, what is inside an exercise, and the assistant
    // that adjusts the plan. The same three beats the product is built around.
    id: 'program-bank',
    tone: 'blue',
    eyebrow: 'از همین‌جا شروع کن',
    prompt: 'برای شروع لازم نیست همه‌چیز را بلد باشی؛ یک برنامه انتخاب کن و قدم‌به‌قدم پیش برو.',
    tag: 'بانک برنامه بیوپاد',
    title: 'اکوسیستم هوشمند تمرین و برنامه‌ریزی',
    description:
      'از برنامه‌های آماده تا جزئیات کامل هر حرکت و دستیاری که برنامه را با ریکاوری و هدف شما هماهنگ می‌کند.',
    features: [
      {
        icon: 'layers',
        title: 'بانک برنامه‌های آماده',
        text: 'تقسیم‌بندی‌های حرفه‌ای برای هر سطح، هدف و تعداد روز تمرین.',
        badge: { icon: 'dumbbell', label: '۵۶۵۰ حرکت تخصصی' },
      },
      {
        icon: 'dumbbell',
        title: 'جزئیات کامل هر حرکت',
        text: 'ویدیو، عضلات درگیر، ست و تکرار، استراحت و نکته اجرای هر حرکت.',
      },
      {
        icon: 'sparkles',
        title: 'دستیار هوشمند تمرین',
        text: 'بر اساس جلسات اخیر و آمادگی بدن، برنامه را پیشنهاد و اصلاح می‌کند.',
      },
      {
        icon: 'chartLine',
        title: 'رکورد و روند پیشرفت',
        text: 'تاریخچه، ۱RM و حجم تمرین هر عضله در یک نگاه.',
      },
    ],
    chips: [
      { icon: 'video', label: 'ویدیو هر حرکت' },
      { icon: 'layers', label: 'برنامه آماده' },
      { icon: 'sparkles', label: 'تنظیم هوشمند' },
    ],
    renderGraphic: size => <Cute3dMascotSvg size={size} state="athletic" gender="male" />,
    graphicSize: 128,
  },
  {
    // Tab 2 — nutrition and the health feed: calories, wearables, fasting, diet, and the trends
    // that come out of them. Five subjects, grouped into four rows so nothing is dropped.
    id: 'nutrition-health',
    tone: 'emerald',
    eyebrow: 'پیشرفت با نگاه کامل‌تر',
    prompt: 'تمرین، تغذیه و داده‌های سلامتی را کنار هم ببین تا روندت را بهتر دنبال کنی.',
    tag: 'تغذیه، سلامت و پایش',
    title: 'کالری‌شمار، دستبند هوشمند و روند سلامت',
    description:
      'غذا و کالری را ثبت کنید، داده‌های دستبند و ساعت را ببینید و روند وزن، خواب و آمادگی را کنار هم بخوانید.',
    features: [
      {
        icon: 'flame',
        title: 'کالری‌شمار و ماکرو',
        text: 'ثبت غذا با جستجو یا اسکن، با تفکیک پروتئین، کربوهیدرات و چربی.',
      },
      {
        icon: 'device',
        title: 'دستبند و ساعت هوشمند',
        text: 'ضربان، قدم، خواب و کالری سوخته از دستبند، ساعت و Health Connect.',
      },
      {
        icon: 'timer',
        title: 'فستینگ و رژیم',
        text: 'پنجره‌های روزه‌داری، پلن غذایی و جایگزینی هوشمند وعده‌ها.',
      },
      {
        icon: 'trendingUp',
        title: 'روند تغییرات',
        text: 'نمودار وزن، دور کمر، خواب و آمادگی همراه با عکس‌های پیشرفت.',
      },
    ],
    chips: [
      { icon: 'device', label: 'دستبند و ساعت' },
      { icon: 'heart', label: 'Health Connect' },
      { icon: 'apple', label: 'Apple Health' },
    ],
    renderGraphic: size => <AddonCube3dSvg size={size} idPrefix="intro_cube" />,
    graphicSize: 118,
  },
  {
    // Tab 3 — the social and commerce side, unchanged in spirit from the previous copy.
    id: 'community-shop',
    tone: 'violet',
    eyebrow: 'انگیزه را زنده نگه دار',
    prompt: 'پیشرفتت را ثبت کن، از تجربه‌های دیگران ایده بگیر و مسیر مناسب خودت را پیدا کن.',
    tag: 'جامعه و پیشرفت مستمر',
    title: 'چالش‌های ۳۰ روزه، دوره‌ها و فروشگاه',
    description:
      'در چالش‌های دسته‌بندی‌شده شرکت کنید، تکنیک‌ها را از مربیان رسمی یاد بگیرید و تجهیزات را تهیه کنید.',
    features: [
      {
        icon: 'trophy',
        title: 'چالش‌های ۳۰ روزه',
        text: 'روزبه‌روز، با نشان افتخار و مقایسه روند خودتان.',
      },
      {
        icon: 'play',
        title: 'دوره‌های ویدیویی',
        text: 'برنامه‌های تخصصی مربیان رسمی، رایگان یا تک‌دوره.',
      },
      {
        icon: 'shoppingBag',
        title: 'فروشگاه ورزشی',
        text: 'مکمل، پوشاک و تجهیزات تاییدشده، مستقیم از مربی یا بیوپاد.',
      },
      {
        icon: 'person',
        title: 'مربی و باشگاه',
        text: 'پروفایل مربی، برنامه اختصاصی و ارتباط مستقیم با او.',
      },
    ],
    chips: [
      { icon: 'trophy', label: 'چالش ۳۰ روزه' },
      { icon: 'play', label: 'دوره ویدیویی' },
      { icon: 'shoppingBag', label: 'فروشگاه' },
    ],
    renderGraphic: size => <CoachWhistle3dSvg size={size} idPrefix="intro_whistle" />,
    graphicSize: 118,
  },
  {
    // Tab 4 — the referral code. The title and the field labels are asserted in
    // tests/auth/IntroOnboarding.test.jsx.
    id: 'referral',
    tone: 'amber',
    eyebrow: 'یک هدیه اختیاری',
    prompt: 'اگر کد دعوت داری، اینجا واردش کن؛ اگر نه، می‌توانی مستقیم ادامه بدهی.',
    tag: 'هدیه و تخفیف شروع',
    title: 'کد معرف و پاداش ویژه عضویت',
    description:
      'اگر با لینک یا کد دوستی آمده‌اید، همان‌جا ثبت می‌شود: ۲۰٪ تخفیف اولین اشتراک برای شما و ۱ توکن هدیه برای معرف.',
    features: [
      {
        icon: 'gift',
        title: '۲۰٪ تخفیف قطعی',
        text: 'روی اولین پکیج اشتراک، بدون کد تخفیف جداگانه.',
      },
      {
        icon: 'medal',
        title: '۱ توکن پاداش معرف',
        text: 'دوستی که شما را دعوت کرده، بلافاصله پاداش می‌گیرد.',
      },
      {
        icon: 'share',
        title: 'کد دعوت اختصاصی',
        text: 'بعد از شروع، کد خودتان را بسازید و دوستانتان را دعوت کنید.',
      },
      {
        icon: 'link',
        title: 'اعمال خودکار با لینک',
        text: 'اگر از لینک دعوت آمده‌اید، کد بدون تایپ کردن ثبت می‌شود.',
      },
    ],
    renderGraphic: size => <ReferralGift3dSvg size={size} idPrefix="intro_gift" />,
    graphicSize: 118,
  },
]
