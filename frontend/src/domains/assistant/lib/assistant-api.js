/* API client service for the AI Assistant.
 * Seamlessly interfaces with the backend `/api/assistant/chat` endpoint,
 * with resilient offline fallback to the client-side reasoning engine.
 */

import {
  extractUserBiometricContext,
  generateClientAssistantResponse,
  resolveExerciseFromCatalogue
} from './assistant-engine.js';
import { extractAllExercisesFromText } from './assistant-exercise-matcher.js';
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js';
import {
  getActiveModel,
  getApiKeys,
  SYSTEM_PROMPT,
  AI_PROVIDERS,
  isDevOrAdmin
} from './ai-models-manager.js';

const STORAGE_KEY = 'biopod_assistant_chats_v1';

/**
 * Resilient fetch with timeout and user abort signal support
 */
async function fetchWithTimeout(url, options = {}, timeoutMs = 45000, signal = null) {
  const controller = new AbortController();
  if (signal) {
    if (signal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    signal.addEventListener('abort', () => {
      controller.abort(signal.reason || new DOMException('Aborted', 'AbortError'));
    });
  }

  const timer = setTimeout(() => {
    controller.abort(new Error(`Request timed out after ${timeoutMs}ms`));
  }, timeoutMs);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Formats biometric and workout plan data into rich, natural Persian prompt context
 */
function formatContextForPrompt(context) {
  if (!context || Object.keys(context).length === 0) return '';
  const lines = [];

  if (context.userProfile) {
    const up = context.userProfile;
    const goalLabels = {
      hypertrophy: 'هایپرتروفی و عضله‌سازی',
      fat_loss: 'چربی‌سوزی و کات',
      strength: 'افزایش قدرت و رکورد',
      fitness: 'تناسب اندام و سلامت عمومی',
      recovery: 'ریکاوری و خواب'
    };
    const levelLabels = {
      beginner: 'مبتدی (کمتر از ۶ ماه)',
      intermediate: 'متوسط (۱ تا ۳ سال)',
      advanced: 'پیشرفته (بیش از ۳ سال)'
    };
    lines.push('[مشخصات فردی، آنتروپومتریک و هدف ورزشکار]:');
    lines.push(`• سن: ${up.age} سال | جنسیت: ${up.gender === 'female' ? 'زن' : 'مرد'} | قد: ${up.heightCm}cm`);
    lines.push(`• وزن فعلی: ${up.currentWeightKg}kg${up.targetWeightKg ? ` (هدف وزنی: ${up.targetWeightKg}kg)` : ''}`);
    lines.push(`• هدف اصلی تمرین: ${goalLabels[up.goal] || up.goal} | سطح سابقه: ${levelLabels[up.trainingLevel] || up.trainingLevel}`);
    if (up.workoutDaysPerWeek) {
      lines.push(`• تعهد تمرین: ${up.workoutDaysPerWeek} روز در هفته`);
    }

    // Athlete Injuries & Biomechanical Guardrails
    const injuries = (up.injuries || []).filter(id => id && id !== 'none');
    if (injuries.length > 0) {
      const injuryLabels = {
        knee: 'زانو (منع جلوپا سنگین/اسکوات پرفشار بر کشکک)',
        lower_back: 'کمر و دیسک (منع بار محوری ددلیفت/اسکوات سنگین هالتر آزاد)',
        shoulder: 'شانه و روتاتور کاف (پرس‌ها در صفحه اسکپولار ۳۰ درجه با دمبل)',
        wrist: 'مچ دست/آرنج (اولویت با میله EZ و گیرش خنثی)',
        heart: 'فشار خون/قلبی (پرهیز از والسالوا شدید)'
      };
      const injStr = injuries.map(id => injuryLabels[id] || id).join('، ');
      lines.push(`• هشدارهای آسیب مفاصل: ${injStr}`);
    }

    // Circadian window & supplements
    if (up.wakeTime && up.sleepTime) {
      lines.push(`• ریتم زیستی: بیداری ساعت ${up.wakeTime} | خواب هدف ساعت ${up.sleepTime} (حساسیت کافئین: ${up.caffeineSensitivity || 'نرمال'})`);
    }
    if (up.supplements && up.supplements.length > 0 && !up.supplements.includes('none')) {
      lines.push(`• استک مکمل‌های مصرفی: ${up.supplements.join('، ')}`);
    }
  }

  // Daily Subjective Biofeedback & DOMS (from dayNotes)
  if (context.dayNotes && typeof context.dayNotes === 'object') {
    const notesEntries = Object.entries(context.dayNotes);
    if (notesEntries.length > 0) {
      const now = Date.now();
      const recent = notesEntries.filter(([iso, note]) => {
        const ts = note?._ts || new Date(iso).getTime();
        return ts >= now - 7 * 86400000;
      });
      const activeSoreness = new Set();
      let totalEnergy = 0;
      let energyCount = 0;
      recent.forEach(([_, note]) => {
        if (note?.energy) { totalEnergy += note.energy; energyCount++; }
        if (Array.isArray(note?.soreness)) {
          note.soreness.filter(s => s && s !== 'none').forEach(s => activeSoreness.add(s));
        }
      });
      if (energyCount > 0 || activeSoreness.size > 0) {
        const energyStr = energyCount > 0 ? `میانگین انرژی ۷ روز اخیر: ${(totalEnergy / energyCount).toFixed(1)} از ۵` : '';
        const soreStr = activeSoreness.size > 0 ? `کوفتگی فعال (DOMS): ${Array.from(activeSoreness).join('، ')}` : '';
        const bioParts = [energyStr, soreStr].filter(Boolean).join(' | ');
        if (bioParts) lines.push(`\n[بازخورد حسی و خستگی عضلانی (Biofeedback)]:\n• ${bioParts}`);
      }
    }
  }

  lines.push('\n[داده‌های بیومتریک و وضعیت بدنی کاربر]:');
  if (context.battery !== null && context.battery !== undefined) {
    lines.push(`• باتری آمادگی امروز: ${context.battery}٪ (${context.readinessStatus || 'محاسبه‌شده'})`);
  }
  if (context.sleepHours !== null && context.sleepHours !== undefined) {
    lines.push(`• خواب دیشب: ${context.sleepHours} ساعت (کسری خواب: ${context.sleepDebtMinutes || 0} دقیقه)`);
  }
  if (context.caffeineMg) {
    lines.push(`• کافئین مصرفی امروز: ${context.caffeineMg} میلی‌گرم`);
  }

  const wp = context.workoutPlan;
  if (wp) {
    lines.push('\n[برنامه تمرینی و روتین‌های کاربر در اپلیکیشن (صفحه برنامه)]:');
    if (wp.todayRoutine) {
      const tr = wp.todayRoutine;
      const exList = (tr.exercises || []).map(e => `${e.name} (${e.sets} ست × ${e.reps}${e.weight ? ` | ${e.weight}kg` : ''})`).join('، ');
      lines.push(`• برنامه تمرینی تعیین‌شده برای امروز: روتین «${tr.name}» شامل حرکات: ${exList || 'بدون حرکت'}`);
    } else {
      lines.push('• امروز در برنامه تمرینی کاربر روز استراحت است یا روتینی زمان‌بندی نشده است.');
    }

    if (wp.routines && wp.routines.length > 0) {
      lines.push(`• لیست کل روتین‌های ساخته‌شده کاربر (${wp.routines.length} برنامه):`);
      wp.routines.forEach(r => {
        const exList = (r.exercises || []).map(e => `${e.name} (${e.sets} ست × ${e.reps})`).join('، ');
        lines.push(`  - روتین «${r.name}» (${r.exerciseCount} حرکت): ${exList}`);
      });
    }

    if (wp.nextDay) {
      lines.push(`• جلسه تمرینی بعدی: تاریخ ${wp.nextDay.iso} (روتین «${wp.nextDay.routineName}»)`);
    }

    if (wp.weeklyMuscleSummary) {
      lines.push(`• حجم تمرینی هفتگی کل برنامه: ${wp.weeklyMuscleSummary.totalWeeklySets} ست موثر در هفته`);
    }
  }

  if (context.recentWorkouts && context.recentWorkouts.length > 0) {
    lines.push('\n[سوابق آخرین جلسات تمرین و رکوردهای ثبت‌شده]:');
    context.recentWorkouts.slice(0, 4).forEach(w => {
      const exSummary = (w.topExercises || []).map(e => `${e.name}: ${e.sets} ست${e.bestWeight ? ` (بهترین: ${e.bestWeight}kg × ${e.bestReps})` : ''}`).join(' | ');
      lines.push(`• ${w.date} [${w.name}]: ${exSummary || 'بدون ثبت ست'}`);
    });
  }

  return lines.join('\n');
}

/**
 * Parses assistant response text and extracts the [EXERCISES] block and [SUGGESTIONS] block
 */
function parseLlmTextAndSuggestions(text) {
  let replyText = text || '';
  let suggestions = [];
  const exercises = [];
  const seenExIds = new Set();

  // 1. Parse [EXERCISES] block
  const exMatch = replyText.match(/(?:---\s*)?\[EXERCISES\]\s*([\s\S]*?)(?:\[\/EXERCISES\]|(?=\[SUGGESTIONS\]|$))/i);
  if (exMatch) {
    const block = exMatch[1];
    replyText = replyText.replace(exMatch[0], '').trim();
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      const cleaned = line.replace(/^[-*•\d.)\]\s]+/, '').trim();
      if (!cleaned) continue;
      const colonIdx = cleaned.indexOf(':');
      let idOrName = colonIdx > -1 ? cleaned.slice(0, colonIdx).trim() : cleaned;
      let note = colonIdx > -1 ? cleaned.slice(colonIdx + 1).trim() : '';

      idOrName = idOrName.replace(/^\[(?:id:\s*)?|\]$/gi, '').trim();
      const resolved = resolveExerciseFromCatalogue(idOrName);
      if (resolved && !seenExIds.has(resolved.id)) {
        seenExIds.add(resolved.id);
        exercises.push({
          id: resolved.id,
          name: exerciseNameFor(resolved) || resolved.n,
          note: note || null,
          ex: resolved
        });
      }
    }
  }

  // 2. Also check for inline tags like [ex:0025] or [exercise:0025]
  const inlineRegex = /\[(?:ex|exercise):\s*([a-zA-Z0-9_-]+)(?:\s*\|\s*([^\]]+))?\]/gi;
  let inlineMatch;
  while ((inlineMatch = inlineRegex.exec(replyText)) !== null) {
    const id = inlineMatch[1];
    const note = inlineMatch[2] || '';
    const resolved = resolveExerciseFromCatalogue(id);
    if (resolved && !seenExIds.has(resolved.id)) {
      seenExIds.add(resolved.id);
      exercises.push({
        id: resolved.id,
        name: exerciseNameFor(resolved) || resolved.n,
        note: note || null,
        ex: resolved
      });
    }
  }
  replyText = replyText.replace(inlineRegex, '$1');

  // 2.5 Fallback: If no explicit [EXERCISES] block was emitted, scan text for known catalogue movements
  if (exercises.length === 0) {
    const autoDetected = extractAllExercisesFromText(replyText);
    for (const item of autoDetected) {
      if (!seenExIds.has(item.id)) {
        seenExIds.add(item.id);
        exercises.push(item);
      }
    }
  }

  // 3. Match [SUGGESTIONS] block
  const match = replyText.match(/(?:---\s*)?(?:\[SUGGESTIONS\]|SUGGESTIONS:|پیشنهادهای بعدی:|شورت‌کات‌ها:|پیشنهادات:)\s*([\s\S]*?)$/i);
  if (match) {
    const block = match[1];
    replyText = replyText.replace(match[0], '').trim();
    const lines = block
      .split('\n')
      .map(l => l.replace(/^[-*•\d.)\]\s]+/, '').trim())
      .filter(l => l.length > 0 && !l.startsWith('[') && !l.startsWith('{'));
    if (lines.length > 0) suggestions = lines.slice(0, 3);
  }

  if (suggestions.length < 3) {
    suggestions = ['برنامه تمرینی امروز', 'تعویض هوشمند حرکت', 'تحلیل ریکاوری و خواب'];
  }

  return {
    reply: replyText.trim(),
    suggestions: suggestions.slice(0, 3),
    exercises: exercises.slice(0, 4)
  };
}

/**
 * Direct Gemini API caller with strict alternating multi-turn support
 */
async function callGeminiDirectly({ message, history = [], context = {}, modelConfig = null, signal = null }) {
  const keys = getApiKeys();
  const apiKey = keys.gemini;
  const modelName = (modelConfig?.id?.startsWith('gemini') || modelConfig?.id?.startsWith('gemma'))
    ? modelConfig.id
    : 'gemini-flash-latest';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contextStr = formatContextForPrompt(context);

  // Filter prior history, skipping empty or duplicate of the current message
  const prior = history.filter(h => {
    const txt = (h.text || h.content || '').trim();
    return txt.length > 0 && txt !== message.trim();
  }).slice(-6);

  // Build strictly alternating user/model turns for Gemini
  const contents = [];
  let lastRole = null;
  for (const h of prior) {
    const role = h.role === 'user' ? 'user' : 'model';
    const text = String(h.text || h.content || '').trim();
    if (role !== lastRole) {
      contents.push({ role, parts: [{ text }] });
      lastRole = role;
    } else if (contents.length > 0) {
      contents[contents.length - 1].parts[0].text += '\n' + text;
    }
  }

  // Gemini requires first turn to be 'user'
  if (contents.length > 0 && contents[0].role !== 'user') {
    contents.shift();
  }

  // Prepend system prompt to first user turn
  if (contents.length > 0 && contents[0].role === 'user') {
    contents[0].parts[0].text = `${SYSTEM_PROMPT}\n${contextStr}\n\n${contents[0].parts[0].text}`;
  }

  // Append current user message
  if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents[contents.length - 1].parts[0].text += '\n\n' + message;
  } else {
    const prefix = contents.length === 0 ? `${SYSTEM_PROMPT}\n${contextStr}\n\n` : '';
    contents.push({
      role: 'user',
      parts: [{ text: `${prefix}[پرسش ورزشکار]:\n${message}` }]
    });
  }

  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1100
      }
    })
  }, 8000, signal);

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!text) throw new Error('Empty text from Gemini');

  const parsed = parseLlmTextAndSuggestions(text);
  return {
    reply: parsed.reply,
    suggestions: parsed.suggestions,
    exercises: parsed.exercises || [],
    metrics: [],
    action: null,
    provider: modelName,
    isLiveLlm: true
  };
}

/**
 * Direct OpenAI-compatible completions caller for Gemini Proxy and TokenHarbor
 */
async function callOpenAiCompletionsDirectly({ message, history = [], context = {}, modelConfig = null, signal = null }) {
  const keys = getApiKeys();
  const isGonka = modelConfig?.provider === 'gonka' || (modelConfig?.id && modelConfig.id.includes('0731'));
  const isGemini = modelConfig?.provider === 'gemini' || modelConfig?.id === 'gemini-3.8-flash-low';

  let apiKey;
  let baseUrl;
  let rawModel;

  if (isGonka) {
    apiKey = keys.gonka || DEFAULT_API_KEYS.gonka;
    baseUrl = AI_PROVIDERS.gonka?.baseUrl || 'https://hskyauefqcgbvgvxkluj.supabase.co/functions/v1/gonka';
    rawModel = modelConfig?.id || 'deepseek-ai/DeepSeek-V4-Flash-0731';
  } else if (isGemini) {
    apiKey = keys.gemini || 'sk-96937840db2cb11f-lr26wh-c1077fbd';
    baseUrl = AI_PROVIDERS.gemini?.baseUrl || 'http://127.0.0.1:30128/v1';
    rawModel = 'gemini-3.8-flash-low';
  } else {
    apiKey = keys.thk || DEFAULT_API_KEYS.thk;
    baseUrl = AI_PROVIDERS.thk?.baseUrl || 'https://tokenharbor.ai/v1';
    rawModel = modelConfig?.id || 'deepseek-v4-flash:free';
    if (rawModel === 'deepseek-chat' || rawModel === 'deepseek') {
      rawModel = 'deepseek-v4-flash:free';
    }
  }

  const modelName = (!isGonka && !isGemini && rawModel.includes('/')) ? rawModel.split('/').pop() : rawModel;

  const contextStr = formatContextForPrompt(context);

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT + contextStr },
    ...history.slice(-6).map(h => ({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: h.text || h.content || ''
    })),
    { role: 'user', content: message }
  ];

  const cleanBase = (baseUrl || '').trim().replace(/\/+$/, '');
  let completionsUrl;
  if (cleanBase.endsWith('/chat/completions')) {
    completionsUrl = cleanBase;
  } else if (cleanBase.endsWith('/v1') || cleanBase.includes('/functions/v1/')) {
    completionsUrl = `${cleanBase}/chat/completions`;
  } else {
    completionsUrl = `${cleanBase}/v1/chat/completions`;
  }

  const res = await fetchWithTimeout(completionsUrl, {
    method: 'POST',
    headers: {
      'authorization': `Bearer ${apiKey}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model: modelName,
      messages,
      temperature: 0.7,
      max_tokens: 1100
    })
  }, 45000, signal);

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('Empty text from AI API');

  const parsed = parseLlmTextAndSuggestions(text);
  return {
    reply: parsed.reply,
    suggestions: parsed.suggestions,
    exercises: parsed.exercises || [],
    metrics: [],
    action: null,
    provider: modelName,
    isLiveLlm: true
  };
}

/**
 * Route direct client call based on selected model
 */
async function callSelectedModelDirectly({ message, history, context, modelConfig, signal = null }) {
  if (modelConfig?.provider === 'local') {
    const local = generateClientAssistantResponse(message, context);
    return {
      ...local,
      provider: 'local-offline',
      isLiveLlm: false
    };
  }
  return await callOpenAiCompletionsDirectly({ message, history, context, modelConfig, signal });
}

export async function sendAssistantMessage({ message, history = [], context = null, signal = null }) {
  const userContext = context || extractUserBiometricContext();
  const activeModel = getActiveModel();

  // Tier 0: If user explicitly chose offline local engine, skip all network calls
  if (activeModel.provider === 'local') {
    const local = generateClientAssistantResponse(message, userContext);
    return {
      ...local,
      provider: 'local-offline',
      isLiveLlm: false
    };
  }

  // Tier 1: Try Primary (Server endpoint with RAG context & model routing)
  try {
    const res = await fetchWithTimeout('/api/assistant/chat', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        message,
        history,
        context: userContext,
        modelId: activeModel.id,
        provider: activeModel.provider,
        isAdmin: isDevOrAdmin()
      })
    }, 45000, signal);

    if (!res.ok) {
      let errData = null;
      try {
        errData = await res.json();
      } catch {}
      if (errData?.betaRestricted) {
        const err = new Error(errData.error || 'دسترسی در فاز آزمایشی محدود است');
        err.betaRestricted = true;
        throw err;
      }
    }

    if (res.ok) {
      const data = await res.json();
      if (data && data.ok) {
        // If server produced an API connection error, circuit-breaker trip, or offline local-rule fallback
        // when the user requested a live online LLM, bypass and try direct client call
        const isOfflineServerFallback = data.provider === 'system-error-admin' ||
          data.provider === 'service-unavailable-user' ||
          (data.provider === 'local-rule' && activeModel.provider !== 'local');

        if (isOfflineServerFallback) {
          console.warn('[assistant-api] Server returned offline fallback, attempting direct client live LLM failover...');
        } else {
          let serverExercises = (data.exercises || []).map(e => {
            const resolved = resolveExerciseFromCatalogue(e.id || e.name);
            return resolved ? {
              id: resolved.id,
              name: exerciseNameFor(resolved) || resolved.n,
              note: e.note || null,
              ex: resolved
            } : null;
          }).filter(Boolean);

          let parsedReply = data.reply;
          let parsedSuggestions = data.suggestions || [];
          if (serverExercises.length === 0 && data.reply && data.reply.includes('[EXERCISES]')) {
            const parsed = parseLlmTextAndSuggestions(data.reply);
            parsedReply = parsed.reply;
            if (parsed.exercises?.length) serverExercises = parsed.exercises;
            if (parsed.suggestions?.length) parsedSuggestions = parsed.suggestions;
          }

          return {
            reply: parsedReply,
            metrics: data.metrics || [],
            suggestions: parsedSuggestions,
            exercises: serverExercises,
            action: data.action || null,
            provider: data.provider || activeModel.id,
            isLiveLlm: !!data.isLiveLlm
          };
        }
      }
    }
  } catch (err) {
    if (signal?.aborted || err.betaRestricted) throw err;
    console.info('[assistant-api] Server chat unavailable, attempting direct client API:', err.message);
  }

  // Tier 1.5: Direct client-to-API call for selected model (TokenHarbor)
  try {
    const liveDirect = await callSelectedModelDirectly({
      message,
      history,
      context: userContext,
      modelConfig: activeModel,
      signal
    });
    return liveDirect;
  } catch (err) {
    if (signal?.aborted) throw err;
    console.warn(`[assistant-api] Tier 1 (${activeModel.id}) failed:`, err.message);
  }

  // Tier 2 Failover: TokenHarbor DeepSeek V4 (deepseek-v4-flash:free)
  if (activeModel.id !== 'deepseek-v4-flash:free') {
    try {
      console.info('[assistant-api] Tier 2 Failover: Switching to TokenHarbor DeepSeek V4...');
      const deepseekDirect = await callOpenAiCompletionsDirectly({
        message,
        history,
        context: userContext,
        modelConfig: { id: 'deepseek-v4-flash:free', provider: 'thk' },
        signal
      });
      return {
        ...deepseekDirect,
        provider: 'deepseek-v4-flash:free (TokenHarbor Failover)'
      };
    } catch (dErr) {
      if (signal?.aborted) throw dErr;
      console.warn('[assistant-api] Tier 2 TokenHarbor failover failed:', dErr.message);
    }
  }

  // Tier 3 Failover: TokenHarbor Lightweight Llama 3.1 8B
  if (activeModel.id !== 'llama-3.1-8b-instruct' && activeModel.id !== 'meta-llama/llama-3.1-8b-instruct') {
    try {
      console.info('[assistant-api] Tier 3 Failover: Switching to TokenHarbor Llama 3.1 8B backup...');
      const llamaDirect = await callOpenAiCompletionsDirectly({
        message,
        history,
        context: userContext,
        modelConfig: { id: 'llama-3.1-8b-instruct', provider: 'thk' },
        signal
      });
      return {
        ...llamaDirect,
        provider: 'llama-3.1-8b-instruct (TokenHarbor Backup)'
      };
    } catch (lErr) {
      if (signal?.aborted) throw lErr;
      console.warn('[assistant-api] Tier 3 backup also failed:', lErr.message);
    }
  }

  // Tier 4: Resilient on-device deterministic coach
  const local = generateClientAssistantResponse(message, userContext);
  const isAdmin = isDevOrAdmin();

  if (local.isUnhandled) {
    if (isAdmin) {
      return {
        reply: `⚠️ **خطای اتصال به مدل‌های ابری (حالت ادمین / لوکال):**\n` +
          `• سرویس‌دهنده آنلاین TokenHarbor (${activeModel.id}) در حال حاضر پاسخ نداد.\n` +
          `• کلید API ثبت‌شده (\`THK_API_KEY\`) را در منوی بالای دستیار یا فایل \`.env\` بررسی کنید.\n` +
          `• سوال ورودی دارای قانون محلی از پیش‌تعیین‌شده نبود.`,
        metrics: [{ label: 'خطای اتصال', value: 'LLM Disconnected' }],
        suggestions: ['تغییر مدل به DeepSeek V3', 'بررسی تنظیمات API', 'قوانین تمرین امروز'],
        exercises: [],
        action: null,
        provider: 'offline-error-admin',
        isLiveLlm: false
      };
    }

    return {
      reply: `متاسفانه در حال حاضر ارتباط با سرویس آنلاین هوش مصنوعی برقرار نیست و پاسخ‌دهنده ابری در دسترس نیست.\n` +
        `برای دریافت پاسخ دقیق و زنده، لطفاً لحظاتی دیگر مجدداً پیام دهید یا از میانبرهای آماده زیر استفاده نمایید:`,
      metrics: [{ label: 'وضعیت', value: 'آفلاین' }],
      suggestions: ['برنامه تمرینی امروز', 'تعویض هوشمند حرکات', 'تحلیل ریکاوری و خواب'],
      exercises: [],
      action: { label: 'مشاهده برنامه تمرینی', route: '/plan' },
      provider: 'offline-user-notice',
      isLiveLlm: false
    };
  }

  return {
    ...local,
    provider: 'local-client (Offline Heuristics)',
    isLiveLlm: false
  };
}

/**
 * Server-Sent Events (SSE) streaming caller for real-time word-by-word streaming
 */
export async function sendAssistantStreamMessage({
  message = null,
  history = [],
  messages = null,
  activeWorkout = null,
  S = null,
  context = null,
  signal = null,
  onChunk = null,
  onComplete = null
}) {
  let effectiveMessage = message;
  let effectiveHistory = history;

  if (!effectiveMessage && Array.isArray(messages) && messages.length > 0) {
    const lastMsg = messages[messages.length - 1];
    effectiveMessage = lastMsg.text || lastMsg.content || '';
    effectiveHistory = messages.slice(0, -1).map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      text: m.text || m.content || ''
    }));
  }

  const userContext = context || extractUserBiometricContext({ activeWorkout, S });
  const activeModel = getActiveModel();

  // If local offline mode is selected, fallback to non-streaming response directly
  if (activeModel.provider === 'local') {
    const localRes = await sendAssistantMessage({ message: effectiveMessage, history: effectiveHistory, context: userContext, signal });
    if (onChunk && localRes?.reply) onChunk(localRes.reply);
    if (onComplete) onComplete({ text: localRes?.reply || '', reply: localRes?.reply || '', structured: localRes });
    return localRes;
  }

  let accumulatedText = '';

  try {
    const res = await fetch('/api/assistant/chat-stream', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        message: effectiveMessage,
        history: effectiveHistory,
        context: userContext,
        modelId: activeModel.id,
        provider: activeModel.provider,
        isAdmin: isDevOrAdmin()
      }),
      signal
    });

    if (!res.ok) {
      let errData = null;
      try {
        errData = await res.json();
      } catch {}
      const errorMsg = errData?.error || `Stream HTTP ${res.status}`;
      const err = new Error(errorMsg);
      err.status = res.status;
      err.betaRestricted = !!errData?.betaRestricted;
      throw err;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let finalDoneData = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === '[DONE]') continue;

        try {
          const packet = JSON.parse(payload);
          if (packet.type === 'chunk' && packet.text) {
            accumulatedText += packet.text;
            if (onChunk) onChunk(packet.text);
          } else if (packet.type === 'done') {
            finalDoneData = packet;
          }
        } catch {}
      }
    }

    if (finalDoneData) {
      // If server returned an error or offline notice during streaming while user wanted live LLM,
      // fallback to client failover chain instead of rendering the error box
      const isOfflineError = finalDoneData.provider === 'system-error-admin' ||
        finalDoneData.provider === 'service-unavailable-user' ||
        (finalDoneData.provider === 'local-rule' && activeModel.provider !== 'local');

      if (isOfflineError) {
        console.warn('[assistant-stream] Stream ended with server error/offline notice, falling back to direct client API...');
        const failoverRes = await sendAssistantMessage({ message: effectiveMessage, history: effectiveHistory, context: userContext, signal });
        if (onChunk && failoverRes?.reply) onChunk(failoverRes.reply);
        if (onComplete) onComplete({ text: failoverRes?.reply || '', reply: failoverRes?.reply || '', structured: failoverRes });
        return failoverRes;
      }

      let serverExercises = (finalDoneData.exercises || []).map(e => {
        const resolved = resolveExerciseFromCatalogue(e.id || e.name);
        return resolved ? {
          id: resolved.id,
          name: exerciseNameFor(resolved) || resolved.n,
          note: e.note || null,
          ex: resolved
        } : null;
      }).filter(Boolean);

      const structuredResult = {
        reply: finalDoneData.reply || accumulatedText,
        text: finalDoneData.reply || accumulatedText,
        metrics: finalDoneData.metrics || [],
        suggestions: finalDoneData.suggestions || [],
        exercises: serverExercises,
        action: finalDoneData.action || null,
        provider: finalDoneData.provider || activeModel.id,
        isLiveLlm: !!finalDoneData.isLiveLlm,
        guardrailAlerts: finalDoneData.guardrailAlerts || null
      };

      if (onComplete) {
        onComplete({
          text: structuredResult.text,
          reply: structuredResult.reply,
          structured: structuredResult
        });
      }

      return structuredResult;
    }
  } catch (err) {
    if (signal?.aborted || err.betaRestricted) throw err;
    console.info('[assistant-stream] Streaming unavailable, falling back to standard chat:', err.message);
  }

  // Fallback to standard request
  const fallbackResult = await sendAssistantMessage({ message: effectiveMessage, history: effectiveHistory, context: userContext, signal });
  if (onChunk && fallbackResult?.reply) {
    onChunk(fallbackResult.reply);
  }
  if (onComplete) {
    onComplete({
      text: fallbackResult?.reply || '',
      reply: fallbackResult?.reply || '',
      structured: fallbackResult
    });
  }
  return fallbackResult;
}

export async function fetchAssistantStatus() {
  try {
    const res = await fetch('/api/assistant/status');
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch {}
  return {
    ok: true,
    provider: 'local',
    hasApiKey: false
  };
}

export async function fetchRagSummary() {
  try {
    const res = await fetch('/api/assistant/rag-summary');
    if (res.ok) {
      return await res.json();
    }
  } catch {}
  return { ok: false };
}

export function loadSavedChatSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveChatSessions(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(-20)));
  } catch {}
}

export function clearSavedChatSessions() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    fetch('/api/assistant/history', { method: 'DELETE' }).catch(() => {});
  } catch {}
}
