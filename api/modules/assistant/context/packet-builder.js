/* Token-budgeted Context Packet Builder for AI Assistant.
 * Replaces unbounded concatenation of prose + duplicate raw JSON dumps with
 * prioritized, intent-aware sections and explicit data confidence / gap metadata.
 */

export function estimatePersianTokens(text) {
  const s = String(text || '');
  if (!s) return 0;
  const nonAscii = (s.match(/[^\x00-\x7F]/g) || []).length;
  const ascii = s.length - nonAscii;
  return Math.ceil(nonAscii / 1.8 + ascii / 4);
}

/**
 * Computes data confidence and honest gap disclosures from the user profile.
 */
export function assessDataConfidence(userProfile = {}, hasPersonalData = false) {
  if (!hasPersonalData) {
    return {
      level: 'low',
      dataGaps: ['سابقه شخصی ثبت نشده یا کاربر مهمان است؛ پاسخ بر اساس اصول عمومی ارائه می‌شود.']
    };
  }

  const dataGaps = [];
  if (userProfile.sleepHours == null) dataGaps.push('داده خواب دیشب ثبت نشده');
  if (userProfile.battery == null) dataGaps.push('شاخص آمادگی/باتری ریکاوری ثبت نشده');
  if (!userProfile.workoutsCount) dataGaps.push('سابقه تمرینی ثبت نشده');
  if (!userProfile.routinesCount) dataGaps.push('برنامه/روتین فعالی ثبت نشده');

  let level = 'high';
  if (dataGaps.length >= 3) level = 'low';
  else if (dataGaps.length >= 1) level = 'medium';

  return { level, dataGaps };
}

/**
 * Assembles prioritized context sections within a strict token budget.
 * Higher-priority sections (safety, profile, memory, smart swaps) are always kept first.
 * @param {{
 *   sections: Array<{ id: string, priority: number, text: string }>,
 *   tokenBudget: number
 * }} input
 */
export function buildContextPacket({ sections = [], tokenBudget = 2400 }) {
  const valid = sections
    .filter(s => s && typeof s.text === 'string' && s.text.trim().length > 0)
    .sort((a, b) => (a.priority ?? 50) - (b.priority ?? 50));

  const kept = [];
  const trimmedSections = [];
  let usedTokens = 0;

  for (const section of valid) {
    const tokens = estimatePersianTokens(section.text);
    // Priority <= 20 sections (core safety, athlete profile, durable memory) are always retained
    if (section.priority <= 20 || usedTokens + tokens <= tokenBudget) {
      kept.push(section);
      usedTokens += tokens;
      continue;
    }

    const remaining = tokenBudget - usedTokens;
    if (remaining >= 180) {
      const charBudget = Math.floor(remaining * 2);
      const truncated = `${section.text.slice(0, charBudget).trim()}\n… [ادامه بخش «${section.id}» به دلیل بودجه توکن خلاصه شد]`;
      kept.push({ ...section, text: truncated, truncated: true });
      usedTokens += estimatePersianTokens(truncated);
      trimmedSections.push(`${section.id}:truncated`);
    } else {
      trimmedSections.push(`${section.id}:dropped`);
    }
  }

  return {
    augmentedContext: kept.map(s => s.text).join('\n\n'),
    estimatedTokens: usedTokens,
    tokenBudget,
    includedSections: kept.map(s => s.id),
    trimmedSections
  };
}
