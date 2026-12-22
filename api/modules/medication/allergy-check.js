/* Deterministic drug allergy & class cross-reactivity checker.
 * Pure module — zero filesystem or env access.
 */

const normalizeText = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200dـ]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export const DRUG_ALLERGY_RULES = [
  {
    id: 'penicillin',
    labelFa: 'پنی‌سیلین‌ها',
    re: /(?:پنی\s*سیلین|آموکسی\s*سیلین|کوآموکسی|کو\s*آموکسی|آمپی\s*سیلین|کلوگزاسیلین|فلوکلوگزاسیلین|پیپراسیلین|penicillin|amoxicillin|co-?amoxiclav|augmentin|ampicillin|cloxacillin|piperacillin|tazobactam)/i,
    crossReactivityRe: /(?:سفالکسین|سفکسیم|سفازولین|سفتریاکسون|cephalexin|cefixime|cefazolin|ceftriaxone)/i,
    crossNoteFa: 'به دلیل حساسیت ثبت‌شده به پنی‌سیلین، در مصرف سفالوسپورین‌ها احتمال حساسیت متقاطع وجود دارد؛ با پزشک یا داروساز مشورت کنید.',
  },
  {
    id: 'cephalosporin',
    labelFa: 'سفالوسپورین‌ها',
    re: /(?:سفالکسین|سفکسیم|سفازولین|سفتریاکسون|سفپیم|سفیکسیم|سفوروکسیم|cephalexin|cefixime|cefazolin|ceftriaxone|cefepime|cefuroxime|cephalosporin)/i,
  },
  {
    id: 'sulfonamide',
    labelFa: 'سولفونامیدها (سولفا)',
    re: /(?:کوتریموکسازول|سولفامتوکسازول|سولفاسالازین|سولفادیازین|سولفاستامید|سولفا\b|sulfamethoxazole|co-?trimoxazole|bactrim|sulfasalazine|sulfadiazine|sulfacetamide|sulfonamide)/i,
  },
  {
    id: 'nsaid_aspirin',
    labelFa: 'مسکن‌های NSAID و آسپرین',
    re: /(?:آسپرین|ایبوپروفن|بروفن|ژلوفن|ادویل|ناپروکسن|دیکلوفناک|مفنامیک|سلکوکسیب|ملوکسیکام|ایندومتاسین|پیروکسیکام|کتورولاک|aspirin|ibuprofen|gelofen|advil|naproxen|diclofenac|mefenamic|celecoxib|meloxicam|indomethacin|piroxicam|ketorolac|\bnsaid\b)/i,
  },
  {
    id: 'opioid',
    labelFa: 'مخدرها و کدئین',
    re: /(?:کدئین|ترامادول|مرفین|مورفین|اکسی\s*کدون|متادون|فنتانیل|پتیدین|codeine|tramadol|morphine|oxycodone|methadone|fentanyl|pethidine|meperidine)/i,
  },
  {
    id: 'macrolide',
    labelFa: 'ماکرولیدها',
    re: /(?:آزیترومایسین|کلاریترومایسین|اریترومایسین|azithromycin|clarithromycin|erythromycin|macrolide)/i,
  },
  {
    id: 'fluoroquinolone',
    labelFa: 'فلوروکینولون‌ها',
    re: /(?:سیپروفلوکساسین|لووفلوکساسین|افلوکساسین|موکسی\s*فلوکساسین|ciprofloxacin|levofloxacin|ofloxacin|moxifloxacin|fluoroquinolone)/i,
  },
  {
    id: 'contrast_iodine',
    labelFa: 'ماده حاجب و ید',
    re: /(?:بتادین|پوویدون\s*آیوداین|یددار|ماده\s*حاجب|یوهگزول|povidone|iodine|betadine|iohexol|iopamidol|contrast)/i,
  },
];

/**
 * Checks a medication name against the user's recorded drug allergies.
 * Returns { safe: boolean, conflicts: Array<{ allergyId, labelFa, severity, reasonFa, matchedTerm }> }.
 */
export function checkDrugAllergyConflict(drugName, drugAllergies = [], drugAllergiesOther = '') {
  const rawName = String(drugName || '').trim();
  const normName = normalizeText(rawName);
  const allergies = Array.isArray(drugAllergies)
    ? drugAllergies.filter(id => id && id !== 'none')
    : [];

  if (!normName || (allergies.length === 0 && !String(drugAllergiesOther || '').trim())) {
    return { safe: true, conflicts: [] };
  }

  const conflicts = [];

  for (const allergyId of allergies) {
    if (allergyId === 'other') continue;
    const rule = DRUG_ALLERGY_RULES.find(r => r.id === allergyId);
    if (!rule) continue;

    const directMatch = normName.match(rule.re);
    if (directMatch) {
      conflicts.push({
        allergyId: rule.id,
        labelFa: rule.labelFa,
        severity: 'high',
        matchedTerm: directMatch[0],
        reasonFa: `داروی «${rawName}» در گروه «${rule.labelFa}» قرار دارد و با سابقه حساسیت دارویی شما مغایرت دارد.`,
      });
      continue;
    }

    if (rule.crossReactivityRe) {
      const crossMatch = normName.match(rule.crossReactivityRe);
      if (crossMatch) {
        conflicts.push({
          allergyId: rule.id,
          labelFa: rule.labelFa,
          severity: 'medium',
          matchedTerm: crossMatch[0],
          reasonFa: rule.crossNoteFa,
        });
      }
    }
  }

  // Check custom free-text drug allergies (comma / Persian comma / newline separated)
  const customTerms = String(drugAllergiesOther || '')
    .split(/[,،\n;]+/)
    .map(t => t.trim())
    .filter(t => t.length >= 2);

  for (const term of customTerms) {
    const normTerm = normalizeText(term);
    if (normTerm && (normName.includes(normTerm) || normTerm.includes(normName))) {
      conflicts.push({
        allergyId: 'other',
        labelFa: term,
        severity: 'high',
        matchedTerm: term,
        reasonFa: `داروی «${rawName}» با حساسیت دارویی ثبت‌شده شما («${term}») مطابقت دارد.`,
      });
    }
  }

  return {
    safe: conflicts.length === 0,
    conflicts,
  };
}
