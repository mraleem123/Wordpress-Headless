"use client";

import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/components/ShopProvider";

export default function Cart() {
  const { cart, removeFromCart, subtotal } = useShop();
  const [checkout, setCheckout] = useState(false);
  const [complete, setComplete] = useState(false);
  if (complete) return <section className="cart-empty"><span className="eyebrow">Booking confirmed</span><h1>Thank you for your visit.</h1><p>Your fake test payment was approved locally. No real charge was made.</p><Link className="button primary" href="/journeys">Browse journeys</Link></section>;
  if (!cart.length) return <section className="cart-empty"><span className="eyebrow">Your cart</span><h1>It’s quiet here.</h1><p>Add an animal journey to begin planning your visit.</p><Link className="button primary" href="/journeys">Explore journeys</Link></section>;
  return (
    <section className="cart-page"><div className="cart-items"><span className="eyebrow">Your journey</span><h1>Your cart</h1>{cart.map((item) => <article key={item.id} className="cart-row"><img src={item.image} alt={item.animal} /><div><span>{item.animal} experience</span><h2>{item.name}</h2><small>Quantity {item.quantity}</small></div><strong>${item.price * item.quantity}</strong><button onClick={() => removeFromCart(item.id)}>Remove</button></article>)}</div><aside className="checkout"><h2>Checkout</h2><div className="summary-line"><span>Subtotal</span><strong>${subtotal}</strong></div>{checkout ? <form onSubmit={(event) => { event.preventDefault(); setComplete(true); }}><label>Card number<input required inputMode="numeric" placeholder="4242 4242 4242 4242" /></label><div><label>Expiry<input required placeholder="12/30" /></label><label>CVC<input required placeholder="123" /></label></div><button className="button primary" type="submit">Pay ${subtotal} · Test</button><small>Fake local gateway · no real charge</small></form> : <button className="button primary" onClick={() => setCheckout(true)}>Continue to checkout</button>}</aside></section>
  );
}
