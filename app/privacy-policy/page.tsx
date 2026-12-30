import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Wildfolk Sanctuary",
  description:
    "What information Wildfolk Sanctuary collects, why we collect it, and the choices you have.",
};

export default function PrivacyPolicy() {
  return <LegalPage slug="privacy-policy" eyebrow="Your information, respected" />;
}
