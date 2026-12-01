import Link from "next/link";
import { notFound } from "next/navigation";
import { CATALOG_PRODUCTS, getProductBySlug } from "@/lib/products";
import ProductDetailClient from "@/components/ProductDetailClient";

export function generateStaticParams() {
  return CATALOG_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(decodeURIComponent(slug));

  if (!product) {
    notFound();
  }

  const relatedProducts = CATALOG_PRODUCTS.filter(
    (item) => item.id !== product.id
  ).slice(0, 3);

  return (
    <div className="min-h-screen pt-32 pb-24 bg-kinetic-bg text-kinetic-text selection:bg-[#007AFF]/30">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-10 flex items-center gap-3 text-xs font-mono uppercase tracking-[0.2em] text-neutral-500">
          <Link href="/shop" className="hover:text-[#007AFF] transition-colors">
            &larr; Storefront
          </Link>
          <span>/</span>
          <span className="text-neutral-400">{product.category}</span>
        </div>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Product Image */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] bg-[#090A0F] border border-white/10 rounded-3xl overflow-hidden flex items-center justify-center">
              {product.isNew && (
                <div className="absolute top-6 left-6 z-20 bg-gradient-to-r from-[#007AFF] to-cyan-500 text-white text-[9px] font-extrabold uppercase tracking-[0.25em] px-3 py-1.5 rounded-full shadow-[0_0_20px_rgba(0,122,255,0.6)] border border-white/20">
                  New Release
                </div>
              )}
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Product Details */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-4 border-b border-white/10 pb-8">
              <p className="text-xs text-cyan-400 font-bold uppercase tracking-[0.2em]">
                {product.category}
              </p>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[#F5F5F7]">
                {product.name}
              </h1>
              <p className="text-3xl font-mono font-bold text-white">
                {product.priceFormatted}
                <span className="text-xs text-neutral-500 font-normal ml-2 uppercase tracking-widest">
                  USD
                </span>
              </p>
              <p className="text-neutral-400 font-light leading-relaxed text-base md:text-lg pt-2">
                {product.description}
              </p>
            </div>

            <ProductDetailClient product={product} />

            {/* Highlights */}
            <div className="space-y-4 pt-4">
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-400">
                Key Engineering
              </h2>
              <ul className="space-y-3">
                {product.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-neutral-300 font-light"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] mt-2 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technical Specs */}
            <div className="bg-[#0B0C10] border border-white/10 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 bg-white/[0.02]">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-400">
                  Technical Specifications
                </h2>
              </div>
              <div className="divide-y divide-white/5">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <span className="text-neutral-500 font-mono text-xs uppercase tracking-wider">
                      {spec.label}
                    </span>
                    <span className="text-white font-light text-right">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Assurance Links */}
            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
              <Link
                href="/shipping"
                className="p-4 bg-[#0B0C10] border border-white/10 rounded-xl hover:border-[#007AFF]/40 transition-colors"
              >
                <span className="block text-white uppercase tracking-widest mb-1">
                  Free Shipping
                </span>
                <span className="text-neutral-500">Orders over $100</span>
              </Link>
              <Link
                href="/warranty"
                className="p-4 bg-[#0B0C10] border border-white/10 rounded-xl hover:border-[#007AFF]/40 transition-colors"
              >
                <span className="block text-white uppercase tracking-widest mb-1">
                  2-Year Warranty
                </span>
                <span className="text-neutral-500">Digital Vault backed</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Related Hardware */}
        <section className="mt-24 pt-16 border-t border-white/10">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-bold uppercase tracking-widest text-[#F5F5F7]">
              Pair With
            </h2>
            <Link
              href="/shop"
              className="text-xs font-mono uppercase tracking-widest text-[#007AFF] hover:underline"
            >
              View All &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/shop/${rel.slug}`}
                className="group bg-[#090A0F]/60 border border-white/10 hover:border-[#007AFF]/40 rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-white/5 mb-5">
                  <img
                    src={rel.image}
                    alt={rel.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-[0.2em] mb-1">
                      {rel.category}
                    </p>
                    <h3 className="text-base font-semibold text-white">
                      {rel.name}
                    </h3>
                  </div>
                  <span className="font-mono font-bold text-white">
                    {rel.priceFormatted}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
