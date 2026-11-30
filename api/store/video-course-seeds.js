/* Seed a free and a paid course with bundled exercise demonstrations. Each sample is
   introduced once by id, so removing one in the admin console stays effective. */

const SEED_VERSION = 4

const SAMPLE_COACH_ID = 'c_1'
const SAMPLE_COACH_NAME = 'استاد علی امینی'
const SAMPLE_COACH_PHOTO = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80'

const SAMPLE_VIDEO = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'

const SAMPLE_COURSES = [
  {
    id: 'vc_sample_1',
    title: 'دوره نمونه: فرم صحیح حرکات پایه',
    subtitle: 'یک دوره کوتاه نمونه برای دیدن کارت آموزش ویدیویی، جلسات و صفحه جزئیات',
    description:
      'این دوره فقط برای آزمایش است. سه جلسه کوتاه دارد تا کارت دوره، پخش‌کننده ویدیو و ' +
      'دسترسی رایگان در صفحه جزئیات بررسی شود. از پنل مدیریت می‌توانید آن را ویرایش یا حذف کنید.',
    badge: 'نمونه',
    category: 'strength',
    categoryLabel: 'تمرین قدرتی',
    level: 'مقدماتی',
    coverImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=70',
    introVideoUrl: SAMPLE_VIDEO,
    price: 0,
    coachId: SAMPLE_COACH_ID,
    coachName: SAMPLE_COACH_NAME,
    coachPhoto: SAMPLE_COACH_PHOTO,
    accentColor: '#8b5cf6',
    tags: ['نمونه', 'فرم صحیح', 'مقدماتی'],
    highlights: [
      'سه جلسه کوتاه و رایگان برای آشنایی با ساختار دوره',
      'مناسب برای بررسی کارت آموزش ویدیویی و پخش‌کننده',
      'قابل ویرایش یا حذف از پنل مدیریت',
    ],
    faqs: [
      { q: 'این دوره واقعی است؟', a: 'نه؛ یک نمونه برای تست نمایش کارت و صفحه دوره است.' },
      { q: 'برای دیدن آن باید خرید کنم؟', a: 'خیر، رایگان است و همه جلسات بدون خرید باز می‌شوند.' },
    ],
    sessions: [
      {
        id: 'vs_sample_1',
        title: 'معرفی دوره و تجهیزات',
        chapter: 'آشنایی و آماده‌سازی',
        description: 'یک مرور کوتاه بر هدف دوره و تجهیزات لازم.',
        videoUrl: SAMPLE_VIDEO,
        durationSec: 15,
        isPreview: false,
      },
      {
        id: 'vs_sample_2',
        title: 'گرم‌کردن و آماده‌سازی مفاصل',
        chapter: 'آشنایی و آماده‌سازی',
        description: 'گرم‌کردن کوتاه پیش از تمرین قدرتی.',
        videoUrl: SAMPLE_VIDEO,
        textContent:
          'پیش از هر جلسه قدرتی، ۵ تا ۸ دقیقه گرم‌کردن عمومی انجام بده تا ضربان قلب بالا برود و مفاصل آماده شوند.\n\n' +
          'روی مچ پا، زانو و لگن تمرکز کن؛ هر مفصل را ۱۰ بار در دامنه حرکتی کامل بچرخان.\n\n' +
          'نکته: گرم‌کردن باید سبک باشد، نه خسته‌کننده؛ هدف آماده‌سازی است نه تمرین اصلی.',
        durationSec: 15,
        isPreview: false,
      },
      {
        id: 'vs_sample_3',
        title: 'فرم صحیح اسکوات',
        chapter: 'فرم صحیح حرکات پایه',
        description: 'نکات کلیدی فرم صحیح اسکوات در چند ثانیه.',
        videoUrl: SAMPLE_VIDEO,
        durationSec: 15,
        isPreview: false,
      },
      {
        id: 'vs_sample_4',
        title: 'نکات تغذیه و ریکاوری',
        chapter: 'فرم صحیح حرکات پایه',
        description: 'یک درس متنی درباره تغذیه و بازیابی پس از تمرین.',
        textContent:
          'ریکاوری به اندازه خود تمرین مهم است؛ عضله در زمان استراحت ساخته می‌شود، نه در باشگاه.\n\n' +
          '۱. خواب کافی: هر شب ۷ تا ۹ ساعت خواب باکیفیت، مهم‌ترین ابزار ریکاوری توست.\n\n' +
          '۲. پروتئین: در هر وعده یک منبع پروتئین داشته باش تا ترمیم عضلات پشتیبانی شود.\n\n' +
          '۳. آب‌رسانی: کم‌آبی حتی به میزان کم، عملکرد و تمرکز را کاهش می‌دهد.\n\n' +
          '۴. روزهای سبک: یک یا دو روز در هفته را به فعالیت سبک مثل پیاده‌روی اختصاص بده.',
        durationSec: 0,
        isPreview: true,
      },
    ],
    buyersCount: 0,
    active: true,
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-11-01T09:00:00.000Z',
  },
  {
    id: 'vc_sample_2',
    title: 'دوره نمونه: چربی‌سوزی پیشرفته',
    subtitle: 'نمونهٔ دورهٔ پولی برای دیدن حالت قفل، پیش‌نمایش رایگان و خرید یا اشتراک',
    description:
      'این دوره نمونهٔ پولی است تا حالت قفل جلسات، پیش‌نمایش رایگان و دکمهٔ خرید/اشتراک در صفحه ' +
      'جزئیات بررسی شود. فقط جلسهٔ اول رایگان است؛ بقیه پس از خرید یا با اشتراک پریمیوم باز می‌شوند. ' +
      'از پنل مدیریت می‌توانید آن را ویرایش یا حذف کنید.',
    badge: 'پولی',
    category: 'fatloss',
    categoryLabel: 'چربی‌سوزی',
    level: 'پیشرفته',
    coverImage: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=900&q=70',
    introVideoUrl: SAMPLE_VIDEO,
    price: 149000,
    coachId: SAMPLE_COACH_ID,
    coachName: SAMPLE_COACH_NAME,
    coachPhoto: SAMPLE_COACH_PHOTO,
    accentColor: '#155dfc',
    tags: ['نمونه', 'پولی', 'چربی‌سوزی'],
    highlights: [
      'یک جلسهٔ پیش‌نمایش رایگان برای دیدن پخش‌کننده پیش از خرید',
      'جلسات قفل‌شده برای آزمایش حالت خرید و اشتراک پریمیوم',
      'قابل ویرایش یا حذف از پنل مدیریت',
    ],
    faqs: [
      { q: 'چطور به جلسات دسترسی بگیرم؟', a: 'با ثبت درخواست خرید دوره یا با اشتراک پریمیوم به همهٔ جلسات دسترسی پیدا می‌کنی.' },
      { q: 'این دوره واقعی است؟', a: 'نه؛ یک نمونهٔ پولی برای تست حالت قفل و خرید در صفحهٔ دوره است.' },
    ],
    sessions: [
      {
        id: 'vs_paid_1',
        title: 'معرفی دوره و مسیر چربی‌سوزی',
        chapter: 'شروع و اصول',
        description: 'پیش‌نمایش رایگان: هدف دوره و مسیر پیش رو.',
        videoUrl: SAMPLE_VIDEO,
        durationSec: 15,
        isPreview: true,
      },
      {
        id: 'vs_paid_2',
        title: 'اصول تغذیه برای چربی‌سوزی',
        chapter: 'شروع و اصول',
        description: 'درس متنی دربارهٔ کسری کالری و درشت‌مغذی‌ها.',
        textContent:
          'چربی‌سوزی از کسری کالری پایدار شروع می‌شود؛ روزانه حدود ۳۰۰ تا ۵۰۰ کالری کمتر از نیاز دریافت کن.\n\n' +
          'پروتئین را بالا نگه دار تا عضله حفظ شود؛ حدود ۱.۶ تا ۲.۲ گرم به ازای هر کیلوگرم وزن بدن.\n\n' +
          'کربوهیدرات را پیرامون تمرین متمرکز کن و چربی‌های سالم را حذف نکن.\n\n' +
          'نکته: سرعت کاهش وزن پایدار حدود ۰.۵ تا ۱ درصد وزن بدن در هفته است، نه بیشتر.',
        durationSec: 0,
        isPreview: false,
      },
      {
        id: 'vs_paid_3',
        title: 'تمرین اینتروال شدید',
        chapter: 'تمرین‌های پیشرفته',
        description: 'جلسهٔ اینتروال برای بالا بردن ضربان و کالری‌سوزی.',
        videoUrl: SAMPLE_VIDEO,
        durationSec: 15,
        isPreview: false,
      },
      {
        id: 'vs_paid_4',
        title: 'ترکیب تمرین و ریکاوری',
        chapter: 'تمرین‌های پیشرفته',
        description: 'جلسهٔ ترکیبی: ویدیو به‌همراه نکات متنی ریکاوری.',
        videoUrl: SAMPLE_VIDEO,
        textContent:
          'بین جلسات اینتروال حداقل ۴۸ ساعت فاصله بده تا سیستم عصبی ریکاوری شود.\n\n' +
          'خواب و آب‌رسانی را جدی بگیر؛ کم‌خوابی هورمون‌های گرسنگی را به‌هم می‌ریزد و پایبندی به رژیم را سخت می‌کند.',
        durationSec: 15,
        isPreview: false,
      },
    ],
    buyersCount: 0,
    active: true,
    createdAt: '2026-11-13T09:00:00.000Z',
    updatedAt: '2026-11-13T09:00:00.000Z',
  },
]

const DEMONSTRATIONS = {
  vs_sample_1: ['0662', 'فرم صحیح شنا سوئدی', 'به خط بدن و مسیر حرکت آرنج‌ها توجه کنید.'],
  vs_sample_2: ['2890', 'انتقال از پلانک به شنا', 'هنگام تغییر وضعیت، لگن را ثابت نگه دارید.'],
  vs_sample_3: ['0463', 'فرم صحیح پلانک', 'شانه، لگن و مچ پا را در یک خط نگه دارید.'],
  vs_paid_1: ['3094', 'پیش‌نمایش: حرکت پروانه', 'فرود کنترل‌شده و هماهنگی دست‌ها و پاها را ببینید.'],
  vs_paid_3: ['0630', 'کوه‌نورد', 'در طول حرکت شانه‌ها را بالای دست‌ها نگه دارید.'],
  vs_paid_4: ['1160', 'برپی', 'تغییر وضعیت‌ها را به ترتیب و با کنترل انجام دهید.'],
}

function replacePlaceholderVideos(course, seed) {
  let changed = false
  const introId = seed.sessions[0].id
  if (course.introVideoUrl === SAMPLE_VIDEO) {
    course.introVideoUrl = `/exercise-media/clip/${DEMONSTRATIONS[introId][0]}.mp4`
    changed = true
  }
  for (const session of course.sessions || []) {
    const demo = DEMONSTRATIONS[session.id]
    const original = seed.sessions.find(item => item.id === session.id)
    if (!demo || !original || session.videoUrl !== SAMPLE_VIDEO) continue
    const [clipId, title, description] = demo
    session.videoUrl = `/exercise-media/clip/${clipId}.mp4`
    if (session.title === original.title) session.title = title
    if (session.description === original.description) session.description = description
    if (session.durationSec === original.durationSec) session.durationSec = 0
    if (session.textContent === original.textContent) session.textContent = description
    changed = true
  }
  return changed
}

export function createSampleVideoCourseSeeds({ db, saveDb }) {
  function ensureSampleVideoCourses() {
    db.videoCourses = db.videoCourses || []

    // Which samples have already been introduced. A legacy numeric marker (v1/v2) only ever
    // introduced vc_sample_1; deriving the id list from it keeps a deleted sample deleted while
    // still letting a newly added sample seed once on the next boot.
    if (!Array.isArray(db.videoCourseSeedIds)) {
      db.videoCourseSeedIds = (Number(db.videoCourseSeed) || 0) >= 1 ? ['vc_sample_1'] : []
    }
    const seededIds = db.videoCourseSeedIds

    // One-time enrichment of the untouched v1 demo: chapters plus a text lesson. Only the pristine
    // sample (its original three sessions, no chapter/text yet) is migrated; admin edits are kept.
    const sample = db.videoCourses.find(c => c && c.id === 'vc_sample_1')
    const sessions = sample?.sessions || []
    const pristine = sample
      && sessions.map(s => s.id).join(',') === 'vs_sample_1,vs_sample_2,vs_sample_3'
      && !sessions.some(s => s.chapter || s.textContent)
    let migrated = false
    if (pristine) {
      sample.sessions = structuredClone(SAMPLE_COURSES[0].sessions)
      sample.updatedAt = new Date().toISOString()
      migrated = true
    }

    const coach = (db.coaches || []).find(c => c && c.id === SAMPLE_COACH_ID)
    let added = 0
    for (const seed of SAMPLE_COURSES) {
      if (seededIds.includes(seed.id)) continue
      seededIds.push(seed.id)
      if (db.videoCourses.some(c => c && c.id === seed.id)) continue
      db.videoCourses.push({
        ...structuredClone(seed),
        coachName: coach?.name || seed.coachName,
        coachPhoto: coach?.photoUrl || seed.coachPhoto,
      })
      added++
    }

    for (const seed of SAMPLE_COURSES) {
      const course = db.videoCourses.find(item => item?.id === seed.id)
      if (course && replacePlaceholderVideos(course, seed)) migrated = true
    }

    db.videoCourseSeed = SEED_VERSION
    if (added > 0 || migrated) saveDb()
    return added
  }

  return { ensureSampleVideoCourses }
}
