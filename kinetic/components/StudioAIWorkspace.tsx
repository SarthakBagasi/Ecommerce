"use client";

import { useState, useRef, useEffect } from "react";
import GenerativeBlocks from "@/components/GenerativeBlocks";
import { compressImageToJpegBase64 } from "@/lib/ai-client";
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
};

const QUICK_PROMPTS = [
  "Build a MacBook Pro + iPhone travel kit under $250",
  "Compare KINETIC Core Hub vs Nano Travel Hub",
  "Which charger works for laptop + phone?",
  "Check my registered warranties",
];

const SAMPLE_PHOTOS = [
  {
    label: "Desk Setup Example",
    url: "/images/desk_zero.png",
    notes: "Stationary desk setup for monitor and keyboard",
  },
  {
    label: "Travel Carry Example",
    url: "/images/nomad_pack.png",
    notes: "Minimal everyday carry and mobile charging",
  },
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Tell me what devices you use or your budget, and I'll compare specs, build a custom hardware kit, or check your warranties.",
};

export default function StudioAIWorkspace({
  mode = "page",
  initialTab = "copilot",
  pendingPrompt,
  pendingSampleUrl,
  onConsumePending,
  onNavigate,
}: {
  mode?: "page" | "drawer";
  initialTab?: "copilot" | "desk-audit";
  pendingPrompt?: string | null;
  pendingSampleUrl?: string | null;
  onConsumePending?: () => void;
  onNavigate?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"copilot" | "desk-audit">(
    initialTab
  );

  // Copilot state
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Desk Audit state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [auditPreview, setAuditPreview] = useState<string | null>(null);
  const [auditPayload, setAuditPayload] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);
  const [auditNotes, setAuditNotes] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<GenerativeBlock | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, copilotLoading]);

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
        throw new Error(data.error || "Could not get a response right now.");
      }

      const typed = data as CopilotApiResponse;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: typed.reply,
          blocks: typed.blocks,
        },
      ]);
    } catch (err: unknown) {
      setCopilotError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setCopilotLoading(false);
    }
  };

  const runDeskAuditWithPayload = async (
    payload: { base64: string; mimeType: string },
    notesText: string
  ) => {
    setAuditLoading(true);
    setAuditError(null);

    try {
      const res = await fetch("/api/ai/desk-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: payload.base64,
          mimeType: payload.mimeType,
          notes: notesText,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not analyze this photo.");
      }

      setAuditResult(data.block);
    } catch (err: unknown) {
      setAuditError(
        err instanceof Error ? err.message : "Failed to analyze photo."
      );
    } finally {
      setAuditLoading(false);
    }
  };

  const handleImageSource = async (
    source: File | string,
    autoNotes?: string,
    autoRun = false
  ) => {
    setAuditError(null);
    setAuditResult(null);

    if (typeof source !== "string" && !source.type.startsWith("image/")) {
      setAuditError("Please choose a valid image file (JPG, PNG, or WEBP).");
      return;
    }

    try {
      const processed = await compressImageToJpegBase64(source);
      setAuditPreview(processed.previewUrl);
      const nextPayload = {
        base64: processed.base64,
        mimeType: processed.mimeType,
      };
      setAuditPayload(nextPayload);
      if (autoNotes !== undefined) {
        setAuditNotes(autoNotes);
      }
      if (autoRun) {
        await runDeskAuditWithPayload(nextPayload, autoNotes ?? auditNotes);
      }
    } catch (err: unknown) {
      setAuditError(
        err instanceof Error ? err.message : "Could not load image."
      );
    }
  };

  // Handle deep-linked prompts or sample images from other pages
  useEffect(() => {
    if (pendingPrompt) {
      setActiveTab("copilot");
      sendCopilotMessage(pendingPrompt);
      onConsumePending?.();
    } else if (pendingSampleUrl) {
      setActiveTab("desk-audit");
      const sample = SAMPLE_PHOTOS.find((s) => s.url === pendingSampleUrl);
      handleImageSource(pendingSampleUrl, sample?.notes || "", true);
      onConsumePending?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt, pendingSampleUrl]);

  const continueAuditInCopilot = () => {
    if (!auditResult || auditResult.type !== "desk_audit") return;
    const summaryPrompt = `Based on my ${auditResult.workspaceStyle} desk audit (detected: ${auditResult.detectedDevices.join(", ")}; suggested: ${auditResult.recommendations.map((r) => r.product.name).join(", ")}), can you customize this kit or compare alternatives?`;
    setActiveTab("copilot");
    sendCopilotMessage(summaryPrompt);
  };

  const isDrawer = mode === "drawer";

  return (
    <div className="space-y-5">
      {/* Friendly Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-[#090A0F] border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab("copilot")}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === "copilot"
                ? "bg-[#007AFF] text-white font-bold"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <span>Setup Copilot</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("desk-audit")}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === "desk-audit"
                ? "bg-[#007AFF] text-white font-bold"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <span>Desk Photo Audit</span>
          </button>
        </div>

        {activeTab === "copilot" && messages.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setMessages([WELCOME_MESSAGE]);
              setCopilotError(null);
            }}
            className="text-[11px] font-mono uppercase tracking-widest text-neutral-500 hover:text-white transition-colors cursor-pointer"
          >
            New Chat
          </button>
        )}
      </div>

      {/* Tab 1: Setup Copilot */}
      {activeTab === "copilot" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendCopilotMessage(prompt)}
                disabled={copilotLoading}
                className="px-3 py-1.5 rounded-full bg-white/[0.03] hover:bg-white/10 border border-white/10 hover:border-[#007AFF]/40 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50 text-left"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div
            className={`bg-[#090A0F] border border-white/10 rounded-2xl flex flex-col ${
              isDrawer ? "p-4" : "p-6 md:p-8"
            }`}
          >
            <div
              className={`space-y-5 overflow-y-auto pr-1 ${
                isDrawer ? "max-h-[52vh]" : "max-h-[62vh]"
              }`}
              data-lenis-prevent
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`w-full rounded-2xl p-4 ${
                      msg.role === "user"
                        ? "bg-[#007AFF]/15 border border-[#007AFF]/30 text-white ml-auto max-w-lg"
                        : "bg-white/[0.02] border border-white/10 text-neutral-200 max-w-3xl"
                    }`}
                  >
                    <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 mb-1.5">
                      {msg.role === "user" ? "You" : "KINETIC Advisor"}
                    </span>
                    <p className="text-sm font-light leading-relaxed whitespace-pre-wrap">
                      {msg.text}
                    </p>

                    {msg.blocks && msg.blocks.length > 0 && (
                      <GenerativeBlocks
                        blocks={msg.blocks}
                        onNavigate={onNavigate}
                      />
                    )}
                  </div>
                </div>
              ))}

              {copilotLoading && (
                <div className="max-w-sm rounded-2xl p-4 bg-white/[0.02] border border-white/10 text-xs font-mono text-[#007AFF] uppercase tracking-widest animate-pulse">
                  Checking compatibility &amp; pricing...
                </div>
              )}

              {copilotError && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-mono">
                  {copilotError}
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendCopilotMessage(input);
              }}
              className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-2.5"
            >
              <div className="flex-1 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 focus-within:border-[#007AFF] transition-colors">
                <button
                  type="button"
                  onClick={() => setActiveTab("desk-audit")}
                  title="Upload a desk photo instead"
                  className="p-1.5 text-neutral-400 hover:text-[#007AFF] transition-colors cursor-pointer"
                  aria-label="Switch to Desk Photo Audit"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
                    />
                  </svg>
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about setups, specs, or budget..."
                  className="flex-1 bg-transparent py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={copilotLoading || !input.trim()}
                className="px-5 py-3 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50 cursor-pointer"
              >
                {copilotLoading ? "Working..." : "Send"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: Desk Photo Audit */}
      {activeTab === "desk-audit" && (
        <div className="space-y-6">
          {/* Sample Demo Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-500 mr-1">
              No photo handy? Try a sample:
            </span>
            {SAMPLE_PHOTOS.map((sample) => (
              <button
                key={sample.url}
                type="button"
                disabled={auditLoading}
                onClick={() =>
                  handleImageSource(sample.url, sample.notes, true)
                }
                className="px-3 py-1.5 rounded-full bg-white/[0.03] hover:bg-[#007AFF]/15 border border-white/10 hover:border-[#007AFF]/40 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {sample.label} &rarr;
              </button>
            ))}
          </div>

          <div
            className={`bg-[#090A0F] border border-white/10 rounded-2xl p-5 sm:p-6 grid grid-cols-1 ${
              isDrawer ? "gap-5" : "lg:grid-cols-12 gap-8"
            } items-start`}
          >
            <div className={isDrawer ? "space-y-3" : "lg:col-span-6 space-y-3"}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageSource(e.target.files?.[0] as File)}
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleImageSource(f);
                }}
                className="aspect-[16/10] rounded-2xl border border-dashed border-white/20 hover:border-[#007AFF]/60 bg-white/[0.02] flex flex-col items-center justify-center p-5 text-center cursor-pointer transition-colors overflow-hidden"
              >
                {auditPreview ? (
                  <img
                    src={auditPreview}
                    alt="Workspace preview"
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <div className="space-y-2.5">
                    <div className="w-11 h-11 rounded-full bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center mx-auto">
                      <svg
                        className="w-5 h-5"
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
                      Drop your desk or bag photo here
                    </p>
                    <p className="text-xs text-neutral-500">
                      Click to upload JPG, PNG, or WEBP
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
                  Change Photo
                </button>
              )}
            </div>

            <div className={isDrawer ? "space-y-4" : "lg:col-span-6 space-y-4"}>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-white">
                  Instant Desk &amp; Gear Analysis
                </h2>
                <p className="text-xs text-neutral-400 font-light leading-relaxed">
                  See your workspace efficiency score, what hardware is detected, and the exact KINETIC upgrades that tidy cables and consolidate charging.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-neutral-400 mb-1.5">
                  Any preferences? (Optional)
                </label>
                <textarea
                  rows={2}
                  value={auditNotes}
                  onChange={(e) => setAuditNotes(e.target.value)}
                  placeholder="e.g., Need single-cable MacBook charging under $250..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#007AFF] transition-colors resize-none"
                />
              </div>

              {auditError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-mono">
                  {auditError}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  if (auditPayload) {
                    runDeskAuditWithPayload(auditPayload, auditNotes);
                  }
                }}
                disabled={!auditPayload || auditLoading}
                className="w-full py-3.5 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50 cursor-pointer"
              >
                {auditLoading ? "Scanning Photo..." : "Analyze My Setup"}
              </button>
            </div>
          </div>

          {auditResult && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={continueAuditInCopilot}
                  className="text-xs font-mono text-[#007AFF] hover:underline uppercase tracking-widest cursor-pointer"
                >
                  Customize this kit in Copilot &rarr;
                </button>
              </div>
              <GenerativeBlocks
                blocks={[auditResult]}
                onNavigate={onNavigate}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
