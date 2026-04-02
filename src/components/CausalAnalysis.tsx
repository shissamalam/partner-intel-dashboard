"use client";

import { useState, useEffect, useRef } from "react";
import type { PartnerName } from "./PartnerColumn";
import { findPreloadedAnalysis } from "@/lib/preloadedAnalyses";

interface Props {
  partner: PartnerName;
  headline: string;
  description: string;
  accentColor: string;
  accent: string;
}

export function CausalAnalysis({
  partner,
  headline,
  description,
  accentColor,
  accent,
}: Props) {
  // Pre-populate with preloaded content for instant display
  const initialPreloaded = findPreloadedAnalysis(partner, headline);
  const [content, setContent] = useState(initialPreloaded ?? "");
  const [loading, setLoading] = useState(!initialPreloaded);
  const [error, setError] = useState<string | null>(null);
  const [isPreloaded, setIsPreloaded] = useState(!!initialPreloaded);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const controller = new AbortController();

    async function runAnalysis() {
      try {
        const res = await fetch("/api/causal-analysis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ partner, headline, description }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Analysis failed");
        }

        const xCache = res.headers.get("X-Cache");
        // If the server returned a preloaded or cached response, keep isPreloaded = true
        // and don't stream over the already-displayed content
        const isLiveCall = xCache === "MISS";

        if (!isLiveCall && initialPreloaded) {
          // Already showing preloaded content — drain the stream silently
          const reader = res.body?.getReader();
          if (reader) {
            while (true) {
              const { done } = await reader.read();
              if (done) break;
            }
          }
          setLoading(false);
          return;
        }

        // Live call or no preloaded content — stream the result
        setIsPreloaded(false);
        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response stream");

        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.text) {
                  accumulated += parsed.text;
                  setContent(accumulated);
                  setLoading(false);
                }
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
              } catch (e) {
                if (e instanceof SyntaxError) continue;
                throw e;
              }
            }
          }
        }

        setLoading(false);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        // If we already have preloaded content, don't show an error
        if (initialPreloaded) {
          setLoading(false);
          return;
        }
        setError(
          (err as Error).message ||
            "Analysis unavailable. Try again in a moment."
        );
        setLoading(false);
      }
    }

    runAnalysis();

    return () => controller.abort();
  }, [partner, headline, description, initialPreloaded]);

  const borderColorMap: Record<string, string> = {
    nvidia: "border-partner-nvidia/30",
    google: "border-partner-google/30",
    anthropic: "border-partner-anthropic/30",
  };

  return (
    <div
      className={`rounded-lg border ${borderColorMap[accent]} bg-navy-900/80 p-4 fade-in`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base">⚡</span>
        <h4 className="text-sm font-bold text-white">Causal Link Analysis</h4>
        <div
          className="ml-auto h-1.5 w-1.5 rounded-full"
          style={{
            backgroundColor: loading ? accentColor : "#22C55E",
            animation: loading ? "pulse-glow 2s ease-in-out infinite" : "none",
          }}
        />
      </div>

      {/* Loading State */}
      {loading && !content && (
        <div className="space-y-3 py-2">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 animate-spin"
              style={{ color: accentColor }}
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
            <span className="text-xs text-[#8A8784] pulse-glow">
              Analyzing impact on critical industry clients...
            </span>
          </div>
          <div className="space-y-2">
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-5/6" />
            <div className="skeleton h-3 w-4/5" />
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <p className="text-xs text-red-400/80 py-2">{error}</p>
      )}

      {/* Content */}
      {content && (
        <>
          {/* Preloaded indicator */}
          {isPreloaded && (
            <div style={{
              fontSize: '11px',
              fontFamily: 'IBM Plex Mono, monospace',
              color: '#4A4846',
              marginBottom: '12px',
              opacity: 0.8,
            }}>
              sample analysis · live analysis available on request
            </div>
          )}
          <div className="prose prose-sm prose-invert max-w-none">
            {content.split("\n\n").map((paragraph, i) => (
              <p
                key={i}
                className="text-sm text-[#C0B8AE] leading-relaxed mb-3 last:mb-0"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </>
      )}

      {/* Footer */}
      {(content || error) && (
        <div className="mt-3 pt-2.5 border-t border-navy-700/50 flex items-center justify-between">
          <span className="text-[10px] text-[#4A4846]">
            {isPreloaded ? "Strategic Intelligence · Sample" : "Generated by Claude · Strategic Intelligence"}
          </span>
          <span
            className="text-[10px] font-medium"
            style={{ color: accentColor }}
          >
            {partner}
          </span>
        </div>
      )}
    </div>
  );
}
