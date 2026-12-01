"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const TERMS_SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "By accessing or purchasing from KINETIC Studios, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree with these terms, please discontinue use of the platform.",
    ],
  },
  {
    title: "2. Accounts & Access",
    body: [
      "An authenticated account is required to add items to your cart, access checkout, and complete payments. You are responsible for safeguarding your login credentials and all activity performed under your account.",
    ],
  },
  {
    title: "3. Pricing, Currency & Payments",
    body: [
      "All catalog prices on KINETIC are listed in US Dollars (USD). At checkout, your verified order total is transparently converted to Indian Rupees (INR) and processed securely via Razorpay.",
      "Orders are confirmed only after server-side signature verification succeeds. KINETIC reserves the right to cancel or refund orders in the event of pricing errors or payment verification failure.",
    ],
  },
  {
    title: "4. Shipping, Returns & Warranty",
    body: [
      "Delivery timelines, shipping tiers, and our 30-Day Evaluation Period return policy are governed by our Shipping & Returns policy. Hardware defects are covered under our 2-Year Limited Hardware Warranty.",
    ],
  },
  {
    title: "5. Intellectual Property & Limitation of Liability",
    body: [
      "All industrial designs, product photography, software, trademarks, and editorial content on this site belong to KINETIC Studios. To the maximum extent permitted by law, KINETIC Studios is not liable for indirect or consequential damages arising from hardware misuse.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-[#0A0A0A] text-[#F5F5F7] selection:bg-[#007AFF]/30">
      <div className="max-w-3xl mx-auto px-6 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center space-y-6"
        >
          <h1 className="text-4xl md:text-5xl font-mono uppercase tracking-widest text-white">
            Terms of Service
          </h1>
          <div className="w-16 h-[1px] bg-[#007AFF] mx-auto" />
          <p className="text-neutral-400 font-light text-base max-w-xl mx-auto">
            Last updated: November 2026. Governing conditions for using the KINETIC Studios platform and purchasing hardware.
          </p>
        </motion.div>

        <div className="space-y-8">
          {TERMS_SECTIONS.map((section) => (
            <section
              key={section.title}
              className="bg-[#0B0C10] border border-white/10 rounded p-6 md:p-8 space-y-4"
            >
              <h2 className="font-mono text-base uppercase tracking-widest text-[#007AFF]">
                {section.title}
              </h2>
              <div className="space-y-3">
                {section.body.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm md:text-base text-neutral-400 font-light leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/shipping"
            className="px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono uppercase tracking-widest text-white rounded transition-colors"
          >
            Shipping & Returns
          </Link>
          <Link
            href="/warranty"
            className="px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono uppercase tracking-widest text-white rounded transition-colors"
          >
            Warranty Policy
          </Link>
          <Link
            href="/contact"
            className="px-5 py-3 bg-[#007AFF] hover:bg-blue-600 text-xs font-mono uppercase tracking-widest text-white font-bold rounded transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
