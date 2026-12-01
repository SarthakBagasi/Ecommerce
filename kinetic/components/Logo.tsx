"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type LogoProps = {
  size?: "sm" | "md";
  showStudios?: boolean;
  animated?: boolean;
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-10 h-10 flex-shrink-0", className)}
      aria-hidden="true"
    >
      {/* Top-left monolith blade */}
      <path d="M20 34L34 16V38L20 50V34Z" fill="#F5F5F7" />

      {/* Main kinetic swept K blades */}
      <path
        d="M20 55L80 16L65 29L40 50L80 85L65 80L34 56V69L20 85V55Z"
        fill="#F5F5F7"
      />

      {/* Electric blue upper blade accent */}
      <path d="M54 41L69 28L65 36L57 44L54 41Z" fill="#007AFF" />

      {/* Electric blue energy node */}
      <path d="M48 50L53 45L58 50L53 55L48 50Z" fill="#007AFF" />
    </svg>
  );
}

export default function Logo({
  size = "md",
  showStudios = true,
  animated = false,
}: LogoProps) {
  const iconSize = size === "sm" ? "w-8 h-8" : "w-10 h-10";
  const titleSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <div className="flex items-center gap-3 group relative">
      {animated && (
        <div className="absolute -inset-2 bg-kinetic-accent/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      )}

      {animated ? (
        <motion.div
          whileHover={{ scale: 1.08 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="relative flex items-center justify-center"
        >
          <LogoMark
            className={cn(
              iconSize,
              "drop-shadow-[0_0_12px_rgba(0,122,255,0.2)] group-hover:drop-shadow-[0_0_18px_rgba(0,122,255,0.55)] transition-all duration-300"
            )}
          />
        </motion.div>
      ) : (
        <LogoMark
          className={cn(
            iconSize,
            "drop-shadow-[0_0_10px_rgba(0,122,255,0.2)] group-hover:drop-shadow-[0_0_16px_rgba(0,122,255,0.5)] transition-all duration-300"
          )}
        />
      )}

      <div className="flex flex-col">
        <span
          className={cn(
            titleSize,
            "tracking-[0.2em] font-bold uppercase bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/50 group-hover:from-kinetic-accent group-hover:to-white transition-all duration-500"
          )}
        >
          Kinetic
        </span>
        {showStudios && (
          <span className="text-[0.55rem] tracking-[0.3em] font-light text-neutral-500 uppercase -mt-1 group-hover:text-kinetic-accent/80 transition-colors duration-500">
            Studios
          </span>
        )}
      </div>
    </div>
  );
}
