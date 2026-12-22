import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ShopProvider } from "@/components/ShopProvider";

export const metadata: Metadata = {
  title: "Wildfolk Sanctuary",
  description: "Thoughtful animal encounters in 400 acres of protected wilderness.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <ShopProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </ShopProvider>
      </body>
    </html>
  );
}
