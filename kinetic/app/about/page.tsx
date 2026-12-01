'use client';
import { motion } from "framer-motion";
import Link from 'next/link';
export default function AboutPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-kinetic-bg text-[#F5F5F7] selection:bg-[#007AFF]/30">
      
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 mb-32 md:mb-48">
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ duration: 1 }}
           className="border-b border-white/10 pb-8 mb-16"
        >
          <h1 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#007AFF] mb-4">Philosophy</h1>
          <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-none">Engineered<br/>Simplicity.</h2>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-12"
        >
          <p className="text-xl md:text-2xl font-light text-neutral-300 leading-snug">
            We believe that your tools should never demand your attention. They should disappear into the background, providing uninterrupted utility.
          </p>
          <div className="space-y-6 text-neutral-400 font-light md:pl-12 border-l border-white/5">
            <p>
              Founded in 2024, KINETIC was born from a frustration with the modern workspace. Desks were cluttered with failing adapters, glowing logos, and rapidly degrading cables. 
            </p>
            <p>
              Our mission is to build the final peripherals you will ever need. Brutalist in aesthetics, aerospace-grade in construction, and absolute in their performance.
            </p>
          </div>
        </motion.div>
      </section>

      {/* Materials Section */}
      <section className="bg-neutral-900 border-y border-white/5 py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-16 md:mb-24"
          >
            <div className="inline-block border border-white/20 text-[#F5F5F7] text-[10px] uppercase tracking-[0.2em] px-3 py-1 mb-6">
              The Blueprint
            </div>
            <h3 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter">Material Truth</h3>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-8">
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-6"
            >
              <div className="h-[1px] w-full bg-[#007AFF] mb-8" />
              <div className="text-5xl font-black text-white/5">01</div>
              <h4 className="text-2xl font-bold uppercase tracking-wider">Ballistic Nylon</h4>
              <p className="text-neutral-400 font-light leading-relaxed">
                Originally developed for military flak jackets. We wrap our cables and sleeves in a dense, abrasive-resistant 1680D weave to eliminate fraying and structural decay over time.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-6"
            >
              <div className="h-[1px] w-full bg-[#007AFF] mb-8" />
              <div className="text-5xl font-black text-white/5">02</div>
              <h4 className="text-2xl font-bold uppercase tracking-wider">Matte Obsidian Finish</h4>
              <p className="text-neutral-400 font-light leading-relaxed">
                Every aluminum housing is subjected to a deep-anodization process. The result is an obsidian black finish that rejects fingerprints, disperses heat rapidly, and absorbs light.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-6"
            >
              <div className="h-[1px] w-full bg-[#007AFF] mb-8" />
              <div className="text-5xl font-black text-white/5">03</div>
              <h4 className="text-2xl font-bold uppercase tracking-wider">High-Density Capacitors</h4>
              <p className="text-neutral-400 font-light leading-relaxed">
                By sourcing tier-1 solid state capacitors, we guarantee stable voltage regulation under maximum load, significantly extending the lifespan of connected hardware.
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-32 flex flex-col items-center justify-center text-center px-6">
         <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
         >
           <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-8">Equip Your Setup</h3>
           <Link href="/shop" className="px-12 py-4 bg-[#007AFF] text-white font-bold text-xs uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-colors duration-500">
             Enter Store
           </Link>
         </motion.div>
      </section>

    </div>
  );
}
