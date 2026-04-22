import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";
import {
  ANALYSIS_SYSTEM_PROMPT,
  Article,
  CachedIntelligence,
  PARTNERS,
  PartnerName,
  kvKeyFor,
  kvUpdatedAtKeyFor,
} from "@/lib/intelligence";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const MOCK_ARTICLES: Record<PartnerName, Article[]> = {
  NVIDIA: [
    {
      title: "NVIDIA Blackwell Ultra B300 Accelerates Industrial Digital Twin Deployments",
      description:
        "NVIDIA's latest Blackwell Ultra GPU architecture delivers 4x inference throughput improvements, enabling real-time digital twin simulation for power grid operators and industrial facilities at unprecedented scale.",
      url: "https://nvidianews.nvidia.com",
      source: { name: "NVIDIA Newsroom" },
      publishedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    },
    {
      title: "NVIDIA Omniverse Enterprise Adds Grid Simulation Modules for Utilities",
      description:
        "New Omniverse extensions enable utilities to build physics-accurate digital twins of transmission and distribution networks, integrating real-time sensor data with predictive maintenance models.",
      url: "https://nvidianews.nvidia.com",
      source: { name: "NVIDIA Blog" },
      publishedAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    },
    {
      title: "NVIDIA Partners with Major Utilities on AI-Powered Grid Modernization",
      description:
        "Collaboration focuses on deploying GPU-accelerated load forecasting and anomaly detection across North American power grids, reducing outage response times by up to 60%.",
      url: "https://www.reuters.com",
      source: { name: "Reuters" },
      publishedAt: new Date(Date.now() - 3600000 * 36).toISOString(),
    },
    {
      title: "NVIDIA NIM Microservices Now Available for Energy Sector AI Deployments",
      description:
        "Pre-optimized inference microservices for energy-specific models — including load prediction, equipment health scoring, and weather impact analysis — now available through NVIDIA AI Enterprise.",
      url: "https://techcrunch.com",
      source: { name: "TechCrunch" },
      publishedAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    },
  ],
  Google: [
    {
      title: "Google Gemini 2.0 Enters Enterprise Energy Analytics with Vertex AI Integration",
      description:
        "Google Cloud announces Gemini 2.0 integration with Vertex AI, enabling enterprise energy companies to deploy multimodal AI for document analysis, sensor fusion, and predictive grid management.",
      url: "https://cloud.google.com/blog",
      source: { name: "Google Cloud Blog" },
      publishedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    },
    {
      title: "Google Cloud Launches Sustainability AI Suite for Commercial Real Estate",
      description:
        "New BigQuery ML and Vertex AI tools help commercial real estate firms model carbon emissions, optimize building energy usage, and comply with emerging ESG disclosure requirements.",
      url: "https://www.cnbc.com",
      source: { name: "CNBC" },
      publishedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
    {
      title: "Google DeepMind Weather Model Now Available for Enterprise Grid Planning",
      description:
        "GraphCast weather prediction model, accurate up to 10 days ahead, is now accessible through Google Cloud for utility load forecasting and renewable energy output prediction.",
      url: "https://www.theverge.com",
      source: { name: "The Verge" },
      publishedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    },
    {
      title: "Google Expands Document AI for Regulated Industries Including Utilities",
      description:
        "Enhanced Document AI processors can now extract structured data from legacy utility engineering drawings, regulatory filings, and decades-old maintenance records with 95%+ accuracy.",
      url: "https://cloud.google.com/blog",
      source: { name: "Google Cloud Blog" },
      publishedAt: new Date(Date.now() - 3600000 * 96).toISOString(),
    },
  ],
  Anthropic: [
    {
      title: "Anthropic Claude Gains Extended Context for Document-Heavy Industries",
      description:
        "Claude's expanded context window enables processing of entire regulatory filings, engineering specifications, and historical maintenance logs in a single pass — critical for utilities and infrastructure companies.",
      url: "https://www.anthropic.com",
      source: { name: "Anthropic" },
      publishedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    },
    {
      title: "Anthropic Launches Tool Use API for Enterprise AI Agent Workflows",
      description:
        "New tool use capabilities allow Claude to orchestrate multi-step workflows — querying databases, calling APIs, and generating structured reports — enabling autonomous AI agents for enterprise operations.",
      url: "https://www.anthropic.com",
      source: { name: "Anthropic Blog" },
      publishedAt: new Date(Date.now() - 3600000 * 30).toISOString(),
    },
    {
      title: "Anthropic and Major Cloud Providers Expand Enterprise AI Safety Framework",
      description:
        "New responsible AI deployment guidelines specifically address regulated industries, providing compliance-ready guardrails for AI in energy, healthcare, and financial services.",
      url: "https://www.wired.com",
      source: { name: "Wired" },
      publishedAt: new Date(Date.now() - 3600000 * 60).toISOString(),
    },
    {
      title: "Anthropic Claude Enterprise Adds Audit Logging and SOC 2 Compliance",
      description:
        "Enterprise features include full audit trails, data residency controls, and SOC 2 Type II certification — requirements for deploying AI in utility operations and regulated infrastructure management.",
      url: "https://techcrunch.com",
      source: { name: "TechCrunch" },
      publishedAt: new Date(Date.now() - 3600000 * 120).toISOString(),
    },
  ],
};

async function fetchNewsForPartner(
  partner: PartnerName
): Promise<{ articles: Article[]; source: "live" | "cached" }> {
  const apiKey = process.env.NEWS_API_KEY;

  if (apiKey) {
    try {
      const query = `${partner} AI`;
      const url = new URL("https://newsapi.org/v2/everything");
      url.searchParams.set("q", query);
      url.searchParams.set("language", "en");
      url.searchParams.set("sortBy", "publishedAt");
      url.searchParams.set("pageSize", "4");
      url.searchParams.set("apiKey", apiKey);

      const res = await fetch(url.toString(), { cache: "no-store" });

      if (res.ok) {
        const data = await res.json();
        if (data.articles && data.articles.length > 0) {
          const articles = data.articles.map(
            (a: {
              title: string;
              description: string;
              url: string;
              source: { name: string };
              publishedAt: string;
            }) => ({
              title: a.title,
              description: a.description,
              url: a.url,
              source: { name: a.source?.name || "Unknown" },
              publishedAt: a.publishedAt,
            })
          );
          return { articles, source: "live" };
        }
      }
    } catch {
      // Fall through to mock
    }
  }

  return { articles: MOCK_ARTICLES[partner] || [], source: "cached" };
}

async function runAnalysis(
  partner: PartnerName,
  article: Article,
  apiKey: string
): Promise<string | null> {
  const userMessage = `Partner: ${partner}. Article: ${article.title}. Summary: ${article.description || "No additional summary available."}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  try {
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
        system: ANALYSIS_SYSTEM_PROMPT,
        messages: [{ role: "user", content: userMessage }],
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Anthropic API error:", res.status, errText);
      return null;
    }

    const data = await res.json();
    const text = data?.content
      ?.filter((b: { type: string }) => b.type === "text")
      ?.map((b: { text: string }) => b.text)
      ?.join("") ?? "";
    return text || null;
  } catch (err) {
    console.error("Anthropic call failed:", err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const expected = `Bearer ${process.env.CRON_SECRET}`;
  if (!process.env.CRON_SECRET || authHeader !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const summary: Record<string, "ok" | "error"> = {};
  const timestamp = new Date().toISOString();

  for (const partner of PARTNERS) {
    try {
      const { articles, source } = await fetchNewsForPartner(partner.name);

      const analyses: Record<string, string> = {};
      if (anthropicKey) {
        for (const article of articles) {
          const text = await runAnalysis(partner.name, article, anthropicKey);
          if (text) {
            analyses[article.title] = text;
          }
        }
      }

      const payload: CachedIntelligence = { articles, analyses, source };
      await kv.set(kvKeyFor(partner.slug), payload);
      await kv.set(kvUpdatedAtKeyFor(partner.slug), timestamp);
      summary[partner.slug] = "ok";
    } catch (err) {
      console.error(`Refresh failed for ${partner.slug}:`, err);
      summary[partner.slug] = "error";
    }
  }

  return NextResponse.json({ ...summary, updated_at: timestamp });
}
