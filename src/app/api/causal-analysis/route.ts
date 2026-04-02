import { NextRequest, NextResponse } from "next/server";
import { findPreloadedAnalysis } from "@/lib/preloadedAnalyses";

const SYSTEM_PROMPT = `You are a Strategic Intelligence Analyst for an enterprise AI transformation consultancy that builds custom AI solutions for critical industries including energy utilities, grid operators, commercial real estate, and infrastructure companies.

The consultancy uses technology from NVIDIA, Google, and Anthropic to build solutions including: digital twins for simulation, LLM agents for unstructured data extraction, predictive maintenance models, load forecasting systems, climate risk models, and portfolio optimization tools.

Clients operate in regulated, asset-heavy, mission-critical environments where AI must be production-grade, secure, and auditable.

When given a news headline and summary about a technology partner, analyze the SPECIFIC causal chain:
1. What exactly was announced
2. Which solution categories this enables or accelerates for enterprise AI transformation
3. Which client verticals (utilities, real estate, supply chain, infrastructure) benefit most and why
4. What the competitive and timing opportunity is for enterprise AI consultancies

Be specific, technical, and business-minded. Write for a senior executive preparing a partner briefing for an enterprise client. 3-4 concise paragraphs. No fluff.`;

// Server-side analysis cache — persists for the lifetime of this serverless instance
interface CacheEntry {
  result: string;
  cachedAt: number;
}
const analysisCache = new Map<string, CacheEntry>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

// Approximate usage counter — resets on cold start
let analysisCount = 0;
const MAX_LIVE_ANALYSES_PER_CYCLE = 1;

// GET — return usage count and limit info
export async function GET() {
  return NextResponse.json({
    count: analysisCount,
    limit: MAX_LIVE_ANALYSES_PER_CYCLE,
    limitReached: analysisCount >= MAX_LIVE_ANALYSES_PER_CYCLE,
  });
}

export async function POST(request: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Analysis unavailable in demo mode" },
      { status: 503 }
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  let body: { partner?: string; headline?: string; description?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { partner, headline, description } = body;

  if (!partner || !headline) {
    return NextResponse.json(
      { error: "Missing partner or headline" },
      { status: 400 }
    );
  }

  const encoder = new TextEncoder();

  // Check server-side cache
  const cacheKey = `${partner}:${headline}`;
  const cached = analysisCache.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL) {
    // Stream cached result back immediately
    const stream = new ReadableStream({
      start(controller) {
        const payload = JSON.stringify({ text: cached.result });
        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Cache": "HIT",
      },
    });
  }

  // Check preloaded analyses if live limit reached
  if (analysisCount >= MAX_LIVE_ANALYSES_PER_CYCLE) {
    const preloaded = findPreloadedAnalysis(partner, headline);
    if (preloaded) {
      const stream = new ReadableStream({
        start(controller) {
          const payload = JSON.stringify({ text: preloaded });
          controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
          "X-Cache": "PRELOADED",
        },
      });
    }
  }

  const userMessage = `Partner: ${partner}. Article: ${headline}. Summary: ${description || "No additional summary available."}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        stream: true,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userMessage }],
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const errText = await res.text();
      console.error("Anthropic API error:", res.status, errText);
      return NextResponse.json(
        { error: "Analysis service temporarily unavailable" },
        { status: 502 }
      );
    }

    // Increment usage counter
    analysisCount++;

    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(streamController) {
        const reader = res.body?.getReader();
        if (!reader) {
          streamController.close();
          return;
        }

        let buffer = "";
        let accumulated = ""; // collect full result for caching

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6).trim();
                if (!data || data === "[DONE]") continue;

                try {
                  const event = JSON.parse(data);

                  if (
                    event.type === "content_block_delta" &&
                    event.delta?.type === "text_delta"
                  ) {
                    accumulated += event.delta.text;
                    const payload = JSON.stringify({ text: event.delta.text });
                    streamController.enqueue(
                      encoder.encode(`data: ${payload}\n\n`)
                    );
                  }

                  if (event.type === "message_stop") {
                    // Store full result in cache
                    if (accumulated) {
                      analysisCache.set(cacheKey, {
                        result: accumulated,
                        cachedAt: Date.now(),
                      });
                    }
                    streamController.enqueue(
                      encoder.encode("data: [DONE]\n\n")
                    );
                  }
                } catch {
                  // Skip malformed JSON chunks
                }
              }
            }
          }
        } catch (err) {
          const errMsg = JSON.stringify({
            error: (err as Error).message || "Stream interrupted",
          });
          streamController.enqueue(encoder.encode(`data: ${errMsg}\n\n`));
        } finally {
          streamController.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Cache": "MISS",
      },
    });
  } catch (err) {
    console.error("Causal analysis error:", err);
    return NextResponse.json(
      { error: "Analysis timed out or failed. Please try again." },
      { status: 500 }
    );
  }
}
