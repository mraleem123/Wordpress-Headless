"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AccountSession = {
  email: string;
  name: string;
  jwt?: string;
};

export default function Account() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState<AccountSession | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("wildfolk-account");
      if (saved) setAccount(JSON.parse(saved));
    } catch {
      localStorage.removeItem("wildfolk-account");
    }
  }, []);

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
      const email = String(form.get("email") || "");
      const name = mode === "signup"
        ? String(form.get("name") || email.split("@")[0])
        : email.split("@")[0];
      const session: AccountSession = {
        email,
        name,
        jwt: data.data?.jwt || data.jwt,
      };
      localStorage.setItem("wildfolk-auth", JSON.stringify(data));
      localStorage.setItem("wildfolk-account", JSON.stringify(session));
      setAccount(session);
      setDone(true);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("wildfolk-auth");
    localStorage.removeItem("wildfolk-account");
    setAccount(null);
    setDone(false);
  }

  return (
    <section className="account-page">
      <div className="account-art">
        <img src="/animals/koala-1.jpg" alt="Koala" />
        <div><span>Welcome to Wildfolk</span><p>Reserve journeys, save favourites and keep track of your sanctuary visits.</p></div>
      </div>
      {account ? (
        <div className="account-dashboard">
          <span className="eyebrow">My account</span>
          <h1>Hello, {account.name}.</h1>
          <p className="account-email">{account.email}</p>
          <div className="account-actions">
            <Link className="button primary" href="/journeys">Browse journeys</Link>
            <Link className="button" href="/cart">View cart</Link>
          </div>
          <button className="account-logout" type="button" onClick={logout}>Sign out</button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          <span className="eyebrow">{mode === "login" ? "Your account" : "Join the sanctuary"}</span>
          <h1>{done ? "You’re all set." : mode === "login" ? "Welcome back." : "Create an account."}</h1>
          {done ? (
            <p>Your account session is ready for this device.</p>
          ) : (
            <>
              <div className="auth-tabs">
                <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Sign in</button>
                <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Sign up</button>
              </div>
              {mode === "signup" && <label>Name<input name="name" required placeholder="Your name" /></label>}
              <label>Email<input name="email" required type="email" placeholder="you@example.com" /></label>
              <label>Password<input name="password" required type="password" placeholder="••••••••" /></label>
              {error && <p className="form-error">{error}</p>}
              <button className="button primary" type="submit" disabled={loading}>{loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
            </>
          )}
        </form>
      )}
    </section>
  );
}
