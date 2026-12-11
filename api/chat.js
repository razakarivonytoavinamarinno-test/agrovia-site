// AGROVIA AI - Vercel serverless endpoint
// Keep OPENAI_API_KEY in Vercel Environment Variables. Never put it in frontend code.
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const hits = new Map();

function cors(req, res) {
  const origin = req.headers.origin || "";
  const allowed = origin === "https://razakarivonytoavinamarinno-test.github.io"
    || origin.endsWith(".vercel.app");
  if (allowed) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = async function handler(req, res) {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Méthode non autorisée." });

  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: "Le serveur IA n'est pas encore configuré : clé API manquante." });

  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const now = Date.now();
  const record = hits.get(ip) || { start: now, count: 0 };
  if (now - record.start > WINDOW_MS) { record.start = now; record.count = 0; }
  record.count += 1;
  hits.set(ip, record);
  if (record.count > MAX_REQUESTS_PER_WINDOW) {
    res.setHeader("Retry-After", "60");
    return res.status(429).json({ error: "Trop de demandes. Réessaie dans une minute." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    if (!Array.isArray(body.messages)) return res.status(400).json({ error: "Format de conversation invalide." });
    const messages = body.messages.slice(-12).map(m => {
      if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string") {
        throw new Error("Message invalide.");
      }
      return { role: m.role, content: m.content.slice(0, 4000) };
    });
    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return res.status(400).json({ error: "Envoie d'abord un message." });
    }

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: "Tu es AGROVIA, un assistant utile, clair et prudent. Réponds dans la langue de l'utilisateur. Sois honnête en cas d'incertitude. Pour les questions de santé, donne uniquement des informations générales et recommande un professionnel pour les décisions médicales. Ne promets jamais de résultat." },
          ...messages
        ],
        max_tokens: 700,
        temperature: 0.7
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = upstream.status === 429 ? "Le service IA est momentanément limité. Réessaie plus tard."
        : upstream.status === 401 ? "La clé API du serveur est invalide."
        : "Le service IA n'a pas pu répondre.";
      return res.status(upstream.status === 429 ? 429 : 502).json({ error: message });
    }
    const reply = data.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return res.status(502).json({ error: "Réponse IA vide." });
    return res.status(200).json({ reply: reply.trim() });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Requête invalide." });
  }
};
