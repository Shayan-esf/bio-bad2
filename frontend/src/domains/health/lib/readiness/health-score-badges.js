/**
 * Pure, data-backed achievement badge builders for the 3-tab Score Detail view
 * (Readiness / Recovery / Stamina), mirroring Flutter's readinessScopes().
 *
 * Rules:
 * - Every badge is earned strictly from real computed telemetry/history.
 * - Never awards a medal for opening a page or with missing data.
 */

const ratio = (val, target) => (target > 0 ? Math.max(0, Math.min(1, Number(val || 0) / target)) : 0)

function longestStreak(values, threshold) {
  let best = 0
  let cur = 0
  for (const v of values) {
    if (v != null && v >= threshold) {
      cur += 1
      if (cur > best) best = cur
    } else {
      cur = 0
    }
  }
  return best
}

export function buildReadinessBadgeScopes({ result, stamina, recoveryWeek = [], iso, S }) {
  const score = result?.recovery?.score ?? null
  const validWeek = recoveryWeek.map(d => d.score).filter(v => v != null)
  const yesterday = recoveryWeek.length >= 2 ? recoveryWeek[recoveryWeek.length - 2].score : null
  const row = S?.healthMetrics?.dailySummaries?.[iso] || {}
  const hrv = row.hrvRmssd ?? null
  const streak70 = longestStreak(recoveryWeek.map(d => d.score), 70)
  const peak = validWeek.length ? Math.max(...validWeek) : 0
  const low = validWeek.length ? Math.min(...validWeek) : 0
  const spread = validWeek.length >= 2 ? peak - low : null
  const avg = validWeek.length ? Math.round(validWeek.reduce((a, b) => a + b, 0) / validWeek.length) : 0
  const overloaded = Boolean(stamina?.ceiling?.overloaded)

  return [
    {
      id: 'daily',
      labelFa: 'امروز',
      labelEn: 'Today',
      badges: [
        { id: 'r_peak', titleFa: 'روز اوج', titleEn: 'Peak day', requirementFa: 'آمادگی بالای ۸۰', requirementEn: 'Readiness 80+', detailFa: 'آمادگی بالای ۸۰ نشان می‌دهد بدن ظرفیت یک جلسهٔ باکیفیت و پرفشار را دارد.', detailEn: 'Readiness 80+ signals capacity for a quality high-effort session.', progress: ratio(score, 80), earned: score != null && score >= 80, color: '#0F9F7A', icon: 'bolt' },
        { id: 'r_rise', titleFa: 'بهتر از دیروز', titleEn: 'Higher than yesterday', requirementFa: 'امتیاز بالاتر از روز قبل', requirementEn: 'Score above yesterday', detailFa: 'رشد امتیاز نسبت به دیروز نشان می‌دهد خواب و مدیریت فشار جواب داده‌اند.', detailEn: 'An upward step confirms sleep and load management paid off.', progress: score != null && yesterday != null ? (score > yesterday ? 1 : ratio(score, yesterday + 1)) : 0, earned: score != null && yesterday != null && score > yesterday, color: '#41B0F1', icon: 'trendingUp' },
        { id: 'r_ceiling', titleFa: 'سقف‌شناس', titleEn: 'Load aware', requirementFa: 'نبود پرباری تمرین (ACWR ≤ 1.3)', requirementEn: 'No overload (ACWR ≤ 1.3)', detailFa: 'رعایت سقف فشار حرکات از خستگی انباشته و افت آمادگی جلوگیری می‌کند.', detailEn: 'Respecting your movement load ceiling keeps progress sustainable.', progress: stamina?.load?.acwr != null ? (overloaded ? 0.5 : 1) : 0, earned: stamina?.load?.acwr != null && !overloaded, color: '#D97706', icon: 'gauge' },
        { id: 'r_checkin', titleFa: 'خودپایش دقیق', titleEn: 'Daily check-in', requirementFa: 'ثبت حال و کوفتگی امروز', requirementEn: 'Log today well-being', detailFa: 'ترکیب احساس واقعی با داده‌های زیستی، برآورد آمادگی را دقیق‌تر می‌کند.', detailEn: 'Pairing subjective feel with vitals sharpens your readiness read.', progress: result?.recovery?.hasMood ? 1 : 0, earned: Boolean(result?.recovery?.hasMood), color: '#8B5BE8', icon: 'checkCircle' },
        { id: 'r_hrv', titleFa: 'HRV مطلوب', titleEn: 'Strong HRV', requirementFa: 'HRV بالای ۶۰ میلی‌ثانیه', requirementEn: 'HRV above 60 ms', detailFa: 'تغییرپذیری ضربان بالاتر نشان‌دهندهٔ بازیابی خوب سیستم عصبی است.', detailEn: 'Higher HRV reflects strong parasympathetic readiness.', progress: ratio(hrv, 60), earned: hrv != null && hrv >= 60, color: '#E5484D', icon: 'heartPulse' },
        { id: 'r_sleep', titleFa: 'خواب ثبت‌شده', titleEn: 'Sleep logged', requirementFa: 'ثبت خواب دیشب', requirementEn: 'Record last night sleep', detailFa: 'خواب مهم‌ترین ستون بازیابی روزانه و ساخت انرژی برای تمرین است.', detailEn: 'Sleep is the primary pillar of daily recovery.', progress: result?.recovery?.hasSleep ? 1 : 0, earned: Boolean(result?.recovery?.hasSleep), color: '#0EA5E9', icon: 'moon' },
      ],
    },
    {
      id: 'weekly',
      labelFa: 'این هفته',
      labelEn: 'This week',
      badges: [
        { id: 'rw_s3', titleFa: 'سه روز سبز', titleEn: '3 green days', requirementFa: '۳ روز پیاپی آمادگی بالای ۷۰', requirementEn: '3 consecutive days 70+', detailFa: 'تداوم آمادگی یعنی تعادل میان بار تمرین و ریکاوری برقرار است.', detailEn: 'Sustained readiness shows training load matches recovery.', progress: ratio(streak70, 3), earned: streak70 >= 3, color: '#0F9F7A', icon: 'calendar' },
        { id: 'rw_s5', titleFa: 'پنج روز سبز', titleEn: '5 green days', requirementFa: '۵ روز پیاپی بالای ۷۰', requirementEn: '5 consecutive days 70+', detailFa: 'پنج روز پایدار نقطه‌ای است که آمادگی به فرم واقعی تبدیل می‌شود.', detailEn: 'Five straight green days turn readiness into durable form.', progress: ratio(streak70, 5), earned: streak70 >= 5, color: '#D97706', icon: 'flame' },
        { id: 'rw_base', titleFa: 'خط پایه کامل', titleEn: 'Baseline built', requirementFa: '۷ روز ثبت پیوسته', requirementEn: '7 recorded days', detailFa: 'خط پایهٔ شخصی با هفت روز دادهٔ پیوسته معنادار می‌شود.', detailEn: 'Personal baselines stabilize once 7 days are recorded.', progress: ratio(validWeek.length, 7), earned: validWeek.length >= 7, color: '#8B5BE8', icon: 'chart' },
        { id: 'rw_peak', titleFa: 'اوج هفته', titleEn: 'Weekly peak', requirementFa: 'یک روز با آمادگی بالای ۸۵', requirementEn: 'One day above 85', detailFa: 'ثبت یک اوج هفتگی نشان می‌دهد بدن هنوز به سقف توانش می‌رسد.', detailEn: 'A weekly peak proves your body still reaches high readiness.', progress: ratio(peak, 85), earned: peak >= 85, color: '#41B0F1', icon: 'star' },
        { id: 'rw_steady', titleFa: 'هفتهٔ متعادل', titleEn: 'Steady week', requirementFa: 'نوسان کمتر از ۱۲ واحد', requirementEn: 'Spread under 12 pts', detailFa: 'نوسان کم نشان می‌دهد خواب و فشار تمرینی منظم بوده‌اند.', detailEn: 'Low day-to-day spread indicates consistent sleep and strain.', progress: spread != null ? ratio(12, Math.max(spread, 1)) : 0, earned: spread != null && validWeek.length >= 3 && spread <= 12, color: '#E5484D', icon: 'activity' },
        { id: 'rw_avg', titleFa: 'میانگین بالا', titleEn: 'High average', requirementFa: 'میانگین هفته بالای ۸۰', requirementEn: 'Weekly average 80+', detailFa: 'میانگین هفتگی معیار مطمئن‌تری برای افزایش تدریجی حجم است.', detailEn: 'A strong weekly average supports gradual volume progression.', progress: ratio(avg, 80), earned: validWeek.length >= 3 && avg >= 80, color: '#10B981', icon: 'trophy' },
      ],
    },
  ]
}

export function buildRecoveryBadgeScopes({ result, recoveryWeek = [], iso, S }) {
  const row = S?.healthMetrics?.dailySummaries?.[iso] || {}
  const deep = row.deepSleepMinutes ?? null
  const rem = row.remSleepMinutes ?? null
  const awake = row.awakeMinutes ?? null
  const rhr = row.restingHeartRate ?? null
  const hrv = row.hrvRmssd ?? null
  const wellness = result?.healthScore ?? null
  const nightGoodCount = [
    deep != null && deep >= 90,
    rem != null && rem >= 90,
    awake != null && awake <= 30,
    rhr != null && rhr <= 65,
  ].filter(Boolean).length

  const scores = recoveryWeek.map(d => d.score).filter(v => v != null)
  const streak70 = longestStreak(recoveryWeek.map(d => d.score), 70)
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
  const low = scores.length ? Math.min(...scores) : null
  const above70 = scores.filter(v => v >= 70).length
  const rising = scores.length >= 2 && scores[scores.length - 1] > scores[0]

  return [
    {
      id: 'daily',
      labelFa: 'امروز',
      labelEn: 'Today',
      badges: [
        { id: 'rc_night', titleFa: 'شب کامل', titleEn: 'Complete night', requirementFa: 'هر چهار شاخص شب در محدوده', requirementEn: 'All 4 night metrics in zone', detailFa: 'خواب عمیق، REM، بیداری کم و ضربان استراحت مناسب نشانهٔ ریکاوری کامل است.', detailEn: 'Deep sleep, REM, low awakenings, and calm RHR indicate solid recovery.', progress: ratio(nightGoodCount, 4), earned: nightGoodCount === 4, color: '#41B0F1', icon: 'moon' },
        { id: 'rc_deep', titleFa: 'خواب عمیق کافی', titleEn: 'Deep sleep goal', requirementFa: '۹۰ دقیقه خواب عمیق یا بیشتر', requirementEn: '90+ min deep sleep', detailFa: 'ترمیم بافت‌های عضلانی و ترشح هورمون رشد عمدتاً در خواب عمیق رخ می‌دهد.', detailEn: 'Physical repair peaks during deep sleep stages.', progress: ratio(deep, 90), earned: deep != null && deep >= 90, color: '#8B5BE8', icon: 'sparkles' },
        { id: 'rc_quiet', titleFa: 'شب آرام', titleEn: 'Quiet night', requirementFa: 'زمان بیداری زیر ۳۰ دقیقه', requirementEn: 'Awake under 30 min', detailFa: 'قطع‌شدن کمتر چرخه‌های خواب، بازدهی بازیابی را بالا می‌برد.', detailEn: 'Fewer interruptions preserve sleep cycle efficiency.', progress: awake != null ? ratio(30, Math.max(awake, 1)) : 0, earned: awake != null && awake <= 30, color: '#0F9F7A', icon: 'check' },
        { id: 'rc_hrv', titleFa: 'HRV صعودی', titleEn: 'Elevated HRV', requirementFa: 'HRV بالای ۶۵ میلی‌ثانیه', requirementEn: 'HRV 65+ ms', detailFa: 'HRV بالاتر نشانهٔ غلبهٔ سیستم آرام‌بخش پاراسمپاتیک است.', detailEn: 'Elevated HRV reflects strong parasympathetic recovery.', progress: ratio(hrv, 65), earned: hrv != null && hrv >= 65, color: '#06B6D4', icon: 'heartPulse' },
        { id: 'rc_full', titleFa: 'شاخص عالی', titleEn: 'High wellness', requirementFa: 'شاخص سلامت بالای ۸۰', requirementEn: 'Wellness index 80+', detailFa: 'ترکیب پایدار خواب، تحرک و حال خوب، شاخص سلامت را به بالای ۸۰ می‌رساند.', detailEn: 'Consistent sleep, steps, and well-being push wellness past 80.', progress: ratio(wellness, 80), earned: wellness != null && wellness >= 80, color: '#D97706', icon: 'star' },
        { id: 'rc_rhr', titleFa: 'ضربان آرام', titleEn: 'Calm resting HR', requirementFa: 'ضربان استراحت زیر ۶۰', requirementEn: 'RHR under 60 bpm', detailFa: 'ضربان استراحت پایین‌تر نسبت به خط پایه نشانهٔ بازگشت فشار روز قبل است.', detailEn: 'Lower resting heart rate indicates recovered cardiovascular load.', progress: rhr != null ? ratio(60, Math.max(rhr, 1)) : 0, earned: rhr != null && rhr <= 60, color: '#E5484D', icon: 'heart' },
      ],
    },
    {
      id: 'weekly',
      labelFa: 'این هفته',
      labelEn: 'This week',
      badges: [
        { id: 'rcw_s5', titleFa: 'پنج شب پایدار', titleEn: '5 steady nights', requirementFa: '۵ روز پیاپی بالای ۷۰', requirementEn: '5 straight days 70+', detailFa: 'چند شب پیاپی ریکاوری خوب اجازهٔ افزایش تدریجی بار را می‌دهد.', detailEn: 'Consecutive solid nights allow safe load progression.', progress: ratio(streak70, 5), earned: streak70 >= 5, color: '#0F9F7A', icon: 'checkCircle' },
        { id: 'rcw_avg', titleFa: 'میانگین هفته', titleEn: 'Weekly average', requirementFa: 'میانگین بالای ۷۵', requirementEn: 'Average above 75', detailFa: 'میانگین هفتگی تصویر دقیق‌تری از تعادل بار و ریکاوری می‌دهد.', detailEn: 'Weekly average captures balance better than one night.', progress: ratio(avg, 75), earned: scores.length >= 3 && avg >= 75, color: '#41B0F1', icon: 'chart' },
        { id: 'rcw_nored', titleFa: 'بدون شب قرمز', titleEn: 'No red nights', requirementFa: 'هیچ شبی زیر ۶۰', requirementEn: 'No night below 60', detailFa: 'پرهیز از یک شب خیلی ضعیف مانع افت دو روزهٔ عملکرد می‌شود.', detailEn: 'Avoiding deep drops protects training quality for days.', progress: low != null ? ratio(low, 60) : 0, earned: scores.length >= 3 && low != null && low >= 60, color: '#10B981', icon: 'shield' },
        { id: 'rcw_rise', titleFa: 'روند صعودی', titleEn: 'Rising trend', requirementFa: 'پایان هفته بهتر از شروع', requirementEn: 'Ending higher than start', detailFa: 'هفته‌ای که رو به بالا تمام می‌شود یعنی بار تمرینی جذب شده است.', detailEn: 'Ending higher signals yesterday’s strain was absorbed.', progress: rising ? 1 : (scores.length >= 2 ? 0.5 : 0), earned: rising, color: '#8B5BE8', icon: 'trendingUp' },
        { id: 'rcw_6', titleFa: 'شش شب خوب', titleEn: '6 good nights', requirementFa: '۶ روز با امتیاز ۷۰+', requirementEn: '6 days at 70+', detailFa: 'تعداد شب‌های خوب نشانهٔ تثبیت عادت خواب و ریکاوری است.', detailEn: 'Count of strong nights reflects entrenched recovery habits.', progress: ratio(above70, 6), earned: above70 >= 6, color: '#D97706', icon: 'calendar' },
        { id: 'rcw_7', titleFa: 'هفت شب ثبت‌شده', titleEn: '7 logged nights', requirementFa: 'ثبت کامل ۷ روز', requirementEn: 'All 7 nights recorded', detailFa: 'پیوستگی ثبت داده، دقت پایش هفتگی را تضمین می‌کند.', detailEn: 'Consistent logging keeps your trend trustworthy.', progress: ratio(scores.length, 7), earned: scores.length >= 7, color: '#E5484D', icon: 'trophy' },
      ],
    },
  ]
}

export function buildStaminaBadgeScopes({ stamina }) {
  const weekly = stamina?.badges || []
  const dailySeries = stamina?.dailySeries28 || []
  const monthSessions = dailySeries.reduce((s, d) => s + (d.sessions || 0), 0)
  const monthMinutes = dailySeries.reduce((s, d) => s + (d.minutes || 0), 0)
  const monthCalories = dailySeries.reduce((s, d) => s + (d.activeCalories || 0), 0)
  const activeDays28 = dailySeries.filter(d => d.hasActivity || d.sessions > 0).length
  const goalMonth = (stamina?.calories?.dailyGoal || 600) * 20

  const monthly = [
    { id: 'stm_s12', titleFa: 'دوازده جلسه ماهانه', titleEn: '12 monthly sessions', requirementFa: 'ثبت ۱۲ جلسه در ۲۸ روز اخیر', requirementEn: '12 sessions in last 28 days', detailFa: 'حفظ تداوم سه جلسه در هفته پایهٔ واقعی استقامت را می‌سازد.', detailEn: 'Consistent weekly sessions build durable endurance.', progress: ratio(monthSessions, 12), earned: monthSessions >= 12, color: '#8B5BE8', icon: 'calendar' },
    { id: 'stm_m600', titleFa: '۶۰۰ دقیقه تمرین', titleEn: '600 monthly min', requirementFa: 'ثبت ۶۰۰ دقیقه تمرین در ماه', requirementEn: '600 training min in 28 days', detailFa: 'حجم ماهانهٔ مناسب ظرفیت کاری و استقامت عضلانی را بالا می‌برد.', detailEn: 'Monthly volume drives lasting work capacity.', progress: ratio(monthMinutes, 600), earned: monthMinutes >= 600, color: '#41B0F1', icon: 'timer' },
    { id: 'stm_cal', titleFa: 'هدف انرژی ماهانه', titleEn: 'Monthly burn target', requirementFa: `مصرف ${goalMonth} کالری فعال`, requirementEn: `${goalMonth} active kcal`, detailFa: 'انباشت کالری‌سوزی فعال در طول ماه راندمان متابولیک را تقویت می‌کند.', detailEn: 'Sustained active burn supports metabolic resilience.', progress: ratio(monthCalories, goalMonth), earned: monthCalories >= goalMonth, color: '#F97316', icon: 'flame' },
    { id: 'stm_active12', titleFa: '۱۶ روز پویا در ماه', titleEn: '16 active days', requirementFa: 'فعالیت ثبت‌شده در ۱۶ روز از ۲۸ روز', requirementEn: 'Activity on 16 of 28 days', detailFa: 'پیوستگی در طول ماه مهم‌تر از چند جلسهٔ سنگینِ پراکنده است.', detailEn: 'Consistency across the month beats scattered heavy sessions.', progress: ratio(activeDays28, 16), earned: activeDays28 >= 16, color: '#12A594', icon: 'trendingUp' },
    { id: 'stm_band', titleFa: 'پایهٔ خوب و بالاتر', titleEn: 'Solid base or higher', requirementFa: 'رسیدن به امتیاز استقامت ۵۵+', requirementEn: 'Reach stamina score 55+', detailFa: 'قرار گرفتن در سطح پایهٔ خوب و بالاتر با تداوم و تعادل بار ساخته می‌شود.', detailEn: 'Higher endurance tiers reward steady consistency and load balance.', progress: stamina?.score != null ? ratio(stamina.score, 55) : 0, earned: stamina?.score != null && stamina.score >= 55, color: '#0F9F7A', icon: 'trophy' },
    { id: 'stm_bal', titleFa: 'ثبات فشار حرکات', titleEn: 'Balanced load', requirementFa: 'نسبت بار فعلی در محدودهٔ بهینه', requirementEn: 'Current ACWR optimal', detailFa: 'دوری از پرش‌های ناگهانی فشار، خطر فرسودگی را کم می‌کند.', detailEn: 'Steady acute:chronic ratio lowers overtraining risk.', progress: stamina?.load?.status === 'optimal' ? 1 : (stamina?.load?.acwr != null ? 0.5 : 0), earned: stamina?.load?.status === 'optimal', color: '#D97706', icon: 'gauge' },
  ]

  return [
    { id: 'weekly', labelFa: 'این هفته', labelEn: 'This week', badges: weekly },
    { id: 'monthly', labelFa: 'این ماه', labelEn: 'This month', badges: monthly },
  ]
}
