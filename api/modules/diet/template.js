export const DEFAULT_COACH_DIET_TEMPLATE = {
  id: 'plan_coach_default',
  title: 'رژیم استاندارد هایپرتروفی و تناسب اندام مربی',
  author: 'مربی (استاد شایان)',
  authorRole: 'coach',
  createdAt: '2026-10-18',
  updatedAt: '2026-10-18',
  notes: 'نوشیدن آب حداقل ۳ لیتر، رعایت فاصله وعده قبل تمرین با شروع جلسه.',
  weeklyDays: {
    0: {
      dayName: 'شنبه',
      isRestDay: false,
      targetKcal: 2650,
      proteinGrams: 175,
      carbsGrams: 285,
      fatGrams: 65,
      coachNotes: 'روز سینه و جلوبازو؛ مصرف کربوهیدرات وعده ناهار به اندازه کافی.',
      meals: {
        breakfast: [
          { id: 'm1', name: 'جو دوسر پرک با شیر و عسل', amount: '۷۰ گرم', kcal: 320, protein: 12, carbs: 54, fat: 6 },
          { id: 'm2', name: 'تخم‌مرغ آب‌پز کامل', amount: '۳ عدد', kcal: 210, protein: 18, carbs: 2, fat: 14 }
        ],
        lunch: [
          { id: 'm3', name: 'سینه مرغ گریل شده', amount: '۲۰۰ گرم', kcal: 330, protein: 62, carbs: 0, fat: 7 },
          { id: 'm4', name: 'برنج کته قهوه‌ای یا سفید', amount: '۲۰۰ گرم', kcal: 260, protein: 6, carbs: 56, fat: 2 }
        ],
        dinner: [
          { id: 'm5', name: 'فیله قزل‌آلا یا سالمون تنوری', amount: '۱۸۰ گرم', kcal: 340, protein: 38, carbs: 0, fat: 20 },
          { id: 'm6', name: 'سیب‌زمینی پخته با سبزیجات', amount: '۲۰۰ گرم', kcal: 190, protein: 4, carbs: 42, fat: 1 }
        ],
        snack: [
          { id: 'm7', name: 'شیک پروتئین وی + سیب', amount: '۱ اسکوپ', kcal: 220, protein: 25, carbs: 24, fat: 2 },
          { id: 'm8', name: 'بادام خام درختی', amount: '۳۰ گرم', kcal: 170, protein: 6, carbs: 6, fat: 14 }
        ]
      }
    },
    1: {
      dayName: 'یکشنبه',
      isRestDay: false,
      targetKcal: 2600,
      proteinGrams: 170,
      carbsGrams: 280,
      fatGrams: 64,
      coachNotes: 'روز زیربغل و پشت بازو؛ هیدراتاسیون بین وعده‌ها رعایت شود.',
      meals: {
        breakfast: [
          { id: 'm9', name: 'املت اسفناج و سفیده با نان سبوس‌دار', amount: '۱ بشقاب', kcal: 340, protein: 24, carbs: 32, fat: 11 }
        ],
        lunch: [
          { id: 'm10', name: 'جوجه‌کباب با فیله مرغ + برنج', amount: '۱ پرس', kcal: 580, protein: 55, carbs: 60, fat: 12 }
        ],
        dinner: [
          { id: 'm11', name: 'خوراک لوبیا چیتی با قارچ و لیمو', amount: '۱ کاسه', kcal: 350, protein: 20, carbs: 58, fat: 4 }
        ],
        snack: [
          { id: 'm12', name: 'ماست یونانی با میوه', amount: '۱۵۰ گرم', kcal: 160, protein: 15, carbs: 18, fat: 2 }
        ]
      }
    },
    2: {
      dayName: 'دوشنبه',
      isRestDay: false,
      targetKcal: 2750,
      proteinGrams: 180,
      carbsGrams: 300,
      fatGrams: 68,
      coachNotes: 'روز پا؛ وعده قبل از تمرین کامل مصرف شود.',
      meals: {
        breakfast: [
          { id: 'm13', name: 'پنکیک پروتئینی جو دوسر و موز', amount: '۲ عدد', kcal: 380, protein: 26, carbs: 52, fat: 6 }
        ],
        lunch: [
          { id: 'm14', name: 'استیک گوشت لخم گوساله + برنج کته', amount: '۲۰۰ گرم', kcal: 620, protein: 58, carbs: 55, fat: 16 }
        ],
        dinner: [
          { id: 'm15', name: 'سینه بوقلمون با پوره سیب‌زمینی', amount: '۱۸۰ گرم', kcal: 390, protein: 44, carbs: 38, fat: 5 }
        ],
        snack: [
          { id: 'm16', name: 'خرما و ارده + دانه چیا', amount: '۳ عدد', kcal: 230, protein: 5, carbs: 34, fat: 8 }
        ]
      }
    },
    3: {
      dayName: 'سه‌شنبه',
      isRestDay: true,
      targetKcal: 2300,
      proteinGrams: 160,
      carbsGrams: 220,
      fatGrams: 60,
      coachNotes: 'روز ریکاوری فعال؛ استراحت عضلانی.',
      meals: {
        breakfast: [
          { id: 'm17', name: 'نان سنگک با پنیر کم‌نمک و گردو', amount: '۱ پرس', kcal: 320, protein: 16, carbs: 38, fat: 12 }
        ],
        lunch: [
          { id: 'm18', name: 'خوراک عدسی غلیظ با لیموترش و سبزیجات', amount: '۱ کاسه', kcal: 420, protein: 24, carbs: 64, fat: 6 }
        ],
        dinner: [
          { id: 'm19', name: 'کنسرو تن ماهی در آب‌نمک با سالاد کلم', amount: '۱ عدد', kcal: 310, protein: 35, carbs: 10, fat: 8 }
        ],
        snack: [
          { id: 'm20', name: 'شیر کم‌چرب با دارچین و بیسکویت سبوس‌دار', amount: '۱ لیوان', kcal: 180, protein: 10, carbs: 26, fat: 3 }
        ]
      }
    },
    4: {
      dayName: 'چهارشنبه',
      isRestDay: false,
      targetKcal: 2650,
      proteinGrams: 175,
      carbsGrams: 285,
      fatGrams: 65,
      coachNotes: 'سرشانه و شکم؛ تمرکز بر پروتئین در ریکاوری شبانه.',
      meals: {
        breakfast: [
          { id: 'm21', name: 'سفیده تخم‌مرغ با گوجه و نان تافتون', amount: '۴ عدد', kcal: 310, protein: 22, carbs: 36, fat: 5 }
        ],
        lunch: [
          { id: 'm22', name: 'ماکارونی با گوشت چرخ‌کرده کم‌چرب', amount: '۱ بشقاب', kcal: 640, protein: 42, carbs: 85, fat: 14 }
        ],
        dinner: [
          { id: 'm23', name: 'ساندویچ فیله مرغ نان سبوس‌دار با آووکادو', amount: '۱ عدد', kcal: 420, protein: 40, carbs: 38, fat: 10 }
        ],
        snack: [
          { id: 'm24', name: 'شیک وی با دانه چیا و شیر بادام', amount: '۱ لیوان', kcal: 210, protein: 26, carbs: 12, fat: 4 }
        ]
      }
    },
    5: {
      dayName: 'پنج‌شنبه',
      isRestDay: false,
      targetKcal: 2700,
      proteinGrams: 175,
      carbsGrams: 290,
      fatGrams: 66,
      coachNotes: 'جلسه تمرینی پایانی هفته؛ وعده پاداش سالم.',
      meals: {
        breakfast: [
          { id: 'm25', name: 'اوتمیل موزی با پودر پروتئین و دارچین', amount: '۱ کاسه', kcal: 360, protein: 28, carbs: 50, fat: 5 }
        ],
        lunch: [
          { id: 'm26', name: 'زرشک‌پلو با مرغ بدون چربی اضافه', amount: '۱ پرس', kcal: 660, protein: 52, carbs: 80, fat: 13 }
        ],
        dinner: [
          { id: 'm27', name: 'برگر خانگی بوقلمون با نان چاودار', amount: '۱ عدد', kcal: 430, protein: 42, carbs: 35, fat: 12 }
        ],
        snack: [
          { id: 'm28', name: 'سیب و کره بادام‌زمینی طبیعی', amount: '۱ قاشق', kcal: 220, protein: 7, carbs: 26, fat: 10 }
        ]
      }
    },
    6: {
      dayName: 'جمعه',
      isRestDay: true,
      targetKcal: 2350,
      proteinGrams: 160,
      carbsGrams: 230,
      fatGrams: 62,
      coachNotes: 'استراحت کامل و خواب کافی.',
      meals: {
        breakfast: [
          { id: 'm29', name: 'صبحانه تخم‌مرغ، قارچ، پنیر و زیتون', amount: '۱ بشقاب', kcal: 390, protein: 24, carbs: 18, fat: 22 }
        ],
        lunch: [
          { id: 'm30', name: 'خورش قورمه‌سبزی با گوشت لخم و برنج', amount: '۱ پرس', kcal: 610, protein: 38, carbs: 62, fat: 18 }
        ],
        dinner: [
          { id: 'm31', name: 'سالاد سزار خانگی با فیله مرغ گریل', amount: '۱ کاسه', kcal: 380, protein: 36, carbs: 16, fat: 14 }
        ],
        snack: [
          { id: 'm32', name: 'میوه تازه فصل و دمنوش زنجبیل', amount: '۲ واحد', kcal: 140, protein: 2, carbs: 32, fat: 0 }
        ]
      }
    }
  }
};
