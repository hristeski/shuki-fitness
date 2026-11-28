"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};
type CartItemInput = Omit<CartItem, "quantity"> & { quantity?: number };
type PromoResult = {
  success: boolean;
  message: string;
};

type CartContextType = {
  cartItems: CartItem[];
  isCartLoaded: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: CartItemInput) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  discountAmount: number;
  totalPrice: number;
  appliedPromoCode: string | null;
  applyPromoCode: (code: string) => PromoResult;
  removePromoCode: () => void;
};

const STORAGE_CART_KEY = "evo_cart_items_v1";
const STORAGE_PROMO_KEY = "evo_cart_promo_v1";

const PROMO_CODES: Record<string, number> = {
  EVO10: 0.1,
  EVOLUTION10: 0.1,
  WELCOME10: 0.1,
  ANDREJ15: 0.15,
  VIP20: 0.2,
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  // 1. Вчитај ја кошничката од localStorage веднаш при отворање (и по враќање од Google/Clerk најава)
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_CART_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCartItems(parsed);
      }
      const savedPromo = localStorage.getItem(STORAGE_PROMO_KEY);
      if (savedPromo && PROMO_CODES[savedPromo]) {
        setAppliedPromoCode(savedPromo);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setIsCartLoaded(true);
    }
  }, []);

  // 2. Зачувувај во localStorage САМО откако ќе се вчита (за да не ја избрише со празна низа)
  useEffect(() => {
    if (!isCartLoaded) return;
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {}
  }, [cartItems, isCartLoaded]);

  useEffect(() => {
    if (!isCartLoaded) return;
    try {
      if (appliedPromoCode) {
        localStorage.setItem(STORAGE_PROMO_KEY, appliedPromoCode);
      } else {
        localStorage.removeItem(STORAGE_PROMO_KEY);
      }
    } catch {}
  }, [appliedPromoCode, isCartLoaded]);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const addToCart = (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev;
      }
      const next = [...prev, { ...item, quantity: item.quantity ?? 1 }];
      try {
        localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedPromoCode(null);
    try {
      localStorage.removeItem(STORAGE_CART_KEY);
      localStorage.removeItem(STORAGE_PROMO_KEY);
    } catch {}
  };

  const applyPromoCode = (rawCode: string): PromoResult => {
    const code = rawCode.trim().toUpperCase();
    if (!PROMO_CODES[code]) {
      return { success: false, message: "Invalid promo code." };
    }
    setAppliedPromoCode(code);
    return {
      success: true,
      message: `Promo code ${code} applied (${Math.round(PROMO_CODES[code] * 100)}% off)!`,
    };
  };

  const removePromoCode = () => setAppliedPromoCode(null);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountRate = appliedPromoCode ? PROMO_CODES[appliedPromoCode] || 0 : 0;
  const discountAmount = Number((subtotal * discountRate).toFixed(2));
  const totalPrice = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartLoaded,
        isCartOpen,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        discountAmount,
        totalPrice,
        appliedPromoCode,
        applyPromoCode,
        removePromoCode,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}