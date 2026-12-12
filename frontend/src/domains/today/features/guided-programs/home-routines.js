// Movement durations include a short recovery after each station, including the last one.
const moves = {
  pelvic: ['7294', 'چرخش ملایم لگن', 'به پشت بخواب و با بازدم لگن را آرام حرکت بده؛ دامنه حرکت راحت باشد.', 'light'],
  knees: ['0559', 'زانو به سینه', 'به پشت بخواب و یک زانو را آرام به سینه نزدیک کن؛ نیمه زمان سمت را عوض کن.', 'light'],
  rolls: ['3639', 'چرخش زانوها', 'به پشت بخواب و زانوهای خم را بدون فشار آرام به دو طرف ببر.', 'light'],
  cat: ['4580', 'گربه و شتر', 'روی دست و زانو با نفس آرام پشت را گرد و سپس به حالت طبیعی برگردان.', 'light'],
  child: ['8130', 'حالت کودک', 'لگن را به سمت پاشنه ببر و دست‌ها را جلو بکش؛ راحت نفس بکش.', 'light'],
  gluteStretch: ['1056', 'کشش باسن خوابیده', 'به پشت بخواب و پا را به‌آرامی نزدیک بدن بیاور؛ نیمه زمان سمت را عوض کن.', 'light'],
  shoulder: ['1980', 'کشش پشت شانه', 'دست را جلوی سینه بیاور و بدون فشار نگه دار؛ نیمه زمان سمت را عوض کن.', 'light'],
  reach: ['1983', 'کشش دست بالای سر', 'دست را بالا ببر و تنه را به آرامی به پهلو خم کن؛ نیمه زمان سمت را عوض کن.', 'light'],
  chest: ['1271', 'باز کردن سینه و شانه', 'دست‌ها را پشت بدن قرار بده و سینه را بدون قوس زیاد باز کن.', 'light'],
  neck: ['0713', 'کشش پهلوی گردن', 'سر را آرام به سمت شانه متمایل کن؛ نیمه زمان سمت را عوض کن.', 'light'],
  arms: ['3905', 'چرخش دست‌ها', 'دست‌ها را کنار بدن باز کن و دایره‌های آرام و کنترل‌شده بزن.', 'light'],
  hamstring: ['1406', 'کشش پشت ران خوابیده', 'پا را با زانوی کمی خم بالا بیاور؛ نیمه زمان سمت را عوض کن.', 'light'],
  hip: ['1053', 'کشش جلوی ران و لگن', 'در حالت نیم‌زانو لگن را آرام جلو ببر؛ نیمه زمان سمت را عوض کن.', 'medium'],
  calf: ['1924', 'کشش ساق پا', 'کنار دیوار یک پا را عقب بگذار و پاشنه را پایین نگه دار؛ نیمه زمان سمت را عوض کن.', 'light'],
  quad: ['4299', 'کشش جلوی ران', 'در حالت خوابیده پا را با ملایمت به سمت باسن ببر؛ نیمه زمان سمت را عوض کن.', 'light'],
  squat: ['3948', 'اسکوات با وزن بدن', 'پاها را هم‌عرض شانه بگذار، لگن را عقب ببر و با کنترل بلند شو.', 'medium'],
  bird: ['1241', 'دست و پای مخالف', 'روی دست و زانو دست و پای مخالف را بدون چرخش کمر دراز کن و سمت را عوض کن.', 'medium'],
  deadbug: ['0276', 'ددباگ', 'به پشت بخواب و دست و پای مخالف را آرام دور کن؛ کمر را در وضعیت راحت نگه دار.', 'medium'],
  bridge: ['3394', 'پل باسن متناوب', 'به پشت بخواب، لگن را بالا بیاور و پاها را با کنترل جابه‌جا کن.', 'medium'],
  push: ['6231', 'شنا روی زانو', 'دست‌ها را زیر شانه بگذار و بدن را با کنترل پایین و بالا ببر.', 'medium'],
  calfRaise: ['1373', 'ساق پا ایستاده', 'آرام روی پنجه بلند شو و پاشنه‌ها را کنترل‌شده پایین بیاور.', 'light'],
  jack: ['3094', 'پروانه', 'با ریتم راحت دست و پا را باز و بسته کن؛ در صورت نیاز بدون پرش اجرا کن.', 'medium'],
  march: ['4420', 'قدم‌رو درجا', 'درجا قدم بزن و زانوها را در دامنه راحت بالا بیاور؛ آرام فرود بیا.', 'light'],
  highKnee: ['3556', 'زانو بلند', 'زانوها را متناوب بالا بیاور و با ریتم مناسب خودت حرکت کن.', 'medium'],
  lunge: ['4950', 'لانج رو به جلو', 'یک قدم جلو بگذار، زانوها را در دامنه راحت خم کن و پا را عوض کن.', 'medium'],
  cobra: ['1482', 'کشش کبرا', 'روی شکم با کمک دست‌ها سینه را در دامنه راحت بالا بیاور و شانه‌ها را رها کن.', 'light'],
}

const plans = {
  'hs-back-stretch-12': [12, 2, ['pelvic', 'knees', 'rolls', 'cat', 'child', 'gluteStretch']],
  'hs-upper-body-stretch': [8, 2, ['neck', 'shoulder', 'reach', 'chest', 'arms', 'child']],
  'hs-upper-home-strength': [15, 3, ['arms', 'push', 'bird', 'deadbug', 'push', 'child']],
  'hs-fullbody-morning': [7, 2, ['neck', 'arms', 'reach', 'cat', 'hip', 'calfRaise']],
  'hs-fullbody-cardio': [18, 3, ['jack', 'squat', 'highKnee', 'lunge', 'calfRaise', 'bird']],
  'hs-lower-hip-stretch': [10, 2, ['gluteStretch', 'hip', 'hamstring', 'quad', 'calf', 'child']],
  'hs-night-relax': [9, 2, ['neck', 'shoulder', 'knees', 'rolls', 'gluteStretch', 'child']],
  'hs-core-stability': [12, 2, ['pelvic', 'deadbug', 'bird', 'bridge', 'deadbug', 'child']],
  'hs-standing-mobility': [6, 2, ['neck', 'arms', 'reach', 'squat', 'calfRaise', 'calf']],
  'hs-quiet-cardio': [15, 3, ['calfRaise', 'squat', 'march', 'lunge', 'arms', 'bird']],
  'hs-lower-strength': [16, 2, ['squat', 'bridge', 'lunge', 'calfRaise', 'squat', 'gluteStretch']],
  'hs-post-workout': [8, 2, ['shoulder', 'chest', 'hip', 'hamstring', 'calf', 'child']],
}

export const HOME_ROUTINES = Object.fromEntries(Object.entries(plans).map(([id, [minutes, rounds, keys]]) => {
  const restSeconds = 10
  const seconds = minutes * 60 / (rounds * keys.length) - restSeconds
  const exercises = keys.map((key, index) => {
    const [exerciseId, title, cue, difficulty] = moves[key]
    return { id: `${id}-${index + 1}`, exerciseId, title, cue, difficulty, seconds, dose: 'با ریتم راحت و کنترل‌شده' }
  })
  return [id, { minutes, rounds, restSeconds, exerciseCount: exercises.length, exercises }]
}))
