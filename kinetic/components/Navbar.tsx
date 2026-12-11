"use client";

import { useState, useEffect } from "react";
import { useCart } from '@/context/CartContext';
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useLenis } from "lenis/react";
import Logo from "@/components/Logo";

const NAV_LINKS = [
  { label: "Home", href: "/", highlight: false },
  { label: "Shop", href: "/shop", highlight: false },
  { label: "KINETIC AI", href: "/studio-ai", highlight: true },
  { label: "Collections", href: "/collections", highlight: false },
  { label: "Journal", href: "/journal", highlight: false },
  { label: "About", href: "/about", highlight: false },
];

const SECONDARY_LINKS = [
  { label: "Command Center", href: "/account" },
  { label: "Shipping & Returns", href: "/shipping" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toggleCart, cartItems } = useCart();
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      document.body.style.overflow = "unset";
      lenis?.start();
      return;
    }

    document.body.style.overflow = "hidden";
    lenis?.stop();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
      lenis?.start();
    };
  }, [isMobileMenuOpen, lenis]);

  // Animation variants for staggered nav items
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: -20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as any, stiffness: 300, damping: 24 } }
  };

  return (
    <>
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300 font-sans border-b",
          isScrolled ? "bg-[#0B0C10]/80 backdrop-blur-md border-white/10 py-4" : "bg-transparent py-6 border-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          
          {/* Animated Logo */}
          <Link href="/" aria-label="KINETIC Home">
            <Logo size="md" animated />
          </Link>

          {/* Desktop Nav Links (Staggered) */}
          <motion.nav 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-[0.15em] text-neutral-400"
          >
            {NAV_LINKS.map((item) => (
              <motion.div key={item.label} variants={itemVariants}>
                {item.highlight ? (
                  <Link
                    href={item.href}
                    className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#007AFF]/10 border border-[#007AFF]/35 text-[#F5F5F7] hover:bg-[#007AFF] hover:border-[#007AFF] hover:text-white transition-all duration-300 shadow-[0_0_20px_rgba(0,122,255,0.18)]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] animate-pulse" />
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <Link href={item.href} className="relative group/link px-2 py-1">
                    <span className="group-hover/link:text-white transition-colors duration-300">{item.label}</span>
                    <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-kinetic-accent group-hover/link:w-full transition-all duration-300 ease-out" />
                    <span className="absolute inset-0 bg-kinetic-accent/10 blur-md opacity-0 group-hover/link:opacity-100 transition-opacity duration-300 -z-10 rounded-md" />
                  </Link>
                )}
              </motion.div>
            ))}
          </motion.nav>

          {/* End Actions (Search, Cart, Menu) */}
          <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.5, duration: 0.5 }}
             className="flex items-center gap-6"
          >
            <Link 
              href="/account"
              className="text-neutral-400 hover:text-kinetic-accent transition-colors hover:scale-110 duration-300 relative group"
              aria-label="Account"
            >
               <div className="absolute inset-0 bg-kinetic-accent/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 relative z-10">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </Link>

            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
              className="text-neutral-400 hover:text-kinetic-accent transition-colors hover:scale-110 duration-300 relative group cursor-pointer" 
              aria-label="Search"
            >
               <div className="absolute inset-0 bg-kinetic-accent/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 relative z-10">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </button>
            
            <button onClick={toggleCart} className="text-neutral-400 hover:text-white transition-colors relative group hover:scale-110 duration-300 cursor-pointer" aria-label="Cart">
               <div className="absolute inset-0 bg-white/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity rounded-full z-0" />
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 relative z-10">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
              {cartItems.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#007AFF] text-[9px] font-bold text-white border-2 border-[#0B0C10] shadow-[0_0_10px_rgba(0,122,255,0.5)] z-20">
                  {cartItems.reduce((acc, curr) => acc + curr.quantity, 0)}
                </span>
              )}
            </button>
            
            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label="Toggle menu"
              className="md:hidden text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              {isMobileMenuOpen ? (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </motion.div>
        </div>
      </motion.header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[150] md:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.nav
              data-lenis-prevent
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              aria-label="Mobile Navigation"
              className="relative w-full max-w-xs h-full bg-[#0B0C10] border-l border-white/10 shadow-2xl flex flex-col justify-between p-6 overflow-y-auto"
            >
              <div className="space-y-8">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <span className="text-xs font-mono uppercase tracking-[0.25em] text-neutral-400">
                    Navigation
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                    aria-label="Close menu"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <ul className="space-y-4">
                  {NAV_LINKS.map((item) => {
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            "block py-2 text-lg font-bold uppercase tracking-[0.2em] transition-colors",
                            isActive
                              ? "text-[#007AFF]"
                              : "text-[#F5F5F7] hover:text-[#007AFF]"
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-6 border-t border-white/10 space-y-3">
                  <span className="block text-[10px] font-mono uppercase tracking-[0.25em] text-neutral-500">
                    Support & Account
                  </span>
                  <ul className="space-y-2.5">
                    {SECONDARY_LINKS.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="block py-1 text-xs font-mono uppercase tracking-widest text-neutral-400 hover:text-white transition-colors"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    window.dispatchEvent(new CustomEvent("open-command-palette"));
                  }}
                  className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-xs font-mono uppercase tracking-widest text-neutral-300 hover:text-white transition-colors text-left flex items-center justify-between cursor-pointer"
                >
                  <span>Search Devices</span>
                  <span className="text-[#007AFF]">&rarr;</span>
                </button>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
