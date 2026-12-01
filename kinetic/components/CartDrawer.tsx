'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';

export default function CartDrawer() {
  const { isCartOpen, toggleCart, cartItems, removeFromCart, getCartTotal, user, authLoading } = useCart();
  const router = useRouter();
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    if (isCartOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isCartOpen, lenis]);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[200] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCart}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="relative w-full max-w-md h-full bg-[#0B0C10] border-l border-white/10 shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10 mt-safe-top pt-safe-top">
              <h2 className="text-xl font-bold text-[#F5F5F7] uppercase tracking-widest">Your Cart</h2>
              <button onClick={toggleCart} className="text-neutral-400 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 overflow-y-auto p-6 space-y-6">
              {!authLoading && !user ? (
                <div className="text-center text-neutral-400 mt-20 space-y-3">
                  <p className="uppercase tracking-widest text-sm text-[#F5F5F7]">Sign in required</p>
                  <p className="text-xs text-neutral-500">Please sign in to add items to your cart and complete checkout.</p>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="text-center text-neutral-500 mt-20 uppercase tracking-widest text-sm">
                  Your cart is empty
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4 items-center">
                    <div className="w-20 h-20 bg-white/5 rounded flex-shrink-0 relative overflow-hidden">
                      <img src={item.image} alt={item.name} className="object-cover w-full h-full" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-[#F5F5F7] leading-tight">{item.name}</h3>
                      <p className="text-sm text-neutral-400 mt-2">{item.price} <span className="text-[10px] ml-1">x{item.quantity}</span></p>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-[10px] text-neutral-500 hover:text-red-500 uppercase tracking-widest transition-colors font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="p-6 border-t border-white/10 bg-white/[0.02]">
              <div className="flex justify-between items-center mb-6">
                <span className="text-sm text-neutral-400 uppercase tracking-widest">Total</span>
                <span className="text-xl font-bold text-[#F5F5F7]">
                  ${getCartTotal().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              {!authLoading && !user ? (
                <button
                  onClick={() => {
                    toggleCart();
                    router.push('/login');
                  }}
                  className="w-full py-4 bg-[#007AFF] text-white font-bold uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-colors duration-300"
                >
                  Sign In to Continue
                </button>
              ) : (
                <button 
                  disabled={authLoading || !user || cartItems.length === 0}
                  onClick={() => {
                    toggleCart();
                    router.push('/checkout');
                  }}
                  className="w-full py-4 bg-[#007AFF] text-white font-bold uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Proceed to Checkout
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
