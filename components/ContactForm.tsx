"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
          website: data.get("website"),
        }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Message could not be sent. Please try again.");
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Message could not be sent. Please try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="contact-success" role="status">
        <CheckCircle2 size={44} strokeWidth={1.4} />
        <h3>Thank you — message received.</h3>
        <p>Our sanctuary team will get back to you as soon as the animals allow. Usually within two working days.</p>
        <button type="button" className="text-link" onClick={() => setStatus("idle")}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-form-row">
        <label>
          Your name
          <input name="name" required maxLength={120} placeholder="Full name" autoComplete="name" />
        </label>
        <label>
          Email address
          <input name="email" required type="email" maxLength={200} placeholder="you@example.com" autoComplete="email" />
        </label>
      </div>
      <label>
        What is this about?
        <select name="subject" defaultValue="Planning a visit">
          <option>Planning a visit</option>
          <option>Sanctuary journeys</option>
          <option>Group or school visit</option>
          <option>Animal care question</option>
          <option>Something else</option>
        </select>
      </label>
      <label>
        Your message
        <textarea name="message" required maxLength={4000} rows={6} placeholder="Tell us a little about what you need…" />
      </label>
      <label className="contact-honeypot" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {status === "error" && <p className="form-error">{error}</p>}
      <button type="submit" className="button primary contact-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"} <Send size={16} />
      </button>
    </form>
  );
}
