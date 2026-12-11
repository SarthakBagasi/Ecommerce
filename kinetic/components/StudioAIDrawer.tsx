"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useLenis } from "lenis/react";
import StudioAIWorkspace from "@/components/StudioAIWorkspace";
import type { OpenStudioAIOptions } from "@/lib/ai-client";

export default function StudioAIDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [initialTab, setInitialTab] = useState<"copilot" | "desk-audit">(
    "copilot"
  );
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [pendingSampleUrl, setPendingSampleUrl] = useState<string | null>(null);

  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const custom = event as CustomEvent<OpenStudioAIOptions | undefined>;
      const detail = custom.detail;
      if (detail?.tab) {
        setInitialTab(detail.tab);
      } else if (detail?.sampleImageUrl) {
        setInitialTab("desk-audit");
      } else {
        setInitialTab("copilot");
      }
      if (detail?.prompt) {
        setPendingPrompt(detail.prompt);
      }
      if (detail?.sampleImageUrl) {
        setPendingSampleUrl(detail.sampleImageUrl);
      }
      setIsOpen(true);
    };

    window.addEventListener("open-studio-ai", handleOpen);
    return () => window.removeEventListener("open-studio-ai", handleOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "unset";
      lenis?.start();
      return;
    }

    document.body.style.overflow = "hidden";
    lenis?.stop();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
      lenis?.start();
    };
  }, [isOpen, lenis]);

  const hideLauncher = pathname === "/studio-ai" || isOpen;

  return (
    <>
      {/* Global Floating Launcher */}
      <AnimatePresence>
        {!hideLauncher && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            onClick={() => {
              setInitialTab("copilot");
              setIsOpen(true);
            }}
            className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0B0C10]/95 backdrop-blur-md border border-[#007AFF]/50 text-white shadow-[0_10px_35px_rgba(0,122,255,0.3)] hover:bg-[#007AFF] hover:border-[#007AFF] transition-all duration-300 cursor-pointer group"
            aria-label="Open KINETIC AI Advisor"
          >
            <span className="w-2 h-2 rounded-full bg-[#007AFF] group-hover:bg-white animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-widest">
              Ask AI
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Slide-Over AI Copilot & Vision Audit Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[180] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.aside
              data-lenis-prevent
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              aria-label="KINETIC Studio AI Drawer"
              className="relative w-full max-w-2xl h-full bg-[#0B0C10] border-l border-white/10 shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#007AFF] block">
                    KINETIC Studio AI
                  </span>
                  <h2 className="text-base font-bold uppercase tracking-widest text-white">
                    Setup Copilot &amp; Desk Audit
                  </h2>
                </div>

                <div className="flex items-center gap-4">
                  <Link
                    href="/studio-ai"
                    onClick={() => setIsOpen(false)}
                    className="text-[11px] font-mono uppercase tracking-widest text-neutral-400 hover:text-[#007AFF] transition-colors"
                  >
                    Full View &nearr;
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                    aria-label="Close AI Advisor"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <div
                data-lenis-prevent
                className="flex-1 overflow-y-auto p-5 sm:p-6"
              >
                <StudioAIWorkspace
                  mode="drawer"
                  initialTab={initialTab}
                  pendingPrompt={pendingPrompt}
                  pendingSampleUrl={pendingSampleUrl}
                  onConsumePending={() => {
                    setPendingPrompt(null);
                    setPendingSampleUrl(null);
                  }}
                  onNavigate={() => setIsOpen(false)}
                />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
