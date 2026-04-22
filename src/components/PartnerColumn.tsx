"use client";

import { useState, useCallback } from "react";
import { NewsCard } from "./NewsCard";
import { SkeletonCard } from "./SkeletonCard";
export type PartnerName = "NVIDIA" | "Google" | "Anthropic";

interface Article {
  title: string;
  description: string;
  url: string;
  source: { name: string };
  publishedAt: string;
}

interface Partner {
  name: PartnerName;
  color: string;
  accent: string;
  description: string;
}

function formatUpdatedAt(iso: string): string {
  try {
    const date = new Date(iso);
    const now = new Date();
    const sameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    const time = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/Chicago",
      timeZoneName: "short",
    });
    if (sameDay) return `Updated today at ${time}`;
    const dateLabel = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "America/Chicago",
    });
    return `Updated ${dateLabel} at ${time}`;
  } catch {
    return "Updated recently";
  }
}

export function PartnerColumn({ partner }: { partner: Partner }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const slug = partner.name.toLowerCase();
      const res = await fetch(`/api/intelligence/${slug}`);
      if (res.status === 503) {
        setArticles([]);
        setUpdatedAt(null);
        setError("Today's intelligence is still loading. Check back shortly.");
        setLoaded(true);
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch");
      const payload = await res.json();
      setArticles(payload?.data?.articles || []);
      setUpdatedAt(payload?.updated_at ?? null);
      setLoaded(true);
    } catch {
      setError("Using cached intelligence data");
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  }, [partner.name]);

  const colorMap: Record<string, string> = {
    nvidia: "border-partner-nvidia",
    google: "border-partner-google",
    anthropic: "border-partner-anthropic",
  };

  const textColorMap: Record<string, string> = {
    nvidia: "text-partner-nvidia",
    google: "text-partner-google",
    anthropic: "text-partner-anthropic",
  };

  const bgColorMap: Record<string, string> = {
    nvidia: "bg-partner-nvidia",
    google: "bg-partner-google",
    anthropic: "bg-partner-anthropic",
  };

  return (
    <div
      className={`rounded-xl border-t-2 ${colorMap[partner.accent]} bg-navy-800/50 backdrop-blur-sm overflow-hidden`}
    >
      {/* Partner Header */}
      <div className="p-5 border-b border-navy-700">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-2.5 h-2.5 rounded-full ${bgColorMap[partner.accent]}`}
            />
            <h2
              className={`text-xl font-bold ${textColorMap[partner.accent]}`}
            >
              {partner.name}
            </h2>
          </div>
          {loaded && (
            <button
              onClick={fetchNews}
              disabled={loading}
              className="text-xs text-[#8A8784] hover:text-white border border-navy-700 hover:border-[rgba(240,237,232,0.14)] px-2.5 py-1 rounded-md transition-all disabled:opacity-40"
            >
              {loading ? (
                <span className="flex items-center gap-1">
                  <svg
                    className="w-3 h-3 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  Loading
                </span>
              ) : (
                "Refresh"
              )}
            </button>
          )}
        </div>
        <p className="text-xs text-[#8A8784] leading-relaxed">
          {partner.description}
        </p>
      </div>


      {/* Articles / Pre-load State */}
      <div className="p-4 space-y-3">
        {!loaded ? (
          /* Pre-load: CTA over dimmed skeletons */
          <div className="relative">
            {/* Dimmed skeleton cards behind the CTA */}
            <div className="space-y-3 opacity-30 pointer-events-none select-none">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
            {/* Centered CTA overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy-800/60 backdrop-blur-[2px] rounded-lg">
              <p className="text-xs text-[#8A8784] text-center px-4">
                Latest intelligence ready to load
              </p>
              <button
                onClick={fetchNews}
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all disabled:opacity-60"
                style={{
                  backgroundColor: partner.color + "20",
                  color: partner.color,
                  border: `1px solid ${partner.color}50`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = partner.color + "35";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = partner.color + "20";
                }}
              >
                {loading ? (
                  <>
                    <svg
                      className="w-4 h-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    Fetching Intelligence...
                  </>
                ) : (
                  <>
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
                      />
                    </svg>
                    Load Latest Intelligence
                  </>
                )}
              </button>
            </div>
          </div>
        ) : loading ? (
          /* Refreshing state */
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : error && articles.length === 0 ? (
          <p className="text-xs text-[#4A4846] text-center py-4">{error}</p>
        ) : (
          <>
            {articles.map((article, i) => (
              <NewsCard
                key={i}
                article={article}
                partner={partner.name}
                accentColor={partner.color}
                accent={partner.accent}
              />
            ))}
            {updatedAt && (
              <p className="text-[10px] text-[#4A4846] text-center pt-2">
                {formatUpdatedAt(updatedAt)}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
