import React, { useState } from "react";
import { FaExpandAlt } from "react-icons/fa";
import { ProjectItem } from "../../data/portfolioData";

const FONT_MONO: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
};

/* ============================================================================
   1. SLEEK FRAMED PROJECT VIDEO SHOWCASE (ELEVATES EXISTING DEMO VIDEOS)
   ============================================================================ */

export const FramedProjectVideo: React.FC<{
  project: ProjectItem;
  isLight: boolean;
  compact?: boolean;
  onOpenModal?: () => void;
}> = ({ project, isLight, compact = false, onOpenModal }) => {
  if (!project.video) return null;

  return (
    <div
      onClick={onOpenModal}
      role={onOpenModal ? "button" : undefined}
      tabIndex={onOpenModal ? 0 : undefined}
      onKeyDown={(e) => {
        if (onOpenModal && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpenModal();
        }
      }}
      aria-label={onOpenModal ? `Expand demo for ${project.title}` : undefined}
      className={`group/vid relative rounded-2xl border overflow-hidden transition-all duration-300 ${
        onOpenModal ? "cursor-pointer" : ""
      } ${
        isLight
          ? "border-black/12 bg-[#ebe6dc]/80 shadow-[0_14px_40px_-18px_rgba(20,20,18,0.28)] hover:border-black/25"
          : "border-white/[0.1] bg-[#0e1118]/90 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)] hover:border-white/20"
      }`}
    >
      {/* Subtle studio bezel header */}
      {!compact && (
        <div
          className={`flex items-center justify-between px-3.5 py-2 border-b ${
            isLight
              ? "border-black/[0.08] bg-[#f4f0e8]"
              : "border-white/[0.06] bg-[#121620]"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                isLight ? "bg-black/20" : "bg-white/20"
              }`}
            />
            <span
              className={`h-2 w-2 rounded-full ${
                isLight ? "bg-black/15" : "bg-white/15"
              }`}
            />
            <span
              className={`h-2 w-2 rounded-full ${
                isLight ? "bg-black/10" : "bg-white/10"
              }`}
            />
            <span
              style={FONT_MONO}
              className={`ml-2 text-[10px] uppercase tracking-[0.16em] ${
                isLight ? "text-neutral-500" : "text-neutral-400"
              }`}
            >
              {project.shortTitle} · Demo
            </span>
          </div>

          <span
            style={FONT_MONO}
            className="text-[10px] uppercase tracking-wider text-[#e05a33] font-medium"
          >
            {project.badge}
          </span>
        </div>
      )}

      {/* Video Stage */}
      <div className={compact ? "p-1.5" : "p-2"}>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#07080c] ring-1 ring-inset ring-white/10">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/vid:scale-[1.02]"
          >
            <source src={project.video} type="video/mp4" />
          </video>

          {/* Subtle cinematic bottom gradient + hover expand cue */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10 opacity-75 group-hover/vid:opacity-50 transition-opacity duration-300" />

          {onOpenModal && (
            <div className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] text-white/90 opacity-0 translate-y-1 group-hover/vid:opacity-100 group-hover/vid:translate-y-0 transition-all duration-200">
              <FaExpandAlt className="h-2.5 w-2.5 text-[#e05a33]" />
              <span style={FONT_MONO} className="uppercase tracking-wider">
                Inspect
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. AWS BEDROCK MULTI-AGENT INTERACTIVE PIPELINE (NO VIDEO FOR CLOUD BACKEND)
   ============================================================================ */

const ARCHITECTURE_DETAILS: Record<
  string,
  { metrics: string; implementation: string }
> = {
  client: {
    metrics: "Stateful Session · Persistent Memory",
    implementation:
      "Hydrates authenticated customer context and short/long-term conversational memory before routing requests to the multi-agent supervisor.",
  },
  router: {
    metrics: "Amazon Nova Pro · Multi-Agent Routing",
    implementation:
      "Bedrock AgentCore supervisor decomposes multi-intent queries, delegates to specialized sub-agents, and enforces structured tool schemas.",
  },
  rag: {
    metrics: "Sub-second Semantic Vector Lookup",
    implementation:
      "Indexes product manuals and support documentation into Amazon S3 Vectors for low-cost, high-recall RAG retrieval.",
  },
  tools: {
    metrics: "Deterministic Tool Execution · IaC",
    implementation:
      "AgentCore Gateway invokes secured AWS Lambda functions backed by DynamoDB, Code Interpreter, and Browser tools via CloudFormation.",
  },
  obs: {
    metrics: "120/120 Tests · X-Ray Service Map",
    implementation:
      "Distributed traces across every agent hop and Lambda call in AWS X-Ray, paired with CloudWatch alarms and Bedrock Evaluations.",
  },
};

export const BedrockArchitectureFlow: React.FC<{
  project: ProjectItem;
  isLight: boolean;
}> = ({ project, isLight }) => {
  const nodes = project.architectureNodes || [];
  const [selectedId, setSelectedId] = useState<string>(nodes[1]?.id || "router");
  const selectedNode = nodes.find((n) => n.id === selectedId) || nodes[0];
  const detail = selectedNode ? ARCHITECTURE_DETAILS[selectedNode.id] : null;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`rounded-xl border p-5 sm:p-6 transition-colors ${
        isLight
          ? "border-black/10 bg-[#faf8f4]/90 text-[#151513]"
          : "border-white/[0.08] bg-[#0a0c10]/85 text-[#f4f2ed]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <span
          style={FONT_MONO}
          className={`text-[10px] uppercase tracking-[0.2em] ${
            isLight ? "text-neutral-600" : "text-neutral-400"
          }`}
        >
          System Architecture · Click a Stage
        </span>
        <span style={FONT_MONO} className="text-[11px] text-[#e05a33] font-medium">
          120/120 Tests Passing
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        {nodes.map((node, idx) => {
          const isActive = node.id === selectedId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              aria-pressed={isActive}
              className={`text-left rounded-lg p-3 border transition-all cursor-pointer ${
                isActive
                  ? isLight
                    ? "border-[#e05a33] bg-[#e05a33]/10 text-[#151513]"
                    : "border-[#e05a33]/70 bg-[#e05a33]/12 text-[#f5f3ee]"
                  : isLight
                  ? "border-black/10 bg-black/[0.02] text-neutral-700 hover:border-black/25"
                  : "border-white/[0.07] bg-white/[0.02] text-neutral-300 hover:border-white/20 hover:bg-white/[0.04]"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span
                  style={FONT_MONO}
                  className={`text-[10px] uppercase tracking-wider ${
                    isActive ? "text-[#e05a33]" : "text-neutral-500"
                  }`}
                >
                  0{idx + 1} · {node.role}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive
                      ? "bg-[#e05a33]"
                      : isLight
                      ? "bg-black/20"
                      : "bg-white/20"
                  }`}
                />
              </div>
              <div className="text-xs font-semibold leading-snug">{node.label}</div>
              <div
                className={`text-[11px] mt-0.5 leading-snug ${
                  isLight ? "text-neutral-600" : "text-neutral-400"
                }`}
              >
                {node.sub}
              </div>
            </button>
          );
        })}
      </div>

      {selectedNode && detail && (
        <div
          className={`mt-4 pt-4 border-t ${
            isLight ? "border-black/10" : "border-white/[0.07]"
          }`}
        >
          <div
            style={FONT_MONO}
            className="text-[11px] uppercase tracking-wider text-[#d9a959] mb-1 font-medium"
          >
            {selectedNode.label} — {detail.metrics}
          </div>
          <p
            className={`text-sm leading-relaxed max-w-2xl ${
              isLight ? "text-neutral-700" : "text-neutral-300"
            }`}
          >
            {detail.implementation}
          </p>
        </div>
      )}
    </div>
  );
};
