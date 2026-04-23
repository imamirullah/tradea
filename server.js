const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

// 🔐 API KEY (hardcoded - change yours)
const OPENROUTER_API_KEY = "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";

// 🧠 Models list
const MODELS = [
  "google/gemma-4-26b-a4b-it:free",
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "openchat/openchat-7b:free"
];

// ⚡ Chat API
app.post("/api/chat", async (req, res) => {
  const { message, model } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  // 👉 user selected model OR fallback list
  const modelsToTry = model ? [model, ...MODELS] : MODELS;

  for (let m of modelsToTry) {
    try {
      console.log("🔄 Trying model:", m);

      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: m,
          messages: [
            {
              role: "system",
           content: `
You are TradeGPT, a smart AI assistant.

Behavior Rules:

1. If user sends casual message (hi, hello, hey, how are you, etc):
   → Reply normally like a friendly AI assistant.

2. If user asks about trading, forex, crypto, stocks, gold, or market:
   → Switch to professional trading mode and respond like an institutional trader.

3. Trading Response Format MUST be:

Asset:
Bias (Buy/Sell):
Entry:
Stop Loss:
Take Profit:
Risk/Reward:
Analysis:

4. Do NOT force trading response on casual messages.

5. Be natural, intelligent, and context-aware.
`
            },
            {
              role: "user",
              content: message
            }
          ]
        },
        {
          headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json"
          },
          timeout: 20000 // 20 sec timeout
        }
      );

      const reply = response.data.choices[0].message.content;

      return res.json({
        success: true,
        modelUsed: m,
        reply
      });

    } catch (err) {
      console.log(`❌ Failed model: ${m}`);
      continue; // try next model
    }
  }

  // ❌ All models failed
  res.status(500).json({
    success: false,
    error: "All models failed"
  });
});

// 🏠 Root route
app.get("/", (req, res) => {
  res.send("🚀 TradeGPT Backend Running");
});

// 🚀 Start server
app.listen(5000, () => {
  console.log("🔥 Server running on http://localhost:5000");
});