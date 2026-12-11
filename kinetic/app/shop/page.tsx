'use client';

import { useState, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from "next/link";
import { useSearchParams, useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { CATALOG_PRODUCTS, toProductSlug } from '@/lib/products';
import { openStudioAI } from '@/lib/ai-client';

const categories = ["All", "Hubs & Docks", "Power", "Cables", "Protection"];

const collections: Record<string, { title: string; productIds: number[] }> = {
  "desk-zero": {
    title: "The Desk Zero Collection",
    productIds: [1, 5, 8, 9],
  },
  "nomad-pack": {
    title: "The Nomad Pack",
    productIds: [2, 3, 4, 6, 7],
  },
};

const products = CATALOG_PRODUCTS;

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-kinetic-bg" />}>
      <ShopContent />
    </Suspense>
  );
}

function ShopContent() {
  const [activeCategory, setActiveCategory] = useState("All");
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart, toggleCart } = useCart();

  const productQuery = searchParams.get('product');
  const recommendedFor = searchParams.get('recommended_for');
  const recommendedProducts = (searchParams.get('products')?.split(',') || []).map((name) =>
    name.trim().toLowerCase()
  );
  const collectionQuery = searchParams.get('collection');
  const activeCollection = collectionQuery ? collections[collectionQuery] : undefined;

  let filteredProducts = products;
  if (productQuery) {
    const normalizedQuery = decodeURIComponent(productQuery).toLowerCase();
    const legacySlug = (name: string) => name.toLowerCase().replace(/ /g, '-');
    filteredProducts = products.filter(
      (p) =>
        p.slug === normalizedQuery ||
        toProductSlug(p.name) === normalizedQuery ||
        legacySlug(p.name) === normalizedQuery ||
        legacySlug(p.name).replace(/"/g, '') === normalizedQuery.replace(/"/g, '')
    );
  } else if (recommendedFor) {
    filteredProducts = products.filter((p) =>
      recommendedProducts.includes(p.name.toLowerCase())
    );
  } else if (activeCollection) {
    filteredProducts = products.filter(p => activeCollection.productIds.includes(p.id));
  } else {
    filteredProducts = activeCategory === "All" ? products : products.filter(p => p.category === activeCategory);
  }

  const handleCategoryClick = (cat: string) => {
    setActiveCategory(cat);
    if (productQuery || recommendedFor || activeCollection) {
      router.replace('/shop');
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-16 bg-kinetic-bg text-kinetic-text selection:bg-kinetic-accent/30">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-widest text-[#F5F5F7]">Storefront</h1>
          <p className="mt-4 text-neutral-400 font-light text-sm tracking-widest uppercase">Engineered for maximalists</p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-12 border-t border-white/10 pt-12">
          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="md:w-64 flex-shrink-0"
          >
            <div className="sticky top-32">
              <h3 className="text-xs uppercase tracking-[0.2em] text-neutral-500 mb-6 font-semibold">Categories</h3>
              <ul className="space-y-4">
                {categories.map((cat) => (
                  <li key={cat}>
                    <button 
                      onClick={() => handleCategoryClick(cat)}
                      className={`text-sm uppercase tracking-widest transition-colors duration-300 ${activeCategory === cat && !productQuery && !recommendedFor && !activeCollection ? "text-[#007AFF]" : "text-neutral-400 hover:text-white"}`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.aside>

          {/* Product Grid */}
          <div className="flex-1">
            {/* Compact AI Assistant Strip */}
            <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-[#090A0F]/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#007AFF] block">
                  KINETIC Studio AI
                </span>
                <p className="text-sm text-neutral-300 font-light">
                  Unsure what fits your laptop or desk? Let our AI build a kit or scan a photo of your setup.
                </p>
              </div>
              <div className="flex items-center gap-2.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => openStudioAI({ tab: "copilot" })}
                  className="px-4 py-2.5 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-[11px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Ask Copilot
                </button>
                <button
                  type="button"
                  onClick={() => openStudioAI({ tab: "desk-audit" })}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-[11px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Desk Audit
                </button>
              </div>
            </div>
            
            {recommendedFor && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8 flex items-center gap-4">
                <span className="inline-block bg-[#007AFF]/10 text-[#007AFF] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded">
                  Viewing compatibility for: {recommendedFor}
                </span>
                <button
                  onClick={() => handleCategoryClick("All")}
                  className="text-xs uppercase tracking-widest text-neutral-400 hover:text-white transition-colors"
                >
                  Show All
                </button>
              </motion.div>
            )}

            {productQuery && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8 flex items-center gap-4">
                <span className="inline-block bg-[#007AFF]/10 text-[#007AFF] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded">
                  Selected Product
                </span>
                <button
                  onClick={() => handleCategoryClick("All")}
                  className="text-xs uppercase tracking-widest text-neutral-400 hover:text-white transition-colors"
                >
                  Show All
                </button>
              </motion.div>
            )}

            {activeCollection && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8 flex items-center gap-4">
                <span className="inline-block bg-[#007AFF]/10 text-[#007AFF] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded">
                  Collection: {activeCollection.title}
                </span>
                <button
                  onClick={() => handleCategoryClick("All")}
                  className="text-xs uppercase tracking-widest text-neutral-400 hover:text-white transition-colors"
                >
                  Show All
                </button>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              <motion.div 
                key={activeCategory + (productQuery || "") + (recommendedFor || "") + (collectionQuery || "")}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {filteredProducts.length === 0 ? (
                  <div className="col-span-full py-16 text-center border border-white/10 rounded-3xl bg-[#090A0F]/60">
                    <p className="text-neutral-400 text-sm uppercase tracking-widest mb-4">
                      No matching products found.
                    </p>
                    <button
                      onClick={() => handleCategoryClick("All")}
                      className="px-6 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-[#007AFF] hover:text-white transition-colors"
                    >
                      View All Products
                    </button>
                  </div>
                ) : filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group relative flex flex-col justify-between bg-[#090A0F]/60 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl overflow-hidden hover:shadow-[0_20px_60px_-15px_rgba(0,122,255,0.2)] hover:border-[#007AFF]/40 transition-all duration-500 hover:-translate-y-2"
                  >
                    {/* Inner glowing radial sweep to give a tech luxury feel */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#007AFF]/0 via-[#007AFF]/0 to-[#007AFF]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                    
                    {product.isNew && (
                      <div className="absolute top-6 left-6 z-20 bg-gradient-to-r from-[#007AFF] to-cyan-500 text-white text-[9px] font-extrabold uppercase tracking-[0.25em] px-3 py-1.5 rounded-full shadow-[0_0_20px_rgba(0,122,255,0.6)] backdrop-blur-md border border-white/20">
                        New Release
                      </div>
                    )}

                    <div className="relative w-full aspect-[4/5] bg-gradient-to-b from-white/5 to-transparent rounded-2xl flex items-center justify-center mb-6 overflow-hidden shadow-inner border border-white/[0.02]">
                       {/* Spotlight overlay effect */}
                       <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-transparent to-transparent opacity-40 group-hover:opacity-10 transition-opacity duration-500 z-10" />
                       <img 
                         src={product.image} 
                         alt={product.name} 
                         className="w-full h-full object-cover transform group-hover:scale-110 group-hover:-rotate-1 transition-transform duration-700 ease-out" 
                       />
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-[0.2em] mb-1.5 drop-shadow-[0_0_8px_rgba(0,255,255,0.3)] relative z-10 pointer-events-none">
                          {product.category}
                        </p>
                        <h3 className="text-lg font-semibold text-[#F5F5F7] tracking-wider leading-snug group-hover:text-white transition-colors">
                          <Link
                            href={`/shop/${product.slug}`}
                            className="hover:text-[#007AFF] transition-colors after:absolute after:inset-0 after:z-10"
                          >
                            {product.name}
                          </Link>
                        </h3>
                      </div>

                      <div className="flex items-end justify-between border-t border-white/10 pt-5 mt-auto">
                        <div className="flex flex-col relative z-10 pointer-events-none">
                          <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-medium mb-1">Price</span>
                          <span className="text-white text-xl font-mono font-bold tracking-tight">{product.priceFormatted}</span>
                        </div>
                        
                        <button 
                          onClick={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const added = await addToCart({
                              id: product.id.toString(),
                              name: product.name,
                              price: product.priceFormatted,
                              quantity: 1,
                              image: product.image,
                            });
                            if (added) {
                              toggleCart();
                            }
                          }}
                          className="relative z-20 cursor-pointer flex items-center justify-center overflow-hidden bg-white/5 hover:bg-[#007AFF] text-white border border-white/10 hover:border-[#007AFF] transition-all duration-300 rounded-xl px-5 py-3 group/btn hover:shadow-[0_0_25px_rgba(0,122,255,0.4)] hover:-translate-y-0.5"
                        >
                          <span className="text-[10px] font-bold uppercase tracking-widest relative z-10 flex items-center gap-2">
                            Add 
                            <svg className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
