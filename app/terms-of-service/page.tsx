import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service | Wildfolk Sanctuary",
  description:
    "The terms for using the Wildfolk Sanctuary website, creating an account and booking sanctuary journeys.",
};

export default function TermsOfService() {
  return <LegalPage slug="terms-of-service" eyebrow="The fine print, kindly" />;
}
