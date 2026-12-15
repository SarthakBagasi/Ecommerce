"use client";

import { useState, useRef, useEffect } from "react";
import GenerativeBlocks from "@/components/GenerativeBlocks";
import { LogoMark } from "@/components/Logo";
import {
  SAMPLE_AUDIT_PHOTOS,
  useStudioAI,
} from "@/context/StudioAIContext";

const SCENARIO_CARDS = [
  {
    title: "Build a Travel Kit",
    subtitle: "MacBook Pro + iPhone under $250",
    prompt: "Build a MacBook Pro + iPhone travel kit under $250",
  },
  {
    title: "Compare Docks",
    subtitle: "KINETIC Core Hub vs Nano Travel Hub",
    prompt: "Compare KINETIC Core Hub vs Nano Travel Hub",
  },
  {
    title: "Charging Advice",
    subtitle: "Fastest GaN setup for laptop + phone",
    prompt: "Which charger works best for laptop + phone?",
  },
  {
    title: "My Warranties",
    subtitle: "Check Digital Vault coverage",
    prompt: "Check my registered warranties",
  },
];

export default function StudioAIWorkspace({
  mode = "page",
  pendingPrompt,
  pendingSampleUrl,
  onConsumePending,
  onNavigate,
}: {
  mode?: "page" | "drawer";
  pendingPrompt?: string | null;
  pendingSampleUrl?: string | null;
  onConsumePending?: () => void;
  onNavigate?: () => void;
}) {
  const {
    messages,
    copilotLoading,
    copilotError,
    activeTab,
    setActiveTab,
    sendMessage,
    resetChat,
    auditPreview,
    auditNotes,
    setAuditNotes,
    auditLoading,
    auditError,
    auditResult,
    hasAuditImage,
    loadAuditImage,
    runDeskAudit,
    discussAuditInCopilot,
  } = useStudioAI();

  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const auditResultRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, copilotLoading]);

  useEffect(() => {
    if (auditResult) {
      auditResultRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [auditResult]);

  // Handle deep-linked prompts or sample images triggered from other pages
  useEffect(() => {
    if (pendingPrompt) {
      setActiveTab("copilot");
      sendMessage(pendingPrompt);
      onConsumePending?.();
    } else if (pendingSampleUrl) {
      setActiveTab("desk-audit");
      const sample = SAMPLE_AUDIT_PHOTOS.find((s) => s.url === pendingSampleUrl);
      loadAuditImage(pendingSampleUrl, sample?.notes || "", true);
      onConsumePending?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt, pendingSampleUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || copilotLoading) return;
    const text = input;
    setInput("");
    sendMessage(text);
  };

  const isDrawer = mode === "drawer";

  return (
    <div
      className={
        isDrawer
          ? "h-full flex flex-col"
          : "bg-[#0B0C10]/95 border border-white/10 rounded-3xl overflow-hidden flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.45)] min-h-[620px]"
      }
    >
      {/* Top Bar */}
      <div className="px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-black/50 border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab("copilot")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-all cursor-pointer ${
              activeTab === "copilot"
                ? "bg-[#007AFF] text-white shadow-sm"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Setup Copilot
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("desk-audit")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-all cursor-pointer ${
              activeTab === "desk-audit"
                ? "bg-[#007AFF] text-white shadow-sm"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Desk Photo Audit
          </button>
        </div>

        {activeTab === "copilot" && messages.length > 0 && (
          <button
            type="button"
            onClick={resetChat}
            className="text-xs text-neutral-400 hover:text-white transition-colors px-2.5 py-1 rounded-lg hover:bg-white/5 cursor-pointer"
          >
            New chat
          </button>
        )}
      </div>

      {/* Tab 1: Setup Copilot */}
      {activeTab === "copilot" && (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Scrollable Message Viewport */}
          <div
            data-lenis-prevent
            className={`flex-1 overflow-y-auto px-5 py-6 space-y-6 ${
              isDrawer ? "" : "max-h-[540px]"
            }`}
          >
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-6 space-y-6">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center shadow-[0_0_25px_rgba(0,122,255,0.15)]">
                  <LogoMark className="w-7 h-7" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-lg font-semibold text-white">
                    How can I help with your setup?
                  </h3>
                  <p className="text-sm text-neutral-400 font-light">
                    Ask anything about compatibility, power budgets, product comparisons, or your registered warranties.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl pt-2">
                  {SCENARIO_CARDS.map((card) => (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => sendMessage(card.prompt)}
                      className="text-left p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 hover:border-[#007AFF]/40 transition-all cursor-pointer group"
                    >
                      <span className="text-xs font-semibold text-white group-hover:text-[#007AFF] transition-colors block">
                        {card.title}
                      </span>
                      <span className="text-xs text-neutral-500 mt-0.5 block">
                        {card.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="w-fit max-w-[82%] bg-[#007AFF] text-white rounded-2xl rounded-br-sm px-4 py-2.5 text-sm leading-relaxed shadow-[0_4px_18px_rgba(0,122,255,0.22)]">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <LogoMark className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <p className="text-sm text-neutral-200 leading-relaxed whitespace-pre-wrap pt-0.5">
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
                )
              )
            )}

            {copilotLoading && (
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center flex-shrink-0">
                  <LogoMark className="w-4 h-4" />
                </div>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] animate-bounce" />
                </div>
              </div>
            )}

            {copilotError && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {copilotError}
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Bottom Composer Dock */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-white/10 bg-black/30"
          >
            <div className="flex items-center gap-2 bg-white/[0.04] border border-white/10 focus-within:border-[#007AFF]/70 rounded-2xl p-1.5 transition-colors">
              <button
                type="button"
                onClick={() => setActiveTab("desk-audit")}
                title="Audit a desk photo"
                className="p-2 text-neutral-400 hover:text-[#007AFF] hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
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
                placeholder="Ask about setups, compatibility, or specs..."
                className="flex-1 bg-transparent py-2 px-1 text-sm text-white placeholder:text-neutral-500 focus:outline-none"
              />

              <button
                type="submit"
                disabled={copilotLoading || !input.trim()}
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white transition-colors disabled:opacity-40 cursor-pointer flex items-center justify-center"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 12h14m-6-6l6 6-6 6"
                  />
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Desk Photo Audit */}
      {activeTab === "desk-audit" && (
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-neutral-400 mr-1">
              Try a sample photo:
            </span>
            {SAMPLE_AUDIT_PHOTOS.map((sample) => (
              <button
                key={sample.url}
                type="button"
                disabled={auditLoading}
                onClick={() =>
                  loadAuditImage(sample.url, sample.notes, true)
                }
                className="px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-[#007AFF]/15 border border-white/10 hover:border-[#007AFF]/40 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {sample.label} &rarr;
              </button>
            ))}
          </div>

          <div
            className={`grid grid-cols-1 ${
              isDrawer ? "gap-5" : "lg:grid-cols-12 gap-6"
            } items-start`}
          >
            <div className={isDrawer ? "space-y-3" : "lg:col-span-6 space-y-3"}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) loadAuditImage(file);
                }}
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) loadAuditImage(f);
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
                  className="text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  Change photo
                </button>
              )}
            </div>

            <div className={isDrawer ? "space-y-4" : "lg:col-span-6 space-y-4"}>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-white">
                  Instant Desk &amp; Gear Analysis
                </h2>
                <p className="text-xs text-neutral-400 font-light leading-relaxed">
                  Get a workspace Efficiency Score, detected device breakdown, and tailored KINETIC hardware upgrades.
                </p>
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">
                  Any preferences? (Optional)
                </label>
                <textarea
                  rows={2}
                  value={auditNotes}
                  onChange={(e) => setAuditNotes(e.target.value)}
                  placeholder="e.g., Need single-cable MacBook charging under $250..."
                  className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#007AFF] transition-colors resize-none"
                />
              </div>

              {auditError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  {auditError}
                </div>
              )}

              <button
                type="button"
                onClick={runDeskAudit}
                disabled={!hasAuditImage || auditLoading}
                className="w-full py-3.5 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50 cursor-pointer"
              >
                {auditLoading ? "Analyzing Photo..." : "Analyze My Setup"}
              </button>
            </div>
          </div>

          {auditLoading && (
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-[#007AFF]/30 flex items-center gap-3 text-xs text-neutral-300">
              <span className="w-2.5 h-2.5 rounded-full bg-[#007AFF] animate-pulse flex-shrink-0" />
              <span>Scanning desk hardware, layout ergonomics, and matching KINETIC upgrades...</span>
            </div>
          )}

          {auditResult && (
            <div ref={auditResultRef} className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={discussAuditInCopilot}
                  className="text-xs text-[#007AFF] hover:underline cursor-pointer"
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
