'use client';
import { motion } from "framer-motion";
import Link from "next/link";

export default function CollectionsPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-kinetic-bg text-kinetic-text selection:bg-kinetic-accent/30 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-20 text-center"
        >
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-widest text-[#F5F5F7]">Curated Setups</h1>
          <p className="mt-4 text-neutral-400 font-light text-sm tracking-widest uppercase">Ecosystems designed for flow state</p>
        </motion.div>

        {/* The Desk Zero Collection */}
        <section className="mb-32 flex flex-col lg:flex-row items-center gap-12 lg:gap-24 relative">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1 }}
            className="w-full lg:w-1/2 aspect-square md:aspect-[4/3] bg-neutral-900 border border-white/5 relative overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-tr from-black/60 to-transparent z-10" />
             <img src="/images/desk_zero.png" alt="Desk Zero Collection" className="absolute inset-0 w-full h-full object-cover opacity-80" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, delay: 0.2 }}
            className="w-full lg:w-1/2 space-y-6"
          >
            <div className="inline-block border border-[#007AFF]/30 text-[#007AFF] text-[10px] uppercase tracking-[0.2em] px-3 py-1 rounded">
              Stationary Focus
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold uppercase tracking-wider text-[#F5F5F7]">The Desk Zero Collection</h2>
            <p className="text-neutral-400 leading-relaxed font-light">
              An uncompromising hub-centric ecosystem designed to eliminate cord clutter and maximize stationary productivity. Features the 100W Thunderbolt Pro Dock at its core, seamlessly delivering power and quad-display data.
            </p>
            <Link
              href="/shop?collection=desk-zero"
              className="inline-block mt-4 px-8 py-3 bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-[#007AFF] hover:text-white transition-all duration-500"
            >
              Explore Collection
            </Link>
          </motion.div>
        </section>

        {/* The Nomad Pack */}
        <section className="flex flex-col lg:flex-row-reverse items-center gap-12 lg:gap-24 relative">
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1 }}
            className="w-full lg:w-1/2 aspect-square md:aspect-[4/3] bg-neutral-900 border border-white/5 relative overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-bl from-black/60 to-transparent z-10" />
             <img src="/images/nomad_pack.png" alt="Nomad Pack" className="absolute inset-0 w-full h-full object-cover opacity-80" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, delay: 0.2 }}
            className="w-full lg:w-1/2 space-y-6 lg:text-right"
          >
            <div className="inline-block border border-[#007AFF]/30 text-[#007AFF] text-[10px] uppercase tracking-[0.2em] px-3 py-1 rounded lg:ml-auto">
              Travel Power
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold uppercase tracking-wider text-[#F5F5F7]">The Nomad Pack</h2>
            <p className="text-neutral-400 leading-relaxed font-light">
              Engineered for the modern transient. The Nomad Pack combines high-density GaN charging, ballistic nylon protection, and ultra-durable braided cables. Everything you need to work from airports, cafes, and anywhere in between.
            </p>
            <div className="flex justify-start lg:justify-end">
              <Link
                href="/shop?collection=nomad-pack"
                className="inline-block mt-4 px-8 py-3 bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-[#007AFF] hover:text-white transition-all duration-500"
              >
                Explore Collection
              </Link>
            </div>
          </motion.div>
        </section>

      </div>
    </div>
  );
}
