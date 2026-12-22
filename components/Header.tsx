"use client";

import Link from "next/link";
import { Menu, ShoppingBag, UserRound } from "lucide-react";
import { useState } from "react";
import { useShop } from "./ShopProvider";
import Koala from "./Koala";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { cartCount } = useShop();
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Wildfolk Sanctuary home">
        <span className="brand-mark">W</span>
        <span><strong>Wildfolk</strong><small>Sanctuary</small></span>
      </Link>
      <nav className={open ? "main-nav open" : "main-nav"} aria-label="Main navigation">
        <Link href="/journeys" onClick={() => setOpen(false)}>Journeys</Link>
        <Link href="/about" onClick={() => setOpen(false)}>Our story</Link>
        <Link href="/visit" onClick={() => setOpen(false)}>Plan a visit</Link>
        <Link href="/news" onClick={() => setOpen(false)}>Field notes</Link>
      </nav>
      <div className="header-actions">
        <Link className="icon-link" href="/account" aria-label="Account"><UserRound size={20} /></Link>
        <Link className="cart-link" href="/cart" aria-label={`Cart with ${cartCount} items`}>
          <ShoppingBag size={20} /><span>{cartCount}</span>
        </Link>
        <button className="menu-button" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu"><Menu size={22} /></button>
      </div>
      <Koala />
    </header>
  );
}
