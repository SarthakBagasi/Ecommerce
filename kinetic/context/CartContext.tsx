'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { User } from '@supabase/supabase-js';
import { useRouter, usePathname } from 'next/navigation';

export type CartItem = {
  id: string | number;
  name: string;
  price: string;
  quantity: number;
  image: string;
};

interface CartContextType {
  cartItems: CartItem[];
  isCartOpen: boolean;
  user: User | null;
  authLoading: boolean;
  addToCart: (item: CartItem) => Promise<boolean>;
  removeFromCart: (id: string | number) => void;
  toggleCart: () => void;
  getCartTotal: () => number;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!isMounted) return;
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) {
        setCartItems([]);
      }
    };

    loadUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setAuthLoading(false);
      if (!nextUser) {
        setCartItems([]);
        setIsCartOpen(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const addToCart = async (item: CartItem): Promise<boolean> => {
    let activeUser = user;
    if (authLoading) {
      const { data: { user: fetchedUser } } = await supabase.auth.getUser();
      activeUser = fetchedUser;
      setUser(fetchedUser);
      setAuthLoading(false);
    }

    if (!activeUser) {
      setIsCartOpen(false);
      const nextQuery = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
      router.push(`/login${nextQuery}`);
      return false;
    }

    setCartItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i);
      }
      return [...prev, item];
    });
    return true;
  };

  const removeFromCart = (id: string | number) => {
    if (!user) return;
    setCartItems(prev => prev.filter(i => i.id !== id));
  };

  const clearCart = () => setCartItems([]);

  const toggleCart = () => setIsCartOpen(prev => !prev);

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const priceVal = parseFloat(item.price.replace(/[^0-9.-]+/g, ""));
      return total + (priceVal * item.quantity);
    }, 0);
  };

  return (
    <CartContext.Provider value={{ cartItems, isCartOpen, user, authLoading, addToCart, removeFromCart, toggleCart, getCartTotal, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
