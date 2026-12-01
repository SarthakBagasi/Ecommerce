"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const COVERAGE_ITEMS = [
  {
    title: "2-Year Hardware Protection",
    description:
      "Every KINETIC hub, dock, charger, stand, and cable is covered for 24 months from the original purchase date against defects in materials and workmanship.",
  },
  {
    title: "Thermal & Power Integrity",
    description:
      "Covers GaN power delivery failures, voltage regulation faults, Thunderbolt/USB-C port loss, and internal controller degradation under normal operating loads.",
  },
  {
    title: "Anodized Chassis & Connectors",
    description:
      "Covers structural failures in CNC-machined aluminum housings, braided cable strain reliefs, and magnetic alignment rings.",
  },
  {
    title: "Automatic Digital Vault Registration",
    description:
      "Purchases made with your KINETIC account are automatically logged in your Digital Vault with no paper receipts or manual serial registration needed.",
  },
];

export default function WarrantyPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-[#0A0A0A] text-[#F5F5F7] selection:bg-[#007AFF]/30">
      <div className="max-w-4xl mx-auto px-6 md:px-12 space-y-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center space-y-6"
        >
          <h1 className="text-4xl md:text-5xl font-mono uppercase tracking-widest text-white">
            Warranty Information
          </h1>
          <div className="w-16 h-[1px] bg-[#007AFF] mx-auto" />
          <p className="text-neutral-400 font-light text-lg max-w-2xl mx-auto">
            Engineered to outlast device generations and backed by a standard 2-Year Limited Hardware Warranty.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {COVERAGE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="bg-[#0B0C10] border border-white/10 rounded p-6 space-y-3"
            >
              <h2 className="font-mono text-sm uppercase tracking-widest text-[#007AFF]">
                {item.title}
              </h2>
              <p className="text-sm text-neutral-400 font-light leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <section className="bg-[#0B0C10] border border-white/10 rounded p-8 space-y-6">
          <h2 className="text-xl font-mono uppercase tracking-widest text-white">
            What Is Not Covered
          </h2>
          <ul className="space-y-3 text-sm text-neutral-400 font-light">
            <li>• Cosmetic wear such as minor surface scratches or normal cable patina over time.</li>
            <li>• Damage caused by liquid submersion, accidental drops, lightning surges, or misuse outside rated specifications.</li>
            <li>• Hardware modified, opened, or repaired by unauthorized third parties.</li>
          </ul>
        </section>

        <section className="bg-[#0B0C10] border border-white/10 rounded p-8 space-y-6">
          <h2 className="text-xl font-mono uppercase tracking-widest text-white">
            How to File a Warranty Claim
          </h2>
          <ol className="space-y-3 text-sm text-neutral-400 font-light list-decimal list-inside">
            <li>
              Sign in to your{" "}
              <Link href="/account" className="text-[#007AFF] hover:underline">
                Account Command Center
              </Link>{" "}
              and verify your device under the <span className="text-white">Digital Vault</span> tab.
            </li>
            <li>
              Note your Razorpay Order ID and describe the issue on our{" "}
              <Link href="/contact" className="text-[#007AFF] hover:underline">
                Contact page
              </Link>{" "}
              (or email <span className="text-white font-mono">support@kinetic.studio</span>).
            </li>
            <li>
              Once verified, our team issues a prepaid return label and dispatches a replacement unit immediately upon inspection.
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
