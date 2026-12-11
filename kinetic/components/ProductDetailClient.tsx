"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import type { CatalogProduct } from "@/lib/products";
import { convertUsdToInr, formatInr } from "@/lib/currency";
import { openStudioAI } from "@/lib/ai-client";

export default function ProductDetailClient({
  product,
}: {
  product: CatalogProduct;
}) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart, toggleCart, isCartOpen } = useCart();

  const handleAddToCart = async () => {
    const added = await addToCart({
      id: product.id.toString(),
      name: product.name,
      price: product.priceFormatted,
      quantity,
      image: product.image,
    });

    if (added && !isCartOpen) {
      toggleCart();
    }
  };

  const totalUsd = product.price * quantity;
  const totalInr = convertUsdToInr(totalUsd);

  return (
    <div className="space-y-6 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="inline-flex items-center border border-white/15 rounded-xl bg-white/5 w-fit">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-4 py-3 text-neutral-300 hover:text-white font-mono text-sm cursor-pointer"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="px-4 py-3 font-mono text-sm text-white min-w-[3rem] text-center">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="px-4 py-3 text-neutral-300 hover:text-white font-mono text-sm cursor-pointer"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          className="flex-1 py-4 px-8 rounded-xl bg-[#007AFF] hover:bg-blue-600 text-white font-bold uppercase tracking-[0.2em] text-xs transition-all duration-300 shadow-[0_0_30px_rgba(0,122,255,0.25)] hover:shadow-[0_0_40px_rgba(0,122,255,0.45)] cursor-pointer"
        >
          Add to Cart — ${totalUsd}
        </button>
      </div>

      <p className="text-xs font-mono text-neutral-500">
        Estimated checkout payable: {formatInr(totalInr)} INR via Razorpay
      </p>

      <button
        type="button"
        onClick={() =>
          openStudioAI({
            tab: "copilot",
            prompt: `Is ${product.name} (${product.priceFormatted}) right for my setup? Compare it with alternatives and tell me what pairs well with it.`,
          })
        }
        className="w-full py-3.5 px-6 rounded-xl bg-white/[0.03] hover:bg-[#007AFF]/15 border border-white/10 hover:border-[#007AFF]/40 text-xs font-mono uppercase tracking-widest text-neutral-300 hover:text-white transition-colors flex items-center justify-between cursor-pointer"
      >
        <span>Ask AI if this fits my setup</span>
        <span className="text-[#007AFF]">&rarr;</span>
      </button>
    </div>
  );
}
