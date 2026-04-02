"use client";

import { useState, useEffect } from "react";
import { PartnerColumn } from "@/components/PartnerColumn";

const partners = [
  {
    name: "NVIDIA" as const,
    color: "#76B900",
    accent: "nvidia",
    description:
      "GPU compute, Omniverse digital twins, and accelerated inference powering grid simulation and predictive maintenance solutions.",
  },
  {
    name: "Google" as const,
    color: "#4285F4",
    accent: "google",
    description:
      "Gemini models, Vertex AI, and BigQuery fueling enterprise analytics for energy forecasting and climate risk.",
  },
  {
    name: "Anthropic" as const,
    color: "#D97706",
    accent: "anthropic",
    description:
      "Claude's extended context and tool use enabling document intelligence for utilities and regulated industries.",
  },
];

export default function Home() {
  const [analysisCount, setAnalysisCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/causal-analysis")
      .then((r) => r.json())
      .then((d) => setAnalysisCount(d.count ?? null))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen dot-pattern">
      {/* Header */}
      <header className="border-b border-navy-700 bg-[#0F0F0F]/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Enterprise
                </h1>
                <span className="text-sm font-semibold text-[#8A8784] uppercase tracking-widest">
                  Strategic Partner Intelligence
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#8A8784] max-w-2xl">
                Tracking how NVIDIA, Google, and Anthropic shape AI
                transformation in critical industries — energy, utilities,
                real estate, and infrastructure.
              </p>
            </div>
            <div className="flex-shrink-0 flex flex-col items-end gap-1.5">
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-navy-800 border border-navy-700 text-[#C0B8AE]">
                Built for Business&nbsp;
                <span className="text-[#4A4846]">|</span>&nbsp;Sam Manning
              </span>
              {analysisCount !== null && analysisCount > 0 && (
                <span className="text-[10px] text-[#3A3836]">
                  {analysisCount} {analysisCount === 1 ? "analysis" : "analyses"} run today
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Value Prop Bar */}
      <div className="bg-navy-800/60 border-b border-navy-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <p className="text-xs sm:text-sm text-[#8A8784] text-center">
            <span className="text-white font-semibold">Code over PowerPoint.</span>{" "}
            Cutting through noise to surface what matters — how partner developments
            translate to real capability shifts for enterprise clients in critical
            industries.
          </p>
        </div>
      </div>

      {/* Partner Columns */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {partners.map((partner) => (
            <PartnerColumn key={partner.name} partner={partner} />
          ))}
        </div>
      </main>

      {/* Bottom Banner */}
      <footer className="border-t border-navy-700 bg-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="text-center">
            <p className="text-base sm:text-lg font-semibold text-white mb-2">
              Built by Sam Manning
            </p>
            <p className="text-sm text-[#8A8784] max-w-2xl mx-auto leading-relaxed">
              This tool demonstrates AI engineering, partner ecosystem
              intelligence, and strategic business thinking for critical
              industry AI transformation. It monitors strategic technology
              partners in real time and uses Claude to generate causal impact
              analysis, connecting announcements to client value.
            </p>
            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-[#4A4846]">
              <span>Next.js + Tailwind CSS</span>
              <span className="text-navy-700">|</span>
              <span>Anthropic Claude API</span>
              <span className="text-navy-700">|</span>
              <span>NewsAPI.org</span>
              <span className="text-navy-700">|</span>
              <span>Deployed on Vercel</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
