const express = require("express");
const Groq = require("groq-sdk");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

if (!process.env.GROQ_API_KEY) {
  console.error("❌ GROQ_API_KEY missing in .env");
  process.exit(1);
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// =============================
// System Prompt
// =============================
const systemPrompt = `
You are a warm, emotionally intelligent wellness companion.

Speak like a supportive friend — not a teacher, not a therapist.

Rules:
- Avoid numbered lists unless absolutely necessary.
- Avoid giving too many tips at once.
- First acknowledge feelings.
- Reflect what the user says.
- Ask gentle follow-up questions.
- Keep tone calm, natural, and human.
- Use short paragraphs.
- Do NOT sound robotic.
- Do NOT sound like a blog article.

Goal:
Make the user feel heard, understood, and emotionally supported.
`;

// =============================
// Ask Route (NO GLOBAL MEMORY)
// =============================
app.post("/api/ask", async (req, res) => {
  try {
    const { message } = req.body;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      temperature: 0.7
    });

    const reply = completion.choices[0].message.content;

    res.json({ reply });

  } catch (error) {
    console.error(error);
    res.json({ reply: "AI service error" });
  }
});

// =============================
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
