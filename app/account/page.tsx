"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, KeyRound, LogOut, Minus, Plus, ShoppingBag, Trash2, UserRound } from "lucide-react";
import { useShop } from "@/components/ShopProvider";

type AccountSession = {
  email: string;
  name: string;
  jwt?: string;
};

type AccountTab = "profile" | "cart" | "password";

export default function Account() {
  const router = useRouter();
  const { cart, cartCount, subtotal, removeFromCart, updateCartQuantity } = useShop();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState<AccountSession | null>(null);
  const [tab, setTab] = useState<AccountTab>("profile");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileStatus, setProfileStatus] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("wildfolk-account");
      if (saved) {
        const localAccount = JSON.parse(saved) as AccountSession;
        setAccount(localAccount);
        setProfileName(localAccount.name);
        fetch("/api/auth", { cache: "no-store" })
          .then(async (response) => {
            if (response.status === 401) {
              localStorage.removeItem("wildfolk-auth");
              localStorage.removeItem("wildfolk-account");
              setAccount(null);
              return;
            }
            const data = await response.json();
            if (response.ok && data.user) {
              const realAccount = {
                email: String(data.user.email || localAccount.email),
                name: String(data.user.name || localAccount.name),
              };
              setAccount(realAccount);
              setProfileName(realAccount.name);
              localStorage.setItem("wildfolk-account", JSON.stringify(realAccount));
            }
          })
          .catch(() => {});
      }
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
        : data.data?.display_name || data.display_name || email.split("@")[0];
      const session: AccountSession = {
        email,
        name,
        jwt: data.data?.jwt || data.jwt,
      };
      localStorage.setItem("wildfolk-auth", JSON.stringify(data));
      localStorage.setItem("wildfolk-account", JSON.stringify(session));
      setAccount(session);
      setProfileName(session.name);
      setDone(true);
      window.dispatchEvent(new Event("wildfolk-auth-changed"));
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      if (redirect?.startsWith("/")) {
        window.setTimeout(() => router.replace(redirect), 150);
      }
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileStatus("");
    const response = await fetch("/api/auth", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: profileName }),
    });
    const data = await response.json();
    if (!response.ok) {
      setProfileStatus(data.error || "Could not update profile.");
      return;
    }
    const updated = { email: data.user.email, name: data.user.name };
    setAccount(updated);
    setProfileName(updated.name);
    localStorage.setItem("wildfolk-account", JSON.stringify(updated));
    setEditingProfile(false);
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileStatus("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const confirmation = String(form.get("confirmation") || "");
    if (password !== confirmation) {
      setProfileStatus("Passwords do not match.");
      return;
    }
    const response = await fetch("/api/auth", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await response.json();
    setProfileStatus(response.ok ? "Password changed successfully." : data.error || "Could not change password.");
    if (response.ok) event.currentTarget.reset();
  }

  async function logout() {
    localStorage.removeItem("wildfolk-auth");
    localStorage.removeItem("wildfolk-account");
    await fetch("/api/auth", { method: "DELETE" }).catch(() => {});
    window.dispatchEvent(new Event("wildfolk-auth-changed"));
    setAccount(null);
    setDone(false);
  }

  if (!account) {
    return (
      <section className="account-page account-login-page">
        <div className="account-art">
          <img src="/animals/koala-1.jpg" alt="Koala" />
          <div><span>Welcome to Wildfolk</span><p>Reserve journeys, save favourites and keep track of your sanctuary visits.</p></div>
        </div>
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
      </section>
    );
  }

  const initials = account.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || account.email[0]?.toUpperCase();

  return (
    <section className="account-dashboard-page">
      <div className="account-profile-card">
        <div className="account-avatar" aria-label={`Avatar for ${account.name}`}>{initials}</div>
        <div className="account-profile-copy">
          <span className="eyebrow">My account</span>
          <h1>{account.name}</h1>
          <p>{account.email}</p>
        </div>
        <button className="account-edit-button" type="button" onClick={() => { setTab("profile"); setEditingProfile(true); }}>
          <Edit3 size={16} /> Edit Profile
        </button>
      </div>

      <div className="account-layout">
        <nav className="account-sidebar" aria-label="Account sections">
          <button className={tab === "profile" ? "active" : ""} type="button" onClick={() => setTab("profile")}><UserRound size={18} /> Profile</button>
          <button className={tab === "cart" ? "active" : ""} type="button" onClick={() => setTab("cart")}><ShoppingBag size={18} /> My Cart <span>{cartCount}</span></button>
          <button className={tab === "password" ? "active" : ""} type="button" onClick={() => setTab("password")}><KeyRound size={18} /> Change Password</button>
          <button className="account-sidebar-logout" type="button" onClick={logout}><LogOut size={18} /> Logout</button>
        </nav>

        <div className="account-content">
          {tab === "profile" && (
            <div className="account-panel">
              <div className="account-panel-heading"><div><span className="eyebrow">Personal details</span><h2>Profile</h2></div></div>
              {editingProfile ? (
                <form className="profile-edit-form" onSubmit={saveProfile}>
                  <label>Name<input value={profileName} onChange={(event) => setProfileName(event.target.value)} required /></label>
                  <label>Email<input value={account.email} disabled /></label>
                  {profileStatus && <p className={profileStatus.includes("Could") ? "form-error" : "form-status"}>{profileStatus}</p>}
                  <div className="profile-form-actions">
                    <button className="button primary" type="submit">Save changes</button>
                    <button className="account-text-button" type="button" onClick={() => setEditingProfile(false)}>Cancel</button>
                  </div>
                </form>
              ) : (
                <dl className="profile-details">
                  <div><dt>Name</dt><dd>{account.name}</dd></div>
                  <div><dt>Email address</dt><dd>{account.email}</dd></div>
                </dl>
              )}
            </div>
          )}

          {tab === "cart" && (
            <div className="account-panel account-cart-panel">
              <div className="account-panel-heading">
                <div><span className="eyebrow">Saved journeys</span><h2>My Cart</h2></div>
                {cart.length > 0 && <span className="account-item-count">{cartCount} {cartCount === 1 ? "item" : "items"}</span>}
              </div>
              {cart.length === 0 ? (
                <div className="account-cart-empty-state">
                  <div className="account-empty-icon"><ShoppingBag size={34} /></div>
                  <h3>Your cart is empty</h3>
                  <p>Add a sanctuary journey to start planning your visit.</p>
                  <Link className="button primary" href="/journeys">Shop Now</Link>
                </div>
              ) : (
                <>
                  <div className="account-cart-cards">
                    {cart.map((item) => (
                      <article className="account-cart-card" key={item.id}>
                        <img src={item.image} alt={item.name} />
                        <div className="account-cart-card-info">
                          <h3>{item.name}</h3>
                          <span>${item.price.toFixed(2)} each</span>
                        </div>
                        <div className="account-quantity" aria-label={`Quantity for ${item.name}`}>
                          <button type="button" aria-label="Decrease quantity" onClick={() => updateCartQuantity(item.id, Math.max(1, item.quantity - 1))}><Minus size={15} /></button>
                          <strong>{item.quantity}</strong>
                          <button type="button" aria-label="Increase quantity" onClick={() => updateCartQuantity(item.id, item.quantity + 1)}><Plus size={15} /></button>
                        </div>
                        <div className="account-cart-card-end">
                          <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                          <button type="button" onClick={() => removeFromCart(item.id)}><Trash2 size={14} /> Remove</button>
                        </div>
                      </article>
                    ))}
                  </div>
                  <div className="account-cart-total"><span>Cart total</span><strong>${subtotal.toFixed(2)}</strong></div>
                </>
              )}
            </div>
          )}

          {tab === "password" && (
            <div className="account-panel">
              <div className="account-panel-heading"><div><span className="eyebrow">Account security</span><h2>Change Password</h2></div></div>
              <form className="profile-edit-form" onSubmit={changePassword}>
                <label>New password<input name="password" type="password" required minLength={8} /></label>
                <label>Confirm new password<input name="confirmation" type="password" required minLength={8} /></label>
                {profileStatus && <p className={profileStatus.includes("Could") || profileStatus.includes("match") ? "form-error" : "form-status"}>{profileStatus}</p>}
                <button className="button primary" type="submit">Update password</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
