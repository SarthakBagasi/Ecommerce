import Link from "next/link";
import { notFound } from "next/navigation";
import { JOURNAL_ARTICLES, getArticleBySlug } from "@/lib/journal";

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen pt-32 pb-24 bg-kinetic-bg text-kinetic-text selection:bg-[#007AFF]/30">
      <article className="max-w-3xl mx-auto px-6">
        <Link
          href="/journal"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-neutral-400 hover:text-[#007AFF] transition-colors mb-12"
        >
          <span>&larr;</span>
          <span>Back to Journal</span>
        </Link>

        <div className="flex flex-wrap gap-4 items-center mb-6 text-[10px] uppercase font-bold tracking-[0.2em] text-[#007AFF]">
          <span>{article.category}</span>
          <span className="w-1 h-1 rounded-full bg-white/30" />
          <span className="text-neutral-500">{article.date}</span>
          <span className="w-1 h-1 rounded-full bg-white/30" />
          <span className="text-neutral-500">{article.readTime}</span>
        </div>

        <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-tighter text-[#F5F5F7] mb-6 leading-tight">
          {article.title}
        </h1>

        <p className="text-neutral-300 text-lg md:text-xl font-light leading-relaxed mb-10 border-b border-white/10 pb-10">
          {article.excerpt}
        </p>

        {article.image && (
          <div className="max-w-md mx-auto aspect-square bg-neutral-900 border border-white/10 rounded-xl mb-12 relative overflow-hidden">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-full object-cover opacity-90"
            />
          </div>
        )}

        <div className="space-y-12">
          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-xl md:text-2xl font-bold uppercase tracking-tight text-[#F5F5F7]">
                {section.heading}
              </h2>
              <div className="space-y-4">
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-neutral-400 font-light leading-relaxed text-base md:text-lg"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-16 pt-10 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <Link
            href="/journal"
            className="text-xs font-bold uppercase tracking-widest text-white border-b border-white/40 hover:border-[#007AFF] hover:text-[#007AFF] pb-1 transition-colors"
          >
            &larr; All Journal Essays
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-[#007AFF] hover:text-white transition-colors duration-300"
          >
            Explore Hardware
          </Link>
        </div>
      </article>
    </div>
  );
}
