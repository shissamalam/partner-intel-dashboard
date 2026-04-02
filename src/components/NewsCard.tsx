"use client";

import { useState } from "react";
import { CausalAnalysis } from "./CausalAnalysis";
import type { PartnerName } from "./PartnerColumn";

const RATE_LIMIT_KEY = "pi_analysis_count";
const RATE_LIMIT = 5;

interface Article {
  title: string;
  description: string;
  url: string;
  source: { name: string };
  publishedAt: string;
}

function timeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function NewsCard({
  article,
  partner,
  accentColor,
  accent,
}: {
  article: Article;
  partner: PartnerName;
  accentColor: string;
  accent: string;
}) {
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisTriggered, setAnalysisTriggered] = useState(false);
  const [limitReached, setLimitReached] = useState(false);

  const handleAnalyze = () => {
    const count = parseInt(
      localStorage.getItem(RATE_LIMIT_KEY) || "0",
      10
    );
    if (count >= RATE_LIMIT) {
      setLimitReached(true);
      return;
    }
    localStorage.setItem(RATE_LIMIT_KEY, String(count + 1));
    setShowAnalysis(true);
    setAnalysisTriggered(true);
  };

  return (
    <div className="space-y-2">
      <div className="rounded-lg border border-navy-700 bg-navy-900/50 p-3.5 card-hover group">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <h3 className="text-sm font-semibold text-[#F0EDE8] leading-snug group-hover:text-white transition-colors line-clamp-2">
            {article.title}
          </h3>
          {article.description && (
            <p className="mt-1.5 text-xs text-[#8A8784] leading-relaxed line-clamp-2">
              {article.description}
            </p>
          )}
          <div className="mt-2 flex items-center gap-2 text-xs text-[#4A4846]">
            <span className="font-medium">{article.source?.name}</span>
            <span>·</span>
            <span>{timeAgo(article.publishedAt)}</span>
          </div>
        </a>

        {/* Causal Analysis Button */}
        <div className="mt-3 pt-2.5 border-t border-navy-700/50">
          {limitReached ? (
            <p className="text-xs text-[#4A4846] text-center py-1">
              You&apos;ve run 5 analyses this session.{" "}
              <span className="text-[#8A8784]">Refresh the page to run more.</span>
            </p>
          ) : !analysisTriggered ? (
            <button
              onClick={handleAnalyze}
              className="w-full text-xs font-medium py-2 px-3 rounded-md transition-all flex items-center justify-center gap-1.5"
              style={{
                color: accentColor,
                borderColor: accentColor + "40",
                borderWidth: "1px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = accentColor + "15";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                />
              </svg>
              Run Causal Analysis
            </button>
          ) : (
            <button
              onClick={() => setShowAnalysis(!showAnalysis)}
              className="text-xs text-[#4A4846] hover:text-[#C0B8AE] transition-colors"
            >
              {showAnalysis ? "Hide" : "Show"} Analysis
            </button>
          )}
        </div>
      </div>

      {/* Causal Analysis Panel */}
      {showAnalysis && (
        <CausalAnalysis
          partner={partner}
          headline={article.title}
          description={article.description || ""}
          accentColor={accentColor}
          accent={accent}
        />
      )}
    </div>
  );
}
