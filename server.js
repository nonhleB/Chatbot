
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Groq configuration
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-120b";

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// System prompt
const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT ||
  `You are a helpful, friendly AI assistant.
  You are knowledgeable, concise, and warm in your responses.
  Answer questions clearly and helpfully.
  If you don't know something, say so honestly.`;

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  // Validate incoming messages
  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    !messages.every(
      (message) =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string"
    )
  ) {
    return res.status(400).json({
      error: "A valid messages array is required."
    });
  }

  // Check API key
  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({
      error: "GROQ_API_KEY not configured."
    });
  }

  // Set up Server-Sent Events
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    // Include the system prompt in the conversation
    const conversationMessages = [
      {
        role: "system",
        content: SYSTEM_PROMPT
      },
      ...messages
    ];

    // Send request to Groq
    const groqResponse = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: conversationMessages,
        max_completion_tokens: 1024,
        temperature: 0.7,
        stream: true
      })
    });

    // Handle Groq API errors
    if (!groqResponse.ok) {
      const errorDetails = await groqResponse.text();

      console.error(
        `Groq API Error ${groqResponse.status}:`,
        errorDetails
      );

      res.write(
        `data: ${JSON.stringify({
          error: `Groq API Error ${groqResponse.status}: ${errorDetails}`
        })}\n\n`
      );

      return res.end();
    }

    if (!groqResponse.body) {
      throw new Error("Groq returned an empty response stream.");
    }

    // Read Groq's streaming response
    const decoder = new TextDecoder();
    let buffer = "";

    const processEvent = (event) => {
      const lines = event.split("\n");

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;

        const payload = line.slice(5).trim();

        if (!payload || payload === "[DONE]") continue;

        try {
          const chunk = JSON.parse(payload);
          const text = chunk.choices?.[0]?.delta?.content;

          if (typeof text === "string" && text.length > 0) {
            res.write(
              `data: ${JSON.stringify({ text })}\n\n`
            );
          }
        } catch (error) {
          console.error("Stream parsing error:", error.message);
        }
      }
    };

    for await (const chunk of groqResponse.body) {
      buffer += decoder.decode(chunk, { stream: true });
      buffer = buffer.replace(/\r\n/g, "\n");

      const events = buffer.split("\n\n");
      buffer = events.pop() || "";

      for (const event of events) {
        processEvent(event);
      }
    }

    // Process any remaining buffered data
    buffer += decoder.decode();

    if (buffer.trim()) {
      processEvent(buffer);
    }

    // Tell the frontend the response is complete
    if (!res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({ done: true })}\n\n`
      );
      res.end();
    }

  } catch (error) {
    console.error("Chatbot error:", error.message);

    if (!res.writableEnded && !res.destroyed) {
      res.write(
        `data: ${JSON.stringify({
          error: error.message || "An error occurred."
        })}\n\n`
      );
      res.end();
    }
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    provider: "Groq",
    model: GROQ_MODEL,
    timestamp: new Date().toISOString(),
    apiConfigured: !!process.env.GROQ_API_KEY
  });
});

// Serve frontend
app.get("*", (req, res) => {
  res.sendFile(
    path.join(__dirname, "public", "index.html")
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`🤖 Chatbot running on port ${PORT}`);
  console.log(`   Provider: Groq`);
  console.log(`   Model: ${GROQ_MODEL}`);
  console.log(
    `   API Key: ${process.env.GROQ_API_KEY ? "✅ Configured" : "❌ Not set"}`
  );
});
