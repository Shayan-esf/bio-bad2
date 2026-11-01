// ── Biomechanical Contraindication Engine ────────────────────────────────────
export function detectContraindication(exerciseName, traineeNotes) {
  if (!exerciseName || !traineeNotes) return null
  const ex = exerciseName.toLowerCase()
  const injuriesStr = (traineeNotes.injuries || '').toLowerCase()
  const prohibitedStr = (traineeNotes.prohibitedExercises || '').toLowerCase()

  // 1. Spine / Lower Back / Axial Load
  if (
    (injuriesStr.includes('کمر') || injuriesStr.includes('دیسک') || injuriesStr.includes('مهره') || injuriesStr.includes('l5') || injuriesStr.includes('spine')) &&
    (/ددلیفت|هالتر خم|اسکوات آزاد|deadlift|bent over row|good morning/i.test(ex))
  ) {
    return {
      severity: 'critical',
      type: 'spine',
      label: 'منع آسیب دیسک/کمر',
      cue: 'شاگرد دارای سابقه دیسک/کمر است. بار محوری مستقیم توصیه نمی‌شود؛ جایگزین با حرکات تکیه‌گاه‌دار یا کاهش بار شود.',
    }
  }

  // 2. Knee / Patellar / Achilles
  if (
    (injuriesStr.includes('زانو') || injuriesStr.includes('کشکک') || injuriesStr.includes('آشیل') || injuriesStr.includes('رباط') || injuriesStr.includes('knee')) &&
    (/اسکوات سنگین|جلو پا|لانج|squat|leg extension|lunge|jump/i.test(ex))
  ) {
    return {
      severity: 'warning',
      type: 'knee',
      label: 'احتیاط مفصل زانو/آشیل',
      cue: 'فشار برشی بالا روی تاندون پاتلار یا آشیل؛ کنترل زوایای زانو و اجتناب از قفل مفصل الزامی است.',
    }
  }

  // 3. Shoulder / Rotator Cuff / Impingement
  if (
    (injuriesStr.includes('شانه') || injuriesStr.includes('روتاتور') || injuriesStr.includes('کتف') || injuriesStr.includes('shoulder')) &&
    (/از پشت|کول هالتر|دیپ|behind neck|upright row|dip/i.test(ex))
  ) {
    return {
      severity: 'warning',
      type: 'shoulder',
      label: 'احتیاط روتاتور کاف شانه',
      cue: 'خطر گیرافتادگی شانه (Impingement)؛ ترجیحاً از دامنه حرکتی ایمن با دمبل یا سیم‌کش استفاده شود.',
    }
  }

  // 4. Prohibited Exercise List Exact/Fuzzy Match
  if (prohibitedStr) {
    const forbiddenParts = prohibitedStr.split(/[,،؛\n]/).map(s => s.trim()).filter(Boolean)
    for (const f of forbiddenParts) {
      if (f.length > 3 && ex.includes(f.toLowerCase())) {
        return {
          severity: 'critical',
          type: 'custom',
          label: 'حرکت در لیست ممنوعه شاگرد',
          cue: `این حرکت صراحتاً در لیست پرهیزهای پرونده قرار دارد: ${f}`,
        }
      }
    }
  }

  return null
}

// ── 1RM Estimation Helper ────────────────────────────────────────────────────
export function estimateOneRmBase(exName) {
  const n = (exName || '').toLowerCase()
  if (n.includes('اسکوات') || n.includes('squat')) return 120
  if (n.includes('پرس سینه') || n.includes('bench')) return 90
  if (n.includes('ددلیفت') || n.includes('deadlift')) return 140
  if (n.includes('سرشانه') || n.includes('press') || n.includes('overhead')) return 60
  return 80
}
