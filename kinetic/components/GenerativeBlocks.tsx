"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatInr, formatUsd } from "@/lib/currency";
import type { GenerativeBlock } from "@/lib/ai-types";
import type { CatalogProduct } from "@/lib/products";

export default function GenerativeBlocks({
  blocks,
  onNavigate,
}: {
  blocks: GenerativeBlock[];
  onNavigate?: () => void;
}) {
  const { addToCart, toggleCart, isCartOpen } = useCart();
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleAddSingle = async (product: CatalogProduct) => {
    const id = product.id.toString();
    const added = await addToCart({
      id,
      name: product.name,
      price: product.priceFormatted,
      quantity: 1,
      image: product.image,
    });
    if (added) {
      setRecentlyAddedId(id);
      setTimeout(() => setRecentlyAddedId(null), 1500);
      if (!isCartOpen) {
        toggleCart();
      }
    }
  };

  const handleAddBundle = async (
    items: { product: CatalogProduct; quantity: number }[]
  ) => {
    let anyAdded = false;
    for (const item of items) {
      const added = await addToCart({
        id: item.product.id.toString(),
        name: item.product.name,
        price: item.product.priceFormatted,
        quantity: item.quantity,
        image: item.product.image,
      });
      if (!added) return;
      anyAdded = true;
    }
    if (anyAdded && !isCartOpen) {
      toggleCart();
    }
  };

  return (
    <div className="space-y-4 mt-4">
      {blocks.map((block, index) => {
        if (block.type === "products") {
          return (
            <div
              key={`products-${index}`}
              className="bg-[#0B0C10] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#007AFF]">
                  {block.title}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {block.products.map((product) => {
                  const isAdded = recentlyAddedId === product.id.toString();
                  return (
                    <div
                      key={product.id}
                      className="flex gap-3.5 p-3 rounded-xl bg-white/[0.02] border border-white/10 hover:border-[#007AFF]/40 transition-colors"
                    >
                      <Link
                        href={`/shop/${product.slug}`}
                        onClick={onNavigate}
                        className="w-16 h-16 rounded-lg overflow-hidden bg-black flex-shrink-0 border border-white/10"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                            {product.category}
                          </p>
                          <Link
                            href={`/shop/${product.slug}`}
                            onClick={onNavigate}
                            className="text-sm font-semibold text-white hover:text-[#007AFF] transition-colors block truncate"
                          >
                            {product.name}
                          </Link>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <span className="font-mono text-sm font-bold text-white">
                            {product.priceFormatted}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddSingle(product)}
                            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-[#007AFF] border border-white/10 hover:border-[#007AFF] text-[10px] font-bold uppercase tracking-widest text-white transition-colors cursor-pointer"
                          >
                            {isAdded ? "Added ✓" : "Add +"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        if (block.type === "comparison") {
          const specLabels = Array.from(
            new Set(block.products.flatMap((p) => p.specs.map((s) => s.label)))
          );

          return (
            <div
              key={`comparison-${index}`}
              className="bg-[#0B0C10] border border-white/10 rounded-2xl overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-white/10 bg-white/[0.02]">
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#007AFF]">
                  Spec Comparison
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="p-4 font-mono uppercase tracking-widest text-neutral-500 w-32">
                        Feature
                      </th>
                      {block.products.map((product) => (
                        <th key={product.id} className="p-4 min-w-[150px]">
                          <Link
                            href={`/shop/${product.slug}`}
                            onClick={onNavigate}
                            className="text-sm font-semibold text-white hover:text-[#007AFF] transition-colors block"
                          >
                            {product.name}
                          </Link>
                          <span className="text-xs font-mono text-[#007AFF]">
                            {product.priceFormatted} USD
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    <tr>
                      <td className="p-4 font-mono uppercase tracking-wider text-neutral-500">
                        Category
                      </td>
                      {block.products.map((product) => (
                        <td key={product.id} className="p-4 text-neutral-300">
                          {product.category}
                        </td>
                      ))}
                    </tr>
                    {specLabels.map((label) => (
                      <tr key={label}>
                        <td className="p-4 font-mono uppercase tracking-wider text-neutral-500">
                          {label}
                        </td>
                        {block.products.map((product) => {
                          const match = product.specs.find(
                            (s) => s.label === label
                          );
                          return (
                            <td
                              key={product.id}
                              className="p-4 text-neutral-300 font-light"
                            >
                              {match?.value || "—"}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    <tr>
                      <td className="p-4 font-mono uppercase tracking-wider text-neutral-500">
                        Quick Add
                      </td>
                      {block.products.map((product) => {
                        const isAdded = recentlyAddedId === product.id.toString();
                        return (
                          <td key={product.id} className="p-4">
                            <button
                              type="button"
                              onClick={() => handleAddSingle(product)}
                              className="px-3 py-2 rounded-lg bg-[#007AFF]/15 hover:bg-[#007AFF] border border-[#007AFF]/40 text-[#007AFF] hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
                            >
                              {isAdded ? "Added ✓" : "Add to Cart"}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        if (block.type === "kit") {
          return (
            <div
              key={`kit-${index}`}
              className="bg-[#0B0C10] border border-[#007AFF]/35 rounded-2xl p-5 space-y-5 shadow-[0_0_30px_rgba(0,122,255,0.08)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#007AFF]">
                    Recommended Setup Bundle
                  </span>
                  <h4 className="text-lg font-bold text-white mt-1">
                    {block.title}
                  </h4>
                </div>
                <div className="text-right">
                  <p className="text-lg font-mono font-bold text-white">
                    {formatUsd(block.totalUsd)}
                  </p>
                  <p className="text-[11px] font-mono text-neutral-400">
                    ≈ {formatInr(block.totalInr)} INR
                  </p>
                </div>
              </div>

              {block.rationale && (
                <p className="text-xs text-neutral-400 font-light leading-relaxed">
                  {block.rationale}
                </p>
              )}

              <div className="space-y-2.5">
                {block.items.map(({ product, quantity, role }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/10"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover border border-white/10 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 block">
                          {role}
                        </span>
                        <Link
                          href={`/shop/${product.slug}`}
                          onClick={onNavigate}
                          className="text-sm font-semibold text-white hover:text-[#007AFF] transition-colors truncate block"
                        >
                          {product.name}
                        </Link>
                      </div>
                    </div>
                    <div className="text-right font-mono flex-shrink-0">
                      <p className="text-sm font-bold text-white">
                        {product.priceFormatted}
                      </p>
                      <p className="text-[10px] text-neutral-500">
                        Qty: {quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/10">
                <span className="text-[11px] font-mono text-neutral-500">
                  1 USD = ₹{block.exchangeRate.toFixed(2)} INR at checkout
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleAddBundle(
                      block.items.map((i) => ({
                        product: i.product,
                        quantity: i.quantity,
                      }))
                    )
                  }
                  className="px-5 py-3 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Add Entire Kit to Cart ({formatUsd(block.totalUsd)})
                </button>
              </div>
            </div>
          );
        }

        if (block.type === "warranties") {
          return (
            <div
              key={`warranties-${index}`}
              className="bg-[#0B0C10] border border-white/10 rounded-2xl p-5 space-y-4"
            >
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#007AFF] block">
                Your Registered Warranties
              </span>

              {!block.authenticated ? (
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-neutral-400">
                    Sign in to view your registered KINETIC hardware warranties.
                  </p>
                  <Link
                    href="/login?next=/studio-ai"
                    onClick={onNavigate}
                    className="px-4 py-2 rounded-lg bg-[#007AFF] hover:bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest text-center transition-colors"
                  >
                    Sign In
                  </Link>
                </div>
              ) : block.devices.length === 0 ? (
                <p className="text-xs text-neutral-400">
                  No registered devices found on your account yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {block.devices.map((device, idx) => (
                    <div
                      key={`${device.orderCode}-${idx}`}
                      className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2"
                    >
                      <p className="text-sm font-semibold text-white">
                        {device.productName}
                      </p>
                      <p className="text-[11px] font-mono text-neutral-500">
                        Order #{device.orderCode} • {device.purchaseDate}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/30 text-green-400 text-[10px] font-mono uppercase tracking-wider">
                          Active
                        </span>
                        <span className="text-[11px] font-mono text-neutral-400">
                          Until {device.expiryDate}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        }

        if (block.type === "desk_audit") {
          const scoreColor =
            block.efficiencyScore >= 80
              ? "bg-emerald-500"
              : block.efficiencyScore >= 60
                ? "bg-[#007AFF]"
                : "bg-amber-500";

          return (
            <div
              key={`audit-${index}`}
              className="bg-[#0B0C10] border border-[#007AFF]/35 rounded-2xl p-5 sm:p-6 space-y-6 shadow-[0_0_40px_rgba(0,122,255,0.08)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#007AFF]">
                    Workspace Report
                  </span>
                  <h3 className="text-xl font-bold text-white mt-1">
                    {block.workspaceStyle} Setup
                  </h3>
                </div>

                <div className="min-w-[160px] bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                      Efficiency Score
                    </span>
                    <span className="text-lg font-mono font-bold text-white">
                      {block.efficiencyScore}/100
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${scoreColor} rounded-full transition-all duration-700`}
                      style={{ width: `${block.efficiencyScore}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-sm text-neutral-300 font-light leading-relaxed">
                {block.summary}
              </p>

              {block.detectedDevices.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 block">
                    Detected in Photo
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {block.detectedDevices.map((device) => (
                      <span
                        key={device}
                        className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-neutral-300"
                      >
                        {device}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {block.findings.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 block">
                    What Can Improve
                  </span>
                  <ul className="space-y-1.5">
                    {block.findings.map((finding) => (
                      <li
                        key={finding}
                        className="text-xs text-neutral-400 flex items-start gap-2.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] mt-1.5 flex-shrink-0" />
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-3 pt-2 border-t border-white/10">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#007AFF] block">
                  Recommended Upgrades
                </span>

                <div className="space-y-3">
                  {block.recommendations.map(({ product, reason, priority }) => {
                    const isAdded = recentlyAddedId === product.id.toString();
                    return (
                      <div
                        key={product.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/10"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <Link
                            href={`/shop/${product.slug}`}
                            onClick={onNavigate}
                            className="w-14 h-14 rounded-lg overflow-hidden bg-black border border-white/10 flex-shrink-0"
                          >
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </Link>
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Link
                                href={`/shop/${product.slug}`}
                                onClick={onNavigate}
                                className="text-sm font-semibold text-white hover:text-[#007AFF] transition-colors"
                              >
                                {product.name}
                              </Link>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-widest border ${
                                  priority === "essential"
                                    ? "bg-[#007AFF]/15 border-[#007AFF]/40 text-[#007AFF]"
                                    : "bg-white/5 border-white/15 text-neutral-400"
                                }`}
                              >
                                {priority}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-400 font-light leading-relaxed">
                              {reason}
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 flex-shrink-0">
                          <span className="font-mono font-bold text-sm text-white">
                            {product.priceFormatted}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddSingle(product)}
                            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-[#007AFF] border border-white/10 hover:border-[#007AFF] text-[10px] font-bold uppercase tracking-widest text-white transition-colors cursor-pointer"
                          >
                            {isAdded ? "Added ✓" : "Add +"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10">
                <p className="text-xs font-mono text-neutral-400">
                  Bundle Total:{" "}
                  <span className="text-white font-bold">
                    {formatUsd(block.totalUsd)}
                  </span>{" "}
                  <span className="text-neutral-500">
                    (≈ {formatInr(block.totalInr)} INR)
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleAddBundle(
                      block.recommendations.map((rec) => ({
                        product: rec.product,
                        quantity: 1,
                      }))
                    )
                  }
                  className="px-5 py-3 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Add Upgrade Kit to Cart
                </button>
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
