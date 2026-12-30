import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, Leaf, Users } from "lucide-react";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Wildfolk Sanctuary",
  description:
    "Questions about visiting Wildfolk Sanctuary, our journeys or animal care? Send us a message — we reply within two working days.",
};

export default function ContactUs() {
  return (
    <article className="content-page contact-page">
      <section className="content-hero contact-hero">
        <div>
          <span className="eyebrow">Contact us</span>
          <h1>
            We would love to <em>hear from you.</em>
          </h1>
          <p>
            Planning a visit, curious about a journey, or wondering how our residents are cared for?
            Send us a message and the sanctuary team will reply within two working days.
          </p>
        </div>
        <img src="/animals/koala-1.jpg" alt="Koala resting in sanctuary habitat" />
      </section>

      <section className="contact-cards" aria-label="Good to know">
        <div className="contact-card">
          <Clock3 size={26} strokeWidth={1.5} />
          <h2>Visiting hours</h2>
          <p>Tuesday–Sunday, 9am–5pm. Mondays belong to the animals.</p>
        </div>
        <div className="contact-card">
          <Leaf size={26} strokeWidth={1.5} />
          <h2>400 acres of quiet</h2>
          <p>Protected wilderness where rescued and native animals set the pace.</p>
        </div>
        <div className="contact-card">
          <Users size={26} strokeWidth={1.5} />
          <h2>Small journeys</h2>
          <p>Guided groups stay small, so every visit stays calm — for you and for them.</p>
        </div>
      </section>

      <section className="contact-main">
        <div className="contact-aside">
          <img src="/animals/fox-2.jpg" alt="Fox moving through sanctuary grassland" />
          <div className="contact-aside-note">
            <span className="eyebrow">Before you write</span>
            <h2>Coming to see us?</h2>
            <p>
              Most questions about tickets, timings and what to bring are answered on our visit page.
            </p>
            <Link className="text-link" href="/visit">
              Plan your visit →
            </Link>
          </div>
        </div>
        <div className="contact-form-wrap">
          <span className="eyebrow">Send a message</span>
          <h2>Talk to the sanctuary team</h2>
          <ContactForm />
        </div>
      </section>
    </article>
  );
}
