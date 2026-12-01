"use client";

import { motion } from "framer-motion";
import { useState } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    
    // Simulate network request
    setTimeout(() => {
      setStatus("success");
    }, 1500);
  };

  return (
    <div className="min-h-screen pt-32 pb-16 bg-[#0A0A0A] text-[#F5F5F7] selection:bg-[#007AFF]/30 flex items-center justify-center">
      <div className="w-full max-w-6xl mx-auto px-6 md:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl mx-auto"
        >
          {/* Form */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-mono uppercase tracking-widest mb-4">Get in Touch</h1>
              <p className="text-neutral-400 font-light text-lg">
                Have a question about a product, your order, or just want to say hello? Drop us a line.
              </p>
            </div>

            {status === "success" ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-500/10 border border-green-500/30 p-8 rounded text-center space-y-4"
              >
                <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-mono uppercase tracking-widest text-green-500">Message Received</h3>
                <p className="text-neutral-400 font-light">
                  Thank you for reaching out. A KINETIC representative will respond within 24 hours.
                </p>
                <button 
                  onClick={() => setStatus("idle")}
                  className="mt-6 px-6 py-2 text-xs uppercase tracking-widest text-neutral-400 hover:text-white transition-colors"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-neutral-500 font-mono">First Name</label>
                    <input 
                      required
                      type="text" 
                      className="w-full bg-[#0B0C10] border border-white/10 rounded px-4 py-3 focus:outline-none focus:border-[#007AFF] transition-colors font-light text-sm"
                      placeholder="Jane"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-neutral-500 font-mono">Last Name</label>
                    <input 
                      required
                      type="text" 
                      className="w-full bg-[#0B0C10] border border-white/10 rounded px-4 py-3 focus:outline-none focus:border-[#007AFF] transition-colors font-light text-sm"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-neutral-500 font-mono">Email Address</label>
                  <input 
                    required
                    type="email" 
                    className="w-full bg-[#0B0C10] border border-white/10 rounded px-4 py-3 focus:outline-none focus:border-[#007AFF] transition-colors font-light text-sm"
                    placeholder="jane@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-neutral-500 font-mono">Message</label>
                  <textarea 
                    required
                    rows={5}
                    className="w-full bg-[#0B0C10] border border-white/10 rounded px-4 py-3 focus:outline-none focus:border-[#007AFF] transition-colors font-light text-sm resize-none"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full py-4 bg-white text-black font-mono text-sm uppercase tracking-widest font-bold rounded hover:bg-neutral-200 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === "submitting" ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Transmitting...</span>
                    </>
                  ) : (
                    <span>Send Message</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
