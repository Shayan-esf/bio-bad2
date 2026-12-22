/**
 * scripts/stats/build-openpowerlifting-percentiles.mjs
 *
 * Streaming offline builder that converts a raw OpenPowerlifting CSV
 * (`openpowerlifting-latest.csv`) into a compact static percentile lookup JSON
 * (~50-150 KB) with zero server RAM/CPU overhead.
 *
 * Usage:
 *   node scripts/stats/build-openpowerlifting-percentiles.mjs path/to/openpowerlifting.csv
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const OUT_PATH = path.join(ROOT, 'frontend/src/domains/stats/lib/openpowerlifting-percentiles.json');

const QUANTILES = [10, 25, 50, 75, 90, 99];
const LIFTS = [
  { id: 'squat', col: 'Best3SquatKg' },
  { id: 'bench_press', col: 'Best3BenchKg' },
  { id: 'deadlift', col: 'Best3DeadliftKg' },
];

function csvSplit(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function ageBucket(ageRaw) {
  const age = Number(ageRaw);
  if (!Number.isFinite(age) || age <= 0) return 'all';
  if (age < 24) return 'u24';
  if (age < 40) return '24-39';
  if (age < 55) return '40-54';
  return '55+';
}

function quantile(sorted, p) {
  if (!sorted.length) return null;
  const pos = ((sorted.length - 1) * p) / 100;
  const lo = Math.floor(pos);
  const hi = Math.min(sorted.length - 1, lo + 1);
  const val = sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  return Math.round(val * 100) / 100;
}

async function main() {
  const inputPath = process.argv[2];
  if (!inputPath || !fs.existsSync(inputPath)) {
    console.error('Usage: node scripts/stats/build-openpowerlifting-percentiles.mjs <path-to-openpowerlifting.csv>');
    process.exit(1);
  }

  const buckets = { male: {}, female: {} };
  const addRatio = (sex, liftId, bucket, ratio) => {
    const key = `${liftId}:${bucket}`;
    const arr = (buckets[sex][key] ||= []);
    // Reservoir cap per bucket keeps peak memory low even on multi-million-row CSVs.
    if (arr.length < 4000) arr.push(ratio);
  };

  const rl = readline.createInterface({ input: fs.createReadStream(inputPath), crlfDelay: Infinity });
  let colIdx = null;
  let rows = 0;

  for await (const line of rl) {
    if (!line.trim()) continue;
    const cols = csvSplit(line);
    if (!colIdx) {
      colIdx = {
        sex: cols.indexOf('Sex'),
        bw: cols.indexOf('BodyweightKg'),
        age: cols.indexOf('Age'),
        equipment: cols.indexOf('Equipment'),
        event: cols.indexOf('Event'),
        squat: cols.indexOf('Best3SquatKg'),
        bench_press: cols.indexOf('Best3BenchKg'),
        deadlift: cols.indexOf('Best3DeadliftKg'),
      };
      if (Object.values(colIdx).some(i => i === -1)) {
        throw new Error('CSV is missing required OpenPowerlifting columns');
      }
      continue;
    }
    rows++;
    const equip = cols[colIdx.equipment];
    if (equip !== 'Raw' && equip !== 'Wraps') continue;
    const sex = cols[colIdx.sex] === 'F' ? 'female' : cols[colIdx.sex] === 'M' ? 'male' : null;
    if (!sex) continue;
    const bw = Number(cols[colIdx.bw]);
    if (!Number.isFinite(bw) || bw < 40 || bw > 200) continue;
    const bucket = ageBucket(cols[colIdx.age]);

    for (const lift of LIFTS) {
      const kg = Number(cols[colIdx[lift.id]]);
      if (!Number.isFinite(kg) || kg <= 0) continue;
      const ratio = kg / bw;
      if (ratio < 0.2 || ratio > 4.5) continue;
      addRatio(sex, lift.id, bucket, ratio);
      addRatio(sex, lift.id, 'all', ratio);
    }
  }

  const output = {
    source: 'OpenPowerlifting (Raw/Wraps bodyweight ratios)',
    generatedAt: new Date().toISOString(),
    rowsScanned: rows,
    quantiles: QUANTILES,
    tables: { male: {}, female: {} },
  };

  for (const sex of ['male', 'female']) {
    for (const [key, arr] of Object.entries(buckets[sex])) {
      if (arr.length < 20) continue;
      arr.sort((a, b) => a - b);
      output.tables[sex][key] = QUANTILES.map(p => quantile(arr, p));
    }
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');
  console.log(`[build-openpowerlifting-percentiles] Scanned ${rows} rows -> saved ${OUT_PATH}`);
}

main().catch(err => {
  console.error('[build-openpowerlifting-percentiles] FAILED:', err);
  process.exit(1);
});
