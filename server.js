const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

// 🔑 DIRECT KEY (without .env)
const OPENROUTER_API_KEY = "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"; // 👈 yaha apni key daalo

const DEFAULT_MODEL = "nvidia/nemotron-3-super-120b-a12b:free";

app.post("/api/chat", async (req, res) => {
  try {
    const { message, model } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // 🔒 extra safety
    if (!OPENROUTER_API_KEY) {
      return res.status(500).json({ error: "API key missing" });
    }

    const selectedModel = model || DEFAULT_MODEL;

    console.log("🚀 Using model:", selectedModel);

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: selectedModel,
        messages: [
          {
            role: "system",
            content: `
You are TradeGPT, a smart AI assistant.

- Casual message → normal reply
- Trading question → professional format

Trading format:
Asset:
Bias:
Entry:
Stop Loss:
Take Profit:
Risk/Reward:
Analysis:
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
        timeout: 10000 // thoda safe timeout
      }
    );

    // 🔥 safe access (error avoid)
    const reply =
      response?.data?.choices?.[0]?.message?.content || "No response";

    return res.json({
      success: true,
      modelUsed: selectedModel,
      reply
    });

  } catch (error) {
    console.error("❌ FULL ERROR:", error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      error: error.response?.data || error.message
    });
  }
});

// root
app.get("/", (req, res) => {
  res.send("🚀 TradeGPT Backend Running");
});

// Render compatible
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🔥 Server running on port ${PORT}`);
});
