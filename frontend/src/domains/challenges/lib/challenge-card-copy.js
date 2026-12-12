// Card copy for the official catalogue; coach-created challenges keep their own titles.
const CARD_COPY = {
  home_beginner_zero_30: { title: 'شروع ورزش از صفر', description: 'با تمرین‌های کوتاه، قدم‌به‌قدم ورزش را شروع کن.' },
  home_core_beginner_30: { title: 'شکم و میان‌تنه قوی‌تر', description: 'تمرین‌های کوتاه برای قدرت و کنترل بیشتر میان‌تنه.' },
  home_glutes_legs_beginner_30: { title: 'پا و باسن قوی‌تر', description: 'پایین‌تنه‌ات را با تمرین‌های کنترل‌شده به چالش بکش.' },
  home_cardio_lowimpact_30: { title: 'قلب خوشحال؛ هوازی بدون پرش', description: 'در خانه قدم بزن، ضربان قلبت را بالا ببر و پرانرژی شو.' },
  home_flexibility_mobility_30: { title: 'کشش برای بدن منعطف‌تر', description: 'با کشش‌های روزانه، خشکی بدن را کمتر کن.' },
  home_fatburn_intermediate_30: { title: 'چربی‌سوزی در خانه', description: 'قدرت و هوازی را در یک تمرین پرانرژی کنار هم داشته باش.' },
  home_fullbody_intermediate_30: { title: 'قدرت کل بدن در خانه', description: 'از بالاتنه تا پاها، همه بدن را بدون وزنه تمرین بده.' },
  gym_fullbody_beginner_30: { title: 'کل بدن با وزنه؛ شروع قدرتی', description: 'با دستگاه و دمبل، تمرین کل بدن را اصولی شروع کن.' },
  gym_dumbbell_only_30: { title: 'کل بدن، فقط با دمبل', description: 'با یک جفت دمبل و نیمکت، تمام بدن را تمرین بده.' },
  gym_glutes_legs_beginner_30: { title: 'باسن و پا با وزنه', description: 'با دمبل و دستگاه، پایین‌تنه‌ات را قوی‌تر کن.' },
  gym_upper_lower_intermediate_30: { title: 'قدرت بالاتنه و پایین‌تنه', description: 'چهار جلسه در هفته برای تمرین متعادل کل بدن.' },
}

export function challengeCardCopy(challenge) {
  const official = CARD_COPY[challenge?.id]
  return {
    title: challenge?.cardTitle || official?.title || challenge?.title || '',
    description: challenge?.cardDescription || official?.description || '',
  }
}
