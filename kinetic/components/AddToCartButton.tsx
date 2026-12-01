"use client";

import { useCart } from "@/context/CartContext";

type AddToCartButtonProps = {
  product: {
    id: string;
    name: string;
    price: number;
    image_url?: string;
  };
};

export default function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addToCart, toggleCart, isCartOpen } = useCart();

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const added = await addToCart({
      id: product.id,
      name: product.name,
      price: `$${product.price}`,
      quantity: 1,
      image: product.image_url || "/placeholder.png"
    });

    if (added && !isCartOpen) {
      toggleCart();
    }
  };

  return (
    <button 
      onClick={handleAdd}
      className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:bg-kinetic-accent group-hover:border-kinetic-accent group-hover:text-white transition-all duration-300 z-20 relative"
      aria-label="Add to cart"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    </button>
  );
}
