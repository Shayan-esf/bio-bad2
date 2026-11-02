/* The shape of one assistant turn.
 * The model answers with markup blocks; this module is the only place that reads that markup, so
 * the engine, the shadow harness and the history all agree on what a reply is. */

/**
 * Extracts and separates exercises block and suggestions block from LLM output
 */
export function parseReplyAndSuggestions(rawReply, fallbackSuggestions = []) {
  if (!rawReply) {
    return {
      reply: '',
      suggestions: fallbackSuggestions.slice(0, 3),
      exercises: []
    };
  }

  let text = String(rawReply);
  let suggestions = [];
  const exercises = [];
  const seenExIds = new Set();

  // 1. Match [EXERCISES] ... [/EXERCISES] or [EXERCISES] ... [SUGGESTIONS]
  const exMatch = text.match(/(?:---\s*)?\[EXERCISES\]\s*([\s\S]*?)(?:\[\/EXERCISES\]|(?=\[SUGGESTIONS\]|$))/i);
  if (exMatch) {
    const block = exMatch[1];
    text = text.replace(exMatch[0], '').trim();
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      const cleaned = line.replace(/^[-*•\d.)\]\s]+/, '').trim();
      if (!cleaned) continue;
      const colonIdx = cleaned.indexOf(':');
      let idOrName = colonIdx > -1 ? cleaned.slice(0, colonIdx).trim() : cleaned;
      let note = colonIdx > -1 ? cleaned.slice(colonIdx + 1).trim() : '';

      idOrName = idOrName.replace(/^\[(?:id:\s*)?|\]$/gi, '').trim();
      if (idOrName && !seenExIds.has(idOrName.toLowerCase())) {
        seenExIds.add(idOrName.toLowerCase());
        exercises.push({
          id: idOrName,
          name: idOrName,
          note: note || null
        });
      }
    }
  }

  // 2. Also check for inline tags like [ex:0025] or [exercise:0025]
  const inlineRegex = /\[(?:ex|exercise):\s*([a-zA-Z0-9_-]+)(?:\s*\|\s*([^\]]+))?\]/gi;
  let inlineMatch;
  while ((inlineMatch = inlineRegex.exec(text)) !== null) {
    const id = inlineMatch[1];
    const note = inlineMatch[2] || '';
    if (id && !seenExIds.has(id.toLowerCase())) {
      seenExIds.add(id.toLowerCase());
      exercises.push({
        id,
        name: id,
        note: note || null
      });
    }
  }
  text = text.replace(inlineRegex, '$1');

  // 3. Match [SUGGESTIONS] or SUGGESTIONS: or پیشنهادها block
  const match = text.match(/(?:---\s*)?(?:\[SUGGESTIONS\]|SUGGESTIONS:|پیشنهادهای بعدی:|شورت‌کات‌ها:|پیشنهادات:)\s*([\s\S]*?)$/i);
  if (match) {
    const block = match[1];
    text = text.replace(match[0], '').trim();
    const lines = block
      .split('\n')
      .map(l => l.replace(/^[-*•\d.)\]\s]+/, '').trim())
      .filter(l => l.length > 0 && !l.startsWith('[') && !l.startsWith('{'));

    if (lines.length > 0) {
      suggestions = lines.slice(0, 3);
    }
  }

  // Ensure exactly 3 concise suggestions
  if (suggestions.length < 3) {
    const existing = new Set(suggestions);
    for (const f of fallbackSuggestions) {
      if (!existing.has(f)) {
        suggestions.push(f);
        if (suggestions.length === 3) break;
      }
    }
  }

  return {
    reply: text.trim(),
    suggestions: suggestions.slice(0, 3),
    exercises: exercises.slice(0, 4)
  };
}

/* What a previous assistant turn looks like when it is replayed to the model: the markup blocks
   would otherwise teach it to keep emitting them. */
export function stripMarkupForHistory(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/(?:---\s*)?\[EXERCISES\][\s\S]*?(?:\[\/EXERCISES\]|(?=\[SUGGESTIONS\]|$))/gi, '')
    .replace(/(?:---\s*)?\[SUGGESTIONS\][\s\S]*$/gi, '')
    .trim();
}
