export interface PreloadedAnalysis {
  partner: string
  headline: string
  analysis: string
}

export const PRELOADED_ANALYSES: PreloadedAnalysis[] = [
  {
    partner: 'NVIDIA',
    headline: 'NVIDIA Blackwell Architecture Drives Record Data Center Revenue',
    analysis: `NVIDIA's Blackwell GPU architecture represents a fundamental shift in the economics of enterprise AI deployment. The B200 delivers up to 20 petaflops of FP4 inference performance — roughly 5x the throughput of Hopper — while the NVLink interconnect fabric enables GPU clusters to behave as unified compute pools rather than discrete nodes. For enterprise AI infrastructure, this changes the calculus on what workloads are economically viable to run in-house versus in the cloud.

For utilities and grid operators, this matters most in real-time inference contexts: digital twin simulations that previously required cloud offload can now run on local Blackwell clusters with sub-millisecond latency. Load forecasting models that previously processed hourly aggregates can shift to minute-level granularity without throughput bottlenecks. The architecture's transformer engine optimizations are particularly relevant for the multimodal sensor fusion pipelines central to predictive maintenance workloads — combining SCADA telemetry, acoustic monitoring, and thermal imaging in a single inference pass.

The competitive timing opportunity for enterprise AI consultancies is significant. Most utilities are mid-cycle on their AI infrastructure roadmaps, having committed to Hopper-class hardware in 2023-2024. The Blackwell transition creates a natural conversation opener about architecture refresh planning and the workloads that become newly viable. Consultancies that can quantify the operational ROI delta — reduced cloud egress costs, lower inference latency, new use case unlock — have a concrete value proposition to bring to infrastructure planning meetings.

Recommended client action: initiate Blackwell-readiness assessments for clients with active digital twin or real-time inference requirements. Frame as infrastructure planning, not hardware sales — the goal is to be in the room when capital allocation decisions are made for the next procurement cycle.`,
  },
  {
    partner: 'Google',
    headline: 'Google Gemini 2.0 Expands Multimodal Capabilities for Enterprise AI',
    analysis: `Gemini 2.0's native multimodal architecture — processing text, images, audio, and structured data in a single model pass — removes a significant integration overhead that has slowed enterprise AI deployment in asset-heavy industries. Previous multimodal pipelines required separate models for each modality with custom orchestration logic to merge outputs, creating fragile systems that were difficult to maintain and audit. A unified architecture substantially simplifies the production deployment path for clients in regulated environments.

For commercial real estate and infrastructure clients, the document understanding capabilities are immediately relevant. Lease abstractions, environmental impact assessments, utility contracts, and permitting documentation are high-volume, low-structure inputs that currently consume significant analyst time. Gemini 2.0's performance on long-context document tasks — maintaining coherence across 1M+ token contexts — enables extraction pipelines that can process an entire portfolio's documentation in a single pass rather than chunked batch jobs with stitching logic.

The Google Cloud integration angle is strategically important for enterprise clients already committed to Vertex AI infrastructure. Gemini 2.0 on Vertex inherits existing VPC Service Controls, CMEK encryption, and audit logging configurations — critical for utilities and infrastructure operators with regulatory data handling requirements. This removes a common procurement objection around introducing new AI vendors into a compliant environment.

Timing consideration: Google's aggressive enterprise licensing terms for Gemini 2.0 through the remainder of the fiscal year create a procurement window worth flagging to clients in active vendor evaluation. Consultancies that can deliver a Gemini 2.0 proof-of-concept against a specific client use case — document extraction, contract analysis, or sensor data interpretation — have a concrete basis for a broader platform conversation.`,
  },
  {
    partner: 'Anthropic',
    headline: 'Anthropic Claude Expands Enterprise API with Extended Context and Tool Use',
    analysis: `Anthropic's Claude API additions — extended 200K context windows now available at scale, improved tool use reliability, and the computer use capability in public beta — collectively address the three most common failure modes in enterprise AI agent deployments: context loss over long documents, unreliable function calling in multi-step workflows, and the inability to operate existing software interfaces without custom integration work.

For utilities and grid operators, the extended context capability changes what's possible with regulatory compliance workflows. NERC CIP documentation, environmental compliance filings, and interconnection agreements regularly exceed the context limits of previous Claude versions, requiring chunking strategies that introduce retrieval errors and lose cross-document reasoning. At 200K tokens, an entire compliance package fits in a single context window — enabling agents that can reason across the full document set rather than isolated chunks.

The computer use capability warrants particular attention for clients with legacy SCADA and EMS systems that lack modern APIs. Rather than expensive custom integration projects, Claude agents can interact directly with existing operator interfaces — reading displays, entering data, navigating menus — using the same visual interface a human operator would use. For clients where integration timelines are blocking AI adoption, this represents a viable near-term path to automation that doesn't require system modernization as a prerequisite.

Enterprise positioning recommendation: lead with the compliance and document intelligence use cases where extended context has the most immediate ROI. Computer use should be positioned as a bridge capability for legacy system integration rather than a primary architecture — it enables faster time-to-value while clients plan longer-term API modernization. Consultancies that can demonstrate a working Claude agent against a client's actual compliance documentation have a compelling proof point that converts to scoped engagements.`,
  },
]

// Match a preloaded analysis to the current article if possible
export function findPreloadedAnalysis(
  partner: string,
  headline: string
): string | null {
  // First try exact headline match
  const exact = PRELOADED_ANALYSES.find(
    p => p.partner === partner && p.headline === headline
  )
  if (exact) return exact.analysis

  // Fall back to partner match — show preloaded for this partner
  // regardless of which specific article is selected
  const partnerMatch = PRELOADED_ANALYSES.find(p => p.partner === partner)
  if (partnerMatch) return partnerMatch.analysis

  return null
}
