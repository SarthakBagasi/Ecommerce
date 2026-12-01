"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const POLICY_SECTIONS = [
  {
    title: "1. Information We Collect",
    body: [
      "Account Data: When you create an account or sign in via email or Google OAuth, we collect your email address and optional profile details (such as display name and avatar) through Supabase Authentication.",
      "Order & Fulfillment Data: When you complete a purchase, we store your order items, shipping address, and Razorpay transaction references (order ID and payment ID) so you can view orders and warranties in your Command Center.",
      "Payment Security: All payment details (cards, UPI, NetBanking) are processed directly by Razorpay over encrypted channels. KINETIC never stores raw card numbers, CVVs, or banking credentials on our servers.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    body: [
      "To authenticate your session, protect your shopping cart and checkout flow, and associate orders with your Digital Vault warranty records.",
      "To process, ship, and support hardware orders and respond to support inquiries submitted through our Contact form.",
      "To maintain platform security, prevent fraudulent transactions, and verify payment signatures server-side.",
    ],
  },
  {
    title: "3. Third-Party Services",
    body: [
      "We rely on trusted infrastructure providers strictly to operate the store: Supabase (authentication and encrypted database storage) and Razorpay (payment processing). We never sell, rent, or trade your personal information to third-party advertisers.",
    ],
  },
  {
    title: "4. Cookies & Session Management",
    body: [
      "KINETIC uses essential HTTP cookies strictly for maintaining your authenticated Supabase session across pages and protecting private routes such as your Command Center and Checkout.",
    ],
  },
  {
    title: "5. Your Rights & Contact",
    body: [
      "You can review or update your display name and shipping address anytime in your Account Settings. To request account deletion or data export, contact support@kinetic.studio.",
    ],
  },
];

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>
          <div className="w-16 h-[1px] bg-[#007AFF] mx-auto" />
          <p className="text-neutral-400 font-light text-base max-w-xl mx-auto">
            Last updated: November 2026. How KINETIC Studios collects, protects, and manages your personal data.
          </p>
        </motion.div>

        <div className="space-y-8">
          {POLICY_SECTIONS.map((section) => (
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

        <div className="text-center pt-4">
          <Link
            href="/contact"
            className="inline-block px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono uppercase tracking-widest text-white rounded transition-colors"
          >
            Contact Privacy Support
          </Link>
        </div>
      </div>
    </div>
  );
}
