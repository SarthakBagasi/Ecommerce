"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLenis } from "lenis/react";

const SECTIONS = [
  { id: "shipping", label: "Global Shipping" },
  { id: "processing", label: "Order Processing" },
  { id: "returns", label: "Return Policy" },
  { id: "process", label: "How to Return" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

export default function ShippingPage() {
  const [activeSection, setActiveSection] = useState<SectionId>("shipping");
  const lenis = useLenis();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      {
        rootMargin: "-128px 0px -55% 0px",
        threshold: 0,
      }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: SectionId
  ) => {
    e.preventDefault();
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, { offset: -128 });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 bg-[#0A0A0A] text-[#F5F5F7] selection:bg-[#007AFF]/30">
      <div className="max-w-4xl mx-auto px-6 md:px-12 space-y-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-6"
        >
          <h1 className="text-4xl md:text-5xl font-mono uppercase tracking-widest text-white">Shipping & Returns</h1>
          <div className="w-16 h-[1px] bg-[#007AFF] mx-auto"></div>
          <p className="text-neutral-400 font-light text-lg max-w-2xl mx-auto">
            Our commitment to excellence extends to how your KINETIC gear is delivered and supported.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
            
            {/* Sidebar Navigation */}
            <div className="hidden md:block md:col-span-3">
              <div className="sticky top-32 space-y-4 border-l border-white/10 pl-6">
                {SECTIONS.map(({ id, label }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    onClick={(e) => handleNavClick(e, id)}
                    className={`block text-xs font-mono uppercase tracking-widest transition-colors ${
                      activeSection === id
                        ? "text-[#007AFF]"
                        : "text-neutral-500 hover:text-white"
                    }`}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>

            {/* Content Blocks */}
            <div className="md:col-span-9 space-y-16">
              
              <section id="shipping" className="scroll-mt-32 space-y-6">
                <h2 className="text-2xl font-mono uppercase tracking-widest text-white">Global Shipping</h2>
                <p className="text-neutral-400 font-light leading-relaxed">
                  KINETIC partners with premium logistics networks to ensure your accessories arrive securely and on time, no matter where you are in the world. We offer multiple tiers of shipping to accommodate your schedule.
                </p>
                
                <div className="bg-[#0B0C10] border border-white/10 rounded overflow-hidden">
                  <div className="grid grid-cols-3 p-4 border-b border-white/10 bg-white/5">
                    <div className="text-xs font-mono uppercase tracking-widest text-neutral-500">Method</div>
                    <div className="text-xs font-mono uppercase tracking-widest text-neutral-500">Estimated Time</div>
                    <div className="text-xs font-mono uppercase tracking-widest text-neutral-500 text-right">Cost</div>
                  </div>
                  <div className="grid grid-cols-3 p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <div className="text-sm font-light">Standard Courier</div>
                    <div className="text-sm font-light text-neutral-400">3-5 Business Days</div>
                    <div className="text-sm font-mono text-right text-white">Free over $100</div>
                  </div>
                  <div className="grid grid-cols-3 p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <div className="text-sm font-light">KINETIC Priority</div>
                    <div className="text-sm font-light text-neutral-400">2 Business Days</div>
                    <div className="text-sm font-mono text-right text-white">$15.00</div>
                  </div>
                  <div className="grid grid-cols-3 p-4 hover:bg-white/[0.02] transition-colors">
                    <div className="text-sm font-light">Overnight Secure</div>
                    <div className="text-sm font-light text-neutral-400">Next Business Day</div>
                    <div className="text-sm font-mono text-right text-white">$35.00</div>
                  </div>
                </div>
              </section>

              <section id="processing" className="scroll-mt-32 space-y-6">
                <h2 className="text-2xl font-mono uppercase tracking-widest text-white">Order Processing</h2>
                <p className="text-neutral-400 font-light leading-relaxed">
                  All orders placed before 2:00 PM (PST) are processed and dispatched on the same business day. Orders placed on weekends or public holidays will be processed on the next available business day. Once your order has been dispatched from our fulfillment center, you will receive a transmission containing your encrypted tracking details.
                </p>
              </section>

              <div className="w-full h-[1px] bg-white/10 my-12"></div>

              <section id="returns" className="scroll-mt-32 space-y-6">
                <h2 className="text-2xl font-mono uppercase tracking-widest text-white">The KINETIC Return Policy</h2>
                <p className="text-neutral-400 font-light leading-relaxed">
                  We engineer our products to the highest standards, but if you are not entirely satisfied with your purchase, KINETIC offers a comprehensive <span className="text-white font-medium">30-Day Evaluation Period</span>. 
                </p>
                <ul className="space-y-4 text-neutral-400 font-light">
                  <li className="flex items-start">
                    <span className="text-[#007AFF] mr-3 mt-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </span>
                    Items must be returned in their original, undamaged condition with all original packaging and accessories.
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#007AFF] mr-3 mt-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </span>
                    Return shipping costs are complimentary for domestic orders. International customers are responsible for return freight.
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#007AFF] mr-3 mt-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </span>
                    Refunds will be credited to the original payment method within 5-7 business days of our inspection team receiving the return.
                  </li>
                </ul>
              </section>

              <section id="process" className="scroll-mt-32 space-y-6">
                <div className="bg-[#0B0C10] border border-white/10 p-8 rounded">
                  <h3 className="text-lg font-mono uppercase tracking-widest text-white mb-4">How to Initiate a Return</h3>
                  <p className="text-neutral-400 font-light text-sm mb-6 leading-relaxed">
                    Log into your <a href="/account" className="text-[#007AFF] hover:underline">Command Center</a> and locate the order in your active history. Select the items you wish to return to automatically generate a prepaid shipping label.
                  </p>
                  <p className="text-neutral-500 font-mono text-xs uppercase tracking-widest">
                    For manual assistance, contact support@kinetic.studio
                  </p>
                </div>
              </section>

            </div>
          </div>
      </div>
    </div>
  );
}
