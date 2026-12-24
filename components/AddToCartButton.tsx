"use client";

import type { Product } from "@/lib/products";
import { useShop } from "./ShopProvider";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart } = useShop();
  return (
    <button className="button primary" type="button" disabled={!product.inStock} onClick={() => addToCart(product)}>
      {product.inStock ? "Add to cart" : "Out of stock"}
    </button>
  );
}
