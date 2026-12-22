"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Product = { id: number; name: string; price: number; image: string; animal: string; description: string };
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
export const products: Product[] = [
  { id: 101, name: "Koala Experience", animal: "Koala", price: 48, image: "/animals/koala-1.jpg", description: "A quiet canopy walk with a wildlife guide and a protected koala lookout." },
  { id: 102, name: "Red Fox Journey", animal: "Fox", price: 42, image: "/animals/fox-1.jpg", description: "An intimate dusk trail through restored woodland and grassland habitat." },
  { id: 103, name: "Sanctuary Rabbit Walk", animal: "Rabbit", price: 36, image: "/animals/rabbit-1.jpg", description: "A gentle field journey to meet our free-roaming rabbit residents." },
];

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
