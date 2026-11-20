import express from "express";
import { tavily } from "@tavily/core";
import { openai } from "@ai-sdk/openai";
import { streamText, Output } from "ai";
import { z } from "zod";

import { PROMPT_TEMPLATE, SYSTEM_PROMPT } from "./prompt";

const client = tavily({
  apiKey: process.env.TAVILY_API_KEY,
});

const app = express();

app.use(express.json());

app.post("/purplexity_ask", async (req, res) => {
  try {
    const query =
      typeof req.body?.query === "string"
        ? req.body.query.trim()
        : "";

    if (!query) {
      return res.status(400).json({
        error: "A non-empty query is required",
      });
    }

    const webSearchResponse = await client.search(query, {
      searchDepth: "advanced",
      maxResults: 5,
    });

    const webSearchResult = webSearchResponse.results;

    const prompt =
      SYSTEM_PROMPT +
      "\n" +
      PROMPT_TEMPLATE
        .replace(
          "{{WEB_SEARCH-RESULTS}}",
          JSON.stringify(webSearchResult),
        )
        .replace("{{USER_QUERY}}", query);

    const result = streamText({
      model: openai("gpt-4o-mini"),
      prompt,
      output: Output.object({
        schema: z.object({
          answer: z.string(),
          followUps: z.array(z.string()),
        }),
      }),
    });

    result.pipeTextStreamToResponse(res);
  } catch (error) {
    console.error("Purplexity request failed:", error);

    if (!res.headersSent) {
      res.status(500).json({
        error: "Unable to answer the request",
      });
    } else {
      res.end();
    }
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});