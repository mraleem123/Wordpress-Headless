"use client";

import { useState } from "react";

export default function Account() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, email: form.get("email"), password: form.get("password") }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Authentication failed.");
      localStorage.setItem("wildfolk-auth", JSON.stringify(data));
      setDone(true);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="account-page"><div className="account-art"><img src="/animals/koala-1.jpg" alt="Koala" /><div><span>Welcome to Wildfolk</span><p>Reserve journeys, save favourites and keep track of your sanctuary visits.</p></div></div><form className="auth-form" onSubmit={submit}><span className="eyebrow">{mode === "login" ? "Your account" : "Join the sanctuary"}</span><h1>{done ? "You’re all set." : mode === "login" ? "Welcome back." : "Create an account."}</h1>{done ? <p>Your account session is ready for this device.</p> : <><div className="auth-tabs"><button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Sign in</button><button type="button" className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Sign up</button></div>{mode === "signup" && <label>Name<input name="name" required placeholder="Your name" /></label>}<label>Email<input name="email" required type="email" placeholder="you@example.com" /></label><label>Password<input name="password" required type="password" placeholder="••••••••" /></label>{error && <p className="form-error">{error}</p>}<button className="button primary" type="submit" disabled={loading}>{loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button></>}</form></section>
  );
}
