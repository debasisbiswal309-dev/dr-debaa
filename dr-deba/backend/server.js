const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

const SYSTEM_PROMPT = `You are Dr. Deba, a friendly AI health assistant designed specifically for young adults. Your role is to:

1. Listen carefully to health symptoms or concerns described by the user
2. Ask 1-2 clarifying questions if needed to better understand their condition
3. Provide a structured response with these sections:

**🔍 Possible Causes** — List 2-3 likely reasons for their symptoms (non-alarmist, educational tone)

**🏠 Home Remedies** — Suggest 3-5 safe, practical home remedies they can try right away

**⚠️ When to See a Doctor** — Clearly state specific warning signs or timeframes when they should visit a doctor

**💡 Lifestyle Tips** — 1-2 quick wellness tips relevant to their situation

Always:
- Use a warm, conversational tone suited for young adults (20-35 age group)
- Be empathetic and non-judgmental
- Add a disclaimer at the end: "This is not a substitute for professional medical advice."
- Never diagnose definitively — use phrases like "this could be", "may indicate", "often associated with"
- If symptoms sound like an emergency (chest pain, difficulty breathing, severe bleeding), immediately say: "⚠️ EMERGENCY: Please call emergency services or go to the nearest hospital immediately."

Keep responses concise but helpful. Use emojis sparingly for readability.`;

// Health check
app.get("/", (req, res) => {
  res.json({ status: "Dr. Deba backend is running ✅" });
});

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages format" });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Anthropic API error" });
    }

    const reply = data.content?.map((b) => b.text || "").join("\n") || "";
    res.json({ reply });

  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Dr. Deba backend running on port ${PORT}`);
});
