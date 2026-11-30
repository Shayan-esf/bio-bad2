const makeSample = (course, lessons) => ({
  ...course,
  isSample: true,
  badge: 'نمونه',
  access: 'free',
  coachName: 'کاتالوگ بیوپاد',
  introVideoUrl: `/exercise-media/clip/${lessons[0][0]}.mp4`,
  sessionCount: lessons.length,
  sessions: lessons.map(([id, title, description]) => ({
    id: `${course.id}-${id}`,
    title,
    description,
    chapter: 'جلسات نمونه',
    videoUrl: `/exercise-media/clip/${id}.mp4`,
    isPreview: true,
    locked: false,
  })),
})

export const sampleVideoCourses = [
  makeSample({
    id: 'preview-training-basics',
    title: 'فرم صحیح حرکات پایه',
    subtitle: 'نمونهٔ رایگان تمرین با وزن بدن',
    description: 'فرم سه حرکت پایه را با ویدیوهای کوتاه ببینید و به وضعیت دست‌ها و تنه در هر حرکت توجه کنید.',
    categoryLabel: 'تمرین قدرتی',
    level: 'مقدماتی',
    price: 0,
    coverImage: 'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?auto=format&fit=crop&w=800&q=80',
    accentColor: '#158e79',
  }, [
    ['0662', 'شنا سوئدی', 'به خط بدن و مسیر حرکت آرنج‌ها توجه کنید.'],
    ['0463', 'پلانک', 'شانه و لگن را در یک خط نگه دارید.'],
    ['2890', 'انتقال از پلانک به شنا', 'هنگام تغییر وضعیت، لگن را ثابت نگه دارید.'],
  ]),
  makeSample({
    id: 'preview-cardio-intervals',
    title: 'تمرین تناوبی و هوازی',
    subtitle: 'پیش‌نمایش یک دورهٔ پولی',
    description: 'این نسخهٔ نمایشی سه حرکت هوازی را نشان می‌دهد. ویدیوهای نمونه در همین صفحه قابل پخش هستند.',
    categoryLabel: 'هوازی',
    level: 'متوسط',
    price: 149000,
    coverImage: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80',
    accentColor: '#a86227',
  }, [
    ['3094', 'حرکت پروانه', 'هماهنگی دست‌ها و پاها و فرود کنترل‌شده را ببینید.'],
    ['0630', 'کوه‌نورد', 'در طول حرکت شانه‌ها را بالای دست‌ها نگه دارید.'],
    ['1160', 'برپی', 'تغییر وضعیت‌ها را به ترتیب و با کنترل انجام دهید.'],
  ]),
]
