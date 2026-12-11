"use client";

import { motion } from "framer-motion";
import StudioAIWorkspace from "@/components/StudioAIWorkspace";

export default function StudioAIPage() {
  return (
    <div className="min-h-screen pt-28 pb-24 bg-[#0A0A0A] text-[#F5F5F7] selection:bg-[#007AFF]/30">
      <div className="max-w-5xl mx-auto px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="border-b border-white/10 pb-8 space-y-3"
        >
          <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-[#007AFF]">
            <span className="w-2 h-2 rounded-full bg-[#007AFF] animate-pulse" />
            KINETIC Studio AI
          </span>
          <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-tight text-white">
            Your Personal Setup Advisor
          </h1>
          <p className="text-sm md:text-base text-neutral-400 font-light max-w-2xl">
            Ask for tailored hardware kits, compare specs side-by-side, or upload a desk photo for an instant upgrade audit.
          </p>
        </motion.div>

        <StudioAIWorkspace mode="page" />
      </div>
    </div>
  );
}
