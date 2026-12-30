import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type ContactDatabase = {
  prepare(query: string): {
    bind(...values: Array<string | number>): {
      run(): Promise<{ meta: { changes: number } }>;
    };
    run(): Promise<{ meta: { changes: number } }>;
  };
};

async function getDb() {
  const { env } = await getCloudflareContext({ async: true });
  const db = (env as { DB?: ContactDatabase }).DB;
  if (!db) throw new Error("Message storage is not configured.");
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS contact_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)",
    )
    .run();
  return db;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Honeypot: real visitors never fill the hidden "website" field.
    if (String(body.website || "").trim()) {
      return NextResponse.json({ ok: true });
    }
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "Something else").trim();
    const message = String(body.message || "").trim();
    if (!name || name.length > 120) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!message || message.length > 4000) {
      return NextResponse.json({ error: "Please write a message (up to 4000 characters)." }, { status: 400 });
    }
    const db = await getDb();
    await db
      .prepare("INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)")
      .bind(name, email, subject.slice(0, 120), message)
      .run();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Message could not be sent." },
      { status: 500 },
    );
  }
}
