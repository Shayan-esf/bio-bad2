export async function readRouterSseStream(body, onChunk, onStage = null) {
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let done = null;

  while (true) {
    const { done: finished, value } = await reader.read();
    if (finished) break;
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split('\n\n');
    buffer = frames.pop() || '';
    for (const frame of frames) {
      const line = frame.trim();
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        const packet = JSON.parse(payload);
        if (packet.type === 'stage') onStage?.(packet);
        else if (packet.type === 'chunk' && packet.text) onChunk?.(packet.text);
        else if (packet.type === 'done') done = packet;
      } catch {
        /* ignore malformed frame */
      }
    }
  }
  return done;
}

export async function executeRouterProbe({
  config,
  buildChatCompletionsUrl,
  fetchWithTimeout,
  routerModelId,
  routerHealth,
  recordSuccess,
  recordFailure,
  timeoutMs = 6000,
}) {
  const url = buildChatCompletionsUrl(config.baseUrl);
  const started = Date.now();
  try {
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(config.apiKey ? { authorization: `Bearer ${config.apiKey}` } : {}),
      },
      body: JSON.stringify({
        model: routerModelId,
        messages: [{ role: 'user', content: 'ping' }],
        temperature: 0,
        max_tokens: 5,
      }),
    }, timeoutMs);

    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      recordFailure(routerHealth, 'probe', err.message);
      return {
        ok: false,
        baseUrl: config.baseUrl,
        modelId: routerModelId,
        latencyMs: Date.now() - started,
        error: err.message,
      };
    }
    await res.json();
    recordSuccess(routerHealth, 'probe', Date.now() - started);
    return { ok: true, baseUrl: config.baseUrl, modelId: routerModelId, latencyMs: Date.now() - started };
  } catch (err) {
    recordFailure(routerHealth, 'probe', err.message);
    return {
      ok: false,
      baseUrl: config.baseUrl,
      modelId: routerModelId,
      latencyMs: Date.now() - started,
      error: err.message,
    };
  }
}
