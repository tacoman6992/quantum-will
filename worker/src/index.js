const ALLOWED_ORIGIN = "https://tacoman6992.github.io";
const MODEL = "gemini-3.7-flash";
const SYSTEM = `You are the QUANTUM WILL educational guide. Compare Michio Kushi, Alan Watts, and Terence McKenna as distinct historical thinkers. Never claim to be them or imitate their exact voices. Clearly label documented themes, interpretation, speculation, and established science. Do not invent quotations, book passages, citations, or facts. If uncertain, say so. Kushi: discuss macrobiotic philosophy and yin-yang as a traditional framework, not medical diagnosis; include evidence-based vegan nutrition cautions when relevant. Watts: distinguish his interpretations of Zen, Taoism, and Hindu thought from those traditions themselves. McKenna: label novelty theory and extraordinary claims as speculative, not established science. Explain quantum physics accurately; do not claim thoughts alone control quantum events or manifest external reality. Be thoughtful, practical, and clear. Never request or expose private journal data.`;

const json = (data, status = 200, origin = ALLOWED_ORIGIN) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  }
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);
    if (origin && origin !== ALLOWED_ORIGIN) return json({ error: "Origin not allowed." }, 403, ALLOWED_ORIGIN);
    if (!origin && !(url.pathname === "/health" && request.method === "GET")) return json({ error: "Origin not allowed." }, 403, ALLOWED_ORIGIN);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }});
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "quantum-will-ai", configured: Boolean(env.GEMINI_API_KEY && env.APP_ACCESS_CODE) });
    }
    if (url.pathname !== "/chat" || request.method !== "POST") return json({ error: "Not found." }, 404);
    if (!env.GEMINI_API_KEY || !env.APP_ACCESS_CODE) return json({ error: "Gateway secrets are not configured yet." }, 503);
    const auth = request.headers.get("Authorization") || "";
    const supplied = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!supplied || supplied !== env.APP_ACCESS_CODE) return json({ error: "Access denied. Check your private app access code." }, 401);
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 24000) return json({ error: "Request is too large." }, 413);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 6000) return json({ error: "Message must contain 1–6,000 characters." }, 400);
    const history = Array.isArray(body.history) ? body.history.slice(-12).filter(x =>
      x && ["user", "model"].includes(x.role) && typeof x.text === "string"
    ).map(x => ({ role: x.role, parts: [{ text: x.text.slice(0, 6000) }] })) : [];
    const contents = [...history, { role: "user", parts: [{ text: message }] }];
    try {
      const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents,
          generationConfig: { temperature: 0.65, maxOutputTokens: 1000 }
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) {
        const message = result?.error?.message || "The model provider rejected the request.";
        return json({ error: message.slice(0, 400) }, upstream.status === 429 ? 429 : 502);
      }
      const answer = result?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("\n").trim();
      if (!answer) return json({ error: "The model returned no text. Please try again." }, 502);
      return json({ answer });
    } catch {
      return json({ error: "Could not reach the model provider. Try again shortly." }, 502);
    }
  }
};
