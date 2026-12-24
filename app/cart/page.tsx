"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useShop } from "@/components/ShopProvider";

export default function Cart() {
  const { cart, removeFromCart, updateCartQuantity, subtotal } = useShop();
  const [checkout, setCheckout] = useState(false);
  const [complete, setComplete] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem("wildfolk-account")) {
      window.location.replace(`/account?redirect=${encodeURIComponent("/cart")}`);
    }
  }, []);
  if (complete) return <section className="cart-empty"><span className="eyebrow">Booking confirmed</span><h1>Thank you for your visit.</h1><p>Your fake test payment was approved locally. No real charge was made.</p><Link className="button primary" href="/journeys">Browse journeys</Link></section>;
  if (!cart.length) return <section className="cart-empty"><span className="eyebrow">Your cart</span><h1>Your cart is empty</h1><p>Add an animal journey to begin planning your visit.</p><Link className="button primary" href="/journeys">Explore journeys</Link></section>;
  return (
    <section className="cart-page">
      <div className="cart-items">
        <span className="eyebrow">Your journey</span>
        <h1>Your cart</h1>
        {cart.map((item) => (
          <article key={item.id} className="cart-row">
            <img src={item.image} alt={item.name} />
            <div>
              <span>{item.animal || "Sanctuary"} experience</span>
              <h2>{item.name}</h2>
              <label className="cart-quantity">
                Quantity
                <input type="number" min="1" value={item.quantity} onChange={(event) => updateCartQuantity(item.id, Number(event.target.value))} />
              </label>
            </div>
            <strong>${(item.price * item.quantity).toFixed(2)}</strong>
            <button type="button" onClick={() => removeFromCart(item.id)}>Remove</button>
          </article>
        ))}
      </div>
      <aside className="checkout">
        <h2>Checkout</h2>
        <div className="summary-line"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
        {checkout ? (
          <form onSubmit={(event) => { event.preventDefault(); setComplete(true); }}>
            <label>Card number<input required inputMode="numeric" placeholder="4242 4242 4242 4242" /></label>
            <div><label>Expiry<input required placeholder="12/30" /></label><label>CVC<input required placeholder="123" /></label></div>
            <button className="button primary" type="submit">Pay ${subtotal.toFixed(2)} · Test</button>
            <small>Fake local gateway · no real charge</small>
          </form>
        ) : (
          <button className="button primary" onClick={() => setCheckout(true)}>Continue to checkout</button>
        )}
      </aside>
    </section>
  );
}
