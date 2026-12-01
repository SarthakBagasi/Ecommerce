"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const panels = [
  {
    type: "intro" as const,
  },
  {
    type: "image" as const,
    image: "/internals/chip-macro.jpg",
    label: "GaN Power Architecture",
    title: "Third-Gen GaN Chips",
    description:
      "Our proprietary gallium nitride transistors operate at 3× the frequency of silicon, delivering 140W in a form factor 60% smaller than conventional chargers.",
    stat: "94.5%",
    statLabel: "Peak Efficiency",
  },
  {
    type: "image" as const,
    image: "/internals/circuit-board.jpg",
    label: "Intelligent Routing",
    title: "Smart Power Delivery",
    description:
      "A custom ASIC continuously monitors each port, dynamically reallocating power in real-time. No wasted energy. Every electron, directed.",
    stat: "< 0.3ms",
    statLabel: "Switching Latency",
  },
  {
    type: "image" as const,
    image: "/internals/heatsink.jpg",
    label: "Thermal Engineering",
    title: "Precision Heat Dissipation",
    description:
      "CNC-milled aluminum heat sinks with micro-fin arrays and copper vapor chambers maintain thermals under sustained load. Fanless. Silent.",
    stat: "42°C",
    statLabel: "Max Surface Temp",
  },
];

export default function PrecisionInternals() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Map vertical scroll to horizontal translation
  // 4 panels: we translate from 0% to -75% (3/4 of the total width)
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);

  // Progress bar width
  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  // Intro panel fades out as we start scrolling
  const introOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const introScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.9]);

  return (
    <section
      ref={containerRef}
      className="relative bg-kinetic-bg"
      style={{ height: "400vh" }}
    >
      {/* Sticky wrapper */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Progress bar */}
        <div className="absolute top-0 left-0 right-0 z-50 h-[2px] bg-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-[#007AFF] to-cyan-400"
            style={{ width: progressWidth }}
          />
        </div>

        {/* Section label - top left */}
        <motion.div
          className="absolute top-8 left-8 z-40 flex items-center gap-3"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <div className="w-2 h-2 rounded-full bg-[#007AFF] shadow-[0_0_10px_rgba(0,122,255,0.6)]" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-neutral-500 font-semibold">
            Precision Internals
          </span>
        </motion.div>

        {/* Horizontal sliding track */}
        <motion.div
          className="flex h-full"
          style={{ x, width: "400vw" }}
        >
          {/* Panel 0: Intro */}
          <div className="relative w-screen h-full flex items-center justify-center flex-shrink-0">
            {/* Background grid pattern */}
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
                backgroundSize: "60px 60px",
              }}
            />
            {/* Radial glow */}
            <div className="absolute w-[600px] h-[600px] rounded-full bg-[#007AFF]/5 blur-[150px]" />

            <motion.div
              className="relative z-10 text-center max-w-3xl mx-auto px-8"
              style={{ opacity: introOpacity, scale: introScale }}
            >
              <p className="text-[10px] uppercase tracking-[0.4em] text-[#007AFF] font-bold mb-6">
                Beyond The Surface
              </p>
              <h2 className="text-5xl md:text-7xl font-light tracking-tight text-white mb-6 leading-[1.1]">
                It&apos;s what&apos;s{" "}
                <span className="font-semibold bg-clip-text text-transparent bg-gradient-to-r from-[#007AFF] to-cyan-400">
                  inside
                </span>{" "}
                that counts.
              </h2>
              <p className="text-lg md:text-xl text-neutral-400 font-light max-w-xl mx-auto mb-10">
                Every KINETIC product is engineered from the silicon up. Scroll
                to inspect the internals.
              </p>
              <div className="flex items-center justify-center gap-2 text-neutral-500">
                <span className="text-xs uppercase tracking-widest">Scroll</span>
                <motion.svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  animate={{ x: [0, 6, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </motion.svg>
              </div>
            </motion.div>
          </div>

          {/* Image Panels */}
          {panels
            .filter((p) => p.type === "image")
            .map((panel, i) => (
              <div
                key={i}
                className="relative w-screen h-full flex items-center flex-shrink-0 overflow-hidden"
              >
                {/* Full-bleed background image with overlay */}
                <div className="absolute inset-0">
                  <img
                    src={panel.image}
                    alt={panel.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Dark overlay gradient — heavier on the text side */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C10]/95 via-[#0B0C10]/70 to-[#0B0C10]/40" />
                  {/* Bottom fade */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-transparent to-[#0B0C10]/30" />
                </div>

                {/* Content */}
                <div className="relative z-10 w-full max-w-7xl mx-auto px-8 md:px-16 flex flex-col md:flex-row items-center gap-12 md:gap-20">
                  {/* Text side */}
                  <div className="flex-1 max-w-lg">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-cyan-400 font-bold mb-4 drop-shadow-[0_0_8px_rgba(0,255,255,0.3)]">
                      {panel.label}
                    </p>
                    <h3 className="text-3xl md:text-5xl font-light tracking-tight text-white mb-6 leading-[1.15]">
                      {panel.title}
                    </h3>
                    <p className="text-neutral-400 font-light text-base md:text-lg leading-relaxed mb-8">
                      {panel.description}
                    </p>

                    {/* Stat callout */}
                    <div className="flex items-end gap-4 border-t border-white/10 pt-6">
                      <span className="text-4xl md:text-5xl font-mono font-bold text-white tracking-tight">
                        {panel.stat}
                      </span>
                      <span className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-semibold pb-2">
                        {panel.statLabel}
                      </span>
                    </div>
                  </div>

                  {/* Visual accent — floating image card on right */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_80px_rgba(0,122,255,0.1)]">
                      <img
                        src={panel.image}
                        alt={panel.title}
                        className="w-full h-full object-cover"
                      />
                      {/* Subtle scan-line overlay */}
                      <div
                        className="absolute inset-0 opacity-[0.04] pointer-events-none"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.05) 2px, rgba(255,255,255,0.05) 4px)",
                        }}
                      />
                      {/* Corner accent */}
                      <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-[#007AFF]/50 rounded-tr-lg" />
                      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-[#007AFF]/50 rounded-bl-lg" />
                    </div>
                  </div>
                </div>

                {/* Panel index indicator */}
                <div className="absolute bottom-8 right-8 z-20 flex items-center gap-3">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-600 font-mono">
                    {String(i + 1).padStart(2, "0")} / 03
                  </span>
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((dot) => (
                      <div
                        key={dot}
                        className={`w-1.5 h-1.5 rounded-full ${
                          dot === i
                            ? "bg-[#007AFF] shadow-[0_0_6px_rgba(0,122,255,0.6)]"
                            : "bg-white/15"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
        </motion.div>
      </div>
    </section>
  );
}
