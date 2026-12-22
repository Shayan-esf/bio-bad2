/* Trajectory resampling and Dynamic Time Warping (DTW) similarity scoring (pure). */
/**
 * Resample a numeric angle sequence to a fixed length using linear interpolation.
 * @param {number[]} values
 * @param {number} targetLength
 * @returns {number[]}
 */
export function resampleTrajectory(values, targetLength = 24) {
  if (!Array.isArray(values) || values.length === 0) return [];
  if (values.length === 1) return Array(targetLength).fill(values[0]);
  if (values.length === targetLength) return [...values];

  const out = new Array(targetLength);
  const scale = (values.length - 1) / Math.max(1, targetLength - 1);
  for (let i = 0; i < targetLength; i++) {
    const pos = i * scale;
    const lo = Math.floor(pos);
    const hi = Math.min(values.length - 1, lo + 1);
    const frac = pos - lo;
    out[i] = values[lo] + (values[hi] - values[lo]) * frac;
  }
  return out;
}

/**
 * Sakoe-Chiba banded Dynamic Time Warping distance (mean absolute angular error in degrees).
 * Speed-invariant comparison between a user's rep angle curve and a pre-extracted reference clip curve.
 * @param {number[]} seqA
 * @param {number[]} seqB
 * @param {number} bandWidth
 * @returns {number} Mean per-step angular distance in degrees
 */
export function computeDtwDistance(seqA, seqB, bandWidth = 4) {
  const n = seqA?.length || 0;
  const m = seqB?.length || 0;
  if (n === 0 || m === 0) return Infinity;

  const w = Math.max(bandWidth, Math.abs(n - m));
  const dp = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(Infinity));
  dp[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    const jStart = Math.max(1, i - w);
    const jEnd = Math.min(m, i + w);
    for (let j = jStart; j <= jEnd; j++) {
      const cost = Math.abs(seqA[i - 1] - seqB[j - 1]);
      dp[i][j] = cost + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }

  return dp[n][m] / Math.max(n, m);
}

/**
 * Compare a completed rep's angle trajectory against a pre-extracted reference clip profile.
 * Uses phase-normalized DTW when `normalizedCurve` (0..100%) is available so camera perspective
 * differences between 2D reference clips and live phone video never cause false penalties,
 * while still catching erratic, double-bounced, or non-matching movement shapes.
 * Runs locally in < 0.2 ms per rep.
 * @param {number[]} repTrajectory
 * @param {{ curve?: number[], normalizedCurve?: number[], toleranceDeg?: number }} referenceProfile
 * @returns {{ similarity: number, dtwErrorDeg: number } | null}
 */
export function scoreRepAgainstReference(repTrajectory, referenceProfile) {
  if (!Array.isArray(repTrajectory) || repTrajectory.length < 6 || !referenceProfile) {
    return null;
  }

  const normRef = referenceProfile.normalizedCurve;
  if (Array.isArray(normRef) && normRef.length >= 6) {
    const startVal = repTrajectory[0];
    const minV = Math.min(...repTrajectory);
    const maxV = Math.max(...repTrajectory);
    const decreasing = Math.abs(startVal - minV) >= Math.abs(maxV - startVal);
    const peakVal = decreasing ? minV : maxV;
    const span = Math.max(1, Math.abs(peakVal - startVal));
    const normRep = repTrajectory.map(v => {
      const progress = decreasing ? (startVal - v) : (v - startVal);
      return Math.max(0, Math.min(100, (progress / span) * 100));
    });
    const resampled = resampleTrajectory(normRep, normRef.length);
    const dtwErrorPct = computeDtwDistance(resampled, normRef, Math.max(3, Math.round(normRef.length * 0.25)));
    const excess = Math.max(0, dtwErrorPct - 14);
    const similarity = Math.round(Math.max(0, Math.min(100, 100 - excess * 1.8)));
    return { similarity, dtwErrorDeg: Number(((dtwErrorPct / 100) * span).toFixed(1)) };
  }

  const refCurve = referenceProfile.curve;
  if (!Array.isArray(refCurve) || refCurve.length < 6) {
    return null;
  }
  const resampled = resampleTrajectory(repTrajectory, refCurve.length);
  const dtwErrorDeg = Number(computeDtwDistance(resampled, refCurve, Math.max(3, Math.round(refCurve.length * 0.2))).toFixed(1));
  const tolerance = referenceProfile.toleranceDeg ?? 7;
  const excess = Math.max(0, dtwErrorDeg - tolerance);
  const similarity = Math.round(Math.max(0, Math.min(100, 100 - excess * 2.2)));
  return { similarity, dtwErrorDeg };
}
