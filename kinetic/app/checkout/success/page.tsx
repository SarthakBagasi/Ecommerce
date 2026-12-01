"use client";

import Link from "next/link";

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center justify-center space-y-10 px-6 text-center pt-24">
      <div className="w-28 h-28 rounded-full bg-[#007AFF]/10 flex items-center justify-center shadow-[0_0_50px_rgba(0,122,255,0.2)]">
        <svg className="w-14 h-14 text-[#007AFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      
      <div className="space-y-6">
        <h1 className="text-4xl md:text-6xl font-mono tracking-tighter">
          PAYMENT SUCCESSFUL
        </h1>
        <p className="text-lg text-gray-400 max-w-lg mx-auto leading-relaxed">
          The transaction was completed securely. Welcome to the future of mobility. 
          Your KINETIC order is being processed.
        </p>
      </div>

      <Link 
        href="/"
        className="px-8 py-4 rounded-xl border border-white/20 hover:border-[#007AFF] hover:bg-[#007AFF]/10 transition-all duration-300 tracking-widest uppercase text-sm font-bold shadow-lg"
      >
        Return to Storefront
      </Link>
    </div>
  );
}
