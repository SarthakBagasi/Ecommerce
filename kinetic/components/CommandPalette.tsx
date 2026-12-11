'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';

const compatibilityData = [
  {
    device: 'MacBook Pro 16 M3',
    keywords: ['macbook', 'macbook pro', 'apple laptop', 'm3', '16'],
    recommends: ['KINETIC Core Hub', 'Volt Charger', 'Kinetic Sleeve 14"']
  },
  {
    device: 'iPhone 15 Pro',
    keywords: ['iphone', 'apple phone', '15 pro', 'ios'],
    recommends: ['Magnetic Power Bank', 'MagSafe Obsidian Stand', 'Volt Charger']
  },
  {
    device: 'Steam Deck',
    keywords: ['steam deck', 'handheld', 'valve', 'gaming'],
    recommends: ['Volt Charger', 'Aura Cable', 'Nano Travel Hub']
  },
  {
    device: 'iPad Pro',
    keywords: ['ipad', 'tablet', 'apple tablet', 'pro'],
    recommends: ['Nano Travel Hub', 'Magnetic Power Bank', 'Eclipse Stand']
  },
  {
    device: 'ThinkPad X1 Carbon',
    keywords: ['thinkpad', 'lenovo', 'x1 carbon', 'pc laptop'],
    recommends: ['KINETIC Core Hub', 'Volt Charger', 'Kinetic Desk Mat XL']
  }
];

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();
  const lenis = useLenis();

  const filteredResults = query
    ? compatibilityData.filter(item => 
        item.device.toLowerCase().includes(query.toLowerCase()) ||
        item.keywords.some(kw => kw.includes(query.toLowerCase()))
      )
    : [];

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (!isOpen) return;

      if (e.key === 'Escape') {
        setIsOpen(false);
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filteredResults.length);
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filteredResults.length) % filteredResults.length);
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredResults.length > 0 && filteredResults[activeIndex]) {
          handleSelect(filteredResults[activeIndex]);
        }
      }
    };

    const handleOpenEvent = () => setIsOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-command-palette', handleOpenEvent);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleOpenEvent);
    };
  }, [isOpen, filteredResults, activeIndex, router]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      lenis?.stop();
      setQuery('');
    } else {
      document.body.style.overflow = 'unset';
      lenis?.start();
    }
    return () => {
      document.body.style.overflow = 'unset';
      lenis?.start();
    };
  }, [isOpen, lenis]);

  const handleSelect = (result: any = filteredResults[activeIndex]) => {
    if (!result) {
      setIsOpen(false);
      router.push('/shop');
      return;
    }
    setIsOpen(false);
    router.push(`/shop?recommended_for=${encodeURIComponent(result.device)}&products=${encodeURIComponent(result.recommends.join(','))}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 pt-[10vh] items-start">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2, type: 'spring', bounce: 0 }}
            className="relative w-full max-w-2xl bg-[#0B0C10] border border-white/10 rounded-xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="flex items-center border-b border-white/10 px-4 py-4">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-neutral-400 mr-3">
                 <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              <input 
                type="text" 
                placeholder="Search your device (e.g., MacBook, iPhone)..." 
                className="flex-1 bg-transparent border-none outline-none text-[#F5F5F7] placeholder:text-neutral-500 text-lg"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="hidden sm:flex items-center gap-1 text-xs text-neutral-500 bg-white/5 px-2 py-1 rounded">
                <kbd className="font-sans">ESC</kbd>
              </div>
            </div>

            <div data-lenis-prevent className="max-h-[60vh] overflow-y-auto p-2">
              {!query && (
                <div className="p-6 text-center space-y-4">
                  <p className="text-neutral-500 text-sm">
                    Type a device name (e.g., MacBook, iPhone) or launch our AI Copilot &amp; Desk Audit.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/studio-ai');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#007AFF]/15 hover:bg-[#007AFF] border border-[#007AFF]/40 text-[#007AFF] hover:text-white text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    <span>Open KINETIC Studio AI</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              )}

              {query && filteredResults.length === 0 && (
                <div className="p-6 text-center space-y-4">
                  <p className="text-neutral-500 text-sm">
                    No preset device found matching &quot;{query}&quot;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/studio-ai');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#007AFF]/15 hover:bg-[#007AFF] border border-[#007AFF]/40 text-[#007AFF] hover:text-white text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    <span>Ask KINETIC Studio AI Instead</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              )}

              {query && filteredResults.length > 0 && (
                <div className="space-y-2">
                  {filteredResults.map((result, index) => (
                    <div 
                      key={result.device} 
                      onClick={() => handleSelect(result)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`group p-4 rounded-lg cursor-pointer transition-colors ${
                        index === activeIndex ? 'bg-white/10' : 'hover:bg-white/5'
                      }`}
                    >
                      <h4 className="text-sm text-[#007AFF] uppercase tracking-widest font-bold mb-2">
                        {result.device}
                      </h4>
                      <p className="text-xs text-neutral-400 mb-3 uppercase tracking-wider">Recommended Setup:</p>
                      <ul className="space-y-2 relative z-10">
                        {result.recommends.map(acc => (
                           <li 
                             key={acc} 
                             onClick={(e) => {
                               e.stopPropagation();
                               setIsOpen(false);
                               router.push('/shop?product=' + encodeURIComponent(acc.toLowerCase().replace(/ /g, '-')));
                             }}
                             className="flex items-center text-[#F5F5F7] text-sm hover:text-[#007AFF] transition-colors py-1 px-2 -mx-2 rounded hover:bg-white/5"
                           >
                             <div className="w-1.5 h-1.5 rounded-full bg-[#007AFF] mr-3 mt-0.5 flex-shrink-0" />
                             {acc}
                           </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-white/10 px-4 py-3 bg-white/[0.02] flex items-center justify-between">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest">
                Data Science Engine
              </span>
              <div className="flex items-center gap-2 text-[10px] text-neutral-500 uppercase tracking-widest">
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 rounded bg-white/10 flex items-center justify-center mt-[-1px]">↑</span>
                  <span className="w-4 h-4 rounded bg-white/10 flex items-center justify-center mt-[-1px]">↓</span>
                  Navigate
                </span>
                <span className="flex items-center gap-1 ml-4">
                  <span className="px-1.5 h-4 rounded bg-white/10 flex items-center justify-center mt-[-1px]">↵</span>
                  Select
                </span>
              </div>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
