"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/products";

export type { Product } from "@/lib/products";
export type CartItem = {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
  animal?: string;
};

type ShopContextValue = {
  cart: CartItem[];
  addToCart: (product: Product) => Promise<void>;
  removeFromCart: (id: number) => Promise<void>;
  updateCartQuantity: (id: number, quantity: number) => Promise<void>;
  cartCount: number;
  subtotal: number;
  happyEvent: number;
};

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [happyEvent, setHappyEvent] = useState(0);
  const [toast, setToast] = useState<{
    id: number;
    message: string;
    kind: "success" | "error";
    productImage?: string;
  } | null>(null);
  const showToast = (
    message: string,
    kind: "success" | "error",
    productImage?: string,
  ) => setToast({ id: Date.now(), message, kind, productImage });

  async function loadCart() {
    try {
      const response = await fetch("/api/cart", { cache: "no-store" });
      if (response.status === 401) {
        setCart([]);
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load cart.");
      setCart((data.cart || []).map((item: CartItem) => ({ ...item, price: Number(item.price), quantity: Number(item.quantity) })));
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not load cart.", "error");
    }
  }

  useEffect(() => {
    loadCart();
    const refreshCart = () => loadCart();
    window.addEventListener("wildfolk-auth-changed", refreshCart);
    return () => window.removeEventListener("wildfolk-auth-changed", refreshCart);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function addToCart(product: Product) {
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id, name: product.name, price: product.price, image: product.image }),
      });
      const data = await response.json();
      if (response.status === 401) {
        showToast("Please log in to add products to your cart", "error");
        const redirect = `${window.location.pathname}${window.location.search}`;
        window.setTimeout(() => window.location.assign(`/account?redirect=${encodeURIComponent(redirect)}`), 300);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not add product to cart.");
      setCart((data.cart || []).map((item: CartItem) => ({ ...item, price: Number(item.price), quantity: Number(item.quantity), animal: product.animal })));
      showToast(`${product.name} added to cart`, "success", product.image);
      if (product.animal === "Koala") setHappyEvent((value) => value + 1);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not add product to cart.", "error");
    }
  }

  async function removeFromCart(id: number) {
    try {
      const response = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not remove cart item.");
      setCart((data.cart || []).map((item: CartItem) => ({ ...item, price: Number(item.price), quantity: Number(item.quantity) })));
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not remove cart item.", "error");
    }
  }

  async function updateCartQuantity(id: number, quantity: number) {
    try {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, quantity }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update cart.");
      setCart((data.cart || []).map((item: CartItem) => ({ ...item, price: Number(item.price), quantity: Number(item.quantity) })));
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not update cart.", "error");
    }
  }
  const value = useMemo(() => ({
    cart, addToCart, removeFromCart, updateCartQuantity,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    happyEvent,
  }), [cart, happyEvent]);
  return (
    <ShopContext.Provider value={value}>
      {children}
      {toast && (
        <div key={toast.id} className={`cart-toast ${toast.kind}`} role="status" aria-live="polite">
          {toast.productImage && (
            <img className="cart-toast-image" src={toast.productImage} alt="" />
          )}
          <span className="cart-toast-message">{toast.message}</span>
          {toast.kind === "success" && (
            <a className="cart-toast-link" href="/cart">View Cart</a>
          )}
          <button className="cart-toast-close" type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}
