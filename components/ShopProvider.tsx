"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { products, type Product } from "@/lib/products";

export type { Product } from "@/lib/products";
export { products } from "@/lib/products";
export type CartItem = Product & { quantity: number };

type ShopContextValue = {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (id: number) => void;
  cartCount: number;
  subtotal: number;
  happyEvent: number;
};

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [happyEvent, setHappyEvent] = useState(0);

  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem("wildfolk-cart") || "[]")); } catch {}
  }, []);
  useEffect(() => { localStorage.setItem("wildfolk-cart", JSON.stringify(cart)); }, [cart]);

  const addToCart = (product: Product) => {
    if (!localStorage.getItem("wildfolk-auth")) {
      window.location.assign("/account");
      return;
    }
    setCart((items) => {
      const found = items.find((item) => item.id === product.id);
      return found ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...product, quantity: 1 }];
    });
    if (product.animal === "Koala") setHappyEvent((value) => value + 1);
  };
  const removeFromCart = (id: number) => setCart((items) => items.filter((item) => item.id !== id));
  const value = useMemo(() => ({
    cart, addToCart, removeFromCart,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    happyEvent,
  }), [cart, happyEvent]);
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}
