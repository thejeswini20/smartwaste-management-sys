import { getRuleBasedChatReply } from "../utils/chatRules.js";

/**
 * Optional AI call (Step 5).
 * No extra package needed: uses native fetch in modern Node runtime.
 * If key/model missing or request fails, caller falls back to rules.
 */
async function tryAIReply(message) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are a concise assistant for a Smart Waste Collection dashboard. Keep answers short and practical.",
          },
          { role: "user", content: message },
        ],
      }),
    });

    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (typeof text === "string" && text.trim()) {
      return text.trim();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * POST /api/chat
 * Request: { message: string }
 * Response: { reply: string, source: "ai" | "rule-based" }
 */
export async function chat(req, res) {
  try {
    const message = String(req.body?.message || "").trim();
    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }

    // Step 5: try AI if API key exists, otherwise fall back.
    const aiReply = await tryAIReply(message);
    if (aiReply) {
      return res.json({ reply: aiReply, source: "ai" });
    }

    // Stable fallback (Step 3 baseline behavior).
    const reply = getRuleBasedChatReply(message);
    return res.json({ reply, source: "rule-based" });
  } catch {
    return res.status(500).json({ error: "Something went wrong" });
  }
}

