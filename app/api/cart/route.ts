import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getSessionUser } from "@/lib/auth-session";

type CartDatabase = {
  prepare(query: string): {
    bind(...values: Array<string | number>): {
      run(): Promise<{ meta: { changes: number } }>;
      all(): Promise<{ results: unknown[] }>;
    };
    run(): Promise<{ meta: { changes: number } }>;
  };
};

async function getDb() {
  const { env } = await getCloudflareContext({ async: true });
  const db = (env as { DB?: CartDatabase }).DB;
  if (!db) throw new Error("Cart database is not configured.");
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS cart_items (user_id TEXT NOT NULL, product_id INTEGER NOT NULL, name TEXT NOT NULL, price REAL NOT NULL, image TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0), updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (user_id, product_id))",
  ).run();
  return db;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to access your cart." }, { status: 401 });
  try {
    const db = await getDb();
    const result = await db.prepare(
      "SELECT product_id AS id, name, price, image, quantity FROM cart_items WHERE user_id = ? ORDER BY updated_at DESC",
    ).bind(user.id).all();
    return NextResponse.json({ cart: result.results || [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load cart." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to add products to your cart" }, { status: 401 });
  try {
    const body = await request.json();
    const id = Number(body.id);
    const name = String(body.name || "").trim();
    const price = Number(body.price);
    const image = String(body.image || "");
    if (!Number.isInteger(id) || id <= 0 || !name || !Number.isFinite(price) || price < 0 || !image) {
      return NextResponse.json({ error: "Invalid product data." }, { status: 400 });
    }
    const db = await getDb();
    await db.prepare(
      "INSERT INTO cart_items (user_id, product_id, name, price, image, quantity) VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = quantity + 1, name = excluded.name, price = excluded.price, image = excluded.image, updated_at = CURRENT_TIMESTAMP",
    ).bind(user.id, id, name, price, image).run();
    const result = await db.prepare(
      "SELECT product_id AS id, name, price, image, quantity FROM cart_items WHERE user_id = ? ORDER BY updated_at DESC",
    ).bind(user.id).all();
    return NextResponse.json({ cart: result.results || [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not add product to cart." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to access your cart." }, { status: 401 });
  try {
    const body = await request.json();
    const id = Number(body.id);
    const quantity = Number(body.quantity);
    if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: "Invalid product." }, { status: 400 });
    if (!Number.isInteger(quantity) || quantity < 1) return NextResponse.json({ error: "Quantity must be at least 1." }, { status: 400 });
    const db = await getDb();
    const result = await db.prepare(
      "UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND product_id = ?",
    ).bind(quantity, user.id, id).run();
    if (result.meta.changes === 0) return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
    const cart = await db.prepare(
      "SELECT product_id AS id, name, price, image, quantity FROM cart_items WHERE user_id = ? ORDER BY updated_at DESC",
    ).bind(user.id).all();
    return NextResponse.json({ cart: cart.results || [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update cart." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to access your cart." }, { status: 401 });
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: "Invalid product." }, { status: 400 });
    const db = await getDb();
    await db.prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?").bind(user.id, id).run();
    const cart = await db.prepare(
      "SELECT product_id AS id, name, price, image, quantity FROM cart_items WHERE user_id = ? ORDER BY updated_at DESC",
    ).bind(user.id).all();
    return NextResponse.json({ cart: cart.results || [] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not remove cart item." }, { status: 500 });
  }
}
