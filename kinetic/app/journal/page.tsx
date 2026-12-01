'use client';

import { motion } from "framer-motion";
import Link from "next/link";
import { JOURNAL_ARTICLES } from "@/lib/journal";

const featuredArticle = JOURNAL_ARTICLES.find((a) => a.featured) ?? JOURNAL_ARTICLES[0];
const secondaryArticles = JOURNAL_ARTICLES.filter((a) => a.slug !== featuredArticle.slug);

export default function JournalPage() {
  return (
    <div className="min-h-screen pt-28 pb-24 bg-kinetic-bg text-kinetic-text selection:bg-[#007AFF]/30">
      <div className="max-w-7xl mx-auto px-6">
        
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ duration: 1 }}
           className="border-b border-white/20 pb-5 mb-12 flex justify-between items-end"
        >
          <h1 className="text-2xl md:text-4xl font-bold uppercase tracking-tighter text-[#F5F5F7]">The Journal</h1>
          <span className="text-[#007AFF] text-[10px] uppercase tracking-widest font-bold">Vol. 01</span>
        </motion.div>

        {/* Featured Article */}
        <motion.article 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="group cursor-pointer mb-20 relative"
        >
          <Link href={`/journal/${featuredArticle.slug}`} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-square max-w-md mx-auto lg:mx-0 w-full bg-neutral-900 border border-white/10 rounded-xl relative overflow-hidden flex items-center justify-center">
                <img src={featuredArticle.image || "/images/gan_tech.png"} alt={featuredArticle.title} className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700 ease-out z-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-10 pointer-events-none" />
              </div>
            </div>
            <div className="lg:col-span-7">
              <div className="flex gap-4 items-center mb-4 text-[10px] uppercase font-bold tracking-[0.2em] text-[#007AFF]">
                <span>{featuredArticle.category}</span>
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span className="text-neutral-500">{featuredArticle.date}</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-tighter text-[#F5F5F7] mb-5 group-hover:text-[#007AFF] transition-colors duration-300 leading-none">{featuredArticle.title}</h2>
              <p className="text-neutral-400 text-base md:text-lg font-light leading-relaxed mb-7 max-w-2xl">
                {featuredArticle.excerpt}
              </p>
              <span className="inline-flex items-center gap-2 text-white border-b border-white pb-1 font-bold text-xs uppercase tracking-widest group-hover:border-[#007AFF] transition-colors">
                Read Essay <span className="text-[#007AFF]">&rarr;</span>
              </span>
            </div>
          </Link>
        </motion.article>

        {/* Secondary Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16 border-t border-white/20 pt-16">
          {secondaryArticles.map((article, index) => (
            <motion.article 
              key={article.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group cursor-pointer h-full"
            >
              <Link href={`/journal/${article.slug}`} className="flex flex-col justify-between h-full">
                <div>
                  <div className="flex gap-3 items-center mb-4 text-[9px] uppercase font-bold tracking-[0.2em]">
                    <span className="text-[#007AFF]">{article.category}</span>
                    <span className="w-1 h-1 bg-white/20" />
                    <span className="text-neutral-500">{article.date}</span>
                  </div>
                  <h3 className="text-2xl font-bold uppercase tracking-tighter text-[#F5F5F7] mb-4 group-hover:text-white transition-colors">{article.title}</h3>
                  <p className="text-neutral-400 font-light text-sm leading-relaxed mb-6">
                    {article.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-300 group-hover:text-[#007AFF] transition-colors mb-4">
                    Read Essay <span className="text-[#007AFF]">&rarr;</span>
                  </span>
                </div>
                <div className="h-[1px] w-0 group-hover:w-full bg-[#007AFF] transition-all duration-500 mt-auto" />
              </Link>
            </motion.article>
          ))}
        </div>

      </div>
    </div>
  );
}
