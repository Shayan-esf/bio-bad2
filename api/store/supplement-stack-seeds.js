/* Supplement stack seeds: the shared public stacks a fresh instance ships with.
 *
 * A list of data, not a module: nothing reads or writes it here — the store writes the JSON copy
 * in DATA_DIR and falls back to this list when that file is missing, unparseable or emptied.
 * The shapes mirror the coach bank's stack cards: { name, desc, target, supplements[] }.
 */

export const DEFAULT_PUBLIC_SUPPLEMENT_STACKS = [
  {
    id: 'stack_hypertrophy',
    name: '🚀 استک حجم خشک و هایپرتروفی',
    desc: 'پروتئین وی + کراتین + مولتی ویتامین + امگا ۳',
    target: 'افزایش حجم عضلانی خالص بدون افزایش چربی',
    author: 'دپارتمان تغذیه و مربیگری BioPad',
    authorRole: 'admin',
    published: true,
    supplements: [
      { name: 'پروتئین وی', dosage: '۱ پیمانه (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین', method: 'حل در ۳۰۰ میلی‌لیتر آب خنک' },
      { name: 'کراتین', dosage: '۵ گرم', timing: 'بلافاصله بعد از تمرین', method: 'همراه با آبمیوه یا شیک پروتئین' },
      { name: 'مولتی ویتامین', dosage: '۱ عدد قرص', timing: 'همراه با وعده صبحانه', method: 'همراه با آب بعد از غذا' },
      { name: 'امگا 3', dosage: '۱ عدد کپسول', timing: 'همراه با ناهار', method: 'همراه با وعده غذایی' },
    ],
  },
  {
    id: 'stack_cutting',
    name: '🔥 استک کات و چربی‌سوزی حرفه‌ای',
    desc: 'پروتئین ایزوله + کافئین + ال-کارنیتین + چربی سوز CLA',
    target: 'حفظ توده عضلانی با حداکثر اکسیداسیون چربی',
    author: 'دپارتمان تغذیه و مربیگری BioPad',
    authorRole: 'admin',
    published: true,
    supplements: [
      { name: 'پروتئین ایزوله', dosage: '۱ پیمانه (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین', method: 'حل در ۲۵۰ میلی‌لیتر آب خنک' },
      { name: 'ال-کارنیتین', dosage: '۱۰۰۰ میلی‌گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'ویال خوراکی قبل از هوازی' },
      { name: 'کافئین', dosage: '۲۰۰ میلی‌گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'همراه با یک لیوان آب' },
      { name: 'چربی سوز CLA', dosage: '۱۰۰۰ میلی‌گرم', timing: 'همراه با ناهار و شام', method: 'همراه با وعده غذایی' },
    ],
  },
  {
    id: 'stack_recovery_joints',
    name: '🛡️ استک ریکاوری و مفاصل سنگین',
    desc: 'گلوتامین + مکمل BCAA + جوینت ساپورت + منیزیم سیترات',
    target: 'ترمیم بافت مفصلی، رفع کوفتگی DOMS و آرامش سیستم عصبی',
    author: 'دپارتمان تغذیه و مربیگری BioPad',
    authorRole: 'admin',
    published: true,
    supplements: [
      { name: 'گلوتامین', dosage: '۵ گرم', timing: 'بلافاصله بعد تمرین', method: 'حل در آب یا شیکر بعد از تمرین' },
      { name: 'مکمل BCAA', dosage: '۷ گرم', timing: 'حین تمرین ورزشی', method: 'حل در شیکر آب سرد و نوشیدن تدریجی' },
      { name: 'جوینت ساپورت', dosage: '۱ عدد قرص', timing: 'همراه با وعده ناهار', method: 'همراه با آب بعد از غذا' },
      { name: 'منیزیم سیترات', dosage: '۳۰۰ میلی‌گرم', timing: 'یک ساعت قبل از خواب', method: 'همراه با آب ولرم' },
    ],
  },
  {
    id: 'stack_pump_power',
    name: '⚡ استک پمپ و عملکرد پیش از تمرین',
    desc: 'پری‌ورکات + سیترولین مالات + بتا آلانین',
    target: 'اتساع عروقی حداکثری، بافر اسید لاکتیک و تمرکز بالا',
    author: 'دپارتمان تغذیه و مربیگری BioPad',
    authorRole: 'admin',
    published: true,
    supplements: [
      { name: 'پری‌ورکات', dosage: '۱ اسکوپ', timing: '۲۰ دقیقه قبل از تمرین', method: 'حل در ۲۵۰ میلی‌لیتر آب با شکم سبک' },
      { name: 'سیترولین مالات', dosage: '۶ گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'حل در آب سرد' },
      { name: 'بتا آلانین', dosage: '۳ گرم', timing: '۲۰ دقیقه قبل تمرین', method: 'همراه با آب' },
    ],
  },
  {
    id: 'stack_wellness_immunity',
    name: '🌿 استک سلامت پایه و سیستم ایمنی',
    desc: 'قرص بکمپلکس + ویتامین D3 + زینک پلاس + ویتامین C',
    target: 'تقویت سیستم ایمنی و بازدهی متابولیک ورزشکار',
    author: 'دپارتمان تغذیه و مربیگری BioPad',
    authorRole: 'admin',
    published: true,
    supplements: [
      { name: 'قرص بکمپلکس', dosage: '۱ عدد قرص', timing: 'همراه با وعده صبحانه', method: 'همراه با یک لیوان آب' },
      { name: 'ویتامین D3', dosage: '۲۰۰۰ واحد', timing: 'همراه با وعده ناهار', method: 'همراه با وعده غذایی چرب' },
      { name: 'زینک پلاس', dosage: '۱ کپسول', timing: 'بعد از ناهار', method: 'با معده پر همراه با آب' },
      { name: 'ویتامین C', dosage: '۱۰۰۰ میلی‌گرم', timing: 'صبح ناشتا یا بعد تمرین', method: 'حل در یک لیوان آب خنک' },
    ],
  },
];