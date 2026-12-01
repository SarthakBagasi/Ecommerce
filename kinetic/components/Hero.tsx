"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track scroll progress within the 300vh container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Image Transformations (Synced with text sections)
  // Image 1: Hub
  const img1Opacity = useTransform(scrollYProgress, [0, 0.25, 0.35], [1, 1, 0]);
  const img1Scale = useTransform(scrollYProgress, [0, 0.35], [1, 1.15]);
  const img1Y = useTransform(scrollYProgress, [0, 0.35], [0, -40]);

  // Image 2: Stand
  const img2Opacity = useTransform(scrollYProgress, [0.25, 0.4, 0.6, 0.75], [0, 1, 1, 0]);
  const img2Scale = useTransform(scrollYProgress, [0.25, 0.75], [0.85, 1.15]);
  const img2Y = useTransform(scrollYProgress, [0.25, 0.75], [40, -40]);

  // Image 3: Sleeve
  const img3Opacity = useTransform(scrollYProgress, [0.65, 0.8, 1], [0, 1, 1]);
  const img3Scale = useTransform(scrollYProgress, [0.65, 1], [0.85, 1.1]);
  const img3Y = useTransform(scrollYProgress, [0.65, 1], [40, 0]);

  // Text Descriptions Crossfading Transformations with Blur
  const text1Opacity = useTransform(scrollYProgress, [0, 0.25, 0.35], [1, 1, 0]);
  const text1Y = useTransform(scrollYProgress, [0, 0.35], [0, -50]);
  const text1Filter = useTransform(scrollYProgress, [0, 0.25, 0.35], ["blur(0px)", "blur(0px)", "blur(12px)"]);

  const text2Opacity = useTransform(scrollYProgress, [0.25, 0.4, 0.6, 0.75], [0, 1, 1, 0]);
  const text2Y = useTransform(scrollYProgress, [0.25, 0.4, 0.6, 0.75], [50, 0, 0, -50]);
  const text2Filter = useTransform(scrollYProgress, [0.25, 0.4, 0.6, 0.75], ["blur(12px)", "blur(0px)", "blur(0px)", "blur(12px)"]);

  const text3Opacity = useTransform(scrollYProgress, [0.65, 0.8, 1], [0, 1, 1]);
  const text3Y = useTransform(scrollYProgress, [0.65, 0.8], [50, 0]);
  const text3Filter = useTransform(scrollYProgress, [0.65, 0.8, 1], ["blur(12px)", "blur(0px)", "blur(0px)"]);

  // Common mask for images to blend edges into the dark background
  const maskStyle = {
    WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 70%)',
    maskImage: 'radial-gradient(circle at center, black 40%, transparent 70%)'
  };

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-kinetic-bg text-kinetic-text">
      {/* Sticky container that stays in view while scrolling the 300vh */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center font-sans max-w-7xl mx-auto px-6">
        
        {/* Background gradient/glow effect */}
        <div className="absolute inset-0 bg-radial-gradient from-kinetic-accent/10 to-transparent opacity-50 pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center justify-between w-full h-full pt-20">
          
          {/* Images Area (Left Side) - Feathered Edges */}
          <div className="relative w-full md:w-1/2 h-[40vh] md:h-[70vh] flex items-center justify-center -mr-10 z-0">
             {/* Glowing backdrop for images */}
             <div className="absolute w-64 h-64 md:w-96 md:h-96 rounded-full bg-kinetic-accent/10 blur-[100px]" />
             
             {/* Image 1 */}
             <motion.img 
                src="/products/hub.png" 
                alt="KINETIC Core Hub"
                style={{ opacity: img1Opacity, scale: img1Scale, y: img1Y, ...maskStyle }}
                className="absolute max-w-xs md:max-w-md w-full object-contain filter drop-shadow-[0_20px_50px_rgba(0,122,255,0.2)]"
             />

             {/* Image 2 */}
             <motion.img 
                src="/products/stand.png" 
                alt="Eclipse Stand"
                style={{ opacity: img2Opacity, scale: img2Scale, y: img2Y, ...maskStyle }}
                className="absolute max-w-xs md:max-w-md w-full object-contain filter drop-shadow-[0_20px_50px_rgba(0,122,255,0.2)] pointer-events-none"
             />

             {/* Image 3 */}
             <motion.img 
                src="/products/sleeve.png" 
                alt="Kinetic Sleeve"
                style={{ opacity: img3Opacity, scale: img3Scale, y: img3Y, ...maskStyle }}
                className="absolute max-w-xs md:max-w-lg w-full object-contain filter drop-shadow-[0_20px_50px_rgba(0,122,255,0.2)] pointer-events-none"
             />
          </div>

          {/* Text Descriptions Area (Right Side) */}
          <div className="relative z-10 w-full md:w-1/2 h-40 flex items-center md:pl-16">
            
            {/* Text 1 */}
            <motion.div 
              style={{ opacity: text1Opacity, y: text1Y, filter: text1Filter }} 
              className="absolute inset-x-0 md:inset-0 flex flex-col justify-center text-center md:text-left"
            >
              <h1 className="text-4xl md:text-6xl font-light tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/50">
                Redefining <br className="hidden md:block"/> <span className="font-semibold text-kinetic-accent">Mobility.</span>
              </h1>
              <p className="text-lg md:text-xl text-neutral-400 font-light max-w-md mx-auto md:mx-0">
                Experience tech accessories stripped to their pure, essential form. Form meets function seamlessly.
              </p>
            </motion.div>

            {/* Text 2 */}
            <motion.div 
              style={{ opacity: text2Opacity, y: text2Y, filter: text2Filter }} 
              className="absolute inset-x-0 md:inset-0 flex flex-col justify-center text-center md:text-left pointer-events-none"
            >
              <h2 className="text-4xl md:text-6xl font-light tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/50">
                Engineered for <br className="hidden md:block"/> <span className="font-semibold text-kinetic-accent">Precision.</span>
              </h2>
              <p className="text-lg md:text-xl text-neutral-400 font-light max-w-md mx-auto md:mx-0">
                Every edge, every material chosen with absolute intent. Built to augment your daily workflow.
              </p>
            </motion.div>

            {/* Text 3 */}
            <motion.div 
              style={{ opacity: text3Opacity, y: text3Y, filter: text3Filter }} 
              className="absolute inset-x-0 md:inset-0 flex flex-col justify-center text-center md:text-left pointer-events-none"
            >
              <h2 className="text-4xl md:text-6xl font-light tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/50">
                Minimalist <br className="hidden md:block"/> <span className="font-semibold text-kinetic-accent">Perfection.</span>
              </h2>
              <p className="text-lg md:text-xl text-neutral-400 font-light max-w-md mx-auto md:mx-0">
                No distractions. Only what you need. Welcome to the new standard of premium tech.
              </p>
            </motion.div>

          </div>
        </div>

      </div>
    </section>
  );
}
