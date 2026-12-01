"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const FAQ_ITEMS = [
  {
    category: "Hardware & Compatibility",
    question: "Are KINETIC hubs and chargers compatible with MacBook Pro, iPad Pro, and Windows laptops?",
    answer:
      "Yes. All KINETIC hubs, docks, and GaN chargers follow USB-C Power Delivery and Thunderbolt 4 / USB4 specifications, supporting macOS, Windows, iPadOS, Linux, and handheld devices such as Steam Deck.",
  },
  {
    category: "Hardware & Compatibility",
    question: "What makes KINETIC Volt Charger GaN technology different from standard silicon chargers?",
    answer:
      "Gallium Nitride (GaN) semiconductors operate at higher switching frequencies with significantly lower heat dissipation, allowing our 140W charger to stay roughly 40% smaller while sustaining full multi-device output without throttling.",
  },
  {
    category: "Orders & Payments",
    question: "Why are storefront prices shown in USD ($) while Razorpay charges in INR (₹)?",
    answer:
      "KINETIC lists all catalog pricing in USD for global consistency and automatically converts your order total to INR at checkout so domestic UPI, cards, and NetBanking work seamlessly through Razorpay.",
  },
  {
    category: "Orders & Payments",
    question: "Do I need an account to place an order?",
    answer:
      "Yes. Signing in secures your cart, links every purchase to your Order History in the Command Center, and automatically registers your 2-year hardware warranty inside your Digital Vault.",
  },
  {
    category: "Shipping & Returns",
    question: "How fast are orders dispatched and how do returns work?",
    answer:
      "Orders placed before 2:00 PM PST ship the same business day, with complimentary standard courier shipping on orders over $100. Every item includes a 30-Day Evaluation Period for full refunds if returned in original condition.",
  },
  {
    category: "Warranty & Support",
    question: "How do I check my warranty status or request a replacement?",
    answer:
      "Open your Account Command Center and select the Digital Vault tab to view active 2-year warranties for every device you have ordered. To start a claim, reach out via our Contact page with your order number.",
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen pt-32 pb-24 bg-[#0A0A0A] text-[#F5F5F7] selection:bg-[#007AFF]/30">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center space-y-6 mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-mono uppercase tracking-widest text-white">
            Frequently Asked Questions
          </h1>
          <div className="w-16 h-[1px] bg-[#007AFF] mx-auto" />
          <p className="text-neutral-400 font-light text-lg max-w-xl mx-auto">
            Technical details, order logistics, and support answers for KINETIC hardware.
          </p>
        </motion.div>

        <div className="space-y-4">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.question}
                className="bg-[#0B0C10] border border-white/10 rounded overflow-hidden transition-colors hover:border-white/20"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full text-left p-6 flex items-start justify-between gap-4 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div>
                    <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-[#007AFF] mb-2">
                      {item.category}
                    </span>
                    <h2 className="text-base md:text-lg font-medium text-white">
                      {item.question}
                    </h2>
                  </div>
                  <span className="text-[#007AFF] font-mono text-xl leading-none mt-1 flex-shrink-0">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 pt-0 text-sm md:text-base text-neutral-400 font-light leading-relaxed border-t border-white/5 pt-4">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-16 bg-[#0B0C10] border border-white/10 rounded p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="font-mono text-sm uppercase tracking-widest text-white mb-2">
              Still need assistance?
            </h3>
            <p className="text-sm text-neutral-400 font-light">
              Our engineering support team responds within 24 hours.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/shipping"
              className="px-5 py-3 border border-white/15 hover:border-white/40 text-xs font-mono uppercase tracking-widest text-neutral-300 hover:text-white rounded transition-colors"
            >
              Shipping & Returns
            </Link>
            <Link
              href="/contact"
              className="px-5 py-3 bg-[#007AFF] hover:bg-blue-600 text-xs font-mono uppercase tracking-widest text-white font-bold rounded transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
