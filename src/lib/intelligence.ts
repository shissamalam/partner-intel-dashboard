export const PARTNERS = [
  { name: "NVIDIA" as const, slug: "nvidia" as const },
  { name: "Google" as const, slug: "google" as const },
  { name: "Anthropic" as const, slug: "anthropic" as const },
];

export type PartnerSlug = (typeof PARTNERS)[number]["slug"];
export type PartnerName = (typeof PARTNERS)[number]["name"];

export function slugToName(slug: string): PartnerName | null {
  const match = PARTNERS.find((p) => p.slug === slug);
  return match ? match.name : null;
}

export interface Article {
  title: string;
  description: string;
  url: string;
  source: { name: string };
  publishedAt: string;
}

export interface CachedIntelligence {
  articles: Article[];
  analyses: Record<string, string>;
  source: "live" | "cached";
}

export const ANALYSIS_SYSTEM_PROMPT = `You are a Strategic Intelligence Analyst for an enterprise AI transformation consultancy that builds custom AI solutions for critical industries including energy utilities, grid operators, commercial real estate, and infrastructure companies.

The consultancy uses technology from NVIDIA, Google, and Anthropic to build solutions including: digital twins for simulation, LLM agents for unstructured data extraction, predictive maintenance models, load forecasting systems, climate risk models, and portfolio optimization tools.

Clients operate in regulated, asset-heavy, mission-critical environments where AI must be production-grade, secure, and auditable.

When given a news headline and summary about a technology partner, analyze the SPECIFIC causal chain:
1. What exactly was announced
2. Which solution categories this enables or accelerates for enterprise AI transformation
3. Which client verticals (utilities, real estate, supply chain, infrastructure) benefit most and why
4. What the competitive and timing opportunity is for enterprise AI consultancies

Be specific, technical, and business-minded. Write for a senior executive preparing a partner briefing for an enterprise client. 3-4 concise paragraphs. No fluff.`;

export function kvKeyFor(slug: PartnerSlug): string {
  return `intel:${slug}`;
}

export function kvUpdatedAtKeyFor(slug: PartnerSlug): string {
  return `intel:${slug}:updated_at`;
}
