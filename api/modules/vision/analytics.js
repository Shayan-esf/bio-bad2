/* Analytics & quality scoring engine for Pose telemetry. */

/**
 * Compute form score and aggregated stats for a set of reps
 * @param {Array} reps Array of individual rep data:
 *   {
 *     repNumber: 1,
 *     romPct: 100,
 *     minAngle: 82,
 *     maxAngle: 165,
 *     eccentricSec: 2.1,
 *     concentricSec: 1.1,
 *     faults: ['knee_valgus'],
 *     isFullRom: true
 *   }
 */
export function computeSetAnalytics(reps = []) {
  if (!Array.isArray(reps) || reps.length === 0) {
    return {
      completedReps: 0,
      averageRomPct: 0,
      formScore: 100,
      faultCount: 0,
      faultsDetected: [],
      tempo: { avgEccentricSec: 0, avgConcentricSec: 0 },
      fatigueDetected: false,
    };
  }

  const count = reps.length;
  let totalRom = 0;
  let totalEccentric = 0;
  let totalConcentric = 0;
  let totalFaultDeductions = 0;
  const faultFrequency = {};

  let validReps = 0;
  let partialReps = 0;
  let perfectReps = 0;

  reps.forEach((rep, idx) => {
    const isPartial = rep.status === 'PARTIAL' || (!rep.isFullRom && (Number(rep.romPct) || 0) < 85);
    const isCleanHighRom = rep.status === 'PERFECT' || rep.isCleanHighRom || (rep.isFullRom && (Number(rep.romPct) || 0) >= 92 && (!rep.faults || rep.faults.length === 0));

    if (isPartial) {
      partialReps++;
    } else if (isCleanHighRom) {
      perfectReps++;
      validReps++;
    } else {
      validReps++;
    }

    const rom = Math.min(100, Math.max(0, Number(rep.romPct) || (rep.isFullRom ? 100 : 70)));
    totalRom += rom;

    totalEccentric += Number(rep.eccentricSec) || 0;
    totalConcentric += Number(rep.concentricSec) || 0;

    // Penalty for partial ROM
    if (rom < 90) {
      totalFaultDeductions += Math.round((90 - rom) * 0.5);
    }

    // Penalties for faults
    if (Array.isArray(rep.faults)) {
      rep.faults.forEach(f => {
        faultFrequency[f] = (faultFrequency[f] || 0) + 1;
        totalFaultDeductions += 8; // standard fault penalty
      });
    }
  });

  const averageRomPct = Math.round(totalRom / count);
  const avgEccentricSec = Number((totalEccentric / count).toFixed(1));
  const avgConcentricSec = Number((totalConcentric / count).toFixed(1));

  // Compute final score 0-100
  const rawScore = 100 - Math.round(totalFaultDeductions / Math.max(1, count * 0.6));
  const formScore = Math.max(15, Math.min(100, rawScore));

  // Fatigue analysis: check if concentric duration in last 25% of reps is >= 40% slower than first reps
  let fatigueDetected = false;
  if (count >= 4) {
    const firstQuarter = reps.slice(0, Math.max(1, Math.floor(count / 3)));
    const lastQuarter = reps.slice(-Math.max(1, Math.floor(count / 3)));

    const avgFirstConcentric = firstQuarter.reduce((acc, r) => acc + (r.concentricSec || 0), 0) / firstQuarter.length;
    const avgLastConcentric = lastQuarter.reduce((acc, r) => acc + (r.concentricSec || 0), 0) / lastQuarter.length;

    if (avgFirstConcentric > 0 && avgLastConcentric >= avgFirstConcentric * 1.35) {
      fatigueDetected = true;
    }
  }

  const faultsDetected = Object.keys(faultFrequency).map(key => ({
    faultId: key,
    count: faultFrequency[key],
  }));

  return {
    completedReps: count,
    validReps,
    perfectReps,
    partialReps,
    perfectRate: count > 0 ? Number((perfectReps / count).toFixed(2)) : 0,
    averageRomPct,
    formScore,
    faultCount: Object.values(faultFrequency).reduce((a, b) => a + b, 0),
    faultsDetected,
    tempo: { avgEccentricSec, avgConcentricSec },
    fatigueDetected,
  };
}

/**
 * Aggregate multiple sets into workout-level vision summary
 */
export function aggregateWorkoutVisionSummary(setLogs = []) {
  if (!Array.isArray(setLogs) || setLogs.length === 0) {
    return {
      totalSetsTracked: 0,
      totalRepsTracked: 0,
      totalValidReps: 0,
      totalPerfectReps: 0,
      totalPartialReps: 0,
      perfectRate: 0,
      overallFormScore: 0,
      averageRomPct: 0,
      dominantFaults: [],
      fatiguedSetsCount: 0,
    };
  }

  let totalReps = 0;
  let totalValidReps = 0;
  let totalPerfectReps = 0;
  let totalPartialReps = 0;
  let weightedScoreSum = 0;
  let weightedRomSum = 0;
  let fatiguedSets = 0;
  const faultCounts = {};

  setLogs.forEach(set => {
    const reps = set.completedReps || (set.reps ? set.reps.length : 0);
    totalReps += reps;
    totalValidReps += set.validReps ?? reps;
    totalPerfectReps += set.perfectReps ?? 0;
    totalPartialReps += set.partialReps ?? 0;
    weightedScoreSum += (set.formScore || 0) * reps;
    weightedRomSum += (set.averageRomPct || 0) * reps;

    if (set.fatigueDetected) fatiguedSets++;

    if (Array.isArray(set.faultsDetected)) {
      set.faultsDetected.forEach(f => {
        faultCounts[f.faultId] = (faultCounts[f.faultId] || 0) + (f.count || 1);
      });
    }
  });

  const overallFormScore = totalReps > 0 ? Math.round(weightedScoreSum / totalReps) : 0;
  const averageRomPct = totalReps > 0 ? Math.round(weightedRomSum / totalReps) : 0;
  const perfectRate = totalReps > 0 ? Number((totalPerfectReps / totalReps).toFixed(2)) : 0;

  const dominantFaults = Object.entries(faultCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([faultId, count]) => ({ faultId, count }));

  return {
    totalSetsTracked: setLogs.length,
    totalRepsTracked: totalReps,
    totalValidReps,
    totalPerfectReps,
    totalPartialReps,
    perfectRate,
    overallFormScore,
    averageRomPct,
    dominantFaults,
    fatiguedSetsCount: fatiguedSets,
  };
}

/**
 * Generate human-readable coaching synthesis in Persian
 */
export function generatePersianCoachingFeedback(summary) {
  const parts = [];

  if (summary.overallFormScore >= 90) {
    parts.push('تکنیک و پایداری مفاصل شما در سطح فوق‌العاده‌ای بود (نمره فرم عالی).');
  } else if (summary.overallFormScore >= 75) {
    parts.push('اجرای حرکات با کیفیت خوب و کنترل مناسب بود، با اندکی توجه به انتهای دامنه نوسان به نمره عالی می‌رسید.');
  } else {
    parts.push('برخی ناهماهنگی‌ها در دامنه نوسان و زاویه مفاصل مشاهده شد که نیاز به اصلاح تکنیک دارد.');
  }

  if (summary.averageRomPct >= 95) {
    parts.push('دامنه حرکتی (ROM) در تمامی تکرارها کامل و بی‌نقص اجرا شد.');
  } else if (summary.averageRomPct < 85) {
    parts.push(`میانگین دامنه حرکتی شما حدود ${summary.averageRomPct}٪ بود؛ توصیه می‌شود برای حداکثر رشد عضلانی، کشش و انقباض را تا انتها ادامه دهید.`);
  }

  if (summary.perfectRate != null && summary.perfectRate >= 0.7 && summary.totalRepsTracked >= 3) {
    parts.push(`تسلط تکنیکی بی‌نظیر: ${Math.round(summary.perfectRate * 100)}٪ تکرارها با دامنه کامل و کنترل ایده‌آل (بی‌نقص) اجرا شد.`);
  }

  if (summary.dominantFaults && summary.dominantFaults.length > 0) {
    const mainFault = summary.dominantFaults[0];
    const faultNames = {
      knee_valgus: 'انحراف زانوها به سمت داخل در فاز صعودی',
      elbow_flaring: 'باز شدن بیش از حد آرنج‌ها در پرس',
      incomplete_rom: 'دامنه ناکافی و ننشستن تا عمق استاندارد',
      spinal_flexion: 'گرد شدن قوس پایینی کمر',
      elbow_drift: 'حرکت اضافه و تاب دادن آرنج در جلوبازو',
      body_swing: 'استفاده از شتاب کل بدن به جای انقباض هدفمند',
    };
    const faName = faultNames[mainFault.faultId] || mainFault.faultId;
    parts.push(`شایع‌ترین نکته اصلاحی: «${faName}» (${mainFault.count} بار تکرار).`);
  }

  if (summary.fatiguedSetsCount > 0) {
    parts.push('در ست‌های پایانی افت سرعت فاز مثبت (Concentric) نشان‌دهنده خستگی عضلانی بهینه بود.');
  }

  return parts.join(' ');
}

/**
 * Summarize camera-vs-user rep correction deltas (privacy-safe numeric flywheel).
 */
export function computeRepCorrectionStats(setLogs = []) {
  const byRule = {};
  let totalSets = 0;
  let correctedSets = 0;
  let totalAbsError = 0;
  for (const log of Array.isArray(setLogs) ? setLogs : []) {
    const cam = Number(log?.completedReps);
    const user = Number(log?.correctedReps);
    if (!Number.isFinite(cam) || !Number.isFinite(user)) continue;
    totalSets++;
    const delta = user - cam;
    const absErr = Math.abs(delta);
    totalAbsError += absErr;
    if (delta !== 0) correctedSets++;
    const ruleId = String(log?.ruleId || log?.exerciseId || 'unknown');
    const bucket = (byRule[ruleId] ||= { ruleId, sets: 0, correctedSets: 0, totalAbsError: 0, sumDelta: 0 });
    bucket.sets++;
    if (delta !== 0) bucket.correctedSets++;
    bucket.totalAbsError += absErr;
    bucket.sumDelta += delta;
  }
  const perRule = Object.values(byRule)
    .map(b => ({
      ruleId: b.ruleId,
      sets: b.sets,
      correctedSets: b.correctedSets,
      mae: Number((b.totalAbsError / Math.max(1, b.sets)).toFixed(2)),
      meanBias: Number((b.sumDelta / Math.max(1, b.sets)).toFixed(2)),
    }))
    .sort((a, b) => b.mae - a.mae);
  return {
    totalSets,
    correctedSets,
    overallMae: totalSets > 0 ? Number((totalAbsError / totalSets).toFixed(2)) : 0,
    perRule,
  };
}
