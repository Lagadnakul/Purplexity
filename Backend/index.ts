import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { tavily } from "@tavily/core";
import { streamText } from "ai";
import express from "express";

import { PROMPT_TEMPLATE, SYSTEM_PROMPT } from "./prompt";
import { db } from "./src/prisma/db";

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;

if (!NVIDIA_API_KEY) {
  throw new Error("NVIDIA_API_KEY is missing in .env");
}

if (!TAVILY_API_KEY) {
  throw new Error("TAVILY_API_KEY is missing in .env");
}

const nvidia = createOpenAICompatible({
  name: "nvidia",
  baseURL: "https://integrate.api.nvidia.com/v1",
  apiKey: NVIDIA_API_KEY,
});

const tavilyClient = tavily({
  apiKey: TAVILY_API_KEY,
});

const app = express();
app.use(express.json());

const user = await db.orm.public.User.upsert({
  create: {
    email: "nakul@gmail.com",
    provider: "Github",
    name: "nakul",
  },
  update: {},
  conflictOn: { email: "nakul@gmail.com" },
});
console.log("Test user:", user);

//signup
app.post("/signup", async (req,res) => {

});

//Sign In
app.post("/signin",async (req,res) => {

});

//Past Conversations get
app.get("/conversations", async (req,res) => {

})

//past conversations get
app.post("/conversations", async(req,res) => {
  
})

app.post("/purplexity_ask", async (req, res) => {
  const rawQuery: unknown = req.body?.query;

  if (typeof rawQuery !== "string" || !rawQuery.trim()) {
    return res.status(400).json({
      error: "A valid query is required",
    });
  }

  const query = rawQuery.trim();

  const sendEvent = (data: object) => {
    if (!res.destroyed && !res.writableEnded) {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    }
  };

  try {
    // Find sources with Tavily.
    const searchResponse = await tavilyClient.search(query, {
      searchDepth: "advanced",
    });
    const sources = searchResponse.results;

    // Give Nemotron both the question and the search results.
    const prompt = PROMPT_TEMPLATE.replace(
      /\{\{WEB_SEARCH-RESULTS\}\}|\{\{USER_QUERY\}\}/g,
      (placeholder) =>
        placeholder === "{{USER_QUERY}}"
          ? query
          : JSON.stringify(sources, null, 2),
    );

    const result = streamText({
      model: nvidia.chatModel("nvidia/nemotron-3.5-lightning-30b-a3b"),
      system: SYSTEM_PROMPT,
      prompt,
    });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    // Forward answer text and handle provider errors from the stream.
    for await (const part of result.fullStream) {
      if (part.type === "error") {
        throw part.error;
      }

      if (part.type === "text-delta") {
        sendEvent({ type: "text", content: part.text });
      }
    }

    sendEvent({ type: "sources", content: sources });
    sendEvent({ type: "done" });
    res.end();
  } catch (error) {
    const message = "Unable to process your question";

    console.error(
      "Purplexity request failed:",
      error instanceof Error ? error.message : String(error),
    );

    if (res.destroyed || res.writableEnded) {
      return;
    }

    if (!res.headersSent) {
      res.status(500).json({ error: message });
      return;
    }

    sendEvent({ type: "error", message });
    res.end();
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});