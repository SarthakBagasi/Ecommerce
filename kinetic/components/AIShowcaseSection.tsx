"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { openStudioAI } from "@/lib/ai-client";

const STARTER_PROMPTS = [
  "MacBook Pro + iPhone travel kit under $250",
  "Compare Core Hub vs Nano Travel Hub",
  "Best charger for laptop + phone",
];

export default function AIShowcaseSection() {
  const [quickPrompt, setQuickPrompt] = useState("");

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickPrompt.trim();
    if (!trimmed) {
      openStudioAI({ tab: "copilot" });
      return;
    }
    setQuickPrompt("");
    openStudioAI({ tab: "copilot", prompt: trimmed });
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-6 py-24 text-kinetic-text font-sans border-t border-white/5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <div>
          <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-[#007AFF] mb-3">
            <span className="w-2 h-2 rounded-full bg-[#007AFF] animate-pulse" />
            Built-In AI Intelligence
          </span>
          <h2 className="text-3xl md:text-5xl font-light tracking-tight">
            Designed Around{" "}
            <span className="text-kinetic-accent font-medium">Your Setup.</span>
          </h2>
        </div>
        <Link
          href="/studio-ai"
          className="text-xs font-mono uppercase tracking-widest text-neutral-400 hover:text-[#007AFF] transition-colors w-fit"
        >
          Open Full KINETIC AI &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Card 1: Agentic Setup Copilot */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-[#090A0F] border border-white/10 rounded-3xl p-8 flex flex-col justify-between space-y-6 hover:border-[#007AFF]/40 transition-colors"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#007AFF]/10 border border-[#007AFF]/30 text-[#007AFF] text-[10px] font-mono uppercase tracking-widest">
                Setup Copilot
              </span>
              <span className="text-xs font-mono text-neutral-500">
                Interactive Kits &amp; Specs
              </span>
            </div>

            <h3 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
              Describe your devices. Get a verified kit.
            </h3>
            <p className="text-sm text-neutral-400 font-light leading-relaxed">
              Ask in plain English for budget-checked bundles, side-by-side spec comparisons, or Digital Vault warranty checks—with instant one-click cart additions.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => openStudioAI({ tab: "copilot", prompt })}
                  className="px-3 py-1.5 rounded-full bg-white/[0.03] hover:bg-[#007AFF]/15 border border-white/10 hover:border-[#007AFF]/40 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handlePromptSubmit} className="flex gap-2.5 pt-2">
            <input
              type="text"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder="e.g., Travel setup for MacBook Pro under $250..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#007AFF] transition-colors"
            />
            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer flex-shrink-0"
            >
              Ask AI
            </button>
          </form>
        </motion.div>

        {/* Card 2: Vision Desk Audit */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-[#090A0F] border border-white/10 rounded-3xl p-8 flex flex-col justify-between space-y-6 hover:border-[#007AFF]/40 transition-colors"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-mono uppercase tracking-widest">
                Vision Desk Audit
              </span>
              <span className="text-xs font-mono text-neutral-500">
                Photo-to-Upgrade
              </span>
            </div>

            <h3 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
              Snap your desk. Fix clutter in seconds.
            </h3>
            <p className="text-sm text-neutral-400 font-light leading-relaxed">
              Upload any desk or travel bag photo to detect your gear, receive an Efficiency Score (0–100), and see exact KINETIC upgrades tailored to your space.
            </p>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/40 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src="/images/desk_zero.png"
                alt="Sample desk preview"
                className="w-20 h-16 rounded-xl object-cover border border-white/10 flex-shrink-0"
              />
              <div className="text-xs space-y-1">
                <p className="font-semibold text-white">
                  No photo ready? Try our live demo
                </p>
                <p className="text-neutral-500">
                  Runs real AI vision analysis on a sample workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() =>
                  openStudioAI({
                    tab: "desk-audit",
                    sampleImageUrl: "/images/desk_zero.png",
                  })
                }
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-white text-black hover:bg-[#007AFF] hover:text-white text-[11px] font-bold uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap"
              >
                Try Demo
              </button>
              <button
                type="button"
                onClick={() => openStudioAI({ tab: "desk-audit" })}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-widest text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Upload
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
