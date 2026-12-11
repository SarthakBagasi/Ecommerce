"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import GenerativeBlocks from "@/components/GenerativeBlocks";
import type {
  CopilotApiResponse,
  CopilotHistoryTurn,
  GenerativeBlock,
} from "@/lib/ai-types";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  blocks?: GenerativeBlock[];
  toolsUsed?: string[];
  latencyMs?: number;
  model?: string;
};

type StudioTab = "copilot" | "desk-audit";

const QUICK_PROMPTS = [
  "Build a lightweight MacBook Pro + iPhone travel charging kit under $250",
  "Compare KINETIC Core Hub vs Nano Travel Hub",
  "How does Volt Charger GaN cooling work?",
  "Check my Digital Vault warranties",
];

async function compressImageToJpegBase64(
  file: File
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Invalid image file"));
    image.src = dataUrl;
  });

  const maxDimension = 1280;
  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const base64 = dataUrl.split(",")[1] || "";
    return { base64, mimeType: file.type || "image/jpeg", previewUrl: dataUrl };
  }

  ctx.drawImage(img, 0, 0, width, height);
  const compressedUrl = canvas.toDataURL("image/jpeg", 0.84);
  return {
    base64: compressedUrl.split(",")[1] || "",
    mimeType: "image/jpeg",
    previewUrl: compressedUrl,
  };
}

export default function StudioAIPage() {
  const [activeTab, setActiveTab] = useState<StudioTab>("copilot");

  // Agentic Copilot state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Ask me to architect a custom setup kit, compare specs, inspect GaN/Thunderbolt engineering notes, or check your Digital Vault warranties.",
    },
  ]);
  const [input, setInput] = useState("");
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState<string | null>(null);

  // Multimodal Desk Audit state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [auditPreview, setAuditPreview] = useState<string | null>(null);
  const [auditPayload, setAuditPayload] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);
  const [auditNotes, setAuditNotes] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<{
    block: GenerativeBlock;
    latencyMs: number;
    model: string;
  } | null>(null);

  const sendCopilotMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || copilotLoading) return;

    setCopilotError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setCopilotLoading(true);

    try {
      const history: CopilotHistoryTurn[] = nextMessages
        .filter((m) => m.id !== "welcome")
        .slice(-8, -1)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Copilot request failed");
      }

      const typed = data as CopilotApiResponse;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: typed.reply,
          blocks: typed.blocks,
          toolsUsed: typed.toolsUsed,
          latencyMs: typed.latencyMs,
          model: typed.model,
        },
      ]);
    } catch (err: unknown) {
      setCopilotError(
        err instanceof Error ? err.message : "Failed to contact Studio AI"
      );
    } finally {
      setCopilotLoading(false);
    }
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setAuditError(null);
    setAuditResult(null);

    if (!file.type.startsWith("image/")) {
      setAuditError("Please choose a valid image file (JPG, PNG, or WEBP).");
      return;
    }

    try {
      const processed = await compressImageToJpegBase64(file);
      setAuditPreview(processed.previewUrl);
      setAuditPayload({
        base64: processed.base64,
        mimeType: processed.mimeType,
      });
    } catch (err: unknown) {
      setAuditError(
        err instanceof Error ? err.message : "Could not process image."
      );
    }
  };

  const runDeskAudit = async () => {
    if (!auditPayload || auditLoading) return;
    setAuditLoading(true);
    setAuditError(null);

    try {
      const res = await fetch("/api/ai/desk-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: auditPayload.base64,
          mimeType: auditPayload.mimeType,
          notes: auditNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Desk audit failed");
      }

      setAuditResult({
        block: data.block,
        latencyMs: data.latencyMs,
        model: data.model,
      });
    } catch (err: unknown) {
      setAuditError(
        err instanceof Error ? err.message : "Failed to analyze desk photo"
      );
    } finally {
      setAuditLoading(false);
    }
  };

  const continueAuditInCopilot = () => {
    if (!auditResult || auditResult.block.type !== "desk_audit") return;
    const audit = auditResult.block;
    const summaryPrompt = `Based on my ${audit.workspaceStyle} desk audit (detected: ${audit.detectedDevices.join(", ")}; recommended: ${audit.recommendations.map((r) => r.product.name).join(", ")}), can you compare or customize this setup?`;
    setActiveTab("copilot");
    sendCopilotMessage(summaryPrompt);
  };

  return (
    <div className="min-h-screen pt-28 pb-24 bg-[#0A0A0A] text-[#F5F5F7] selection:bg-[#007AFF]/30">
      <div className="max-w-5xl mx-auto px-6 space-y-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8"
        >
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-[#007AFF]">
              <span className="w-2 h-2 rounded-full bg-[#007AFF] animate-pulse" />
              KINETIC Studio AI • Gemini Flash Lite
            </span>
            <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-tight text-white">
              Hardware Architect
            </h1>
            <p className="text-sm md:text-base text-neutral-400 font-light max-w-2xl">
              Tool-calling shopping copilot with Generative UI cards and multimodal Vision Desk Audit—grounded directly in live KINETIC catalog specs and your Supabase Digital Vault.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#0B0C10] border border-white/10 self-start">
            <button
              type="button"
              onClick={() => setActiveTab("copilot")}
              className={`px-4 py-2.5 rounded-lg text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
                activeTab === "copilot"
                  ? "bg-[#007AFF] text-white font-bold"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              Agentic Copilot
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("desk-audit")}
              className={`px-4 py-2.5 rounded-lg text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
                activeTab === "desk-audit"
                  ? "bg-[#007AFF] text-white font-bold"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              Vision Desk Audit
            </button>
          </div>
        </motion.div>

        {/* Tab 1: Agentic Copilot */}
        {activeTab === "copilot" && (
          <div className="space-y-6">
            {/* Quick Prompts */}
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendCopilotMessage(prompt)}
                  disabled={copilotLoading}
                  className="px-3.5 py-2 rounded-full bg-[#0B0C10] hover:bg-white/5 border border-white/10 hover:border-[#007AFF]/40 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Conversation Feed */}
            <div className="bg-[#0B0C10] border border-white/10 rounded-3xl p-6 md:p-8 space-y-6">
              <div className="space-y-6">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-3xl w-full rounded-2xl p-4 md:p-5 ${
                        msg.role === "user"
                          ? "bg-[#007AFF]/15 border border-[#007AFF]/30 text-white ml-auto max-w-xl"
                          : "bg-white/[0.02] border border-white/10 text-neutral-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
                          {msg.role === "user" ? "You" : "KINETIC Studio AI"}
                        </span>

                        {msg.role === "assistant" && msg.latencyMs && (
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-neutral-500">
                            {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                              <span className="px-2 py-0.5 rounded bg-[#007AFF]/10 border border-[#007AFF]/30 text-[#007AFF]">
                                Tools: {msg.toolsUsed.join(", ")}
                              </span>
                            )}
                            <span>{msg.latencyMs}ms</span>
                          </div>
                        )}
                      </div>

                      <p className="text-sm md:text-base font-light leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </p>

                      {msg.blocks && msg.blocks.length > 0 && (
                        <GenerativeBlocks blocks={msg.blocks} />
                      )}
                    </div>
                  </div>
                ))}

                {copilotLoading && (
                  <div className="max-w-md rounded-2xl p-4 bg-white/[0.02] border border-white/10 text-xs font-mono text-[#007AFF] uppercase tracking-widest animate-pulse">
                    Calling hardware tools &amp; assembling response...
                  </div>
                )}

                {copilotError && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-mono">
                    {copilotError}
                  </div>
                )}
              </div>

              {/* Input Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendCopilotMessage(input);
                }}
                className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe your devices, budget, or question (e.g., dual 4K desk setup under $350)..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#007AFF] transition-colors"
                />
                <button
                  type="submit"
                  disabled={copilotLoading || !input.trim()}
                  className="px-6 py-3.5 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {copilotLoading ? "Thinking..." : "Ask Copilot"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 2: Multimodal Desk Audit */}
        {activeTab === "desk-audit" && (
          <div className="space-y-8">
            <div className="bg-[#0B0C10] border border-white/10 rounded-3xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Upload Area */}
              <div className="lg:col-span-6 space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileSelected(e.target.files?.[0])}
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileSelected(e.dataTransfer.files?.[0]);
                  }}
                  className="aspect-[4/3] rounded-2xl border border-dashed border-white/20 hover:border-[#007AFF]/60 bg-white/[0.02] flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-colors overflow-hidden relative"
                >
                  {auditPreview ? (
                    <img
                      src={auditPreview}
                      alt="Uploaded desk preview"
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <div className="space-y-3">
                      <div className="w-12 h-12 rounded-full bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center mx-auto">
                        <svg
                          className="w-6 h-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                          />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-white">
                        Upload a photo of your desk or travel bag
                      </p>
                      <p className="text-xs text-neutral-500">
                        Drag &amp; drop or click to choose JPG, PNG, or WEBP
                      </p>
                    </div>
                  )}
                </div>

                {auditPreview && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-mono uppercase tracking-widest text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Replace Photo
                  </button>
                )}
              </div>

              {/* Audit Controls */}
              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#007AFF]">
                    Multimodal Vision Analysis
                  </span>
                  <h2 className="text-2xl font-bold text-white">
                    Workspace &amp; Cable Audit
                  </h2>
                  <p className="text-sm text-neutral-400 font-light leading-relaxed">
                    Gemini Vision inspects your setup photo, identifies visible hardware and bottlenecks, scores desk efficiency, and builds a grounded KINETIC upgrade bundle.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-neutral-400 mb-2">
                    Optional Context / Constraints
                  </label>
                  <textarea
                    rows={3}
                    value={auditNotes}
                    onChange={(e) => setAuditNotes(e.target.value)}
                    placeholder="e.g., I work remotely and want single-cable MacBook charging + cleaner phone stand..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#007AFF] transition-colors resize-none"
                  />
                </div>

                {auditError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-mono">
                    {auditError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={runDeskAudit}
                  disabled={!auditPayload || auditLoading}
                  className="w-full py-4 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {auditLoading
                    ? "Analyzing Workspace Photo..."
                    : "Run Vision Desk Audit"}
                </button>
              </div>
            </div>

            {auditResult && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 px-2 text-[11px] font-mono text-neutral-500">
                  <span>
                    Model: {auditResult.model} • Latency: {auditResult.latencyMs}ms
                  </span>
                  <button
                    type="button"
                    onClick={continueAuditInCopilot}
                    className="text-[#007AFF] hover:underline uppercase tracking-widest cursor-pointer"
                  >
                    Discuss This Audit in Copilot &rarr;
                  </button>
                </div>
                <GenerativeBlocks blocks={[auditResult.block]} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
