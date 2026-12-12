// Catalogue IDs refer to the existing BioPad movement library.
// Two rounds × six stations × (45 seconds movement + 15 seconds recovery) = 12 minutes.
export const LOWER_BACK_ROUTINE = {
  rounds: 2,
  restSeconds: 15,
  frequency: 'برای شروع یک دور کافی است؛ در صورت راحتی، دور دوم را انجام بده.',
  exercises: [
    {
      id: 'pelvic-tilt', exerciseId: '7294', title: 'چرخش ملایم لگن در حالت خوابیده', seconds: 45, difficulty: 'light',
      dose: '۶ تا ۸ تکرار آهسته',
      cue: 'به پشت بخواب، زانوها خم و کف پاها روی زمین. با بازدم کمر را آرام به زمین نزدیک کن، ۲ ثانیه مکث کن و به حالت راحت برگرد.',
    },
    {
      id: 'knee-hug-right', exerciseId: '0559', title: 'زانو به سینه · پای راست', seconds: 45, difficulty: 'light',
      dose: '۲۰ تا ۳۰ ثانیه نگه‌دار؛ باقی زمان رها کن',
      cue: 'به پشت بخواب و زانوی راست را با دست پشت ران آرام به سینه نزدیک کن. پای دیگر راحت باشد؛ اگر کمر راحت‌تر است زانوی آن را خم کن. شانه‌ها روی زمین بمانند.',
    },
    {
      id: 'knee-hug-left', exerciseId: '0559', title: 'زانو به سینه · پای چپ', seconds: 45, difficulty: 'light',
      dose: '۲۰ تا ۳۰ ثانیه نگه‌دار؛ باقی زمان رها کن',
      cue: 'همان حرکت را با پای چپ انجام بده. کشش باید ملایم باشد؛ زانو را با فشار نکش و نفس را حبس نکن.',
    },
    {
      id: 'knee-rolls', exerciseId: '3639', title: 'چرخش آرام زانوها به دو طرف', seconds: 45, difficulty: 'light',
      dose: '۴ تا ۶ تکرار متناوب',
      cue: 'به پشت بخواب و زانوها را خم کن. با حفظ تماس شانه‌ها با زمین، زانوها را در دامنه‌ای کوچک به یک طرف ببر، به وسط برگرد و سمت دیگر را انجام بده.',
    },
    {
      id: 'cat-cow', exerciseId: '4580', title: 'گربه و گاو', seconds: 45, difficulty: 'light',
      dose: '۴ تا ۶ چرخه با تنفس آرام',
      cue: 'روی چهار دست‌وپا، دست‌ها زیر شانه و زانوها زیر لگن. با بازدم پشت را آرام گرد کن؛ با دم به قوس ملایم برگرد. کمر و گردن را به انتهای دامنه فشار نده.',
    },
    {
      id: 'child-pose', exerciseId: '8130', title: 'حرکت ملایم کودک', seconds: 45, difficulty: 'light',
      dose: 'آرام به عقب و جلو حرکت کن',
      cue: 'از چهار دست‌وپا، لگن را فقط تا جایی که راحتی به سمت پاشنه‌ها ببر و دست‌ها را جلو نگه‌دار. آرام برگرد. اگر زانو یا کمر درد گرفت، این حرکت را رد کن.',
    },
  ],
}

export function buildGuidedTimeline(program) {
  const totalRounds = Math.max(1, program.rounds || 1)
  const defaultRest = program.restSeconds || 0

  return Array.from({ length: totalRounds }, (_, roundIndex) => {
    const round = roundIndex + 1
    return (program.exercises || []).flatMap((exercise, exerciseIndex) => {
      const totalSets = Math.max(1, exercise.sets || 1)
      return Array.from({ length: totalSets }, (__, setIndex) => {
        const set = setIndex + 1
        const restSeconds = (set < totalSets
          ? (exercise.setRestSeconds ?? exercise.restSeconds ?? defaultRest)
          : (exercise.restSeconds ?? defaultRest)) || 0

        return [
          {
            kind: 'exercise',
            exercise,
            exerciseIndex,
            round,
            totalRounds,
            set,
            totalSets,
            seconds: exercise.seconds,
          },
          {
            kind: 'rest',
            exercise,
            exerciseIndex,
            round,
            totalRounds,
            set,
            totalSets,
            seconds: restSeconds,
          },
        ].filter(step => step.seconds > 0)
      }).flat()
    })
  }).flat()
}
