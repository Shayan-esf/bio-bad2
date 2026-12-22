/* Deterministic "Conscious Choice" Health Compatibility Rule Engine.
 * Evaluates a food product / label / plate against the user's medical conditions,
 * food allergies, and active medications. Pure module — zero fs/env dependencies.
 */

const normalizeText = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200dـ]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

import { FOOD_ALLERGY_RULES, LEGACY_ALLERGY_MAP, DRUG_FOOD_RULES } from './compatibility-rules.js';


function collectProductText(product = {}) {
  const nameParts = [
    product.productNameFa,
    product.nameFa,
    product.dishNameFa,
    product.name,
    product.brand,
  ].filter(Boolean);

  const itemNames = Array.isArray(product.items)
    ? product.items.map(i => i?.nameFa || i?.name).filter(Boolean)
    : [];

  const ingredients = Array.isArray(product.ingredientsRaw)
    ? product.ingredientsRaw
    : (typeof product.ingredientsText === 'string' && product.ingredientsText.trim()
      ? product.ingredientsText.split(/[,،;\n]+/).map(s => s.trim()).filter(Boolean)
      : []);

  const traces = Array.isArray(product.tracesRaw)
    ? product.tracesRaw
    : (typeof product.tracesText === 'string' && product.tracesText.trim()
      ? product.tracesText.split(/[,،;\n]+/).map(s => s.trim()).filter(Boolean)
      : []);

  const directText = normalizeText([...nameParts, ...itemNames, ...ingredients].join(' , '));
  const traceText = normalizeText(traces.join(' , '));
  const offAllergens = Array.isArray(product.allergensTags) ? product.allergensTags.map(t => String(t).toLowerCase()) : [];
  const offTraces = Array.isArray(product.tracesTags) ? product.tracesTags.map(t => String(t).toLowerCase()) : [];

  return { directText, traceText, offAllergens, offTraces };
}

function extractNutrients(product = {}) {
  const n = product.nutrientsPer100g || product.nutrients || product;
  const num = (...vals) => {
    for (const v of vals) {
      if (v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v))) {
        return Number(v);
      }
    }
    return null;
  };
  return {
    kcal: num(n.kcal, n.kcalPer100g),
    fat: num(n.fat, n.fatPer100g),
    saturatedFat: num(n.saturatedFat, n.saturatedFatPer100g),
    transFat: num(n.transFat, n.transFatPer100g),
    carbs: num(n.carbs, n.carbsPer100g),
    sugars: num(n.sugars, n.sugarsPer100g),
    sodiumMg: num(n.sodiumMg, n.sodiumMgPer100g),
    fiber: num(n.fiber, n.fiberPer100g),
    trafficLight: product.iranTrafficLight || {},
  };
}

/**
 * Evaluates a product against the user's health profile.
 * Returns { verdict: 'safe'|'caution'|'avoid', hasProfileData, score, flags, summaryFa, disclaimerFa }.
 */
export function evaluateFoodCompatibility(product = {}, healthProfile = {}) {
  const rawConditions = Array.isArray(healthProfile.medicalConditions)
    ? healthProfile.medicalConditions.filter(id => id && id !== 'none')
    : [];

  const rawFoodAllergies = [
    ...(Array.isArray(healthProfile.foodAllergies) ? healthProfile.foodAllergies : []),
    ...(Array.isArray(healthProfile.allergies) ? healthProfile.allergies.map(a => LEGACY_ALLERGY_MAP[a] || a) : []),
  ].filter(id => id && id !== 'none');
  const foodAllergies = [...new Set(rawFoodAllergies)];
  const foodAllergiesOther = String(healthProfile.foodAllergiesOther || '').trim();
  const severityMap = healthProfile.foodAllergySeverity && typeof healthProfile.foodAllergySeverity === 'object'
    ? healthProfile.foodAllergySeverity
    : {};

  const rawMedications = [
    ...(Array.isArray(healthProfile.medications) ? healthProfile.medications : []),
    ...(Array.isArray(healthProfile.activeMedicationNames) ? healthProfile.activeMedicationNames : []),
    ...(healthProfile.medicationsOther ? String(healthProfile.medicationsOther).split(/[,،\n]+/) : []),
  ]
    .map(m => String(m || '').trim())
    .filter(m => m && m !== 'none' && m !== 'other');

  const hasProfileData = rawConditions.length > 0 || foodAllergies.length > 0 || foodAllergiesOther.length > 0 || rawMedications.length > 0;
  const disclaimerFa = 'این بررسی برای آگاه‌تر شدن است و جایگزین نظر پزشک یا داروساز نیست.';

  if (!hasProfileData) {
    return {
      verdict: 'unknown',
      hasProfileData: false,
      score: null,
      flags: [],
      summaryFa: 'برای بررسی سازگاری خوراکی‌ها، ابتدا حساسیت‌ها، بیماری‌ها یا داروهای خود را در پروفایل ثبت کنید.',
      disclaimerFa,
    };
  }

  const { directText, traceText, offAllergens, offTraces } = collectProductText(product);
  const nut = extractNutrients(product);
  const tl = nut.trafficLight || {};
  const flags = [];

  // 1. Food Allergies (Critical)
  for (const allergyId of foodAllergies) {
    if (allergyId === 'other') continue;
    const rule = FOOD_ALLERGY_RULES.find(r => r.id === allergyId);
    if (!rule) continue;

    const tagHit = rule.offTags.some(t => offAllergens.includes(t));
    const textHit = directText.match(rule.re);
    if (tagHit || textHit) {
      flags.push({
        id: `allergy_${rule.id}`,
        category: 'allergy',
        severity: 'high',
        matchedTerm: textHit ? textHit[0] : rule.labelFa,
        titleFa: `حاوی ${rule.labelFa}`,
        reasonFa: `در پروفایل شما حساسیت به «${rule.labelFa}» ثبت شده است.`,
        actionFa: 'مصرف این محصول توصیه نمی‌شود؛ پیش از مصرف برچسب ترکیبات را با دقت بررسی کنید.',
      });
      continue;
    }

    const traceTagHit = rule.offTags.some(t => offTraces.includes(t));
    const traceHit = traceText.match(rule.re);
    if (traceTagHit || traceHit) {
      const isSevere = severityMap[rule.id] === 'severe';
      flags.push({
        id: `allergy_trace_${rule.id}`,
        category: 'allergy',
        severity: isSevere ? 'high' : 'medium',
        matchedTerm: traceHit ? traceHit[0] : rule.labelFa,
        titleFa: isSevere ? `هشدار جدی رد ${rule.labelFa}` : `احتمال وجود رد ${rule.labelFa}`,
        reasonFa: isSevere
          ? `روی بسته‌بندی احتمال رد «${rule.labelFa}» ذکر شده و حساسیت شما به آن «شدید» ثبت شده است.`
          : `روی بسته‌بندی احتمال وجود ردی از «${rule.labelFa}» ذکر شده است.`,
        actionFa: isSevere
          ? 'به دلیل شدت حساسیت، مصرف این محصول توصیه نمی‌شود.'
          : 'اگر حساسیت شدید (آنافیلاکسی) دارید از مصرف آن خودداری کنید.',
      });
    }
  }

  // Custom free-text food allergies
  if (foodAllergiesOther) {
    const customTerms = foodAllergiesOther
      .split(/[,،\n;]+/)
      .map(s => s.trim())
      .filter(s => s.length >= 2);
    for (const term of customTerms) {
      const normTerm = normalizeText(term);
      if (normTerm && directText.includes(normTerm)) {
        flags.push({
          id: `allergy_custom_${normTerm}`,
          category: 'allergy',
          severity: 'high',
          matchedTerm: term,
          titleFa: `حاوی «${term}»`,
          reasonFa: `ماده «${term}» در فهرست حساسیت‌های غذایی شخصی شما ثبت شده است.`,
          actionFa: 'از مصرف این محصول خودداری کنید.',
        });
      }
    }
  }

  // 2. Drug-Food Interactions
  const combinedMedText = normalizeText(rawMedications.join(' , '));
  if (combinedMedText) {
    for (const rule of DRUG_FOOD_RULES) {
      if (rule.medRe.test(combinedMedText) && rule.foodRe.test(directText)) {
        flags.push({
          id: `drug_${rule.id}`,
          category: 'drug_food',
          severity: rule.severity,
          titleFa: rule.titleFa,
          reasonFa: rule.reasonFa,
          actionFa: rule.actionFa,
          ...(rule.alternativeFa ? { alternativeFa: rule.alternativeFa } : {}),
        });
      }
    }

    // GLP-1 (Tirzepatide / Semaglutide) high-fat or high-sugar GI warning
    if (/(?:tirzepatide|semaglutide|تیرزپاتاید|سماگلوتاید|مانجارو|اوزمپیک)/i.test(combinedMedText)) {
      if ((nut.fat !== null && nut.fat >= 20) || tl.fat === 'red' || (nut.sugars !== null && nut.sugars >= 22)) {
        flags.push({
          id: 'drug_glp1_rich_food',
          category: 'drug_food',
          severity: 'medium',
          titleFa: 'چربی یا قند بالا (مصرف‌کننده GLP-1)',
          reasonFa: 'غذاهای پرچرب یا بسیار شیرین هنگام مصرف داروهای GLP-1 احتمال تهوع، نفخ و ریفلاکس را افزایش می‌دهند.',
          actionFa: 'در صورت مصرف، سهم کوچک‌تری انتخاب کرده و آرام میل کنید.',
        });
      }
    }
  }

  // 3. Medical Conditions
  if (rawConditions.includes('hypertension') || rawConditions.includes('heart')) {
    if ((nut.sodiumMg !== null && nut.sodiumMg >= 400) || tl.salt === 'red') {
      flags.push({
        id: 'cond_hypertension_sodium_high',
        category: 'condition',
        severity: 'high',
        titleFa: 'سدیم / نمک بالا',
        reasonFa: 'با توجه به پرفشاری خون یا سابقه قلبی، میزان نمک این محصول در محدوده پرخطر است.',
        actionFa: 'سهم مصرف را محدود کنید یا جایگزین کم‌نمک انتخاب نمایید.',
      });
    } else if ((nut.sodiumMg !== null && nut.sodiumMg >= 200) || tl.salt === 'orange') {
      flags.push({
        id: 'cond_hypertension_sodium_med',
        category: 'condition',
        severity: 'medium',
        titleFa: 'سدیم متوسط',
        reasonFa: 'میزان نمک محصول متوسط است؛ در کل روز سقف سدیم را در نظر بگیرید.',
        actionFa: 'با احتیاط و در سهم متعادل مصرف شود.',
      });
    }
  }

  if (rawConditions.includes('diabetes') || /(?:metformin|insulin|متفورمین|انسولین)/i.test(combinedMedText)) {
    if ((nut.sugars !== null && nut.sugars >= 15) || tl.sugar === 'red') {
      flags.push({
        id: 'cond_diabetes_sugar_high',
        category: 'condition',
        severity: 'high',
        titleFa: 'قند افزوده بالا',
        reasonFa: 'با توجه به دیابت یا داروهای کنترل قند خون، این محصول می‌تواند باعث جهش سریع قند خون شود.',
        actionFa: 'بهتر است جایگزین بدون قند یا کم‌قند انتخاب کنید.',
      });
    } else if ((nut.sugars !== null && nut.sugars >= 7) || tl.sugar === 'orange') {
      flags.push({
        id: 'cond_diabetes_sugar_med',
        category: 'condition',
        severity: 'medium',
        titleFa: 'قند متوسط',
        reasonFa: 'حاوی قند قابل توجه است؛ همراه فیبر یا پروتئین مصرف شود تا نوسان قند کمتر شود.',
        actionFa: 'سهم مصرف را کنترل کنید.',
      });
    }
  }

  if (rawConditions.includes('liver') || rawConditions.includes('gallbladder')) {
    if ((nut.transFat !== null && nut.transFat >= 0.5) || tl.transFat === 'red' || (nut.saturatedFat !== null && nut.saturatedFat >= 8)) {
      flags.push({
        id: 'cond_liver_fat_high',
        category: 'condition',
        severity: 'high',
        titleFa: 'چربی اشباع یا ترانس بالا',
        reasonFa: 'برای سلامت کبد چرب یا کیسه صفرا، چربی‌های ترانس و اشباع بالا نامناسب هستند.',
        actionFa: 'توصیه به عدم مصرف یا انتخاب گزینه کم‌چرب.',
      });
    } else if ((nut.fat !== null && nut.fat >= 18) || tl.fat === 'red') {
      flags.push({
        id: 'cond_liver_fat_med',
        category: 'condition',
        severity: 'medium',
        titleFa: 'چربی کل بالا',
        reasonFa: 'میزان چربی این محصول بالاست و ممکن است به کبد یا کیسه صفرا فشار بیاورد.',
        actionFa: 'در مقدار کم مصرف شود.',
      });
    }
  }

  if (rawConditions.includes('kidney')) {
    const hasPhosphate = /(?:فسفات|پلی\s*فسفات|اسید\s*فسفریک|phosphate|phosphoric|e33[89]|e34[01]|e45[0-2])/i.test(directText);
    if ((nut.sodiumMg !== null && nut.sodiumMg >= 400) || tl.salt === 'red' || hasPhosphate) {
      flags.push({
        id: 'cond_kidney_risk',
        category: 'condition',
        severity: 'medium',
        titleFa: hasPhosphate ? 'حاوی افزودنی فسفاته / سدیم بالا' : 'سدیم بالا (احتیاط کلیوی)',
        reasonFa: 'در شرایط کلیوی، سدیم بالا و افزودنی‌های فسفاته صنعتی باید محدود شوند.',
        actionFa: 'پیش از مصرف منظم با پزشک یا متخصص تغذیه مشورت کنید.',
      });
    }
  }

  if (rawConditions.includes('bariatric_surgery')) {
    if ((nut.sugars !== null && nut.sugars >= 12) || (nut.fat !== null && nut.fat >= 18)) {
      flags.push({
        id: 'cond_bariatric_dumping',
        category: 'condition',
        severity: 'medium',
        titleFa: 'ریسک سندرم دامپینگ (سابقه جراحی چاقی)',
        reasonFa: 'ترکیب قند یا چربی بالا پس از جراحی چاقی می‌تواند باعث افت قند، تپش قلب یا ناراحتی گوارشی شود.',
        actionFa: 'در سهم بسیار کوچک مصرف شود یا جایگزین کم‌قند و کم‌چرب انتخاب گردد.',
      });
    }
  }

  if (rawConditions.includes('sleep_issue')) {
    if (/(?:کافئین|قهوه|اسپرسو|نوشابه\s*انرژی|انرژی\s*زا|شکلات\s*تلخ|caffeine|coffee|energy\s*drink)/i.test(directText)) {
      flags.push({
        id: 'cond_sleep_caffeine',
        category: 'condition',
        severity: 'medium',
        titleFa: 'حاوی کافئین (حساسیت خواب)',
        reasonFa: 'با توجه به مشکل خواب ثبت‌شده، مصرف کافئین در ساعات بعدازظهر می‌تواند خواب عمیق را مختل کند.',
        actionFa: 'ترجیحاً فقط در نیمه اول روز مصرف شود.',
      });
    }
  }

  // 4. Aggregate Verdict
  const hasHigh = flags.some(f => f.severity === 'high');
  const hasMedium = flags.some(f => f.severity === 'medium');
  const verdict = hasHigh ? 'avoid' : hasMedium ? 'caution' : 'safe';

  const penalty = flags.reduce((acc, f) => acc + (f.severity === 'high' ? 45 : 20), 0);
  const score = Math.max(5, 100 - penalty);

  const summaryFa = verdict === 'avoid'
    ? 'مغایرت احتمالی با شرایط سلامت یا حساسیت‌های ثبت‌شده شما شناسایی شد.'
    : verdict === 'caution'
      ? 'مواردی نیازمند احتیاط یا رعایت فاصله زمانی با دارو یافت شد.'
      : 'بر اساس اطلاعات ثبت‌شده در پروفایل شما، مغایرتی شناسایی نشد.';

  return {
    verdict,
    hasProfileData: true,
    score,
    flags,
    summaryFa,
    disclaimerFa,
  };
}

