"use client";

import Link from "next/link";
import { Menu, ShoppingBag, UserRound } from "lucide-react";
import { useState } from "react";
import { useShop } from "./ShopProvider";
import Koala from "./Koala";
import type { MenuItem } from "@/lib/wordpress";

export default function Header({ menuItems }: { menuItems: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const { cartCount } = useShop();
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Wildfolk Sanctuary home">
        <span className="brand-mark">W</span>
        <span><strong>Wildfolk</strong><small>Sanctuary</small></span>
      </Link>
      <nav className={open ? "main-nav open" : "main-nav"} aria-label="Main navigation">
        {menuItems.map((item) => item.children.length ? (
          <div className="nav-dropdown" key={item.id}>
            <Link href={item.href} onClick={() => setOpen(false)}>{item.label}</Link>
            <div>{item.children.map((child) => <Link key={child.id} href={child.href} onClick={() => setOpen(false)}>{child.label}</Link>)}</div>
          </div>
        ) : (
          <Link key={item.id} href={item.href} onClick={() => setOpen(false)}>{item.label}</Link>
        ))}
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
